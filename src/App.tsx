import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicNavbar } from './components/PublicNavbar';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { CommandSearchModal } from './components/CommandSearchModal';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { WorkspaceHomePage } from './pages/WorkspaceHomePage';
import { StartupsPage } from './pages/StartupsPage';
import { JobsPage } from './pages/JobsPage';
import { GrantsPage } from './pages/GrantsPage';
import { MentorsPage } from './pages/MentorsPage';
import { ClubPage } from './pages/ClubPage';
import { AboutPage } from './pages/AboutPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { SearchPage } from './pages/SearchPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppShell() {
  const {
    state,
    route,
    toastMessage,
    authReady,
    workspaceLoading,
    needsOnboarding,
  } = useApp();

  if (!authReady || workspaceLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F8FC] dark:bg-[#080F20] text-[#0B1630] dark:text-slate-100 px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
          <div className="font-display font-bold text-lg">YoshlarHub yuklanmoqda...</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hisob va bulutli ma’lumotlar tekshirilmoqda
          </p>
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(state.currentUser) && !needsOnboarding;

  const renderAuthenticatedPage = () => {
    switch (route) {
      case 'home':
      case 'workspace':
        return <WorkspaceHomePage />;
      case 'startups':
        return <StartupsPage />;
      case 'jobs':
        return <JobsPage />;
      case 'grants':
        return <GrantsPage />;
      case 'mentors':
        return <MentorsPage />;
      case 'club':
        return <ClubPage />;
      case 'about':
        return <AboutPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'admin':
        return <AdminPage />;
      case 'search':
        return <SearchPage />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <>
      {!isAuthenticated ? (
        <div className="min-h-screen flex flex-col bg-[#F6F8FC] dark:bg-[#080F20] text-[#0B1630] dark:text-slate-100 transition-colors duration-200">
          <PublicNavbar />
          <main className="flex-1">
            <PublicLandingPage />
          </main>
          <Footer />
          <AuthModal />
          <OnboardingModal />
        </div>
      ) : (
        <WorkspaceLayout>
          {renderAuthenticatedPage()}
          <Footer />
          <CommandSearchModal />
        </WorkspaceLayout>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 bg-[#0B1630] dark:bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700 sm:max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
