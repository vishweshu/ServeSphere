

import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest, requireAdmin, optionalAuthenticateToken } from '../middleware/auth';

const router = express.Router();

// List Activities (Filtered by Group Membership)
router.get('/', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    let whereClause: any = { groupId: null };

    if (userRole === 'ADMIN') {
      whereClause = {};
    } else if (userId) {
      const memberships = await prisma.groupMember.findMany({ where: { userId }, select: { groupId: true } });
      const userGroupIds = memberships.map(m => m.groupId);
      whereClause = { OR: [{ groupId: null }, { groupId: { in: userGroupIds } }] };
    }

    const activities = await prisma.activity.findMany({
      where: whereClause,
      include: {
        organizer: { select: { name: true } },
        group: { select: { id: true, name: true } },
        _count: { select: { registrations: true } },
        ...(userId && userRole !== 'ADMIN'
          ? {
              participations: { where: { userId }, select: { status: true, totalHours: true } },
              registrations: { where: { userId }, select: { status: true } }
            }
          : {})
      },
      orderBy: { date: 'asc' }
    });

    const formatted = activities.map((a: any) => {
      const { participations, registrations, ...rest } = a;
      return {
        ...rest,
        myParticipationStatus: participations?.[0]?.status || null,
        myRegistrationStatus: registrations?.[0]?.status || null,
        myLoggedHours: participations?.[0]?.totalHours ?? null
      };
    });

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Single Activity (Group Privacy Enforcement)
router.get('/:id', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const activity = await prisma.activity.findUnique({
      where: { id },
      include: {
        organizer: { select: { name: true } },
        group: { select: { id: true, name: true } },
        _count: { select: { registrations: true } }
      }
    });
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    if (activity.groupId && userRole !== 'ADMIN') {
      const isMember = userId ? await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: activity.groupId, userId } } }) : false;
      if (!isMember) {
        return res.status(403).json({
          restricted: true,
          error: `Exclusive to members of community: ${activity.group?.name}`,
          groupId: activity.groupId,
          groupName: activity.group?.name
        });
      }
    }
    res.json(activity);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Activity (Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const data = req.body;
    const activity = await prisma.activity.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category || 'COMMUNITY',
        date: data.date ? new Date(data.date) : new Date(),
        startTime: data.startTime || '09:00',
        endTime: data.endTime || '13:00',
        location: data.location || 'Community Center',
        capacity: Number(data.capacity) || 30,
        status: data.status || 'PUBLISHED',
        organizerId: req.user?.id as string,
        groupId: data.groupId && data.groupId !== 'NONE' ? data.groupId : null,
        checkInCode: data.checkInCode || 'SERVE26',
        objectives: data.objectives || null,
        requirements: data.requirements || null
      }
    });
    res.status(201).json(activity);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Status Update (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activity = await prisma.activity.update({
      where: { id: req.params.id as string },
      data: { status: req.body.status }
    });
    if (req.body.status === 'COMPLETED') {
      await prisma.registration.updateMany({ where: { activityId: activity.id, status: 'APPROVED' }, data: { status: 'COMPLETED' } });
    }
    res.json(activity);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Register for Activity
router.post('/:id/register', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.id as string;
    const userId = req.user?.id as string;
    if (req.user?.role === 'ADMIN') return res.status(403).json({ error: 'Admins cannot register as volunteers' });

    const activity = await prisma.activity.findUnique({ where: { id: activityId }, include: { group: true } });
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    if (activity.groupId) {
      const isMember = await prisma.groupMember.findUnique({ where: { groupId_userId: { groupId: activity.groupId, userId } } });
      if (!isMember) return res.status(403).json({ error: `You must join ${activity.group?.name} first` });
    }

    const reg = await prisma.registration.upsert({
      where: { userId_activityId: { userId, activityId } },
      update: {},
      create: { userId, activityId, status: 'PENDING' }
    });
    res.status(201).json(reg);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
