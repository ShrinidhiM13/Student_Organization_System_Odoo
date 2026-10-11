import React, { Suspense, lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUIStore } from './stores/uiStore';
import { useAuthStore } from './stores/authStore';
import { useRouterSync } from './lib/router';

// Layout
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/layout/ToastContainer';
import { DashboardSkeleton } from './components/common/DashboardSkeleton';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Global Modals
import { AuthModal } from './components/auth/AuthModal';
import { SeatRescueModal } from './components/events/SeatRescueModal';
import { VolunteerApplyModal } from './components/events/VolunteerApplyModal';
import { MerchModal } from './components/merchandise/MerchModal';
import { StudentVerificationModal } from './components/verification/StudentVerificationModal';
import { MembershipPlansModal } from './components/verification/MembershipPlansModal';
import { ReceiptOCRModal } from './components/finance/ReceiptOCRModal';

// Code-split Lazy-loaded Views for Maximum Performance
const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const ExecutiveDashboard = lazy(() =>
  import('./pages/dashboards/ExecutiveDashboard').then((m) => ({ default: m.ExecutiveDashboard }))
);
const EventHeadDashboard = lazy(() =>
  import('./pages/dashboards/EventHeadDashboard').then((m) => ({ default: m.EventHeadDashboard }))
);
const MemberDashboard = lazy(() =>
  import('./pages/dashboards/MemberDashboard').then((m) => ({ default: m.MemberDashboard }))
);
const VolunteerDashboard = lazy(() =>
  import('./pages/dashboards/VolunteerDashboard').then((m) => ({ default: m.VolunteerDashboard }))
);
const BuyerDashboard = lazy(() =>
  import('./pages/dashboards/BuyerDashboard').then((m) => ({ default: m.BuyerDashboard }))
);
const FundraisingSection = lazy(() =>
  import('./components/fundraising/FundraisingSection').then((m) => ({
    default: m.FundraisingSection,
  }))
);
const ClubMemorySection = lazy(() =>
  import('./components/handover/ClubMemorySection').then((m) => ({ default: m.ClubMemorySection }))
);
const AnnouncementsFeed = lazy(() =>
  import('./components/common/AnnouncementsFeed').then((m) => ({ default: m.AnnouncementsFeed }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 2, // 2 minutes
    },
  },
});

import { api } from './lib/api';

export const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, addToast } = useUIStore();
  const { isAuthenticated, activeRole, setAuth } = useAuthStore();

  // Bi-directional URL synchronization and back/forward browser history support
  useRouterSync();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const googleAuth = params.get('google_auth');
    const error = params.get('error');

    if (error) {
      addToast({
        type: 'error',
        title: 'Google Sign-In Error',
        message: decodeURIComponent(error),
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (token && googleAuth === 'success') {
      api
        .get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((res: any) => {
          const user = res.data.data;
          setAuth(user, token);
          addToast({
            type: 'success',
            title: 'Google Sign-In Successful',
            message: `Welcome back, ${user.name}!`,
          });
          setActiveTab('dashboard');
        })
        .catch(() => {
          addToast({
            type: 'error',
            title: 'Authentication Failed',
            message: 'Unable to verify session from Google OAuth.',
          });
        })
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname);
        });
    }
  }, [setAuth, setActiveTab, addToast]);

  const renderDashboard = () => {
    if (!isAuthenticated) {
      return <LandingPage />;
    }

    switch (activeRole) {
      case 'PRESIDENT':
      case 'TREASURER':
        return <ExecutiveDashboard />;
      case 'EVENT_HEAD':
        return <EventHeadDashboard />;
      case 'MEMBER':
        return <MemberDashboard />;
      case 'VOLUNTEER':
        return <VolunteerDashboard />;
      case 'VISITOR':
      default:
        return <BuyerDashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white text-black">
      {isAuthenticated && <Sidebar />}

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1">
          <ErrorBoundary>
            <Suspense fallback={<DashboardSkeleton />}>
              {activeTab === 'events' &&
                (isAuthenticated && (activeRole === 'PRESIDENT' || activeRole === 'TREASURER') ? (
                  <ExecutiveDashboard />
                ) : (
                  <LandingPage />
                ))}
              {activeTab === 'merch' &&
                (isAuthenticated && (activeRole === 'PRESIDENT' || activeRole === 'TREASURER') ? (
                  <ExecutiveDashboard />
                ) : (
                  <LandingPage />
                ))}
              {activeTab === 'fundraising' &&
                (isAuthenticated && (activeRole === 'PRESIDENT' || activeRole === 'TREASURER') ? (
                  <ExecutiveDashboard />
                ) : isAuthenticated && activeRole === 'EVENT_HEAD' ? (
                  <EventHeadDashboard />
                ) : (
                  <FundraisingSection />
                ))}
              {activeTab === 'memory' && <ClubMemorySection />}
              {activeTab === 'announcements-view' && <AnnouncementsFeed />}
              {(activeTab === 'dashboard' ||
                activeTab === 'checkin' ||
                activeTab === 'details' ||
                activeTab === 'verifications' ||
                activeTab === 'roles' ||
                activeTab === 'expenses' ||
                activeTab === 'budgets' ||
                activeTab === 'sponsors' ||
                activeTab === 'manual-income' ||
                activeTab === 'reports' ||
                activeTab === 'announcements' ||
                activeTab === 'merchandise' ||
                activeTab === 'orders' ||
                activeTab === 'scanner' ||
                activeTab === 'attendees' ||
                activeTab === 'tasks') &&
                renderDashboard()}
            </Suspense>
          </ErrorBoundary>
        </main>

        <Footer />
      </div>

      {/* Global Modals */}
      <AuthModal />
      <SeatRescueModal />
      <VolunteerApplyModal />
      <MerchModal />
      <StudentVerificationModal />
      <MembershipPlansModal />
      <ReceiptOCRModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
