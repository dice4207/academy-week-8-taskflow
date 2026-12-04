import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { authConfig } from '../config/auth.js';

export function requireAuth(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' });
  try {
    const claims = jwt.verify(token, authConfig.secret, {
      algorithms: ['HS256'], issuer: authConfig.issuer, audience: authConfig.audience,
    });
    if (!mongoose.isObjectIdOrHexString(claims.sub)) throw new Error('Invalid subject');
    req.userId = claims.sub;
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Sign in again.' });
  }
  next();
}
