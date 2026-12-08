const COLORS = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' };
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="card parcel-card">
    <div className="card-top"><strong>{trackingId}</strong><span className={`badge ${COLORS[status] || 'grey'}`}>{status}</span></div>
    <p>Destination: {destinationCity}</p><p>Weight: {weightKg} kg</p>
    <p>Service: {serviceType} {serviceType === 'express' && <span className="express">EXPRESS</span>}</p>
    <p>Charge: ₹{charge}</p>
    {status === 'booked' && <button onClick={() => onCancel?.(trackingId)}>Cancel</button>}
  </article>;
}
