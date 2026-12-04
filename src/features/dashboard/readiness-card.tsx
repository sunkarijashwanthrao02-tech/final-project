import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NextBestAction } from '@shared/engine/next-action';
import type { ReadinessBreakdown } from '@shared/engine/readiness';
import { buttonStyles } from '@/lib/button-styles';

const COMPONENTS = [
  { key: 'skills', label: 'Skills', weight: '40%' },
  { key: 'roadmap', label: 'Roadmap', weight: '25%' },
  { key: 'portfolio', label: 'Portfolio', weight: '15%' },
  { key: 'market', label: 'Market signal', weight: '10%' },
  { key: 'consistency', label: 'Momentum', weight: '10%' },
] as const;

/** Readiness score with its transparent five-part breakdown and next action. */
export function ReadinessCard({
  readiness,
  nextAction,
}: {
  readiness: ReadinessBreakdown;
  nextAction: NextBestAction;
}): React.JSX.Element {
  return (
    <section
      className="overflow-hidden rounded-2xl bg-navy-950 text-white shadow-lift"
      aria-labelledby="readiness-title"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy-300">
              Career readiness
            </p>
            <p id="readiness-title" className="mt-1 text-4xl font-bold tabular-nums">
              {readiness.total}
              <span className="text-lg font-medium text-navy-300">/100</span>
            </p>
            <p className="mt-1 text-sm text-electric-300">{readiness.label}</p>
          </div>
          <div
            className="grid h-16 w-16 place-items-center rounded-full border-4 border-electric-500/30 text-sm font-semibold"
            aria-hidden="true"
          >
            {readiness.total}%
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {COMPONENTS.map((item) => (
            <div key={item.key}>
              <div className="mb-1 flex justify-between text-[0.7rem] text-navy-300">
                <span>
                  {item.label} <span className="text-navy-300">· {item.weight}</span>
                </span>
                <span className="tabular-nums">{readiness[item.key]}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-electric-400 to-violet-400"
                  style={{ width: `${readiness[item.key]}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 bg-white/5 p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-electric-300">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" /> Next best action
        </p>
        <h2 className="mt-1.5 text-lg font-semibold text-white">{nextAction.title}</h2>
        <p className="mt-1 text-sm text-navy-200">{nextAction.reason}</p>
        <Link to={nextAction.href} className={buttonStyles('white', 'sm', 'mt-4')}>
          {nextAction.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
