import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { StatusChart } from '../components/DataCharts';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const FILTERS = ['All', ...FLOW, 'cancelled'];
const LABEL = status => status.replaceAll('-', ' ');

function AgentParcelRow({ parcel, busy, onAdvance }) {
  const nextStatus = FLOW[FLOW.indexOf(parcel.status) + 1];
  const [selection, setSelection] = useState(parcel.status);
  useEffect(() => setSelection(parcel.status), [parcel.status]);
  return <article className="agent-row">
    <div className="agent-row-main"><span className="card-kicker">{parcel.trackingId}</span><h3>{parcel.destinationCity}</h3><p>{parcel.customerId?.name || 'Customer'} · {parcel.originHubId?.name || 'Origin hub'}</p><span className={`badge ${parcel.status === 'delivered' ? 'green' : parcel.status === 'cancelled' ? 'grey' : parcel.status === 'booked' ? 'blue' : parcel.status === 'in-transit' ? 'orange' : 'purple'}`}>{LABEL(parcel.status)}</span></div>
    <div className="agent-row-details"><span><small>WEIGHT</small><strong>{parcel.weightKg} kg</strong></span><span><small>SERVICE</small><strong>{parcel.serviceType}</strong></span><span><small>CHARGE</small><strong>₹{parcel.charge}</strong></span></div>
    <div className="agent-row-update"><label>Set status<select value={selection} onChange={event => setSelection(event.target.value)} disabled={!nextStatus || busy}>{FLOW.map(status => <option key={status} value={status} disabled={status !== parcel.status && status !== nextStatus}>{LABEL(status)}</option>)}{parcel.status === 'cancelled' && <option value="cancelled">cancelled</option>}</select></label><button className="button button-small button-primary" disabled={busy || selection !== nextStatus} onClick={() => onAdvance(parcel, selection)}>{busy ? 'Saving…' : 'Save status'}</button></div>
  </article>;
}

export default function AgentPanel() {
  const { token, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [tab, setTab] = useState('parcels');
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [parcelData, hubData] = await Promise.all([api('/parcels/agent', { token }), api('/hubs')]);
      setParcels(parcelData.parcels); setHubs(hubData.hubs);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else setError('Unable to load agent data. Please try again.');
    } finally { setLoading(false); }
  }, [token, logout, navigate]);
  useEffect(() => { refresh(); }, [refresh]);
  async function advance(parcel, status) {
    setBusyId(parcel._id); setError(''); setNotice('');
    try {
      const data = await api(`/parcels/${parcel._id}/status`, { method: 'PATCH', token, body: JSON.stringify({ status }) });
      setParcels(current => current.map(item => item._id === parcel._id ? { ...item, status: data.parcel.status, updatedAt: data.parcel.updatedAt } : item));
      setNotice(`${parcel.trackingId} moved to ${LABEL(status)}.`);
    } catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); }
    finally { setBusyId(''); }
  }
  async function toggleHub(hub) {
    setBusyId(hub._id); setError(''); setNotice('');
    try {
      const data = await api(`/hubs/${hub._id}`, { method: 'PATCH', token });
      setHubs(current => current.map(item => item._id === hub._id ? data.hub : item));
      setNotice(`${hub.name} is now ${data.hub.isOperational ? 'operational' : 'paused'}.`);
    } catch (err) { if (err.status === 401) { logout(); navigate('/'); } else setError(err.message); }
    finally { setBusyId(''); }
  }
  const normalized = query.trim().toLowerCase();
  const visible = parcels.filter(parcel => (filter === 'All' || parcel.status === filter) &&
    (!normalized || [parcel.trackingId, parcel.destinationCity, parcel.customerId?.name, parcel.customerId?.email].some(value => value?.toLowerCase().includes(normalized))));
  const activeCount = parcels.filter(parcel => !['delivered', 'cancelled'].includes(parcel.status)).length;
  return <div className="dashboard-page agent-page">
    <section className="agent-hero"><div><span className="eyebrow">AGENT / OPERATIONS ACCESS</span><h1>Delivery control</h1><p>{customer?.name?.split(' ')[0] || 'Agent'} · Change booked parcels to in transit, advance later statuses, and control hub availability.</p></div><button className="button button-white" onClick={refresh} disabled={loading}>↻ Refresh data</button></section>
    <section className="metric-grid" aria-label="Agent summary"><div className="metric-card"><span className="metric-icon">▣</span><span>Recent parcels</span><strong>{loading ? '—' : parcels.length}</strong><small>Latest 100 bookings</small></div><div className="metric-card"><span className="metric-icon">↗</span><span>In progress</span><strong>{loading ? '—' : activeCount}</strong><small>Need a next update</small></div><div className="metric-card"><span className="metric-icon">◉</span><span>Active hubs</span><strong>{loading ? '—' : hubs.filter(hub => hub.isOperational).length}</strong><small>Accepting new parcels</small></div></section>
    {!loading && !error && <StatusChart parcels={parcels} />}
    {error && <p className="error alert" role="alert">{error}</p>}{notice && <p className="success alert" role="status">{notice}</p>}
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">OPERATIONS</span><h2>Manage your network</h2></div><p>Status changes follow the delivery flow one step at a time.</p></div>
      <div className="tabs" role="tablist"><button role="tab" aria-selected={tab === 'parcels'} className={tab === 'parcels' ? 'active' : ''} onClick={() => setTab('parcels')}>Parcels <span>{parcels.length}</span></button><button role="tab" aria-selected={tab === 'hubs'} className={tab === 'hubs' ? 'active' : ''} onClick={() => setTab('hubs')}>Hubs <span>{hubs.length}</span></button></div>
      {tab === 'parcels' ? <><div className="toolbar"><label>Search parcels<input type="search" placeholder="Tracking ID, city, or customer" value={query} onChange={event => setQuery(event.target.value)} /></label><label>Status<select value={filter} onChange={event => setFilter(event.target.value)}>{FILTERS.map(status => <option key={status} value={status}>{status === 'All' ? 'All statuses' : LABEL(status)}</option>)}</select></label></div><div className="results-line"><strong>{loading ? 'Loading…' : `${visible.length} parcels`}</strong><span>Updates are saved to MongoDB.</span></div>{loading && <p role="status">Loading parcels…</p>}{!loading && visible.length === 0 && <div className="empty-state"><h3>No parcels found</h3><p>Try another search or status filter.</p></div>}<div className="agent-list">{!loading && visible.map(parcel => <AgentParcelRow key={parcel._id} parcel={parcel} busy={busyId === parcel._id} onAdvance={advance} />)}</div></>
        : <><p className="section-note">Pause a hub to prevent new bookings from that origin. You can turn it back on at any time.</p><div className="hub-grid">{hubs.map(hub => <article className="hub-card" key={hub._id}><div className="hub-card-top"><span className="hub-symbol">⌂</span><span className={`badge ${hub.isOperational ? 'green' : 'grey'}`}>{hub.isOperational ? 'Operational' : 'Paused'}</span></div><h3>{hub.name}</h3><p>{hub.city} · {hub.pincode}</p><button className={`button button-small ${hub.isOperational ? 'button-outline' : 'button-primary'}`} disabled={busyId === hub._id} onClick={() => toggleHub(hub)}>{busyId === hub._id ? 'Saving…' : hub.isOperational ? 'Pause hub' : 'Activate hub'}</button></article>)}</div></>}
    </section>
  </div>;
}
