import express from 'express';
import { z } from 'zod';
import supabase, { unwrap } from '../utils/supabase';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const certStatusSchema = z.object({
  status: z.enum(['PENDING', 'ISSUED', 'REJECTED']),
  hours: z.coerce.number().min(0).max(500).optional(),
  rejectionReason: z.string().trim().max(500).optional().nullable()
});

const genCertId = () => `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

const calcHours = (start?: string, end?: string): number => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number), [eh, em] = end.split(':').map(Number);
  if (isNaN(sh) || isNaN(eh)) return 0;
  const diff = (eh + (em || 0) / 60) - (sh + (sm || 0) / 60);
  return diff > 0 ? parseFloat(diff.toFixed(1)) : 0;
};

function resolveCertHours(
  { noTime, hours, isAdmin }: { noTime?: boolean; hours?: any; isAdmin?: boolean },
  part: any,
  activity: any
): number {
  if (noTime === true) return 0;
  if (isAdmin && hours !== undefined && hours !== null && !isNaN(Number(hours))) {
    return Math.max(0, parseFloat(Number(hours).toFixed(1)));
  }
  if (part?.totalHours && part.totalHours > 0) return parseFloat(part.totalHours.toFixed(1));
  if (part?.checkInTime && part?.checkOutTime) {
    const elapsed = (new Date(part.checkOutTime).getTime() - new Date(part.checkInTime).getTime()) / 3600000;
    return Math.max(0, parseFloat(elapsed.toFixed(1)));
  }
  return calcHours(activity.startTime, activity.endTime);
}

const certSelect = `
  *,
  activity:Activity(*, organizer:User!organizerId(name, organization)),
  user:User(id, name, email)
