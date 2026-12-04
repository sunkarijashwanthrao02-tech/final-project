import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ACCOUNT_NAV, DASHBOARD_NAV, JOURNEY_NAV, PRACTICE_NAV, type NavItem } from './nav';

function DrawerLink({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate: () => void;
}): React.JSX.Element {
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
          isActive ? 'bg-electric-50 text-electric-800' : 'text-navy-700 hover:bg-navy-50',
        )
      }
    >
      <item.icon className="h-4 w-4 text-navy-500" aria-hidden="true" />
      {item.label}
      {item.step ? <span className="ml-auto text-xs text-navy-300">{item.step}</span> : null}
    </NavLink>
  );
}

function DrawerGroup({
  label,
  items,
  onNavigate,
}: {
  label: string;
  items: readonly NavItem[];
  onNavigate: () => void;
}): React.JSX.Element {
  return (
    <div>
      <p className="mb-1.5 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy-300">
        {label}
      </p>
      <ul>
        {items.map((item) => (
          <li key={item.to}>
            <DrawerLink item={item} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Off-canvas navigation for small screens with Escape and focus handling. */
export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}): React.JSX.Element | null {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-navy-950/60"
        onClick={onClose}
        aria-label="Close navigation menu"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col bg-white shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
          <p className="text-sm font-semibold text-navy-900">Menu</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-navy-500 hover:bg-navy-100"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Mobile navigation">
          <DrawerGroup label="Overview" items={[DASHBOARD_NAV]} onNavigate={onClose} />
          <DrawerGroup label="Your journey" items={JOURNEY_NAV} onNavigate={onClose} />
          <DrawerGroup label="Practice" items={PRACTICE_NAV} onNavigate={onClose} />
          <DrawerGroup label="Account" items={ACCOUNT_NAV} onNavigate={onClose} />
        </nav>
      </div>
    </div>
  );
}
