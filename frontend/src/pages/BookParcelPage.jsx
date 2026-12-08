import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  useEffect(() => { api('/hubs').then(data => setHubs(data.hubs)).catch(() => setError('Unable to load hubs. Please try again.')); }, []);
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
  return <section className="form-panel"><h1>Book a parcel</h1><form onSubmit={submit}>
    <label>Origin hub<select required value={originHubId} onChange={e => setOriginHubId(e.target.value)}><option value="">Choose a hub</option>{hubs.filter(h => h.isOperational).map(h => <option key={h._id} value={h._id}>{h.name}, {h.city}</option>)}</select></label>
    <label>Destination city<input required value={destinationCity} onChange={e => setDestinationCity(e.target.value)} /></label>
    <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={weightKg} onChange={e => setWeightKg(e.target.value)} /></label>
    <label>Service type<select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
    <strong>Estimated charge: {estimate === null ? '₹___' : `₹${estimate}`}</strong>
    {error && <p className="error" role="alert">{error}</p>}{trackingId && <p className="success" role="status">Booked! Tracking ID: {trackingId}</p>}
    <button disabled={busy}>{busy ? 'Booking…' : 'Book parcel'}</button>
  </form></section>;
}
