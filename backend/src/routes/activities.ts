import express from 'express';
import { z } from 'zod';
import supabase, { unwrap, unwrapCount } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin, optionalAuthenticateToken } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const createActivitySchema = z.object({
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(5).max(3000),
  category: z.string().trim().max(80).optional(),
  date: z.string().optional(),
  startTime: z.string().trim().max(20).optional(),
  endTime: z.string().trim().max(20).optional(),
  location: z.string().trim().max(200).optional(),
  capacity: z.coerce.number().int().min(1).max(10000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'COMPLETED']).optional(),
  groupId: z.string().optional().nullable(),
  checkInCode: z.string().trim().max(20).optional(),
  objectives: z.string().trim().max(1500).optional().nullable(),
  requirements: z.string().trim().max(1500).optional().nullable()
});

const statusSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED', 'COMPLETED'])
});

// List Activities (Filtered by Community Membership)
router.get('/', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;

    let userGroupIds: string[] = [];
    if (userId && userRole !== 'ADMIN') {
      const memberships = unwrap(
        await supabase.from('GroupMember').select('groupId').eq('userId', userId)
      ) || [];
      userGroupIds = memberships.map((m: any) => m.groupId);
    }

    const activities = unwrap(
      await supabase
        .from('Activity')
        .select(`
          *,
          organizer:User!organizerId(name),
          group:Group(id, name),
          registrations:Registration(id, userId, status),
          participations:Participation(userId, status, totalHours)
        `)
        .order('date', { ascending: true })
    ) || [];

    const visible = activities.filter((a: any) => {
      if (userRole === 'ADMIN') return true;
      if (!a.groupId) return true;
      return userId ? userGroupIds.includes(a.groupId) : false;
    });

    const formatted = visible.map((a: any) => {
      const { participations, registrations, ...rest } = a;
      const myPart = userId ? (participations || []).find((p: any) => p.userId === userId) : null;
      const myReg = userId ? (registrations || []).find((r: any) => r.userId === userId) : null;
      return {
        ...rest,
        _count: { registrations: registrations?.length || 0 },
        myParticipationStatus: myPart?.status || null,
        myRegistrationStatus: myReg?.status || null,
        myLoggedHours: myPart?.totalHours ?? null
      };
    });

    res.json(formatted);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Single Activity (Community Privacy Enforcement)
router.get('/:id', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const activity = unwrap(
      await supabase
        .from('Activity')
        .select(`
          *,
          organizer:User!organizerId(name),
          group:Group(id, name),
          registrations:Registration(id)
        `)
        .eq('id', id)
        .maybeSingle()
    );
    if (!activity) return res.status(404).json({ error: 'Activity not found' });

    if (activity.groupId && userRole !== 'ADMIN') {
      const isMember = userId
        ? unwrap(
            await supabase
              .from('GroupMember')
              .select('id')
              .eq('groupId', activity.groupId)
              .eq('userId', userId)
              .maybeSingle()
          )
        : null;
      if (!isMember) {
        return res.status(403).json({
          restricted: true,
          error: `Exclusive to members of community: ${activity.group?.name}`,
          groupId: activity.groupId,
          groupName: activity.group?.name
        });
      }
    }

    const { registrations, ...rest } = activity;
    res.json({
      ...rest,
      _count: { registrations: registrations?.length || 0 }
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Create Activity (Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = createActivitySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid activity data' });
    }
    const data = parsed.data;
    const activity = unwrap(
      await supabase
        .from('Activity')
        .insert({
          title: data.title,
          description: data.description,
          category: data.category || 'COMMUNITY',
          date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
          startTime: data.startTime || '09:00',
          endTime: data.endTime || '13:00',
          location: data.location || 'Community Center',
          capacity: data.capacity || 30,
          status: data.status || 'PUBLISHED',
          organizerId: req.user?.id as string,
          groupId: data.groupId && data.groupId !== 'NONE' ? data.groupId : null,
          checkInCode: (data.checkInCode || 'SERVE26').toUpperCase(),
          objectives: data.objectives || null,
          requirements: data.requirements || null
        })
        .select()
        .single()
    );
    res.status(201).json(activity);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Status Update (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid activity status' });

    const activity = unwrap(
      await supabase
        .from('Activity')
        .update({ status: parsed.data.status, updatedAt: new Date().toISOString() })
        .eq('id', req.params.id as string)
        .select()
        .single()
    );
    if (parsed.data.status === 'COMPLETED') {
      unwrap(
        await supabase
          .from('Registration')
          .update({ status: 'COMPLETED', updatedAt: new Date().toISOString() })
          .eq('activityId', activity.id)
          .eq('status', 'APPROVED')
      );
    }
    res.json(activity);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Register for Activity
router.post('/:id/register', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const activityId = req.params.id as string;
    const userId = req.user?.id as string;
    if (req.user?.role === 'ADMIN') return res.status(403).json({ error: 'Admins cannot register as volunteers' });

    const activity = unwrap(
      await supabase
        .from('Activity')
        .select('*, group:Group(id, name)')
        .eq('id', activityId)
        .maybeSingle()
    );
    if (!activity) return res.status(404).json({ error: 'Activity not found' });
    if (activity.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'Registrations are closed for this activity' });
    }

    if (activity.groupId) {
      const isMember = unwrap(
        await supabase
          .from('GroupMember')
          .select('id')
          .eq('groupId', activity.groupId)
          .eq('userId', userId)
          .maybeSingle()
      );
      if (!isMember) return res.status(403).json({ error: `You must join ${activity.group?.name} first` });
    }

    const existing = unwrap(
      await supabase
        .from('Registration')
        .select('*')
        .eq('userId', userId)
        .eq('activityId', activityId)
        .maybeSingle()
    );

    if (existing) {
      return res.status(201).json(existing);
    }

    const regCount = unwrapCount(
      await supabase.from('Registration').select('*', { count: 'exact', head: true }).eq('activityId', activityId)
    );
    if (regCount >= activity.capacity) {
      return res.status(400).json({ error: 'Activity capacity is full' });
    }

    const reg = unwrap(
      await supabase
        .from('Registration')
        .insert({ userId, activityId, status: 'PENDING' })
        .select()
        .single()
    );
    res.status(201).json(reg);
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
