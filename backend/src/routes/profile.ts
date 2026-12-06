

import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/profile — Get current user's profile
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        city: true,
        organization: true,
        bio: true,
        profileImage: true,
        globalRole: true,
        createdAt: true,
        _count: {
          select: {
            registrations: true,
            certificates: true,
          }
        },
        certificates: {
          select: {
            hours: true
          }
        }
      }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const totalHours = user.certificates?.reduce((sum, c) => sum + (c.hours || 0), 0) || 0;

    res.json({
      ...user,
      role: user.globalRole,
      totalHours
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/profile — Update current user's profile
router.put('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { name, phone, city, organization, bio } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(city !== undefined && { city }),
        ...(organization !== undefined && { organization }),
        ...(bio !== undefined && { bio }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        city: true,
        organization: true,
        bio: true,
        profileImage: true,
        globalRole: true,
        createdAt: true,
      }
    });

    res.json({
      ...updatedUser,
      role: updatedUser.globalRole,
      message: 'Profile updated successfully'
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
