import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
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
      setParcels(current => current.map(item => item._id === parcel._id ? { ...item, status: data.parcel.status, updatedAt: data.parcel.updatedAt } : item));
      setError('');
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else setError(err.message);
    }
  }
  const normalized = query.trim().toLowerCase();
  const visible = parcels.filter(parcel => (filter === 'All' || parcel.status === filter) &&
    (!normalized || parcel.trackingId.toLowerCase().includes(normalized) || parcel.destinationCity.toLowerCase().includes(normalized)))
    .sort((a, b) => sort === 'newest' ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt));
  return <section className="dashboard-page"><div className="page-intro"><div><span className="eyebrow">YOUR DELIVERIES</span><h1>My parcels</h1><p>Keep track of each journey, from pickup to doorstep.</p></div><Link className="button button-primary" to="/book">+ Book another parcel</Link></div>
    <div className="toolbar"><label>Search parcels<input type="search" placeholder="Tracking ID or destination" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>Status<select value={filter} onChange={e => setFilter(e.target.value)}>{STATUSES.map(status => <option key={status} value={status}>{status === 'All' ? 'All statuses' : status.replaceAll('-', ' ')}</option>)}</select></label>
      <label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label></div>
    <div className="results-line"><strong>{loading ? 'Loading…' : `${visible.length} ${visible.length === 1 ? 'parcel' : 'parcels'}`}</strong><span>Filter and search update instantly.</span></div>
    {loading && <p role="status">Loading parcels…</p>}{error && <p className="error" role="alert">{error}</p>}
    {!loading && visible.length === 0 && <div className="empty-state"><span className="empty-icon">⌕</span><h3>No parcels found</h3><p>{parcels.length ? 'Try another search or status.' : 'Book a parcel to start tracking it here.'}</p>{!parcels.length && <Link className="button button-primary" to="/book">Book a parcel</Link>}</div>}
    <div className="grid">{!loading && visible.map(parcel => <ParcelCard key={parcel._id} {...parcel} onCancel={cancel} />)}</div>
  </section>;
}
