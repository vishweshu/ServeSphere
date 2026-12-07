import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import supabase, { unwrap, unwrapCount } from './utils/supabase';
import { getJwtSecret } from './middleware/auth';
import { sendServerError } from './utils/http';
import authRoutes from './routes/auth';
import activitiesRoutes from './routes/activities';
import recommendationsRoutes from './routes/recommendations';
import registrationsRoutes from './routes/registrations';
import certificatesRoutes from './routes/certificates';
import profileRoutes from './routes/profile';
import groupsRoutes from './routes/groups';
import attendanceRoutes from './routes/attendance';

// Validate critical secrets at startup
getJwtSecret();

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '100kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' }
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/', (_req, res) => {
  res.json({ name: 'ServeSphere API', status: 'Running', version: '1.0.0' });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/stats', async (_req, res) => {
  try {
    const [volRes, actRes, commRes, pendRes, partsRes] = await Promise.all([
      supabase.from('User').select('*', { count: 'exact', head: true }).eq('globalRole', 'VOLUNTEER'),
      supabase.from('Activity').select('*', { count: 'exact', head: true }),
      supabase.from('Group').select('*', { count: 'exact', head: true }),
      supabase.from('Registration').select('*', { count: 'exact', head: true }).eq('status', 'PENDING'),
      supabase.from('Participation').select('totalHours').eq('status', 'COMPLETED')
    ]);

    res.json({
      volunteersCount: unwrapCount(volRes),
      activitiesCount: unwrapCount(actRes),
      communitiesCount: unwrapCount(commRes),
      pendingRegistrations: unwrapCount(pendRes),
      verifiedHours: Number(
        (unwrap(partsRes) || []).reduce((sum, p: any) => sum + (Number(p.totalHours) || 0), 0).toFixed(1)
      )
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

if (!process.env.VERCEL) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
