import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { authConfig } from '../config/auth.js';

const router = Router();
router.use(rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many attempts. Try again later.' } }));

function credentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (password.length < 10 || Buffer.byteLength(password) > 72) return null;
  return { email, password };
}
function session(user) {
  const token = jwt.sign({}, authConfig.secret, {
    algorithm: 'HS256', subject: user.id, expiresIn: '1h',
    issuer: authConfig.issuer, audience: authConfig.audience,
  });
  return { token, user: { id: user.id, email: user.email } };
}
router.post('/signup', async (req, res) => {
  const input = credentials(req.body);
  if (!input) return res.status(400).json({ error: 'Enter a valid email and a password of at least 10 characters (max 72 bytes).' });
  try {
    const user = await User.create({ email: input.email, passwordHash: await bcrypt.hash(input.password, 12) });
    res.status(201).json(session(user));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'Use another email or sign in.' });
    throw error;
  }
});
router.post('/login', async (req, res) => {
  const input = credentials(req.body);
  const user = input && await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user || !await bcrypt.compare(input.password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  res.json(session(user));
});
export default router;
