import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import AuthPage from './pages/AuthPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';

function App() {
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);

  // Восстанавливаем сессию из localStorage
  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (user) {
      const s = io({ path: '/socket.io' });
      setSocket(s);
      return () => s.disconnect();
    }
  }, [user]);

  function handleLogin(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    if (socket) socket.disconnect();
    setSocket(null);
  }

  if (!user) return <AuthPage onLogin={handleLogin} />;

  return <ProjectsPage user={user} socket={socket} onLogout={handleLogout} />;
}

export default App;
