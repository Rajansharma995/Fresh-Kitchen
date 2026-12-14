import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { createToken, publicUser, requireAuth } from '../auth.js';
import { validateRegistration } from '../validate.js';

const router = Router();

// POST /api/auth/register  { name, email, password }
router.post('/register', async (req, res) => {
  const error = validateRegistration(req.body);
  if (error) return res.status(400).json({ error });

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.length) return res.status(409).json({ error: 'An account with this email already exists.' });

  // Never store plain passwords: bcrypt hashes them with a random salt.
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const [user] = await query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     RETURNING id, name, email, role`,
    [name, email, passwordHash]
  );
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

// POST /api/auth/login  { email, password }
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const [user] = await query('SELECT * FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  // Same message for "no such user" and "wrong password", so attackers can't tell which emails exist.
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return res.status(401).json({ error: 'Incorrect email or password.' });

  res.json({ token: createToken(user), user: publicUser(user) });
});

// GET /api/auth/me  → the signed-in user
router.get('/me', requireAuth, async (req, res) => {
  const [user] = await query('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
  if (!user) return res.status(401).json({ error: 'Account not found.' });
  res.json({ user: publicUser(user) });
});

export default router;
