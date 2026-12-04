import { useEffect, useRef, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth-context';
import { useCareer } from '@/store/career-context';
import type { CareerState } from '@shared/types';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';

/** Full-screen loading indicator for route-level suspense boundaries. */
export function PageLoader({ label = 'Loading' }: { label?: string }): React.JSX.Element {
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-navy-500">
        <Loader2 className="h-7 w-7 animate-spin text-electric-600" aria-hidden="true" />
        <p className="text-sm font-medium">{label}…</p>
      </div>
    </div>
  );
}

/**
 * Deep links are part of the demo: when no session exists, start the clearly
 * labelled demo student automatically instead of bouncing to a login screen.
 * Returns true while that session is being created.
 */
function useDemoFallback(user: unknown): boolean {
  const { startDemo } = useAuth();
  const started = useRef(false);
  useEffect(() => {
    if (!user && !started.current) {
      started.current = true;
      startDemo();
    }
  }, [user, startDemo]);
  return !user;
}

interface SessionGate {
  readonly state: CareerState | null;
  readonly gate: React.JSX.Element | null;
}

/** Shared gate: ensures a (demo) session and loaded state, or returns a loader. */
function useSessionGate(loadingLabel: string): SessionGate {
  const { user } = useAuth();
  const { state, status } = useCareer();
  const pendingDemo = useDemoFallback(user);
  if (!user || pendingDemo) {
    return { state, gate: <PageLoader label="Starting the demo" /> };
  }
  if (status === 'loading' || !state) {
    return { state, gate: <PageLoader label={loadingLabel} /> };
  }
  return { state, gate: null };
}

/** Blocks private pages until a session and state are ready (auto-starts the demo). */
export function RequireAuth(): React.JSX.Element {
  const { state, gate } = useSessionGate('Loading your career journey');
  if (gate !== null || state === null) {
    return gate ?? <PageLoader label="Loading your career journey" />;
  }
  if (!state.profile.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }
  return <Outlet />;
}

/** Keeps onboarding available only while it is unfinished. */
export function OnboardingGate(): React.JSX.Element {
  const { state, gate } = useSessionGate('Preparing onboarding');
  if (gate !== null || state === null) {
    return gate ?? <PageLoader label="Preparing onboarding" />;
  }
  if (state.profile.onboardingComplete) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

/** Full-page error surface with a safe retry path. */
export function ErrorPage({
  title,
  description,
}: {
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <main id="main" className="grid min-h-[70vh] place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-navy-600">{description}</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <a href="/dashboard" className={buttonStyles('secondary')}>
            Go to dashboard
          </a>
        </div>
      </div>
    </main>
  );
}

/** React Router error element. Never renders raw error messages. */
export function RouteErrorPage(): ReactNode {
  return (
    <ErrorPage
      title="This page hit an unexpected error"
      description="Your saved progress is safe. Reloading usually fixes it; if not, return to the dashboard."
    />
  );
}
