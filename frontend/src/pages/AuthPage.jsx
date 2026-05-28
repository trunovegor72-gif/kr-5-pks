import React, { useState } from 'react';
import { api } from '../api.js';

const s = {
  wrap: { maxWidth: 360, margin: '80px auto', padding: 24, background: '#fff', border: '1px solid #ddd', borderRadius: 6 },
  h1: { marginBottom: 16, fontSize: 20 },
  input: { display: 'block', width: '100%', padding: '8px', marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 },
  btn: { width: '100%', padding: '10px', background: '#4a90e2', color: '#fff', border: 'none', borderRadius: 4, fontSize: 15 },
  link: { display: 'block', marginTop: 12, textAlign: 'center', color: '#4a90e2', cursor: 'pointer' },
  err: { color: 'red', marginBottom: 10, fontSize: 13 },
};

export default function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('owner');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = isLogin
        ? await api.login(username, password)
        : await api.register(username, password, role);
      localStorage.setItem('token', data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={s.wrap}>
      <h1 style={s.h1}>{isLogin ? 'Вход' : 'Регистрация'}</h1>
      {error && <p style={s.err}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input style={s.input} placeholder="Имя пользователя" value={username} onChange={e => setUsername(e.target.value)} required />
        <input style={s.input} type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} required />
        {!isLogin && (
          <select style={s.input} value={role} onChange={e => setRole(e.target.value)}>
            <option value="owner">owner (владелец)</option>
            <option value="editor">editor (редактор)</option>
            <option value="viewer">viewer (наблюдатель)</option>
          </select>
        )}
        <button style={s.btn} type="submit">{isLogin ? 'Войти' : 'Зарегистрироваться'}</button>
      </form>
      <span style={s.link} onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
      </span>
    </div>
  );
}
