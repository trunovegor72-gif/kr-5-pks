import express from 'express';
import http from 'http';
import { Server as SocketIO } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import authRoutes from './routes-auth.js';
import taskRoutes from './routes-tasks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const app = express();
const server = http.createServer(app);

const io = new SocketIO(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// Прикрепляем io к req для использования в роутах
app.use((req, _res, next) => { req.io = io; next(); });

app.use('/api/auth', authRoutes);
app.use('/api', taskRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// WebSocket: real-time обновления
io.on('connection', (socket) => {
  console.log('[WS] Клиент подключился:', socket.id);

  socket.on('join_project', (projectId) => {
    socket.join(`project_${projectId}`);
    console.log(`[WS] ${socket.id} присоединился к проекту ${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log('[WS] Клиент отключился:', socket.id);
  });
});

// Экспортируем io для использования в роутах
export { io };

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`[Backend] http://localhost:${PORT}`);
});
