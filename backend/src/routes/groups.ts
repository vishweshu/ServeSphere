

import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest, requireAdmin, optionalAuthenticateToken } from '../middleware/auth';

const router = express.Router();

// List Groups
router.get('/', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const groups = await prisma.group.findMany({
      include: { creator: { select: { id: true, name: true } }, members: true, _count: { select: { members: true, activities: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const result = groups.map(g => {
      const isMember = userId ? g.members.some(m => m.userId === userId) : false;
      const isAdmin = req.user?.role === 'ADMIN' || g.creatorId === userId;
      return {
        id: g.id,
        name: g.name,
        description: g.description,
        category: g.category,
        joinCode: (isMember || isAdmin) ? g.joinCode : undefined,
        creator: g.creator,
        memberCount: g._count.members,
        activityCount: g._count.activities,
        isMember
      };
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// My Groups
router.get('/my-groups', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const memberships = await prisma.groupMember.findMany({
      where: { userId: req.user?.id },
      include: { group: { include: { creator: { select: { name: true } }, _count: { select: { members: true, activities: true } } } } }
    });
    res.json(memberships.map(m => ({ ...m.group, memberCount: m.group._count.members, activityCount: m.group._count.activities })));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Single Group
router.get('/:id', optionalAuthenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.id;
    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        activities: true,
        _count: { select: { members: true, activities: true } }
      }
    });
    if (!group) return res.status(404).json({ error: 'Community not found' });

    const isMember = userId ? group.members.some(m => m.userId === userId) : false;
    const isAdmin = req.user?.role === 'ADMIN' || group.creatorId === userId;

    res.json({
      ...group,
      joinCode: (isMember || isAdmin) ? group.joinCode : undefined,
      isMember,
      isAdminUser: isAdmin,
      memberCount: group._count.members,
      activityCount: group._count.activities,
      activities: (isMember || isAdmin) ? group.activities : []
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Group (Admin)
router.post('/', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, description, category } = req.body;
    const creatorId = req.user?.id as string;
    const joinCode = (req.body.joinCode || Math.random().toString(36).substring(2, 8)).toUpperCase();

    const group = await prisma.group.create({
      data: {
        name,
        description,
        category: category || 'General',
        joinCode,
        creatorId,
        members: { create: { userId: creatorId, role: 'ADMIN' } }
      }
    });
    res.status(201).json(group);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Join Group (Volunteer - must provide valid joinCode)
router.post('/join', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id as string;
    const { groupId, joinCode } = req.body;

    if (!joinCode || typeof joinCode !== 'string' || !joinCode.trim()) {
      return res.status(400).json({ error: 'You must enter the community join key to join this community.' });
    }

    const trimmedCode = joinCode.trim().toUpperCase();

    const group = groupId 
      ? await prisma.group.findUnique({ where: { id: groupId } })
      : await prisma.group.findUnique({ where: { joinCode: trimmedCode } });

    if (!group) {
      return res.status(404).json({ error: 'Community not found with the specified identifier or key.' });
    }

    if (!group.joinCode || group.joinCode.trim().toUpperCase() !== trimmedCode) {
      return res.status(400).json({ error: 'Invalid community join key. Please verify the key provided by the community lead.' });
    }

    await prisma.groupMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId } },
      update: {},
      create: { groupId: group.id, userId, role: 'MEMBER' }
    });

    res.json({ message: `Successfully joined ${group.name}!`, group });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Leave Group
router.post('/:id/leave', authenticateToken, async (req: AuthRequest, res) => {
  try {
    await prisma.groupMember.deleteMany({
      where: { groupId: req.params.id as string, userId: req.user?.id }
    });
    res.json({ message: 'Left community successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
