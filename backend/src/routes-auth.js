import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from './db.js';
import { signToken } from './auth.js';

const router = Router();

// Регистрация
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Необходимы username и password' });
  }
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) return res.status(409).json({ error: 'Пользователь уже существует' });

  const hash = await bcrypt.hash(password, 10);
  const userRole = ['owner', 'editor', 'viewer'].includes(role) ? role : 'viewer';
  const result = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(username, hash, userRole);

  const token = signToken({ id: result.lastInsertRowid, username, role: userRole });
  res.status(201).json({ token, user: { id: result.lastInsertRowid, username, role: userRole } });
});

// Вход
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ error: 'Неверные данные' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Неверные данные' });

  const token = signToken({ id: user.id, username: user.username, role: user.role });
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

export default router;
