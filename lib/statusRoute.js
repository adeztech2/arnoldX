import crypto from 'crypto';
import { getLogs } from './logBuffer.js';

const hash = (v) => crypto.createHash('sha256').update(String(v)).digest();

export function statusRoute(app) {
  app.get('/api/logs', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const key = process.env.STATUS_KEY;
    if (!key) return res.status(503).json({ error: 'Set STATUS_KEY in Render first' });
    if (!crypto.timingSafeEqual(hash(key), hash(req.get('x-key') || ''))) return res.status(403).json({ error: 'Wrong key' });
    res.json({
      connected: !!global._toxicCurrentClient?.user,
      uptime: Math.floor(process.uptime()),
      memory: Math.round(process.memoryUsage().rss / 1048576),
      logs: getLogs()
    });
  });
}
