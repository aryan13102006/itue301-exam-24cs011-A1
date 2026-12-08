import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import ParcelCard from '../components/ParcelCard';
import { WeeklyChart } from '../components/DataCharts';

export default function CustomerDashboard() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    api('/parcels/my', { token }).then(data => { if (active) setParcels(data.parcels); })
      .catch(err => { if (!active) return; if (err.status === 401) { logout(); navigate('/'); } else setError('Unable to load your dashboard. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);
  const activeCount = parcels.filter(parcel => !['delivered', 'cancelled'].includes(parcel.status)).length;
  const deliveredCount = parcels.filter(parcel => parcel.status === 'delivered').length;
  return <div className="dashboard-page">
    <section className="dashboard-hero"><div><span className="eyebrow">CUSTOMER OVERVIEW</span><h1>Good to see you, {customer?.name?.split(' ')[0] || 'there'}.</h1><p>Your parcels, plans, and next steps—all in one place.</p><div className="hero-actions"><Link className="button button-white" to="/book">Book a parcel <span>↗</span></Link><Link className="button button-outline-light" to="/my-parcels">Track deliveries</Link></div></div><div className="dashboard-hero-image" role="img" aria-label="Courier delivering a parcel" /></section>
    <section className="metric-grid" aria-label="Parcel summary">
      <div className="metric-card"><span className="metric-icon">▣</span><span>Total parcels</span><strong>{loading ? '—' : parcels.length}</strong><small>All your bookings</small></div>
      <div className="metric-card"><span className="metric-icon">↗</span><span>On the move</span><strong>{loading ? '—' : activeCount}</strong><small>Booked or in transit</small></div>
      <div className="metric-card"><span className="metric-icon">✓</span><span>Delivered</span><strong>{loading ? '—' : deliveredCount}</strong><small>Reached their destination</small></div>
    </section>
    {!loading && !error && <WeeklyChart parcels={parcels} />}
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">AT A GLANCE</span><h2>Recent parcels</h2></div><Link className="link-arrow" to="/my-parcels">View all parcels →</Link></div>
      {loading && <p role="status">Loading your parcels…</p>}{error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && parcels.length === 0 && <div className="empty-state"><span className="empty-icon">▢</span><h3>Your first delivery starts here</h3><p>Book a parcel and its progress will appear on this dashboard.</p><Link className="button button-primary" to="/book">Book your first parcel</Link></div>}
      <div className="grid">{!loading && parcels.slice(0, 3).map(parcel => <ParcelCard key={parcel._id} {...parcel} />)}</div>
    </section>
  </div>;
}
