import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient, { apiError } from '../apiclient';

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await apiClient.post('/auth/signup', formData);
      navigate('/login', { replace: true, state: { email: formData.email, message: result.data.message } });
    } catch (err) { setError(apiError(err)); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <section className="auth-card">
      <div className="brand"><span className="brand-mark">✓</span> ToDoApp</div>
      <h1>Create your account</h1>
      <p className="muted">Sign up to save your tasks.</p>
      {error && <div role="alert" className="notice error">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <label>Name<input name="username" autoComplete="username" maxLength={50} value={formData.username} onChange={handleChange} required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={formData.password} onChange={handleChange} required /><small>At least 8 characters.</small></label>
        <button className="primary" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="auth-footer">Already registered? <Link to="/login">Log in</Link></p>
    </section>
  </main>;
}
