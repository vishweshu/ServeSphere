import express from 'express';
import { z } from 'zod';
import supabase, { unwrap, unwrapCount } from '../utils/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(80).optional(),
  organization: z.string().trim().max(150).optional(),
  bio: z.string().trim().max(500).optional()
});

// GET /api/profile — Get current user's profile
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const [userRes, regCountRes, certRes] = await Promise.all([
      supabase
        .from('User')
        .select('id, email, name, phone, city, organization, bio, profileImage, globalRole, createdAt')
        .eq('id', userId)
        .maybeSingle(),
      supabase.from('Registration').select('*', { count: 'exact', head: true }).eq('userId', userId),
      supabase.from('Certificate').select('hours').eq('userId', userId)
    ]);

    const user = unwrap(userRes);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const certificates = unwrap(certRes) || [];
    const totalHours = certificates.reduce((sum, c: any) => sum + (c.hours || 0), 0);

    res.json({
      ...user,
      _count: {
        registrations: unwrapCount(regCountRes),
        certificates: certificates.length
      },
      certificates,
      role: user.globalRole,
      totalHours
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// PUT /api/profile — Update current user's profile
router.put('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' });
    }

    const { name, phone, city, organization, bio } = parsed.data;

    const updatedUser = unwrap(
      await supabase
        .from('User')
        .update({
          ...(name !== undefined && { name }),
          ...(phone !== undefined && { phone }),
          ...(city !== undefined && { city }),
          ...(organization !== undefined && { organization }),
          ...(bio !== undefined && { bio }),
          updatedAt: new Date().toISOString()
        })
        .eq('id', userId)
        .select('id, email, name, phone, city, organization, bio, profileImage, globalRole, createdAt')
        .single()
    );

    res.json({
      ...updatedUser,
      role: updatedUser.globalRole,
      message: 'Profile updated successfully'
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
