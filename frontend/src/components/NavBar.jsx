import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="site-header"><nav className="nav shell" aria-label="Main navigation">
    <Link className="brand" to="/"><span className="brand-mark">S<span>↗</span></span><span>SwiftParcel</span></Link>
    <div className="nav-links">
      {token && role === 'customer' && <><NavLink to="/customer">Overview</NavLink><NavLink to="/book">Book parcel</NavLink><NavLink to="/my-parcels">My parcels</NavLink></>}
      {token && role === 'agent' && <NavLink to="/agent">Agent workspace</NavLink>}
      {!token && <Link to="/">Choose a portal</Link>}
    </div>
    <div className="nav-actions">{token ? <><span className="nav-user">{customer?.name}</span><button className="button button-small button-ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button></> : <Link className="button button-small button-outline" to="/login/customer">Sign in</Link>}</div>
  </nav></header>;
}
