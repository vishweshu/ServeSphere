import express from 'express';
import supabase, { unwrap, unwrapCount } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

/** Format a timestamp as YYYY-MM-DD in IST (or APP_TIMEZONE env override). */
function toEventDateKey(value: Date | string): string {
  const tz = process.env.APP_TIMEZONE || 'Asia/Kolkata';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(value));
}

/**
 * Mark an activity COMPLETED automatically when at least one participant
 * has completed it and no active check-ins or open registrations remain.
 */
async function syncActivityCompletion(activityId: string): Promise<string | null> {
  const [activityRes, completedRes, checkedInRes, openRegRes] = await Promise.all([
    supabase.from('Activity').select('status').eq('id', activityId).maybeSingle(),
    supabase.from('Participation').select('*', { count: 'exact', head: true }).eq('activityId', activityId).eq('status', 'COMPLETED'),
    supabase.from('Participation').select('*', { count: 'exact', head: true }).eq('activityId', activityId).eq('status', 'CHECKED_IN'),
    supabase.from('Registration').select('*', { count: 'exact', head: true }).eq('activityId', activityId).in('status', ['APPROVED', 'PENDING'])
  ]);

  const activity = unwrap(activityRes);
  if (!activity) return null;

  const completedParts = unwrapCount(completedRes);
  const activeCheckedIn = unwrapCount(checkedInRes);
  const openRegs = unwrapCount(openRegRes);

  if (activity.status === 'PUBLISHED' && completedParts > 0 && activeCheckedIn === 0 && openRegs === 0) {
    unwrap(
      await supabase
        .from('Activity')
        .update({ status: 'COMPLETED', updatedAt: new Date().toISOString() })
        .eq('id', activityId)
    );
    return 'COMPLETED';
  }
  return activity.status;
}

