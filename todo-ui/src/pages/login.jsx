import { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import apiClient, { apiError } from '../apiclient';
import { AuthContext } from '../context/authContext';

export default function Login() {
  const { login, notice } = useContext(AuthContext);
  const location = useLocation();
  const [identifier, setIdentifier] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await apiClient.post('/auth/login', { identifier, password });
      login(response.data);
    } catch (err) { setError(apiError(err)); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <section className="auth-card">
      <div className="brand"><span className="brand-mark">✓</span> ToDoApp</div>
      <h1>Welcome back</h1>
      <p className="muted">Log in to manage your tasks.</p>
      {location.state?.message && <div role="status" className="notice success">{location.state.message}</div>}
      {notice && <div role="status" className="notice">{notice}</div>}
      {error && <div role="alert" className="notice error">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <label>Email or username<input autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="auth-footer">New here? <Link to="/signup">Create an account</Link></p>
    </section>
  </main>;
}
