import express from 'express';
import { z } from 'zod';
import supabase, { unwrap } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const regStatusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'COMPLETED', 'REJECTED'])
});

// 1. Volunteer: Get all registrations for logged in volunteer
router.get('/my-registrations', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const registrations = unwrap(
      await supabase
        .from('Registration')
        .select(`
          *,
          activity:Activity(
            *,
            organizer:User!organizerId(name, organization),
            group:Group(id, name)
          )
        `)
        .eq('userId', userId)
        .order('createdAt', { ascending: false })
    );

    res.json(registrations || []);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 2. Admin: Get all registrations
router.get('/', authenticateToken, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const registrations = unwrap(
      await supabase
        .from('Registration')
        .select(`
          *,
          user:User(id, name, email, phone),
          activity:Activity(id, title, category, date, startTime, endTime, location)
        `)
        .order('createdAt', { ascending: false })
    );

    res.json(registrations || []);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 3. Admin: Update registration status
router.put('/:id/status', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const parsed = regStatusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid registration status' });

    const id = req.params.id as string;
    const { status } = parsed.data;

    const registration = unwrap(
      await supabase
        .from('Registration')
        .select('*, activity:Activity(title)')
        .eq('id', id)
        .maybeSingle()
    );

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const updated = unwrap(
      await supabase
        .from('Registration')
        .update({ status, updatedAt: new Date().toISOString() })
        .eq('id', id)
        .select('*, user:User(id, name, email), activity:Activity(id, title)')
        .single()
    );

    unwrap(
      await supabase.from('Notification').insert({
        userId: registration.userId,
        title: `Registration ${status === 'APPROVED' ? 'Approved! ✅' : status === 'COMPLETED' ? 'Completed! 🎖️' : 'Updated'}`,
        message: `Your registration for "${registration.activity?.title}" is now marked as ${status}.`,
        link: '/dashboard'
      })
    );

    res.json(updated);
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
