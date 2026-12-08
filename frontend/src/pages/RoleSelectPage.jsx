import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const stages = ['Booked', 'In transit', 'Out for delivery', 'Delivered'];

export default function RoleSelectPage() {
  const { token, role } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [networkError, setNetworkError] = useState(false);
  useEffect(() => {
    let active = true;
    api('/hubs').then(data => { if (active) setHubs(data.hubs || []); })
      .catch(() => { if (active) setNetworkError(true); });
    return () => { active = false; };
  }, []);
  const operational = hubs.filter(hub => hub.isOperational).length;
  return <div className="landing-page operations-home">
    <section className="home-header">
      <div><span className="eyebrow">SWIFTPARCEL / DELIVERY NETWORK</span><h1>Parcel operations,<br /><span>in plain sight.</span></h1><p>Book, track, and update deliveries from one connected workspace.</p></div>
      <div className="home-header-aside"><span>WORKSPACE ACCESS</span><strong>Choose your view</strong><small>Customer bookings and agent operations are kept in separate workspaces.</small></div>
    </section>
    <section className="home-grid" aria-label="Choose a workspace">
      <Link className="portal-card" to={token && role === 'customer' ? '/customer' : '/login/customer'}><span className="portal-index">01 / CUSTOMER</span><strong>Book and track</strong><p>Create a delivery, see its charge, and follow every status update.</p><span className="portal-link">Open customer workspace ↗</span></Link>
      <Link className="portal-card" to={token && role === 'agent' ? '/agent' : '/login/agent'}><span className="portal-index">02 / AGENT</span><strong>Move the network</strong><p>Review shipments, advance delivery statuses, and manage hub availability.</p><span className="portal-link">Open agent workspace ↗</span></Link>
    </section>
    <div className="home-data-grid">
      <section className="data-panel network-panel"><div className="data-panel-head"><div><small>LIVE FROM DATABASE</small><h2>Hub network</h2></div><strong>{networkError ? 'Offline' : `${operational} / ${hubs.length} active`}</strong></div>
        <div className="network-meter" role="img" aria-label={`${operational} of ${hubs.length} hubs operational`}><span style={{ width: hubs.length ? `${operational / hubs.length * 100}%` : '0%' }} /></div>
        <div className="network-list">{networkError ? <p>Network data is unavailable. Start the API and refresh.</p> : hubs.length === 0 ? <p>No hubs are listed yet.</p> : hubs.slice(0, 6).map(hub => <div className="network-row" key={hub._id}><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span><b className={hub.isOperational ? 'live' : 'paused'}>{hub.isOperational ? 'ACTIVE' : 'PAUSED'}</b></div>)}</div>
      </section>
      <section className="data-panel service-panel"><div className="data-panel-head"><div><small>SERVICE REFERENCE</small><h2>Delivery at a glance</h2></div></div>
        <div className="service-table"><div><span>Base charge</span><strong>₹50</strong></div><div><span>Weight charge</span><strong>₹20 / kg</strong></div><div><span>Express service</span><strong>1.5× standard</strong></div></div>
        <div className="flow-table"><small>TRACKING MILESTONES</small>{stages.map((stage, index) => <div key={stage}><b>{String(index + 1).padStart(2, '0')}</b><span>{stage}</span></div>)}</div>
      </section>
    </div>
  </div>;
}
