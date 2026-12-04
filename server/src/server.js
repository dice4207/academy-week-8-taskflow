import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import auth from './routes/authRoutes.js';
import { requireAuth } from './middleware/authMiddleware.js';
import User from './models/User.js';
import { connectDatabase } from './config/db.js';
import tasks from './routes/taskRoutes.js';
import { handleError } from './middleware/handleError.js';

const clientOrigin = process.env.CLIENT_URL;
if (!clientOrigin || new URL(clientOrigin).origin !== clientOrigin || !/^https?:\/\//.test(clientOrigin)) {
  throw new Error('Set CLIENT_URL to the frontend origin without a trailing slash.');
}
const app = express();
// Render routes requests through a proxy. Set TRUST_PROXY=1 only for that topology.
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/tasks', requireAuth, tasks);
app.use(handleError);

export default app;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await connectDatabase();
    await User.init();
  } catch (error) {
    console.error('MongoDB connection failed:', error.name);
    process.exit(1);
  }
  const port = Number(process.env.PORT || 5000);
  app.listen(port, '0.0.0.0', () => console.log('TaskFlow API on port ' + port));
}
