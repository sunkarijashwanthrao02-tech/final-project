import { Compass, LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { computeReadiness } from '@shared/engine/readiness';
import { useAuth } from '@/features/auth/auth-context';
import { useCareer } from '@/store/career-context';
import { cn, initials } from '@/lib/utils';
import { ProgressBar } from '@/components/ui/surface';
import { ACCOUNT_NAV, DASHBOARD_NAV, JOURNEY_NAV, PRACTICE_NAV, type NavItem } from './nav';

function Logo(): React.JSX.Element {
  return (
    <Link
      to="/dashboard"
      className="flex items-center gap-2.5 rounded-lg"
      aria-label="CareerOS dashboard"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 text-white shadow-glow">
        <Compass className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Career<span className="text-electric-300">OS</span>
      </span>
    </Link>
  );
}

function NavGroup({
  label,
  items,
}: {
  label: string;
  items: readonly NavItem[];
}): React.JSX.Element {
  return (
    <div>
      <p className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy-300">
        {label}
      </p>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-electric-500/15 text-white ring-1 ring-inset ring-electric-400/30'
                    : 'text-navy-200 hover:bg-white/5 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-electric-300' : 'text-navy-300',
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.step ? (
                    <span
                      className={cn(
                        'grid h-5 w-5 place-items-center rounded-md text-[0.65rem] font-semibold tabular-nums',
                        isActive
                          ? 'bg-electric-400/20 text-electric-200'
                          : 'bg-white/5 text-navy-300',
                      )}
                      aria-hidden="true"
                    >
                      {item.step}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReadinessMini(): React.JSX.Element | null {
  const { state } = useCareer();
  const { user, logout } = useAuth();
  if (!state || !user) {
    return null;
  }
  const readiness = computeReadiness(state);
  return (
    <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-inset ring-white/10">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-navy-300">Career readiness</p>
        <span className="text-lg font-semibold tabular-nums text-white">{readiness.total}</span>
      </div>
      <div className="mt-2">
        <ProgressBar value={readiness.total} label="Career readiness" showValue={false} hideLabel />
      </div>
      <p className="mt-1.5 text-[0.7rem] text-navy-300">{readiness.label}</p>
      <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-electric-500/20 text-[0.65rem] font-semibold text-electric-200">
          {initials(user.name)}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-navy-200">
          {user.name}
          {user.demo ? <span className="ml-1 text-electric-300">(Demo)</span> : null}
        </span>
        <button
          type="button"
          onClick={logout}
          className="rounded-md p-1 text-navy-300 hover:bg-white/10 hover:text-white"
          aria-label="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Desktop navigation. Hidden below lg; the mobile drawer mirrors it. */
export function Sidebar(): React.JSX.Element {
  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col bg-navy-950 px-4 py-5 lg:flex"
      aria-label="Sidebar"
    >
      <Logo />
      <nav className="mt-7 flex-1 space-y-6 overflow-y-auto pr-1" aria-label="Main navigation">
        <NavGroup label="Overview" items={[DASHBOARD_NAV]} />
        <NavGroup label="Your journey" items={JOURNEY_NAV} />
        <NavGroup label="Practice" items={PRACTICE_NAV} />
        <NavGroup label="Account" items={ACCOUNT_NAV} />
      </nav>
      <div className="mt-4">
        <ReadinessMini />
      </div>
    </aside>
  );
}
