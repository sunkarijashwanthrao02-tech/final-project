import type { ReactNode } from 'react';
import { ArrowRight, CheckCircle2, Info, Sparkles, Target, TrendingUp, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES, type ModuleKey } from '@shared/engine/modules';
import type { ChangeEntry } from '@shared/types';
import { useCareer } from '@/store/career-context';
import { moduleValue } from '@/components/ui/module-values';
import { cn, humanize } from '@/lib/utils';

export function PageHeader({
  eyebrow,
  title,
  question,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  question?: string;
  description?: string;
  actions?: ReactNode;
}): React.JSX.Element {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {question ? (
          <p className="mt-1 text-base font-medium text-electric-700">{question}</p>
        ) : null}
        {description ? <p className="mt-2 max-w-2xl text-sm text-navy-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

/** Shows which modules a page reads from and feeds, making the ecosystem visible. */
export function ConnectedStrip({ module }: { module: ModuleKey }): React.JSX.Element | null {
  const { state } = useCareer();
  const meta = MODULES[module];
  if (!state || (meta.reads.length === 0 && meta.feeds.length === 0)) {
    return null;
  }
  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-white/70 px-3 py-2 text-xs text-navy-600 ring-1 ring-navy-100">
      <span className="font-semibold uppercase tracking-wide text-navy-500">Connected to</span>
      {meta.reads.length > 0 ? (
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-navy-400">reads</span>
          {meta.reads.map((key) => (
            <Link
              key={key}
              to={MODULES[key].path}
              className="chip bg-navy-100 text-navy-700 hover:bg-navy-200"
            >
              {MODULES[key].label}
              <span className="font-normal tabular-nums text-navy-600">
                {moduleValue(key, state)}
              </span>
            </Link>
          ))}
        </span>
      ) : null}
      <ArrowRight className="h-3.5 w-3.5 text-navy-400" aria-hidden="true" />
      <span className="flex flex-wrap items-center gap-1.5">
        <span className="text-navy-400">feeds</span>
        {meta.feeds.map((key) => (
          <Link
            key={key}
            to={MODULES[key].path}
            className="chip bg-electric-50 text-electric-800 hover:bg-electric-100"
          >
            {MODULES[key].label}
            <span className="font-normal tabular-nums text-electric-700">
              {moduleValue(key, state)}
            </span>
          </Link>
        ))}
      </span>
    </div>
  );
}

const ENTRY_ICON: Record<ChangeEntry['kind'], typeof Info> = {
  progress: CheckCircle2,
  skill: Sparkles,
  readiness: TrendingUp,
  content: Target,
  info: Info,
};

const ENTRY_TONE: Record<ChangeEntry['kind'], string> = {
  progress: 'text-emerald-600',
  skill: 'text-violet-600',
  readiness: 'text-electric-600',
  content: 'text-navy-500',
  info: 'text-navy-400',
};

/** Global "What changed" notice shown after every action, dismissible by the user. */
export function ChangeNotice(): React.JSX.Element | null {
  const { state, dismissChange } = useCareer();
  const notice = state?.lastChange;
  if (!notice) {
    return null;
  }
  return (
    <section
      aria-label="What changed"
      role="status"
      className="mb-6 animate-fade-up rounded-2xl border border-electric-200 bg-electric-50/80 p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-electric-700">
            What changed
          </p>
          <h2 className="mt-0.5 text-sm font-semibold text-navy-950">{notice.title}</h2>
        </div>
        <button
          type="button"
          onClick={dismissChange}
          className="rounded-lg p-1.5 text-navy-500 hover:bg-white hover:text-navy-800"
          aria-label="Dismiss what changed notice"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {notice.entries.map((entry) => {
          const Icon = ENTRY_ICON[entry.kind];
          return (
            <li key={entry.id} className="flex items-start gap-2 text-xs text-navy-700">
              <Icon
                className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', ENTRY_TONE[entry.kind])}
                aria-hidden="true"
              />
              <span>
                <span className="font-medium text-navy-500">{humanize(entry.module)}: </span>
                {entry.message}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
