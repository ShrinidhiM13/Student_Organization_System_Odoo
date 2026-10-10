import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUIStore } from './stores/uiStore';
import { useAuthStore } from './stores/authStore';

// Layout
import { Navbar } from './components/layout/Navbar';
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

export const AppContent: React.FC = () => {
  const { activeTab } = useUIStore();
  const { isAuthenticated, activeRole } = useAuthStore();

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
    <div className="min-h-screen flex flex-col bg-campus-canvas text-campus-slate">
      <Navbar />

      <main className="flex-1">
        <ErrorBoundary>
          {activeTab === 'events' && <LandingPage />}
          {activeTab === 'merch' && <LandingPage />}
          {activeTab === 'fundraising' && <FundraisingSection />}
          {activeTab === 'memory' && <ClubMemorySection />}
          {activeTab === 'dashboard' && renderDashboard()}
        </ErrorBoundary>
      </main>

      <Footer />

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
