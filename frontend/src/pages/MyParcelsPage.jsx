import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  useEffect(() => {
    let active = true;
    api('/parcels/my', { token }).then(data => { if (active) setParcels(data.parcels); })
      .catch(err => { if (!active) return; if (err.status === 401) { logout(); navigate('/'); } else setError('Unable to load your parcels. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);
  async function cancel(trackingId) {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const data = await api(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels(current => current.map(item => item._id === parcel._id ? data.parcel : item));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else setError(err.message);
    }
  }
  const visible = filter === 'All' ? parcels : parcels.filter(parcel => parcel.status === filter);
  return <section><div className="page-head"><div><h1>My parcels</h1><p>Track your deliveries and manage new bookings.</p></div>
    <label>Status <select value={filter} onChange={e => setFilter(e.target.value)}>{STATUSES.map(status => <option key={status}>{status}</option>)}</select></label></div>
    {loading && <p role="status">Loading parcels…</p>}{error && <p className="error" role="alert">{error}</p>}
    {!loading && !error && visible.length === 0 && <p>No parcels match this status.</p>}
    <div className="grid">{!loading && visible.map(parcel => <ParcelCard key={parcel._id} {...parcel} onCancel={cancel} />)}</div>
  </section>;
}
