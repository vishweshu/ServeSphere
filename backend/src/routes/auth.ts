import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import supabase, { unwrap } from '../utils/supabase';
import { getJwtSecret } from '../middleware/auth';
import { sendServerError } from '../utils/http';

const router = express.Router();

const registerSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(128),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(80).optional(),
  organization: z.string().trim().max(150).optional(),
  bio: z.string().trim().max(500).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128)
});

function buildAuthResponse(user: { id: string; name: string; email: string; globalRole: string }) {
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.globalRole },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.globalRole } };
}

router.post('/register', async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    }

    const email = parsed.data.email.toLowerCase();
    const { password, name, phone, city, organization, bio } = parsed.data;
    const existing = unwrap(await supabase.from('User').select('id').eq('email', email).maybeSingle());
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = unwrap(
      await supabase
        .from('User')
        .insert({
          email,
          passwordHash,
          name,
          phone: phone || null,
          city: city || null,
          organization: organization || null,
          bio: bio || null,
          globalRole: 'VOLUNTEER'
        })
        .select('id, name, email, globalRole')
        .single()
    );

    res.json(buildAuthResponse(user));
  } catch (err) {
    return sendServerError(res, err);
  }
});

router.post('/login', async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid email and password are required' });
    }

    const email = parsed.data.email.toLowerCase();
    const user = unwrap(await supabase.from('User').select('*').eq('email', email).maybeSingle());
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    res.json(buildAuthResponse(user));
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
