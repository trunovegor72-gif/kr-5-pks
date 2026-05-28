import { Router } from 'express';
import { getDb } from './db.js';
import { authMiddleware, requireRole } from './auth.js';

const router = Router();
router.use(authMiddleware);

// --- Проекты ---
router.get('/projects', (req, res) => {
  const db = getDb();
  const projects = db.prepare('SELECT * FROM projects').all();
  res.json(projects);
});

router.post('/projects', requireRole('owner'), (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Нужен title' });
  const db = getDb();
  const result = db.prepare('INSERT INTO projects (title, owner_id) VALUES (?, ?)').run(title, req.user.id);
  res.status(201).json({ id: result.lastInsertRowid, title, owner_id: req.user.id });
});

router.delete('/projects/:projectId', requireRole('owner'), (req, res) => {
  const db = getDb();
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Проект не найден' });

  // Удаляем проект вместе с задачами в одной транзакции,
  // чтобы не оставить «осиротевшие» задачи (внешний ключ без ON DELETE CASCADE).
  const removeProject = db.transaction((projectId) => {
    db.prepare('DELETE FROM tasks WHERE project_id = ?').run(projectId);
    db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);
  });
  removeProject(req.params.projectId);

  res.status(204).end();
});

// --- Задачи ---
router.get('/projects/:projectId/tasks', (req, res) => {
  const db = getDb();
  const tasks = db.prepare('SELECT * FROM tasks WHERE project_id = ?').all(req.params.projectId);
  res.json(tasks);
});

router.post('/projects/:projectId/tasks', requireRole('owner', 'editor'), (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Нужен title' });
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO tasks (title, description, status, project_id) VALUES (?, ?, ?, ?)'
  ).run(title, description || '', 'new', req.params.projectId);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(task);
});

router.patch('/projects/:projectId/tasks/:taskId', requireRole('owner', 'editor'), (req, res) => {
  const { title, description, status } = req.body;
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND project_id = ?')
    .get(req.params.taskId, req.params.projectId);
  if (!task) return res.status(404).json({ error: 'Задача не найдена' });

  const allowed = ['new', 'in_progress', 'done'];
  const newStatus = status && allowed.includes(status) ? status : task.status;
  db.prepare('UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?')
    .run(title || task.title, description ?? task.description, newStatus, task.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id);
  res.json(updated);
});

router.delete('/projects/:projectId/tasks/:taskId', requireRole('owner'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM tasks WHERE id = ? AND project_id = ?')
    .run(req.params.taskId, req.params.projectId);
  res.status(204).end();
});

export default router;