// 1. Get Activity Attendance Roster
router.get('/activity/:activityId', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const activity = unwrap(
      await supabase
        .from('Activity')
        .select(`
          *,
          group:Group(id, name),
          registrations:Registration(*, user:User(id, name, email, phone)),
          participations:Participation(*, user:User(id, name, email))
        `)
        .eq('id', activityId)
        .maybeSingle()
    );
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    const registrations = activity.registrations || [];
    const participations = activity.participations || [];

    const roster = registrations.map((reg: any) => {
      const p = participations.find((part: any) => part.userId === reg.userId);
      return {
        userId: reg.userId,
        userName: reg.user?.name,
        userEmail: reg.user?.email,
        userPhone: reg.user?.phone,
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
        totalRegistered: registrations.length,
        checkedIn: participations.filter((p: any) => p.status === 'CHECKED_IN').length,
        completed: participations.filter((p: any) => p.status === 'COMPLETED').length
      },
      roster
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 2. Personal Status (Volunteer)
router.get('/my-status/:activityId', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const activityId = req.params.activityId as string;

    const [regRes, partRes, actRes] = await Promise.all([
      supabase.from('Registration').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Participation').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Activity').select('*').eq('id', activityId).maybeSingle()
    ]);

    const reg = unwrap(regRes);
    const part = unwrap(partRes);
    const activity = unwrap(actRes);

    res.json({
      activity,
      registrationStatus: reg?.status || 'NOT_REGISTERED',
      participationStatus: part?.status || 'NOT_STARTED',
      checkInTime: part?.checkInTime || null,
      checkOutTime: part?.checkOutTime || null,
      totalHours: part?.totalHours ?? 0
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 3. Get Active Shift for Logged In Volunteer
router.get('/my-active-shift', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const active = unwrap(
      await supabase
        .from('Participation')
        .select('*, activity:Activity(id, title, location, startTime, endTime, category, checkInCode)')
        .eq('userId', userId)
        .eq('status', 'CHECKED_IN')
        .limit(1)
        .maybeSingle()
    );
    res.json(active || null);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 4. Simple Check-In (Volunteer or Admin)
router.post('/activity/:activityId/checkin', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const targetUserId = (req.user?.role === 'ADMIN' && req.body.targetUserId) || (req.user?.id as string);
    const { passcode, method } = req.body;

    const isAdmin = req.user?.role === 'ADMIN';
    const activity = unwrap(
      await supabase.from('Activity').select('*').eq('id', activityId).maybeSingle()
    );
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    if (!isAdmin && activity.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'Check-in is closed for this activity.' });
    }

    if (!isAdmin && activity.date) {
      const eventDay = toEventDateKey(activity.date);
      const today = toEventDateKey(new Date());
      if (eventDay !== today) {
        return res.status(400).json({
          error:
            eventDay > today
              ? `Check-in opens on the event date (${eventDay}).`
              : `Check-in is closed because the event date (${eventDay}) has passed.`
        });
      }
    }

    const activeOther = unwrap(
      await supabase
        .from('Participation')
        .select('activityId, activity:Activity(title)')
        .eq('userId', targetUserId)
        .eq('status', 'CHECKED_IN')
        .neq('activityId', activityId)
        .limit(1)
        .maybeSingle()
    );
    if (activeOther) {
      const otherTitle = (activeOther as any).activity?.title || 'another event';
      return res.status(409).json({
        error: `You are already checked in to "${otherTitle}". Please check out before checking in to another event.`
      });
    }

    if (!isAdmin && activity.groupId) {
      const isMember = unwrap(
        await supabase
          .from('GroupMember')
          .select('id')
          .eq('groupId', activity.groupId)
          .eq('userId', targetUserId)
          .maybeSingle()
      );
      if (!isMember) return res.status(403).json({ error: 'Community membership required for check-in.' });
    }

    if (!isAdmin && activity.checkInCode) {
      const submitted = typeof passcode === 'string' ? passcode.trim().toUpperCase() : '';
      if (!submitted || activity.checkInCode.trim().toUpperCase() !== submitted) {
        return res.status(400).json({ error: 'Invalid event passcode. Please check with organizer.' });
      }
    }

    const reg = unwrap(
      await supabase
        .from('Registration')
        .select('id')
        .eq('userId', targetUserId)
        .eq('activityId', activityId)
        .maybeSingle()
    );
    if (!reg && req.user?.role !== 'ADMIN') {
      unwrap(
        await supabase.from('Registration').insert({
          userId: targetUserId,
          activityId,
          status: 'APPROVED'
        })
      );
    }

    const checkInTime = new Date().toISOString();
    const participation = unwrap(
      await supabase
        .from('Participation')
        .upsert(
          {
            userId: targetUserId,
            activityId,
            checkInTime,
            status: 'CHECKED_IN',
            verificationMethod: method || (passcode ? 'PASSCODE' : '1-CLICK'),
            updatedAt: new Date().toISOString()
          },
          { onConflict: 'userId,activityId' }
        )
        .select()
        .single()
    );

    res.json({ message: 'Checked in successfully! Shift started.', participation });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 5. Simple Check-Out (Volunteer or Admin) with EXACT Elapsed Time Calculation
router.post('/activity/:activityId/checkout', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const targetUserId = (req.user?.role === 'ADMIN' && req.body.targetUserId) || (req.user?.id as string);
    const checkOutDate = new Date();
    const checkOutTime = checkOutDate.toISOString();

    const [existingRes, actRes] = await Promise.all([
      supabase.from('Participation').select('*').eq('userId', targetUserId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Activity').select('*').eq('id', activityId).maybeSingle()
    ]);

    const existing = unwrap(existingRes);
    const activity = unwrap(actRes);

    let calculatedHours = 0;
    const isAdmin = req.user?.role === 'ADMIN';

    if (isAdmin && req.body.customHours !== undefined && req.body.customHours !== null && !isNaN(Number(req.body.customHours))) {
      calculatedHours = Math.max(0, parseFloat(Number(req.body.customHours).toFixed(1)));
    } else if (existing?.checkInTime) {
      const elapsedMs = checkOutDate.getTime() - new Date(existing.checkInTime).getTime();
      const elapsedHours = elapsedMs / 3600000;
      calculatedHours = Math.max(0.1, parseFloat(elapsedHours.toFixed(1)));
    } else if (activity?.startTime && activity?.endTime) {
      const [sh, sm] = activity.startTime.split(':').map(Number);
      const [eh, em] = activity.endTime.split(':').map(Number);
      const diff = (eh + (em || 0) / 60) - (sh + (sm || 0) / 60);
      calculatedHours = diff > 0 ? parseFloat(diff.toFixed(1)) : 1.0;
    } else {
      calculatedHours = 1.0;
    }

    const checkInTime = existing?.checkInTime || new Date(checkOutDate.getTime() - calculatedHours * 3600000).toISOString();

    const participation = unwrap(
      await supabase
        .from('Participation')
        .upsert(
          {
            userId: targetUserId,
            activityId,
            checkInTime,
            checkOutTime,
            totalHours: calculatedHours,
            status: 'COMPLETED',
            notes: req.body.notes || existing?.notes || null,
            updatedAt: new Date().toISOString()
          },
          { onConflict: 'userId,activityId' }
        )
        .select()
        .single()
    );

    unwrap(
      await supabase
        .from('Registration')
        .update({ status: 'COMPLETED', updatedAt: new Date().toISOString() })
        .eq('userId', targetUserId)
        .eq('activityId', activityId)
    );

    const activityStatus = await syncActivityCompletion(activityId);

    res.json({
      message: `Checked out! ${calculatedHours} service hours verified.`,
      participation,
      hours: calculatedHours,
      activityStatus
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 6. Bulk Check-Out (Admin) with individual elapsed hours
router.post('/activity/:activityId/bulk-checkout', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.activityId as string;
    const now = new Date();
    const nowIso = now.toISOString();

    const activeParticipations = unwrap(
      await supabase
        .from('Participation')
        .select('*')
        .eq('activityId', activityId)
        .eq('status', 'CHECKED_IN')
    ) || [];

    for (const p of activeParticipations) {
      let hours = 1.0;
      if (p.checkInTime) {
        const elapsed = (now.getTime() - new Date(p.checkInTime).getTime()) / 3600000;
        hours = Math.max(0.1, parseFloat(elapsed.toFixed(1)));
      }
      unwrap(
        await supabase
          .from('Participation')
          .update({ checkOutTime: nowIso, totalHours: hours, status: 'COMPLETED', updatedAt: nowIso })
          .eq('id', p.id)
      );
    }

    unwrap(
      await supabase
        .from('Registration')
        .update({ status: 'COMPLETED', updatedAt: nowIso })
        .eq('activityId', activityId)
        .eq('status', 'APPROVED')
    );

    const activityStatus = await syncActivityCompletion(activityId);

    res.json({
      message: `Successfully checked out ${activeParticipations.length} volunteers with exact verified hours!`,
      activityStatus
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
