import express from 'express';
import supabase, { unwrap, unwrapCount } from '../utils/supabase';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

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
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
