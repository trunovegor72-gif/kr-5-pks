import React, { useState, useEffect } from 'react';
import { api } from '../api.js';
import KanbanBoard from '../components/KanbanBoard.jsx';

const s = {
  page: { padding: 20 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: 'bold' },
  userInfo: { fontSize: 13, color: '#666' },
  logoutBtn: { padding: '6px 12px', border: '1px solid #ccc', borderRadius: 4, background: '#fff', marginLeft: 10 },
  projectList: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 },
  projectBtn: { padding: '8px 16px', border: '1px solid #4a90e2', borderRadius: 4, background: '#fff', color: '#4a90e2' },
  projectBtnActive: { padding: '8px 16px', border: '1px solid #4a90e2', borderRadius: 4, background: '#4a90e2', color: '#fff' },
  newProjectForm: { display: 'flex', gap: 8, marginBottom: 20 },
  input: { padding: '8px', border: '1px solid #ccc', borderRadius: 4, fontSize: 14 },
  btn: { padding: '8px 14px', background: '#4a90e2', color: '#fff', border: 'none', borderRadius: 4 },
  emptyMsg: { color: '#888', marginTop: 20 },
};

export default function ProjectsPage({ user, socket, onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newProjectTitle, setNewProjectTitle] = useState('');

  const isOwner = user.role === 'owner';

  useEffect(() => {
    api.getProjects().then(list => {
      setProjects(list);
      if (list.length > 0) setSelectedProject(list[0]);
    });
  }, []);

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    try {
      const project = await api.createProject(newProjectTitle);
      setProjects(prev => [...prev, project]);
      setSelectedProject(project);
      setNewProjectTitle('');
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteProject(project) {
    if (!window.confirm(`Удалить проект «${project.title}» вместе со всеми задачами?`)) return;
    try {
      await api.deleteProject(project.id);
      setProjects(prev => {
        const rest = prev.filter(p => p.id !== project.id);
        if (selectedProject?.id === project.id) {
          setSelectedProject(rest[0] || null);
        }
        return rest;
      });
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <span style={s.title}>Менеджер задач</span>
        <div>
          <span style={s.userInfo}>{user.username} ({user.role})</span>
          <button style={s.logoutBtn} onClick={onLogout}>Выйти</button>
        </div>
      </div>

      {isOwner && (
        <form onSubmit={handleCreateProject} style={s.newProjectForm}>
          <input style={s.input} placeholder="Название проекта" value={newProjectTitle} onChange={e => setNewProjectTitle(e.target.value)} />
          <button style={s.btn} type="submit">Создать проект</button>
        </form>
      )}

      <div style={s.projectList}>
        {projects.map(p => (
          <button
            key={p.id}
            style={selectedProject?.id === p.id ? s.projectBtnActive : s.projectBtn}
            onClick={() => setSelectedProject(p)}
          >
            {p.title}
          </button>
        ))}
      </div>

      {selectedProject ? (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18 }}>{selectedProject.title}</h2>
            {isOwner && (
              <button
                style={{ padding: '6px 12px', border: '1px solid #e24a4a', borderRadius: 4, background: '#fff', color: '#e24a4a' }}
                onClick={() => handleDeleteProject(selectedProject)}
              >
                Удалить проект
              </button>
            )}
          </div>
          <KanbanBoard projectId={selectedProject.id} user={user} socket={socket} />
        </div>
      ) : (
        <p style={s.emptyMsg}>{isOwner ? 'Создайте первый проект.' : 'Нет доступных проектов.'}</p>
      )}
    </div>
  );
}
