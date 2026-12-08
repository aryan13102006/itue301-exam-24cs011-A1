import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      login(result.customer, result.token);
      navigate(result.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <section className="form-panel"><h1>Welcome to SwiftParcel</h1><p>Sign in to book and track parcels.</p>
    <form onSubmit={submit}><label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
    {error && <p className="error" role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>
    <p className="hint">New customers can register through POST /api/v1/auth/register.</p>
  </section>;
}
