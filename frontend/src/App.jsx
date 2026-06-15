import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminUserAdd from './pages/AdminUserAdd';
import AdminUserDetail from './pages/AdminUserDetail';
import AdminStores from './pages/AdminStores';
import AdminStoreAdd from './pages/AdminStoreAdd';
import NormalUserStores from './pages/NormalUserStores';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import UpdatePassword from './pages/UpdatePassword';

// Root redirect handler
const RootRedirect = () => {
  const { token, user } = useContext(AuthContext);

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'system_admin') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (user.role === 'store_owner') {
    return <Navigate to="/owner/dashboard" replace />;
  } else {
    return <Navigate to="/stores" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users/add"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminUserAdd />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminUserDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/stores"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminStores />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/stores/add"
            element={
              <PrivateRoute allowedRoles={['system_admin']}>
                <AdminStoreAdd />
              </PrivateRoute>
            }
          />

          {/* Normal User Routes */}
          <Route
            path="/stores"
            element={
              <PrivateRoute allowedRoles={['normal_user']}>
                <NormalUserStores />
              </PrivateRoute>
            }
          />

          {/* Store Owner Routes */}
          <Route
            path="/owner/dashboard"
            element={
              <PrivateRoute allowedRoles={['store_owner']}>
                <StoreOwnerDashboard />
              </PrivateRoute>
            }
          />

          {/* Shared Protected Routes */}
          <Route
            path="/password"
            element={
              <PrivateRoute allowedRoles={['normal_user', 'store_owner']}>
                <UpdatePassword />
              </PrivateRoute>
            }
          />

          {/* Root & Catch-all */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
