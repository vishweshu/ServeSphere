

import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';

const router = express.Router();

/**
 * Mark an activity COMPLETED automatically when at least one participant
 * has completed it and no active check-ins or open registrations remain.
 */
async function syncActivityCompletion(activityId: string): Promise<string | null> {
  const [activity, completedParts, activeCheckedIn, openRegs] = await Promise.all([
    prisma.activity.findUnique({ where: { id: activityId }, select: { status: true } }),
    prisma.participation.count({ where: { activityId, status: 'COMPLETED' } }),
    prisma.participation.count({ where: { activityId, status: 'CHECKED_IN' } }),
    prisma.registration.count({ where: { activityId, status: { in: ['APPROVED', 'PENDING'] } } })
  ]);

  if (!activity) return null;

  if (activity.status === 'PUBLISHED' && completedParts > 0 && activeCheckedIn === 0 && openRegs === 0) {
    await prisma.activity.update({ where: { id: activityId }, data: { status: 'COMPLETED' } });
    return 'COMPLETED';
  }
  return activity.status;
}

// 1. Get Activity Attendance Roster
router.get('/activity/:activityId', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const activity = await prisma.activity.findUnique({
      where: { id: activityId },
      include: {
        group: { select: { id: true, name: true } },
        registrations: { include: { user: { select: { id: true, name: true, email: true, phone: true } } } },
        participations: { include: { user: { select: { id: true, name: true, email: true } } } }
      }
    });
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    const roster = activity.registrations.map(reg => {
      const p = activity.participations.find(part => part.userId === reg.userId);
      return {
        userId: reg.userId,
        userName: reg.user.name,
        userEmail: reg.user.email,
        userPhone: reg.user.phone,
        registrationStatus: reg.status,
        attendanceStatus: p?.status || (reg.status === 'APPROVED' ? 'READY' : 'PENDING'),
        checkInTime: p?.checkInTime || null,
        checkOutTime: p?.checkOutTime || null,
        totalHours: p?.totalHours ?? 0
      };
    });

    res.json({
      activity,
      stats: {
        totalRegistered: activity.registrations.length,
        checkedIn: activity.participations.filter(p => p.status === 'CHECKED_IN').length,
        completed: activity.participations.filter(p => p.status === 'COMPLETED').length
      },
      roster
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Personal Status (Volunteer)
router.get('/my-status/:activityId', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const activityId = req.params.activityId as string;

    const [reg, part, activity] = await Promise.all([
      prisma.registration.findUnique({ where: { userId_activityId: { userId, activityId } } }),
      prisma.participation.findUnique({ where: { userId_activityId: { userId, activityId } } }),
      prisma.activity.findUnique({ where: { id: activityId } })
    ]);

    res.json({
      activity,
      registrationStatus: reg?.status || 'NOT_REGISTERED',
      participationStatus: part?.status || 'NOT_STARTED',
      checkInTime: part?.checkInTime || null,
      checkOutTime: part?.checkOutTime || null,
      totalHours: part?.totalHours ?? 0
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Get Active Shift for Logged In Volunteer
router.get('/my-active-shift', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const active = await prisma.participation.findFirst({
      where: { userId, status: 'CHECKED_IN' },
      include: {
        activity: {
          select: {
            id: true,
            title: true,
            location: true,
            startTime: true,
            endTime: true,
            category: true,
            checkInCode: true
          }
        }
      }
    });
    res.json(active || null);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Simple Check-In (Volunteer or Admin)
router.post('/activity/:activityId/checkin', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const targetUserId = (req.user?.role === 'ADMIN' && req.body.targetUserId) || req.user?.id as string;
    const { passcode, method } = req.body;

    const activity = await prisma.activity.findUnique({ where: { id: activityId } });
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    // Validate passcode if provided
    if (activity.checkInCode && passcode && passcode.trim()) {
      if (activity.checkInCode.trim().toUpperCase() !== passcode.trim().toUpperCase() && req.user?.role !== 'ADMIN') {
        return res.status(400).json({ error: 'Invalid event passcode. Please check with organizer.' });
      }
    }

    // Auto-approve or ensure registration exists
    const reg = await prisma.registration.findUnique({
      where: { userId_activityId: { userId: targetUserId, activityId } }
    });
    if (!reg && req.user?.role !== 'ADMIN') {
      await prisma.registration.create({
        data: { userId: targetUserId, activityId, status: 'APPROVED' }
      });
    }

    const checkInTime = new Date();
    const participation = await prisma.participation.upsert({
      where: { userId_activityId: { userId: targetUserId, activityId } },
      update: { checkInTime, status: 'CHECKED_IN', verificationMethod: method || (passcode ? 'PASSCODE' : '1-CLICK') },
      create: { userId: targetUserId, activityId, checkInTime, status: 'CHECKED_IN', verificationMethod: method || (passcode ? 'PASSCODE' : '1-CLICK') }
    });

    res.json({ message: 'Checked in successfully! Shift started.', participation });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Simple Check-Out (Volunteer or Admin) with EXACT Elapsed Time Calculation
router.post('/activity/:activityId/checkout', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const targetUserId = (req.user?.role === 'ADMIN' && req.body.targetUserId) || req.user?.id as string;
    const checkOutTime = new Date();

    const [existing, activity] = await Promise.all([
      prisma.participation.findUnique({ where: { userId_activityId: { userId: targetUserId, activityId } } }),
      prisma.activity.findUnique({ where: { id: activityId } })
    ]);

    let calculatedHours = 0;

    if (req.body.customHours !== undefined && req.body.customHours !== null && !isNaN(Number(req.body.customHours))) {
      calculatedHours = Math.max(0, parseFloat(Number(req.body.customHours).toFixed(1)));
    } else if (existing?.checkInTime) {
      const elapsedMs = checkOutTime.getTime() - new Date(existing.checkInTime).getTime();
      const elapsedHours = elapsedMs / 3600000;
      // Round to 1 decimal place, minimum 0.1 hour
      calculatedHours = Math.max(0.1, parseFloat(elapsedHours.toFixed(1)));
    } else if (activity?.startTime && activity?.endTime) {
      const [sh, sm] = activity.startTime.split(':').map(Number);
      const [eh, em] = activity.endTime.split(':').map(Number);
      const diff = (eh + (em || 0) / 60) - (sh + (sm || 0) / 60);
      calculatedHours = diff > 0 ? parseFloat(diff.toFixed(1)) : 1.0;
    } else {
      calculatedHours = 1.0;
    }

    const checkInTime = existing?.checkInTime || new Date(checkOutTime.getTime() - calculatedHours * 3600000);

    const participation = await prisma.participation.upsert({
      where: { userId_activityId: { userId: targetUserId, activityId } },
      update: {
        checkOutTime,
        totalHours: calculatedHours,
        status: 'COMPLETED',
        notes: req.body.notes || existing?.notes
      },
      create: {
        userId: targetUserId,
        activityId,
        checkInTime,
        checkOutTime,
        totalHours: calculatedHours,
        status: 'COMPLETED',
        notes: req.body.notes
      }
    });

    await prisma.registration.updateMany({
      where: { userId: targetUserId, activityId },
      data: { status: 'COMPLETED' }
    });

    const activityStatus = await syncActivityCompletion(activityId);

    res.json({
      message: `Checked out! ${calculatedHours} service hours verified.`,
      participation,
      hours: calculatedHours,
      activityStatus
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Bulk Check-Out (Admin) with individual elapsed hours
router.post('/activity/:activityId/bulk-checkout', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const now = new Date();

    const activeParticipations = await prisma.participation.findMany({
      where: { activityId, status: 'CHECKED_IN' }
    });

    for (const p of activeParticipations) {
      let hours = 1.0;
      if (p.checkInTime) {
        const elapsed = (now.getTime() - new Date(p.checkInTime).getTime()) / 3600000;
        hours = Math.max(0.1, parseFloat(elapsed.toFixed(1)));
      }
      await prisma.participation.update({
        where: { id: p.id },
        data: { checkOutTime: now, totalHours: hours, status: 'COMPLETED' }
      });
    }

    await prisma.registration.updateMany({
      where: { activityId, status: 'APPROVED' },
      data: { status: 'COMPLETED' }
    });

    const activityStatus = await syncActivityCompletion(activityId);

    res.json({
      message: `Successfully checked out ${activeParticipations.length} volunteers with exact verified hours!`,
      activityStatus
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
