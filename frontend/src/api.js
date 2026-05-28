const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
  return data;
}

export const api = {
  register: (username, password, role) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password, role }) }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  getProjects: () => request('/projects'),
  createProject: (title) =>
    request('/projects', { method: 'POST', body: JSON.stringify({ title }) }),
  deleteProject: (projectId) =>
    request(`/projects/${projectId}`, { method: 'DELETE' }),

  getTasks: (projectId) => request(`/projects/${projectId}/tasks`),
  createTask: (projectId, title, description) =>
    request(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify({ title, description }) }),
  updateTask: (projectId, taskId, data) =>
    request(`/projects/${projectId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTask: (projectId, taskId) =>
    request(`/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' }),
};
