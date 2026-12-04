import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { AppShell } from '@/components/layout/app-shell';
import { PublicLayout } from '@/components/layout/public-layout';
import { AuthProvider } from '@/features/auth/auth-context';
import { CareerProvider } from '@/store/career-context';
import { OnboardingGate, PageLoader, RequireAuth, RouteErrorPage } from './guards';

const LandingPage = lazy(() => import('@/features/landing/landing-page'));
const AuthPage = lazy(() => import('@/features/auth/auth-page'));
const OnboardingPage = lazy(() => import('@/features/onboarding/onboarding-page'));
const DashboardPage = lazy(() => import('@/features/dashboard/dashboard-page'));
const DiscoverPage = lazy(() => import('@/features/discover/discover-page'));
const RoadmapPage = lazy(() => import('@/features/roadmap/roadmap-page'));
const LearnPage = lazy(() => import('@/features/learn/learn-page'));
const BuildPage = lazy(() => import('@/features/build/build-page'));
const OpportunitiesPage = lazy(() => import('@/features/opportunities/opportunities-page'));
const IdentityPage = lazy(() => import('@/features/identity/identity-page'));
const JobsPage = lazy(() => import('@/features/jobs/jobs-page'));
const AgentPage = lazy(() => import('@/features/agent/agent-page'));
const AssessmentPage = lazy(() => import('@/features/assessment/assessment-page'));
const InterviewPage = lazy(() => import('@/features/interview/interview-page'));
const ProfilePage = lazy(() => import('@/features/profile/profile-page'));
const SettingsPage = lazy(() => import('@/features/settings/settings-page'));
const ImpactPage = lazy(() => import('@/features/impact/impact-page'));
const NotFoundPage = lazy(() => import('@/features/not-found/not-found-page'));

function RootProviders(): ReactNode {
  return (
    <AuthProvider>
      <CareerProvider>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </CareerProvider>
    </AuthProvider>
  );
}

/** Application route table. Every navigation target resolves to a real page. */
export const router = createBrowserRouter([
  {
    element: <RootProviders />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <LandingPage /> },
          { path: 'auth', element: <AuthPage /> },
        ],
      },
      {
        element: <OnboardingGate />,
        children: [{ path: 'onboarding', element: <OnboardingPage /> }],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: 'dashboard', element: <DashboardPage /> },
              { path: 'discover', element: <DiscoverPage /> },
              { path: 'roadmap', element: <RoadmapPage /> },
              { path: 'learn', element: <LearnPage /> },
              { path: 'build', element: <BuildPage /> },
              { path: 'opportunities', element: <OpportunitiesPage /> },
              { path: 'identity', element: <IdentityPage /> },
              { path: 'jobs', element: <JobsPage /> },
              { path: 'agent', element: <AgentPage /> },
              { path: 'assessment', element: <AssessmentPage /> },
              { path: 'interview', element: <InterviewPage /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'settings', element: <SettingsPage /> },
              { path: 'impact', element: <ImpactPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
