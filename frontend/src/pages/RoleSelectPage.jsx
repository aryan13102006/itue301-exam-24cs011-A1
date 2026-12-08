import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function RoleSelectPage() {
  const { token, role } = useAuth();
  return <div className="landing-page">
    <section className="hero-grid">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" /> DELIVERY, MADE CLEAR</span>
        <h1>Every parcel has a journey. <span>Make yours effortless.</span></h1>
        <p>Book in minutes, follow every milestone, and keep your deliveries moving with SwiftParcel.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to={token && role === 'customer' ? '/customer' : '/login/customer'}>I'm a customer <span aria-hidden="true">↗</span></Link>
          <Link className="button button-light" to={token && role === 'agent' ? '/agent' : '/login/agent'}>I'm a delivery agent <span aria-hidden="true">→</span></Link>
        </div>
        <div className="hero-trust"><span className="mini-icon">✓</span> Transparent tracking <span className="divider" /> <span className="mini-icon">✓</span> Simple booking</div>
      </div>
      <div className="hero-visual"><img src="/images/courier-handoff-burgundy.png" alt="Courier handing a parcel to a customer" />
        <div className="floating-card"><span className="floating-icon">↗</span><div><strong>Delivered with care</strong><small>From booking to your doorstep</small></div></div>
      </div>
    </section>
    <section className="feature-strip" aria-label="SwiftParcel highlights">
      <div><span className="feature-number">01</span><strong>Book with confidence</strong><p>See your delivery charge before confirming.</p></div>
      <div><span className="feature-number">02</span><strong>Stay in the loop</strong><p>Follow each status from booked to delivered.</p></div>
      <div><span className="feature-number">03</span><strong>Move work forward</strong><p>Agents update parcels and hubs in one place.</p></div>
    </section>
  </div>;
}
