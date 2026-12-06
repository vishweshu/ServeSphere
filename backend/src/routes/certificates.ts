

import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, AuthRequest, requireAdmin } from '../middleware/auth';

const router = express.Router();

const genCertId = () => `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

const calcHours = (start?: string, end?: string): number => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number), [eh, em] = end.split(':').map(Number);
  if (isNaN(sh) || isNaN(eh)) return 0;
  const diff = (eh + (em || 0) / 60) - (sh + (sm || 0) / 60);
  return diff > 0 ? parseFloat(diff.toFixed(1)) : 0;
};

const certInclude = {
  activity: { include: { organizer: { select: { name: true, organization: true } } } },
  user: { select: { id: true, name: true, email: true } }
};

// 1. Volunteer requests certificate
router.post('/request', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id, { activityId, feedback, notes, hours, noTime } = req.body;
    if (!userId || !activityId) return res.status(400).json({ error: 'Missing activity ID or unauthorized' });

    const [user, activity, reg, part, existing] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.activity.findUnique({ where: { id: activityId } }),
      prisma.registration.findUnique({ where: { userId_activityId: { userId, activityId } } }),
      prisma.participation.findUnique({ where: { userId_activityId: { userId, activityId } } }),
      prisma.certificate.findUnique({ where: { userId_activityId: { userId, activityId } } })
    ]);

    if (!user || !activity) return res.status(404).json({ error: 'User or activity not found' });
    if (!reg || (reg.status !== 'APPROVED' && reg.status !== 'COMPLETED')) {
      return res.status(400).json({ error: 'Only approved or completed participants can request a certificate.' });
    }
    let finalHours = 0;
    if (noTime === true) {
      finalHours = 0;
    } else if (hours !== undefined && hours !== null && !isNaN(Number(hours))) {
      finalHours = Math.max(0, parseFloat(Number(hours).toFixed(1)));
    } else if (part?.totalHours && part.totalHours > 0) {
      finalHours = parseFloat(part.totalHours.toFixed(1));
    } else if (part?.checkInTime && part?.checkOutTime) {
      const elapsed = (new Date(part.checkOutTime).getTime() - new Date(part.checkInTime).getTime()) / 3600000;
      finalHours = Math.max(0, parseFloat(elapsed.toFixed(1)));
    } else {
      finalHours = calcHours(activity.startTime, activity.endTime);
    }

    if (existing) {
      if (existing.status === 'ISSUED') {
        return res.status(200).json({ message: 'This certificate has already been officially issued by the administrator.', certificate: existing });
      }
      const updated = await prisma.certificate.update({
        where: { id: existing.id },
        data: {
          status: 'PENDING',
          hours: finalHours,
          feedback: feedback !== undefined ? feedback : existing.feedback,
          notes: notes !== undefined ? notes : existing.notes
        },
        include: certInclude
      });
      return res.status(200).json({ message: 'Certificate request updated! Awaiting administrator review and issuance.', certificate: updated });
    }

    const certificateId = genCertId();
    const certificate = await prisma.certificate.create({
      data: {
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
      },
      include: certInclude
    });

    // Notify Administrators of pending request
    const admins = await prisma.user.findMany({ where: { globalRole: 'ADMIN' } });
    for (const a of admins) {
      await prisma.notification.create({
        data: {
          userId: a.id,
          title: 'New Certificate Request 🎓',
          message: `${user.name} submitted a certificate request for "${activity.title}".`,
          link: '/admin/certificates'
        }
      });
    }

    // Notify Volunteer
    await prisma.notification.create({
      data: {
        userId,
        title: 'Certificate Request Submitted 📋',
        message: `Your certificate request for "${activity.title}" has been submitted. The administrator will review and officially issue it.`,
        link: '/my-certificates'
      }
    });

    res.status(201).json({
      message: 'Certificate request submitted! You will receive your official certificate once the administrator reviews and issues it.',
      certificate
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Volunteer's certificates
router.get('/my-certificates', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { userId: req.user?.id },
      include: certInclude,
      orderBy: { createdAt: 'desc' }
    });
    res.json(certificates);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Public Verification Endpoint (Only ISSUED certificates are valid)
router.get('/verify/:certificateId', async (req, res) => {
  try {
    const cid = req.params.certificateId as string;
    const cert = await prisma.certificate.findFirst({
      where: { OR: [{ certificateId: cid }, { id: cid }] },
      include: certInclude
    });
    if (!cert) return res.status(404).json({ valid: false, message: 'Certificate not found' });
    if (cert.status !== 'ISSUED') {
      return res.status(400).json({ valid: false, message: 'This certificate has not yet been officially issued by an administrator.' });
    }

    res.json({
      valid: true,
      certificate: {
        id: cert.id, certificateId: cert.certificateId,
        recipientName: cert.recipientName || cert.user.name,
        activityTitle: cert.activityTitle || cert.activity.title,
        category: cert.activity.category, location: cert.activity.location,
        hours: cert.hours, issueDate: cert.issueDate, status: cert.status,
        activityDate: cert.activity.date,
        organizer: cert.activity.organizer?.name || 'ServeSphere Authority',
        organization: cert.activity.organizer?.organization || 'ServeSphere Foundation'
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Get certificate by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    const cert = await prisma.certificate.findFirst({
      where: { OR: [{ id }, { certificateId: id }] },
      include: certInclude
    });
    if (!cert) return res.status(404).json({ error: 'Certificate not found' });
    if (req.user?.role !== 'ADMIN' && cert.userId !== req.user?.id) return res.status(403).json({ error: 'Access denied' });
    res.json(cert);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Admin: List all certificates
router.get('/admin/all', authenticateToken, requireAdmin, async (_req, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
      include: {
        activity: { select: { id: true, title: true, category: true, date: true, startTime: true, endTime: true } },
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(certificates);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Admin: Update status
router.put('/admin/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id as string, { status, hours, rejectionReason } = req.body;
    const cert = await prisma.certificate.findUnique({ where: { id }, include: { activity: true } });
    if (!cert) return res.status(404).json({ error: 'Certificate not found' });

    const updated = await prisma.certificate.update({
      where: { id },
      data: {
        status,
        hours: hours !== undefined ? Math.max(0, parseFloat(Number(hours).toFixed(1))) : cert.hours,
        rejectionReason: rejectionReason || null,
        issueDate: status === 'ISSUED' ? new Date() : cert.issueDate
      },
      include: certInclude
    });

    await prisma.notification.create({
      data: {
        userId: cert.userId,
        title: status === 'ISSUED' ? 'Certificate Approved! 🎓' : 'Certificate Status Update',
        message: `Your certificate for "${cert.activity.title}" status is now ${status}.`,
        link: `/certificates/${updated.certificateId}`
      }
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Admin: Direct issue
router.post('/admin/direct-issue', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { userId, activityId, hours, notes, noTime } = req.body;
    if (!userId || !activityId) return res.status(400).json({ error: 'User and Activity ID required' });

    const [user, activity, part, existing] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.activity.findUnique({ where: { id: activityId } }),
      prisma.participation.findUnique({ where: { userId_activityId: { userId, activityId } } }),
      prisma.certificate.findUnique({ where: { userId_activityId: { userId, activityId } } })
    ]);
    if (!user || !activity) return res.status(404).json({ error: 'User or Activity not found' });

    let finalHours = 0;
    if (noTime === true) {
      finalHours = 0;
    } else if (hours !== undefined && hours !== null && !isNaN(Number(hours))) {
      finalHours = Math.max(0, parseFloat(Number(hours).toFixed(1)));
    } else if (part?.totalHours && part.totalHours > 0) {
      finalHours = parseFloat(part.totalHours.toFixed(1));
    } else {
      finalHours = calcHours(activity.startTime, activity.endTime);
    }

    const certificateId = existing?.certificateId || genCertId();
    const certificate = await prisma.certificate.upsert({
      where: { userId_activityId: { userId, activityId } },
      update: {
        status: 'ISSUED',
        hours: finalHours,
        participationId: part?.id || null,
        notes: notes || null,
        issueDate: new Date(),
        recipientName: user.name,
        activityTitle: activity.title
      },
      create: {
        certificateId,
        userId,
        activityId,
        participationId: part?.id || null,
        status: 'ISSUED',
        hours: finalHours,
        recipientName: user.name,
        activityTitle: activity.title,
        notes: notes || null,
        qrCodeUrl: `/verify/${certificateId}`
      },
      include: certInclude
    });

    await prisma.notification.create({
      data: {
        userId, title: 'Certificate Awarded! 🎓',
        message: `You have been awarded a certificate for completing "${activity.title}".`,
        link: `/certificates/${certificate.certificateId}`
      }
    });

    res.json({ message: 'Certificate issued successfully', certificate });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
