import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';

// Layouts
import OwnerLayout from '@/layouts/OwnerLayout';
import StylistLayout from '@/layouts/StylistLayout';

// Public pages
import LandingPage from '@/pages/LandingPage';
import BookingPage from '@/pages/BookingPage';
import ConfirmationPage from '@/pages/ConfirmationPage';
import LoginPage from '@/pages/LoginPage';

// Owner pages
import DashboardPage from '@/pages/owner/DashboardPage';
import StylistsManagePage from '@/pages/owner/StylistsManagePage';
import HoursPage from '@/pages/owner/HoursPage';
import AppointmentsPage from '@/pages/owner/AppointmentsPage';

// Stylist pages
import SchedulePage from '@/pages/stylist/SchedulePage';
import WalkInPage from '@/pages/stylist/WalkInPage';
import HistoryPage from '@/pages/stylist/HistoryPage';

function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole: string }) {
  const { isAuthenticated, user } = useSelector((s: RootState) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== requiredRole) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/book/:stylistId" element={<BookingPage />} />
        <Route path="/confirmation/:id" element={<ConfirmationPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Owner routes */}
        <Route element={<ProtectedRoute requiredRole="OWNER"><OwnerLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/stylists" element={<StylistsManagePage />} />
          <Route path="/hours" element={<HoursPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
        </Route>

        {/* Stylist routes */}
        <Route element={<ProtectedRoute requiredRole="STYLIST"><StylistLayout /></ProtectedRoute>}>
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/walk-in" element={<WalkInPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
