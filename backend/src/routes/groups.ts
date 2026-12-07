import express from 'express';
import supabase, { unwrap } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin, optionalAuthenticateToken } from '../middleware/auth';

const router = express.Router();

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
        joinCode: (isMember || isAdmin) ? g.joinCode : undefined,
        creator: g.creator,
        memberCount: g.members?.length || 0,
        activityCount: g.activities?.length || 0,
        isMember
      };
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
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

    res.json({
      ...group,
      joinCode: (isMember || isAdmin) ? group.joinCode : undefined,
      isMember,
      isAdminUser: isAdmin,
      memberCount: group.members?.length || 0,
      activityCount: group.activities?.length || 0,
      activities: (isMember || isAdmin) ? (group.activities || []) : []
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Community (Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, description, category, isPrivate } = req.body;
    const creatorId = req.user?.id as string;
    const joinCode = (req.body.joinCode || Math.random().toString(36).substring(2, 8)).toUpperCase();

    const group = unwrap(
      await supabase
        .from('Group')
        .insert({
          name,
          description,
          category: category || 'General',
          isPrivate: Boolean(isPrivate),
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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
