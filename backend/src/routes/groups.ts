import express from 'express';
import { z } from 'zod';
import supabase, { unwrap } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin, optionalAuthenticateToken } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const createGroupSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000).optional(),
  category: z.string().trim().max(80).optional(),
  isPrivate: z.boolean().optional(),
  joinCode: z.string().trim().min(3).max(12).optional()
});

// List Communities
router.get('/', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const groups = unwrap(
      await supabase
        .from('Group')
        .select('*, creator:User!creatorId(id, name), members:GroupMember(userId), activities:Activity(id)')
        .order('createdAt', { ascending: false })
    ) || [];

    const result = groups.map((g: any) => {
      const isMember = userId ? (g.members || []).some((m: any) => m.userId === userId) : false;
      const isAdmin = req.user?.role === 'ADMIN' || g.creatorId === userId;
      return {
        id: g.id,
        name: g.name,
        description: g.description,
        category: g.category,
        isPrivate: Boolean(g.isPrivate),
        joinCode: (isMember || isAdmin) ? g.joinCode : undefined,
        creator: g.creator,
        memberCount: g.members?.length || 0,
        activityCount: g.activities?.length || 0,
        isMember
      };
    });

    res.json(result);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// My Communities
router.get('/my-groups', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const memberships = unwrap(
      await supabase
        .from('GroupMember')
        .select('*, group:Group(*, creator:User!creatorId(name), members:GroupMember(id), activities:Activity(id))')
        .eq('userId', req.user?.id as string)
    ) || [];

    res.json(
      memberships.map((m: any) => ({
        ...m.group,
        memberCount: m.group?.members?.length || 0,
        activityCount: m.group?.activities?.length || 0
      }))
    );
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Single Community
router.get('/:id', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;
    const group = unwrap(
      await supabase
        .from('Group')
        .select(`
          *,
          creator:User!creatorId(id, name, email),
          members:GroupMember(*, user:User(id, name, email)),
          activities:Activity(*)
        `)
        .eq('id', id)
        .maybeSingle()
    );
    if (!group) return res.status(404).json({ error: 'Community not found' });

    const isMember = userId ? (group.members || []).some((m: any) => m.userId === userId) : false;
    const isAdmin = req.user?.role === 'ADMIN' || group.creatorId === userId;

    const safeCreator = group.creator
      ? { id: group.creator.id, name: group.creator.name, ...(isAdmin ? { email: group.creator.email } : {}) }
      : null;

    const safeMembers = (isMember || isAdmin)
      ? (group.members || []).map((m: any) => ({
          ...m,
          user: m.user ? { id: m.user.id, name: m.user.name, ...(isAdmin ? { email: m.user.email } : {}) } : null
        }))
      : [];

    res.json({
      ...group,
      creator: safeCreator,
      members: safeMembers,
      joinCode: (isMember || isAdmin) ? group.joinCode : undefined,
      isMember,
      isAdminUser: isAdmin,
      memberCount: group.members?.length || 0,
      activityCount: group.activities?.length || 0,
      activities: (isMember || isAdmin) ? (group.activities || []) : []
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Create Community (Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = createGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid community data' });
    }
    const { name, description, category, isPrivate } = parsed.data;
    const creatorId = req.user?.id as string;
    const joinCode = (parsed.data.joinCode || Math.random().toString(36).substring(2, 8)).toUpperCase();

    const group = unwrap(
      await supabase
        .from('Group')
        .insert({
          name,
          description: description || null,
          category: category || 'General',
          isPrivate: isPrivate !== undefined ? Boolean(isPrivate) : true,
          joinCode,
          creatorId
        })
        .select()
        .single()
    );

    unwrap(
      await supabase.from('GroupMember').insert({
        groupId: group.id,
        userId: creatorId,
        role: 'ADMIN',
        status: 'ACTIVE'
      })
    );

    res.status(201).json(group);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Join Community (Volunteer - must provide valid joinCode)
router.post('/join', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const { groupId, joinCode } = req.body;

    if (!joinCode || typeof joinCode !== 'string' || !joinCode.trim()) {
      return res.status(400).json({ error: 'You must enter the community join key to join this community.' });
    }

    const trimmedCode = joinCode.trim().toUpperCase();

    const groupQuery = groupId
      ? supabase.from('Group').select('*').eq('id', groupId).maybeSingle()
      : supabase.from('Group').select('*').eq('joinCode', trimmedCode).maybeSingle();

    const group = unwrap(await groupQuery);

    if (!group) {
      return res.status(404).json({ error: 'Community not found with the specified identifier or key.' });
    }

    if (!group.joinCode || group.joinCode.trim().toUpperCase() !== trimmedCode) {
      return res.status(400).json({ error: 'Invalid community join key. Please verify the key provided by the community lead.' });
    }

    unwrap(
      await supabase
        .from('GroupMember')
        .upsert(
          { groupId: group.id, userId, role: 'MEMBER', status: 'ACTIVE' },
          { onConflict: 'groupId,userId', ignoreDuplicates: true }
        )
    );

    res.json({ message: `Successfully joined ${group.name}!`, group });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// Leave Community
router.post('/:id/leave', authenticateToken, async (req: AuthRequest, res) => {
  try {
    unwrap(
      await supabase
        .from('GroupMember')
        .delete()
        .eq('groupId', req.params.id as string)
        .eq('userId', req.user?.id as string)
    );
    res.json({ message: 'Left community successfully' });
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
