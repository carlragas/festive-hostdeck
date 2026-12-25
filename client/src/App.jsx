import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConfirmProvider } from './context/ConfirmContext';
import Snowfall from './components/Snowfall';
import HomeJoin from './pages/HomeJoin';
import PlayerView from './pages/PlayerView';
import StageView from './pages/StageView';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminHostView from './pages/AdminHostView';

function RequireAdmin({ children }) {
  const { admin, loading } = useAuth();
  if (loading) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center text-amber-200 font-display text-xl">
        Checking Admin Session...
      </div>
    );
  }
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <Snowfall count={22} />
        <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* Guest Routes — NO LOGIN NEEDED */}
          <Route path="/" element={<HomeJoin />} />
          <Route path="/play/:code" element={<PlayerView />} />
          <Route path="/stage/:code" element={<StageView />} />

          {/* Admin-Only Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/host/:code"
            element={
              <RequireAdmin>
                <AdminHostView />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </ConfirmProvider>
    </AuthProvider>
  );
}
