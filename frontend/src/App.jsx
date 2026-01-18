import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import WaiterDashboard from './pages/WaiterDashboard';
import ChefDashboard from './pages/ChefDashboard';
import { Login } from './components';
import ProtectedRoute from './components/ProtectedRoute';
import { ROUTES, USER_ROLES } from './config/constants';


const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-red-500">
          Hozzáférés megtagadva
        </h1>
        <p className="text-zinc-400 mb-6">Nincs jogosultságod ehhez az oldalhoz.</p>
        <button
          onClick={() => navigate(ROUTES.LOGIN)}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          Vissza a bejelentkezéshez
        </button>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />} />

            {/* Protected Routes */}
            <Route
              path={ROUTES.ADMIN}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.WAITER}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.WAITER]}>
                  <WaiterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CHEF}
              element={
                <ProtectedRoute allowedRoles={[USER_ROLES.CHEF]}>
                  <ChefDashboard />
                </ProtectedRoute>
              }
            />

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
