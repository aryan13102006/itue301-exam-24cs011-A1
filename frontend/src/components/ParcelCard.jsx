const COLORS = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' };
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const LABELS = { booked: 'Booked', 'in-transit': 'In transit', 'out-for-delivery': 'Out for delivery', delivered: 'Delivered' };
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, originHubId, createdAt, onCancel }) {
  const activeStep = FLOW.indexOf(status);
  return <article className="card parcel-card">
    <div className="card-top"><div><small className="card-kicker">TRACKING ID</small><strong>{trackingId}</strong></div><span className={`badge ${COLORS[status] || 'grey'}`}>{status.replaceAll('-', ' ')}</span></div>
    <div className="parcel-route"><span className="route-dot">◉</span><div><small>FROM</small><strong>{originHubId?.city || 'Origin hub'}</strong></div><span className="route-line" /><span className="route-dot destination">●</span><div><small>TO</small><strong>{destinationCity}</strong></div></div>
    {status !== 'cancelled' ? <div className="progress-track" aria-label={`Parcel status: ${status}`}>{FLOW.map((step, index) => <span key={step} className={index <= activeStep ? 'reached' : ''} title={LABELS[step]} />)}</div> : <div className="cancelled-note">This booking was cancelled.</div>}
    <div className="parcel-meta"><span><small>WEIGHT</small><strong>{weightKg} kg</strong></span><span><small>SERVICE</small><strong>{serviceType} {serviceType === 'express' && <em className="express">EXPRESS</em>}</strong></span><span><small>CHARGE</small><strong>₹{charge}</strong></span></div>
    <div className="parcel-footer"><small>{createdAt ? new Date(createdAt).toLocaleDateString() : 'SwiftParcel delivery'}</small>{status === 'booked' && onCancel && <button className="button button-small button-danger" onClick={() => onCancel(trackingId)}>Cancel booking</button>}</div>
  </article>;
}
