

import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, city, organization, bio } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        phone,
        city,
        organization,
        bio,
      },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.globalRole },
      process.env.JWT_SECRET || 'secret_token_demo_12345',
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.globalRole } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.globalRole },
      process.env.JWT_SECRET || 'secret_token_demo_12345',
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.globalRole } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
