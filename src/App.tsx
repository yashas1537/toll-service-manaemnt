import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import Layout from '@/components/layout/Layout';
import Login from '@/components/auth/Login';
import Register from '@/components/auth/Register';
import UserDashboard from '@/components/user/UserDashboard';
import WalletPage from '@/components/user/WalletPage';
import VehiclesPage from '@/components/user/Vehicles';
import TollHistory from '@/components/user/TollHistory';
import TollBoothSimulation from '@/components/user/TollBoothSimulation';
import AdminDashboard from '@/components/admin/AdminDashboard';
import ManageBooths from '@/components/admin/ManageBooths';
import AdminUsers from '@/components/admin/AdminUsers';
import OperatorDashboard from '@/components/operator/OperatorDashboard';

function HomePage() {
  const { user, isAdmin, isOperator } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (isOperator) return <Navigate to="/operator" replace />;
  return <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Default redirect */}
              <Route path="/" element={<HomePage />} />

              {/* User routes */}
              <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route index element={<UserDashboard />} />
              </Route>
              <Route path="/wallet" element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route index element={<WalletPage />} />
              </Route>
              <Route path="/vehicles" element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route index element={<VehiclesPage />} />
              </Route>
              <Route path="/history" element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route index element={<TollHistory />} />
              </Route>
              <Route path="/toll-booth" element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route index element={<TollBoothSimulation />} />
              </Route>

              {/* Admin routes */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route index element={<AdminDashboard />} />
              </Route>
              <Route path="/admin/booths" element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route index element={<ManageBooths />} />
              </Route>
              <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route index element={<AdminUsers />} />
              </Route>

              {/* Operator routes */}
              <Route path="/operator" element={<ProtectedRoute allowedRoles={['operator']} />}>
                <Route index element={<OperatorDashboard />} />
              </Route>
            </Route>
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
