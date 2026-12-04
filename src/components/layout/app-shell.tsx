import { useCallback, useState } from 'react';
import { Compass, Menu } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ChangeNotice } from '@/components/ui/page';
import { MobileNav } from './mobile-nav';
import { Sidebar } from './sidebar';
import { TourDialog } from './tour';

/** Layout for authenticated pages: sidebar, mobile header and change notices. */
export function AppShell(): React.JSX.Element {
  const location = useLocation();
  const [menu, setMenu] = useState<{ open: boolean; path: string }>({ open: false, path: '' });
  // The menu closes automatically on navigation because it is only open on the path it was opened from.
  const menuOpen = menu.open && menu.path === location.pathname;
  const openMenu = useCallback(
    () => setMenu({ open: true, path: location.pathname }),
    [location.pathname],
  );
  const closeMenu = useCallback(() => setMenu({ open: false, path: '' }), []);

  return (
    <div className="min-h-screen bg-navy-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-navy-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Sidebar />
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-navy-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/dashboard" className="flex items-center gap-2" aria-label="CareerOS dashboard">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-electric-500 to-violet-600 text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base font-bold text-navy-950">
            Career<span className="text-electric-600">OS</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={openMenu}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-100"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          Menu
        </button>
      </header>
      <MobileNav open={menuOpen} onClose={closeMenu} />
      <div id="mobile-navigation">
        <div className="lg:pl-72">
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-content px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            <ChangeNotice />
            <Outlet />
          </main>
        </div>
      </div>
      <TourDialog />
    </div>
  );
}
