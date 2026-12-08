import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hubsLoading, setHubsLoading] = useState(true);
  useEffect(() => { api('/hubs').then(data => setHubs(data.hubs)).catch(() => setError('Unable to load hubs. Please try again.')).finally(() => setHubsLoading(false)); }, []);
  const weight = Number(weightKg);
  const estimate = weightKg !== '' && Number.isFinite(weight) && weight >= 0.1 && weight <= 30
    ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1)) : null;
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setTrackingId('');
    try {
      const data = await api('/parcels', { method: 'POST', token, body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType }) });
      setTrackingId(data.parcel.trackingId);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else setError(err.message);
    } finally { setBusy(false); }
  }
  return <div className="booking-layout"><section className="booking-intro"><span className="eyebrow">NEW SHIPMENT</span><h1>Let's get your parcel moving.</h1><p>Choose a hub, tell us where it is going, and see the exact charge before you confirm.</p><div className="booking-photo"><img src="/images/courier-handoff-burgundy.png" alt="Courier handing a parcel to a customer" /></div><div className="booking-note"><span className="mini-icon">✓</span><div><strong>Clear pricing, every time</strong><p>The final charge is calculated by the server when you book.</p></div></div></section>
    <section className="form-panel booking-form"><div className="form-heading"><span className="step-bubble">01</span><div><h2>Parcel details</h2><p>All fields marked required help us prepare your booking.</p></div></div><form onSubmit={submit}>
      <label>Origin hub<select required disabled={hubsLoading} value={originHubId} onChange={e => setOriginHubId(e.target.value)}><option value="">{hubsLoading ? 'Loading hubs…' : 'Choose an operational hub'}</option>{hubs.filter(h => h.isOperational).map(h => <option key={h._id} value={h._id}>{h.name}, {h.city}</option>)}</select></label>
      <label>Destination city<input required placeholder="e.g. Ahmedabad" value={destinationCity} onChange={e => setDestinationCity(e.target.value)} /></label>
      <div className="form-row"><label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required placeholder="0.1 to 30" value={weightKg} onChange={e => setWeightKg(e.target.value)} /></label>
      <label>Service type<select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>
      <div className="estimate-box"><div><small>ESTIMATED CHARGE</small><strong>{estimate === null ? '₹—' : `₹${estimate}`}</strong></div><span>{serviceType === 'express' ? 'Express delivery' : 'Standard delivery'}</span></div>
      {error && <p className="error" role="alert">{error}</p>}{trackingId && <div className="success-panel" role="status"><strong>Booking confirmed!</strong><span>Tracking ID: {trackingId}</span><Link to="/my-parcels">View your parcels →</Link></div>}
      <button className="button button-primary" disabled={busy || hubsLoading}>{busy ? 'Booking…' : 'Confirm booking'}</button>
    </form></section></div>;
}
