import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const { role } = useParams();
  const isAgent = role === 'agent';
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
    const currentMode = isAgent ? 'login' : mode;
    if (currentMode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true); setError('');
    try {
      if (currentMode === 'register') {
        await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, phone }) });
      }
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      if (result.customer.role !== (isAgent ? 'agent' : 'customer')) {
        setError(`This is a ${result.customer.role} account. Choose the ${result.customer.role} portal to continue.`);
        return;
      }
      login(result.customer, result.token);
      navigate(isAgent ? '/agent' : '/customer');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const showRegister = !isAgent && mode === 'register';
  return <div className="auth-layout"><section className="form-panel auth-form"><Link className="back-link" to="/">← Back to portals</Link><span className="eyebrow">ACCOUNT TYPE</span><div className="role-picker" aria-label="Choose account type"><Link className={!isAgent ? 'selected' : ''} to="/login/customer">Customer</Link><Link className={isAgent ? 'selected' : ''} to="/login/agent">Delivery agent</Link></div><span className="eyebrow">{isAgent ? 'AGENT WORKSPACE' : 'CUSTOMER PORTAL'}</span><h1>{showRegister ? 'Create your account' : isAgent ? 'Agent sign in' : 'Customer sign in'}</h1><p>{showRegister ? 'Start booking and tracking parcels.' : isAgent ? 'Sign in to update delivery statuses and hub availability.' : 'Sign in to book and track your deliveries.'}</p>
    <form onSubmit={submit}>
      {showRegister && <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>}
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {showRegister && <label>Phone (optional)<input type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>}
      <label>Password<input type="password" required minLength={showRegister ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></label>
      {showRegister && <label>Confirm password<input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button button-primary" disabled={busy}>{busy ? (showRegister ? 'Creating account…' : 'Signing in…') : (showRegister ? 'Create account' : 'Sign in')}</button>
    </form>
    {!isAgent && <p className="auth-switch">{showRegister ? 'Already have an account?' : 'New to SwiftParcel?'} <button type="button" className="text-button" onClick={() => { setMode(showRegister ? 'login' : 'register'); setError(''); }}>{showRegister ? 'Sign in' : 'Create account'}</button></p>}
    {isAgent && <p className="auth-note">Agent access is assigned by SwiftParcel. Customers can use the <Link to="/login/customer">customer portal</Link>.</p>}
  </section><aside className="auth-visual"><img src="/images/courier-handoff-burgundy.png" alt="Courier delivering a parcel" /><div><span className="eyebrow">SWIFTPARCEL</span><h2>A better view of every delivery.</h2><p>Clear steps, thoughtful service, right on time.</p></div></aside></div>;
}
