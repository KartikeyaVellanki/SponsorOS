import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import LandingPage from '@/pages/LandingPage';
import AuthCallbackPage from '@/pages/AuthCallbackPage';
import OnboardingPage from '@/pages/OnboardingPage';
import MarketplacePage from '@/pages/MarketplacePage';
import ListingDetailPage from '@/pages/ListingDetailPage';
import MessagesPage from '@/pages/MessagesPage';
import OfferBuilderPage from '@/pages/OfferBuilderPage';
import CheckoutResultPage from '@/pages/CheckoutResultPage';
import DashboardPage from '@/pages/DashboardPage';
import AdminPage from '@/pages/AdminPage';
import { useRouteTracking } from '@/hooks/useRouteTracking';
import { AUTH0_ENABLED } from '@/components/auth/AuthProvider';
import { AuthTokenBridge } from '@/components/auth/AuthTokenBridge';

const App = () => {
  useRouteTracking();

  return (
    <>
      {AUTH0_ENABLED ? <AuthTokenBridge /> : null}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/*"
          element={
            <AppShell>
              <Routes>
                <Route path="onboarding" element={<OnboardingPage />} />
                <Route path="marketplace" element={<MarketplacePage />} />
                <Route path="marketplace/:id" element={<ListingDetailPage />} />
                <Route path="messages" element={<MessagesPage />} />
                <Route path="offer-builder" element={<OfferBuilderPage />} />
                <Route path="checkout/:status" element={<CheckoutResultPage />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="admin" element={<AdminPage />} />
              </Routes>
            </AppShell>
          }
        />
      </Routes>
    </>
  );
};

export default App;
