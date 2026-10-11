import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUIStore } from './stores/uiStore';
import { useAuthStore } from './stores/authStore';

// Layout
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/layout/ToastContainer';

// Modals
import { AuthModal } from './components/auth/AuthModal';
import { SeatRescueModal } from './components/events/SeatRescueModal';
import { VolunteerApplyModal } from './components/events/VolunteerApplyModal';
import { MerchModal } from './components/merchandise/MerchModal';
import { StudentVerificationModal } from './components/verification/StudentVerificationModal';
import { MembershipPlansModal } from './components/verification/MembershipPlansModal';
import { ReceiptOCRModal } from './components/finance/ReceiptOCRModal';

// Pages & Views
import { LandingPage } from './pages/LandingPage';
import { FundraisingSection } from './components/fundraising/FundraisingSection';
import { ClubMemorySection } from './components/handover/ClubMemorySection';

import { AnnouncementsFeed } from './components/common/AnnouncementsFeed';

// Dashboards
import { ExecutiveDashboard } from './pages/dashboards/ExecutiveDashboard';
import { EventHeadDashboard } from './pages/dashboards/EventHeadDashboard';
import { MemberDashboard } from './pages/dashboards/MemberDashboard';
import { VolunteerDashboard } from './pages/dashboards/VolunteerDashboard';
import { BuyerDashboard } from './pages/dashboards/BuyerDashboard';
import { ErrorBoundary } from './components/common/ErrorBoundary';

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
