import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material';
import MainLayout from './components/layout/MainLayout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { BookingProvider } from './contexts/BookingContext';
import { CourtProvider } from './contexts/CourtContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { UserProvider } from './contexts/UserContext';
import { UserRole } from './types';

const Login = React.lazy(() => import('./pages/auth/Login'));
const Register = React.lazy(() => import('./pages/auth/Register'));
const AdminDashboard = React.lazy(() => import('./pages/admin/Dashboard'));
const UserManagement = React.lazy(() => import('./pages/admin/UserManagement'));
const CustomerManagement = React.lazy(() => import('./pages/admin/CustomerManagement'));
const CourtManagement = React.lazy(() => import('./pages/admin/CourtManagement'));
const BookingManagement = React.lazy(() => import('./pages/admin/PickleballBookingManagement'));
const CustomerDashboard = React.lazy(() => import('./pages/customer/Dashboard'));
const AvailableCourts = React.lazy(() => import('./pages/customer/AvailableCourts'));
const CustomerBookings = React.lazy(() => import('./pages/customer/MyBookings'));
const BookCourt = React.lazy(() => import('./pages/customer/BookCourt'));

const theme = createTheme({
  palette: {
    primary: { main: '#00875f' },
    secondary: { main: '#ff8f00' },
  },
});

const getDashboardPath = (role: UserRole) =>
  role === 'admin' ? '/admin/dashboard' : '/customerdashboard';

const ProtectedRoute = ({
  children,
  allowedRoles,
  withLayout = true,
}: {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  withLayout?: boolean;
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <div>Checking sign-in...</div>;
  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={getDashboardPath(user.role)} />;

  return withLayout ? <MainLayout>{children}</MainLayout> : <>{children}</>;
};

const AppRoutes = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Checking sign-in...</div>;

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={getDashboardPath(user.role)} /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to={getDashboardPath(user.role)} /> : <Register />}
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/courts"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <CourtManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <BookingManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <CustomerManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customerdashboard"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/courts"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <AvailableCourts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/courts/:courtId/book"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <BookCourt />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerBookings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/"
        element={user ? <Navigate to={getDashboardPath(user.role)} /> : <Navigate to="/login" />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => (
  <React.StrictMode>
    <AuthProvider>
      <NotificationProvider>
        <UserProvider>
          <CourtProvider>
            <BookingProvider>
              <ThemeProvider theme={theme}>
                <BrowserRouter>
                  <React.Suspense fallback={<div>Loading...</div>}>
                    <AppRoutes />
                  </React.Suspense>
                </BrowserRouter>
              </ThemeProvider>
            </BookingProvider>
          </CourtProvider>
        </UserProvider>
      </NotificationProvider>
    </AuthProvider>
  </React.StrictMode>
);

export default App;
