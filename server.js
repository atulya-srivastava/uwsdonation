import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { parseTransaction } from './helpers.js';
import { recordDonation, getPublicDonations } from './store.js';

const app    = express();
const PORT   = process.env.PORT || 3000;
const SECRET = process.env.WEBHOOK_SECRET;

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.text({ type: '*/*', limit: '100kb' }));
app.use(express.static(path.dirname(fileURLToPath(import.meta.url))));

// block requests that don't have the secret key
function auth(req, res, next) {
  const key = req.headers['x-api-key'];
  if (key !== SECRET) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// simple rate limiter - max 60 hits per IP per minute
const hits = new Map();
function rateLimit(req, res, next) {
  const ip  = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.t > 60000) hits.set(ip, { n: 1, t: now });
  else if (++rec.n > 60) return res.status(429).json({ error: 'Too many requests' });
  next();
}

// public list of recent donors (masked amounts only)
app.get('/api/donations', rateLimit, async (req, res) => {
  try {
    res.json(await getPublicDonations());
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
});

// send transaction sms or email
app.post('/api/transaction', auth, async (req, res) => {
  try {
    const parsed = parseTransaction(req.body);
    if (!parsed?.amount) return res.status(400).json({ error: 'No amount found in SMS' });

    const d = await recordDonation(parsed.name, parsed.amount, parsed.txnId);
    res.json({ ok: true, name: d.name, amount: d.maskedAmount, date: d.date });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record donation' });
  }
});

app.listen(PORT, () => console.log(`running on http://localhost:${PORT}`));
