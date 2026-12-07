import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import supabase, { unwrap, unwrapCount } from './utils/supabase';
import authRoutes from './routes/auth';
import activitiesRoutes from './routes/activities';
import recommendationsRoutes from './routes/recommendations';
import registrationsRoutes from './routes/registrations';
import certificatesRoutes from './routes/certificates';
import profileRoutes from './routes/profile';
import groupsRoutes from './routes/groups';
import attendanceRoutes from './routes/attendance';

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/recommendations', recommendationsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/', (_req, res) => {
  res.json({
    name: 'ServeSphere API',
    status: 'Running',
    version: '1.0.0',
    message: 'ServeSphere Volunteer & Community Service Backend API is online.',
    endpoints: {
      auth: '/api/auth',
      activities: '/api/activities',
      certificates: '/api/certificates',
      registrations: '/api/registrations',
      recommendations: '/api/recommendations',
      health: '/api/health'
    },
    frontendUrl: 'http://localhost:5173'
  });
});

app.get('/api', (_req, res) => {
  res.json({ message: 'Welcome to the ServeSphere API', version: '1.0' });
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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});
