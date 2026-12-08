import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  return <nav className="nav"><Link className="brand" to={token ? '/my-parcels' : '/'}>SwiftParcel</Link><div className="nav-links">
    {token && <><Link to="/book">Book parcel</Link><Link to="/my-parcels">My parcels</Link>{role === 'agent' && <Link to="/agent">Agent panel</Link>}</>}
    {token && <span>{customer?.name}</span>}{token && <button className="text-button" onClick={() => { logout(); navigate('/'); }}>Log out</button>}
  </div></nav>;
}
