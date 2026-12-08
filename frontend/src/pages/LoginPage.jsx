import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true); setError('');
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, phone }) });
      }
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      login(result.customer, result.token);
      navigate(result.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <section className="form-panel"><h1>{mode === 'register' ? 'Create your account' : 'Welcome to SwiftParcel'}</h1><p>{mode === 'register' ? 'Start booking and tracking parcels.' : 'Sign in to book and track parcels.'}</p>
    <form onSubmit={submit}>
      {mode === 'register' && <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>}
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {mode === 'register' && <label>Phone (optional)<input type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>}
      <label>Password<input type="password" required minLength={mode === 'register' ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></label>
      {mode === 'register' && <label>Confirm password<input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? (mode === 'register' ? 'Creating account…' : 'Signing in…') : (mode === 'register' ? 'Create account' : 'Sign in')}</button>
    </form>
    <p className="auth-switch">{mode === 'register' ? 'Already have an account?' : 'New to SwiftParcel?'} <button type="button" className="text-button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(''); }}>{mode === 'register' ? 'Sign in' : 'Create account'}</button></p>
  </section>;
}
