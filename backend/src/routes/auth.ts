import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import supabase, { unwrap } from '../utils/supabase';

const router = express.Router();

function buildAuthResponse(user: { id: string; name: string; email: string; globalRole: string }) {
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.globalRole },
    process.env.JWT_SECRET || 'secret_token_demo_12345',
    { expiresIn: '7d' }
  );
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.globalRole } };
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, city, organization, bio } = req.body;
    const existing = unwrap(await supabase.from('User').select('id').eq('email', email).maybeSingle());
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = unwrap(
      await supabase
        .from('User')
        .insert({ email, passwordHash, name, phone: phone || null, city: city || null, organization: organization || null, bio: bio || null })
        .select('id, name, email, globalRole')
        .single()
    );

    res.json(buildAuthResponse(user));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = unwrap(await supabase.from('User').select('*').eq('email', email).maybeSingle());
    if (!user) return res.status(400).json({ error: 'User not found' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Invalid password' });

    res.json(buildAuthResponse(user));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