`;

// 1. Volunteer requests certificate
router.post('/request', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id, { activityId, feedback, notes, hours, noTime } = req.body;
    if (!userId || !activityId) return res.status(400).json({ error: 'Missing activity ID or unauthorized' });

    const [userRes, actRes, regRes, partRes, existingRes] = await Promise.all([
      supabase.from('User').select('*').eq('id', userId).maybeSingle(),
      supabase.from('Activity').select('*').eq('id', activityId).maybeSingle(),
      supabase.from('Registration').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Participation').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Certificate').select(certSelect).eq('userId', userId).eq('activityId', activityId).maybeSingle()
    ]);

    const user = unwrap(userRes);
    const activity = unwrap(actRes);
    const reg = unwrap(regRes);
    const part = unwrap(partRes);
    const existing = unwrap(existingRes);

    if (!user || !activity) return res.status(404).json({ error: 'User or activity not found' });
    if (!reg || (reg.status !== 'APPROVED' && reg.status !== 'COMPLETED')) {
      return res.status(400).json({ error: 'Only approved or completed participants can request a certificate.' });
    }

    const finalHours = resolveCertHours({ noTime, isAdmin: req.user?.role === 'ADMIN', hours }, part, activity);

    if (existing) {
      if (existing.status === 'ISSUED') {
        return res.status(200).json({ message: 'This certificate has already been officially issued by the administrator.', certificate: existing });
      }
      const updated = unwrap(
        await supabase
          .from('Certificate')
          .update({
            status: 'PENDING',
            hours: finalHours,
            feedback: feedback !== undefined ? feedback : existing.feedback,
            notes: notes !== undefined ? notes : existing.notes,
            updatedAt: new Date().toISOString()
          })
          .eq('id', existing.id)
          .select(certSelect)
          .single()
      );
      return res.status(200).json({ message: 'Certificate request updated! Awaiting administrator review and issuance.', certificate: updated });
    }

    const certificateId = genCertId();
    const certificate = unwrap(
      await supabase
        .from('Certificate')
        .insert({
          certificateId,
          userId,
          activityId,
          participationId: part?.id || null,
          status: 'PENDING',
          hours: finalHours,
          recipientName: user.name,
          activityTitle: activity.title,
          feedback: feedback || null,
          notes: notes || null,
          qrCodeUrl: `/verify/${certificateId}`
        })
        .select(certSelect)
        .single()
    );

    const admins = unwrap(
      await supabase.from('User').select('id').eq('globalRole', 'ADMIN')
    ) || [];

    const notifications = [
      ...admins.map((a: any) => ({
        userId: a.id,
        title: 'New Certificate Request 🎓',
        message: `${user.name} submitted a certificate request for "${activity.title}".`,
        link: '/admin/certificates'
      })),
      {
        userId,
        title: 'Certificate Request Submitted 📋',
        message: `Your certificate request for "${activity.title}" has been submitted. The administrator will review and officially issue it.`,
        link: '/my-certificates'
      }
    ];
    unwrap(await supabase.from('Notification').insert(notifications));

    res.status(201).json({
      message: 'Certificate request submitted! You will receive your official certificate once the administrator reviews and issues it.',
      certificate
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 2. Volunteer's certificates
router.get('/my-certificates', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const certificates = unwrap(
      await supabase
        .from('Certificate')
        .select(certSelect)
        .eq('userId', req.user?.id as string)
        .order('createdAt', { ascending: false })
    ) || [];
    res.json(certificates);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 3. Public Verification Endpoint (Only ISSUED certificates are valid)
router.get('/verify/:certificateId', async (req, res) => {
  try {
    const cid = req.params.certificateId as string;
    const cert = unwrap(
      await supabase
        .from('Certificate')
        .select(certSelect)
        .or(`certificateId.eq.${cid},id.eq.${cid}`)
        .limit(1)
        .maybeSingle()
    );
    if (!cert) return res.status(404).json({ valid: false, message: 'Certificate not found' });
    if (cert.status !== 'ISSUED') {
      return res.status(400).json({ valid: false, message: 'This certificate has not yet been officially issued by an administrator.' });
    }

    res.json({
      valid: true,
      certificate: {
        id: cert.id,
        certificateId: cert.certificateId,
        recipientName: cert.recipientName || cert.user?.name,
        activityTitle: cert.activityTitle || cert.activity?.title,
        category: cert.activity?.category,
        location: cert.activity?.location,
        hours: cert.hours,
        issueDate: cert.issueDate,
        status: cert.status,
        activityDate: cert.activity?.date,
        organizer: cert.activity?.organizer?.name || 'ServeSphere Authority',
        organization: cert.activity?.organizer?.organization || 'ServeSphere Foundation'
      }
    });
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 4. Admin: List all certificates (placed before /:id so 'admin' route isn't shadowed)
router.get('/admin/all', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const certificates = unwrap(
      await supabase
        .from('Certificate')
        .select(`
          *,
          activity:Activity(id, title, category, date, startTime, endTime),
          user:User(id, name, email)
        `)
        .order('createdAt', { ascending: false })
    ) || [];
    res.json(certificates);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 5. Get certificate by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const cert = unwrap(
      await supabase
        .from('Certificate')
        .select(certSelect)
        .or(`id.eq.${id},certificateId.eq.${id}`)
        .limit(1)
        .maybeSingle()
    );
    if (!cert) return res.status(404).json({ error: 'Certificate not found' });
    if (req.user?.role !== 'ADMIN' && cert.userId !== req.user?.id) return res.status(403).json({ error: 'Access denied' });
    res.json(cert);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 6. Admin: Update status
router.put('/admin/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const parsed = certStatusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid certificate update payload' });

    const id = req.params.id as string;
    const { status, hours, rejectionReason } = parsed.data;
    const cert = unwrap(
      await supabase
        .from('Certificate')
        .select('*, activity:Activity(title)')
        .eq('id', id)
        .maybeSingle()
    );
    if (!cert) return res.status(404).json({ error: 'Certificate not found' });

    const updated = unwrap(
      await supabase
        .from('Certificate')
        .update({
          status,
          hours: hours !== undefined ? Math.max(0, parseFloat(Number(hours).toFixed(1))) : cert.hours,
          rejectionReason: rejectionReason || null,
          issueDate: status === 'ISSUED' ? new Date().toISOString() : cert.issueDate,
          updatedAt: new Date().toISOString()
        })
        .eq('id', id)
        .select(certSelect)
        .single()
    );

    unwrap(
      await supabase.from('Notification').insert({
        userId: cert.userId,
        title: status === 'ISSUED' ? 'Certificate Approved! 🎓' : 'Certificate Status Update',
        message: `Your certificate for "${cert.activity?.title}" status is now ${status}.`,
        link: `/certificates/${updated.certificateId}`
      })
    );

    res.json(updated);
  } catch (err) {
    return sendServerError(res, err);
  }
});

// 7. Admin: Direct issue
router.post('/admin/direct-issue', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userId, activityId, hours, notes, noTime } = req.body;
    if (!userId || !activityId) return res.status(400).json({ error: 'User and Activity ID required' });

    const [userRes, actRes, partRes, existingRes] = await Promise.all([
      supabase.from('User').select('*').eq('id', userId).maybeSingle(),
      supabase.from('Activity').select('*').eq('id', activityId).maybeSingle(),
      supabase.from('Participation').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle(),
      supabase.from('Certificate').select('*').eq('userId', userId).eq('activityId', activityId).maybeSingle()
    ]);

    const user = unwrap(userRes);
    const activity = unwrap(actRes);
    const part = unwrap(partRes);
    const existing = unwrap(existingRes);

    if (!user || !activity) return res.status(404).json({ error: 'User or Activity not found' });

    const finalHours = resolveCertHours({ noTime, isAdmin: true, hours }, part, activity);

    const certificateId = existing?.certificateId || genCertId();
    const certificate = unwrap(
      await supabase
        .from('Certificate')
        .upsert(
          {
            certificateId,
            userId,
            activityId,
            participationId: part?.id || null,
            status: 'ISSUED',
            hours: finalHours,
            recipientName: user.name,
            activityTitle: activity.title,
            notes: notes || null,
            qrCodeUrl: `/verify/${certificateId}`,
            issueDate: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          { onConflict: 'userId,activityId' }
        )
        .select(certSelect)
        .single()
    );

    unwrap(
      await supabase.from('Notification').insert({
        userId,
        title: 'Certificate Awarded! 🎓',
        message: `You have been awarded a certificate for completing "${activity.title}".`,
        link: `/certificates/${certificate.certificateId}`
      })
    );

    res.json({ message: 'Certificate issued successfully', certificate });
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
