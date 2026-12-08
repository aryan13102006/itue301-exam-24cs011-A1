import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RoleSelectPage from './pages/RoleSelectPage';
import CustomerDashboard from './pages/CustomerDashboard';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
export default function App() {
  return <AuthProvider><BrowserRouter><ScrollToTop /><NavBar /><main className="container"><Routes>
    <Route path="/" element={<RoleSelectPage />} />
    <Route path="/login/:role" element={<LoginPage />} />
    <Route path="/customer" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
    <Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} />
    <Route path="/my-parcels" element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>} />
    <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<p role="status">Loading agent tools…</p>}><AgentPanel /></Suspense></ProtectedRoute>} />
    <Route path="*" element={<p>Page not found</p>} />
  </Routes></main></BrowserRouter></AuthProvider>;
}
