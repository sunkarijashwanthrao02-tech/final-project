import { Compass } from 'lucide-react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';

function PublicHeader(): React.JSX.Element {
  const { user, startDemo } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label="CareerOS home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 text-white shadow-glow">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-navy-950">
            Career<span className="text-electric-600">OS</span>
          </span>
        </Link>
        <nav
          aria-label="Public navigation"
          className="hidden items-center gap-6 text-sm font-medium text-navy-600 md:flex"
        >
          <a href="/#modules" className="hover:text-navy-950">
            The 8 building blocks
          </a>
          <a href="/#how" className="hover:text-navy-950">
            How it works
          </a>
          <a href="/#clarity" className="hover:text-navy-950">
            Confusion to clarity
          </a>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className={buttonStyles('primary', 'sm')}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-100 sm:block"
              >
                Sign in
              </Link>
              <Button
                size="sm"
                onClick={() => {
                  startDemo();
                  navigate('/dashboard');
                }}
              >
                Try demo
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function PublicFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-navy-100 bg-white">
      <div className="mx-auto flex max-w-content flex-col gap-3 px-4 py-8 text-sm text-navy-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          <span className="font-semibold text-navy-900">CareerOS</span> · Education and Career
          Development
        </p>
        <p>Stop Guessing Your Future. Start Building It.</p>
      </div>
    </footer>
  );
}

/** Shared layout for landing, auth and onboarding. */
export function PublicLayout(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-navy-50">
      <PublicHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
