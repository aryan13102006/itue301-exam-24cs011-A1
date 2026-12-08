import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ children, role }) {
  const auth = useAuth();
  if (!auth.token) return <Navigate to="/" replace />;
  if (role && auth.role !== role) return <Navigate to={auth.role === 'agent' ? '/agent' : '/customer'} replace />;
  return children;
}
