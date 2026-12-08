const STATUSES = [
  ['booked', 'Booked'],
  ['in-transit', 'In transit'],
  ['out-for-delivery', 'Out for delivery'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled']
];

export function StatusChart({ parcels }) {
  const total = parcels.length;
  return <section className="data-panel"><div className="data-panel-head"><div><small>PARCEL DISTRIBUTION</small><h2>Status breakdown</h2></div><strong>{total} total</strong></div>
    <div className="status-chart" role="img" aria-label="Parcel counts by delivery status">{STATUSES.map(([status, label]) => {
      const count = parcels.filter(parcel => parcel.status === status).length;
      return <div className="status-chart-row" key={status}><span>{label}</span><div className="chart-track"><i style={{ width: total ? `${count / total * 100}%` : '0%' }} /></div><strong>{count}</strong></div>;
    })}</div>
  </section>;
}

export function WeeklyChart({ parcels }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - 6 + index);
    return { key: date.toDateString(), label: date.toLocaleDateString(undefined, { weekday: 'short' }) };
  });
  const counts = days.map(day => parcels.filter(parcel => new Date(parcel.createdAt).toDateString() === day.key).length);
  const maximum = Math.max(1, ...counts);
  return <section className="data-panel"><div className="data-panel-head"><div><small>LAST 7 DAYS</small><h2>Booking activity</h2></div><strong>{counts.reduce((sum, count) => sum + count, 0)} bookings</strong></div>
    <div className="weekly-chart" role="img" aria-label={`Bookings over the last seven days: ${counts.join(', ')}`}>
      {days.map((day, index) => <div className="week-column" key={day.key}><strong>{counts[index]}</strong><div className="week-bar-zone"><span style={{ height: `${Math.max(3, counts[index] / maximum * 100)}%` }} /></div><small>{day.label}</small></div>)}
    </div>
  </section>;
}
