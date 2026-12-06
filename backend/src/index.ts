import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import activitiesRoutes from './routes/activities';
import recommendationsRoutes from './routes/recommendations';
import registrationsRoutes from './routes/registrations';
import certificatesRoutes from './routes/certificates';
import profileRoutes from './routes/profile';
import groupsRoutes from './routes/groups';
import attendanceRoutes from './routes/attendance';

dotenv.config();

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

app.get('/', (req, res) => {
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

app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to the ServeSphere API', version: '1.0' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on port ${port}`);
});
