import { ArrowRight, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import { createDemoState } from '@shared/data/demo';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeSkillGaps } from '@shared/engine/gaps';
import { computeNextBestAction } from '@shared/engine/next-action';
import { computeReadiness } from '@shared/engine/readiness';
import { getCareer } from '@shared/data/careers';

/** Static product preview built from the demo student's real engine output. */
export function HeroPreview(): React.JSX.Element {
  const { readiness, gaps, nextAction } = useMemo(() => {
    const demo = createDemoState();
    const profile = effectiveProfile(demo.profile, demo.roadmap);
    const career = getCareer(profile.goalCareerId);
    return {
      readiness: computeReadiness(demo),
      gaps: computeSkillGaps(profile, career).slice(0, 3),
      nextAction: computeNextBestAction(demo),
    };
  }, []);

  return (
    <div className="relative">
      <div
        className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-electric-500/20 to-violet-500/20 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative rounded-3xl bg-white p-5 shadow-lift ring-1 ring-white/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-navy-500">Aarav · Year 1 · B.Tech</p>
            <p className="text-sm font-semibold text-navy-950">AI Engineer track</p>
          </div>
          <span className="chip bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200">
            Demo
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between rounded-2xl bg-navy-950 p-4 text-white">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy-300">
              Career readiness
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {readiness.total}
              <span className="text-base font-medium text-navy-300">/100</span>
            </p>
            <p className="text-xs text-electric-300">{readiness.label}</p>
          </div>
          <TrendingUp className="h-7 w-7 text-electric-300" aria-hidden="true" />
        </div>
        <div className="mt-4 space-y-2.5">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy-500">
            Biggest gaps
          </p>
          {gaps.map((gap) => (
            <div key={gap.skillId}>
              <div className="flex justify-between text-xs text-navy-700">
                <span>{gap.name}</span>
                <span className="tabular-nums text-navy-500">
                  {gap.current}/{gap.target}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-navy-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-electric-500 to-violet-500"
                  style={{ width: `${(gap.current / gap.target) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-electric-200 bg-electric-50 p-3">
          <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-wide text-electric-700">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> Next best action
          </p>
          <p className="mt-1 text-sm font-semibold text-navy-950">{nextAction.title}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-navy-600">{nextAction.reason}</p>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Task complete · readiness +2 · gaps refreshed
          <ArrowRight className="ml-auto h-3.5 w-3.5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
