import React, { useState, useEffect } from 'react';
import { api } from '../api.js';

const COLUMNS = [
  { key: 'new', label: 'Новые' },
  { key: 'in_progress', label: 'В работе' },
  { key: 'done', label: 'Готово' },
];

const s = {
  board: { display: 'flex', gap: 16, alignItems: 'flex-start' },
  col: { flex: 1, background: '#e8e8e8', borderRadius: 6, padding: 12, minHeight: 200 },
  colTitle: { fontWeight: 'bold', marginBottom: 10, fontSize: 15 },
  card: { background: '#fff', border: '1px solid #ddd', borderRadius: 4, padding: 10, marginBottom: 8 },
  cardTitle: { fontWeight: 'bold', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#666', marginBottom: 8 },
  btnGroup: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  btn: { padding: '3px 8px', fontSize: 12, border: '1px solid #ccc', borderRadius: 3, background: '#fff' },
  btnDanger: { padding: '3px 8px', fontSize: 12, border: '1px solid #e44', borderRadius: 3, background: '#fff', color: '#e44' },
  addForm: { marginTop: 10 },
  input: { width: '100%', padding: '6px', marginBottom: 6, border: '1px solid #ccc', borderRadius: 4, fontSize: 13 },
  addBtn: { padding: '6px 12px', background: '#4a90e2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 13 },
};

export default function KanbanBoard({ projectId, user, socket }) {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loading, setLoading] = useState(true);

  const canEdit = user.role === 'owner' || user.role === 'editor';
  const canDelete = user.role === 'owner';

  useEffect(() => {
    api.getTasks(projectId).then(setTasks).finally(() => setLoading(false));

    if (socket) {
      socket.emit('join_project', projectId);
      socket.on('task_updated', (updatedTask) => {
        setTasks(prev =>
          prev.map(t => t.id === updatedTask.id ? updatedTask : t)
        );
      });
      socket.on('task_created', (task) => {
        setTasks(prev => [...prev, task]);
      });
      socket.on('task_deleted', (taskId) => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
      });
      return () => {
        socket.off('task_updated');
        socket.off('task_created');
        socket.off('task_deleted');
      };
    }
  }, [projectId, socket]);

  async function handleAddTask(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const task = await api.createTask(projectId, newTitle, newDesc);
      setTasks(prev => [...prev, task]);
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleMove(task, direction) {
    const idx = COLUMNS.findIndex(c => c.key === task.status);
    const newIdx = direction === 'next' ? idx + 1 : idx - 1;
    if (newIdx < 0 || newIdx >= COLUMNS.length) return;
    const updated = await api.updateTask(projectId, task.id, { status: COLUMNS[newIdx].key });
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  }

  async function handleDelete(taskId) {
    if (!confirm('Удалить задачу?')) return;
    await api.deleteTask(projectId, taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
  }

  if (loading) return <p>Загрузка задач...</p>;

  return (
    <div>
      <div style={s.board}>
        {COLUMNS.map(col => (
          <div key={col.key} style={s.col}>
            <div style={s.colTitle}>{col.label} ({tasks.filter(t => t.status === col.key).length})</div>
            {tasks.filter(t => t.status === col.key).map(task => (
              <div key={task.id} style={s.card}>
                <div style={s.cardTitle}>{task.title}</div>
                {task.description && <div style={s.cardDesc}>{task.description}</div>}
                {canEdit && (
                  <div style={s.btnGroup}>
                    {col.key !== 'new' && (
                      <button style={s.btn} onClick={() => handleMove(task, 'prev')}>← Назад</button>
                    )}
                    {col.key !== 'done' && (
                      <button style={s.btn} onClick={() => handleMove(task, 'next')}>Вперёд →</button>
                    )}
                    {canDelete && (
                      <button style={s.btnDanger} onClick={() => handleDelete(task.id)}>Удалить</button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {canEdit && (
        <form onSubmit={handleAddTask} style={s.addForm}>
          <p style={{ marginBottom: 8, fontWeight: 'bold' }}>Добавить задачу:</p>
          <input style={s.input} placeholder="Название задачи" value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
          <input style={s.input} placeholder="Описание (необязательно)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
          <button style={s.addBtn} type="submit">Добавить</button>
        </form>
      )}
    </div>
  );
}
