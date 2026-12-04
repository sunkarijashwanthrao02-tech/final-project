import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'blue' | 'violet' | 'green' | 'amber' | 'red' | 'slate' | 'navy';

const TONES: Record<BadgeTone, string> = {
  blue: 'bg-electric-50 text-electric-800 ring-1 ring-inset ring-electric-200',
  violet: 'bg-violet-50 text-violet-800 ring-1 ring-inset ring-violet-200',
  green: 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200',
  amber: 'bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-200',
  red: 'bg-red-50 text-red-800 ring-1 ring-inset ring-red-200',
  slate: 'bg-navy-100 text-navy-700 ring-1 ring-inset ring-navy-200',
  navy: 'bg-navy-900 text-white',
};

export function Badge({
  children,
  tone = 'slate',
  className,
  icon: Icon,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: LucideIcon;
}): React.JSX.Element {
  return (
    <span className={cn('chip', TONES[tone], className)}>
      {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  label,
  tone = 'blue',
  showValue = true,
  hideLabel = false,
  className,
}: {
  value: number;
  label: string;
  tone?: 'blue' | 'violet' | 'green';
  showValue?: boolean;
  /** Hide the visible caption when the parent already renders it (aria-label is kept). */
  hideLabel?: boolean;
  className?: string;
}): React.JSX.Element {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fill = {
    blue: 'bg-gradient-to-r from-electric-500 to-electric-600',
    violet: 'bg-gradient-to-r from-violet-500 to-violet-600',
    green: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
  }[tone];
  return (
    <div className={className}>
      {hideLabel ? null : (
        <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-medium text-navy-600">
          <span>{label}</span>
          {showValue ? <span className="tabular-nums">{clamped}%</span> : null}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-navy-100"
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500', fill)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'blue',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: 'blue' | 'violet' | 'green' | 'amber';
}): React.JSX.Element {
  const iconTone = {
    blue: 'bg-electric-50 text-electric-700',
    violet: 'bg-violet-50 text-violet-700',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  }[tone];
  return (
    <div className="card-tight flex items-start gap-3">
      <span className={cn('rounded-xl p-2.5', iconTone)}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-navy-500">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold tabular-nums text-navy-950">{value}</p>
        {hint ? <p className="mt-0.5 truncate text-xs text-navy-500">{hint}</p> : null}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-10 text-center">
      {Icon ? (
        <span className="rounded-2xl bg-navy-100 p-3 text-navy-500">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      ) : null}
      <h3 className="mt-3 text-base font-semibold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-navy-600">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
