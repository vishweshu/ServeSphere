import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';

const router = express.Router();

// 1. Volunteer: Get all registrations for logged in volunteer
router.get('/my-registrations', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const registrations = await prisma.registration.findMany({
      where: { userId },
      include: {
        activity: {
          include: {
            organizer: { select: { name: true, organization: true } },
            group: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(registrations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Admin: Get all registrations
router.get('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const registrations = await prisma.registration.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        activity: { select: { id: true, title: true, category: true, date: true, startTime: true, endTime: true, location: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(registrations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Admin: Update registration status
router.put('/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { activity: true, user: true }
    });

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const updated = await prisma.registration.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        activity: { select: { id: true, title: true } }
      }
    });

    // Notify volunteer on status update
    await prisma.notification.create({
      data: {
        userId: registration.userId,
        title: `Registration ${status === 'APPROVED' ? 'Approved! ✅' : status === 'COMPLETED' ? 'Completed! 🎖️' : 'Updated'}`,
        message: `Your registration for "${registration.activity.title}" is now marked as ${status}.`,
        link: '/dashboard'
      }
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
