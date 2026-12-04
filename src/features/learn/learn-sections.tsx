import { ArrowRight, Clock, ExternalLink, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LearningResource } from '@shared/data/resources';
import type { GapSummary } from '@shared/engine/gaps';
import type { LearningStep } from '@shared/engine/learning';
import { Badge, ProgressBar } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';

const KIND_LABEL = {
  course: 'Course',
  docs: 'Docs',
  practice: 'Practice',
  community: 'Community',
} as const;

/** Three compact stat cards: skill coverage, estimated effort and open gaps. */
export function LearnStatsSection({
  summary,
  hours,
  weeks,
  weeklyHours,
  openGaps,
}: {
  summary: GapSummary;
  hours: number;
  weeks: number;
  weeklyHours: number;
  openGaps: number;
}): React.JSX.Element {
  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-3">
      <div className="card-tight">
        <p className="text-xs text-navy-500">Skill coverage</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-navy-950">
          {summary.closedPercent}%
        </p>
        <ProgressBar
          className="mt-2"
          value={summary.closedPercent}
          label="Skill coverage"
          showValue={false}
          tone="green"
        />
      </div>
      <div className="card-tight">
        <p className="text-xs text-navy-500">Estimated effort</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-navy-950">{hours}h</p>
        <p className="text-xs text-navy-500">
          ~{weeks} weeks at {weeklyHours}h/week
        </p>
      </div>
      <div className="card-tight">
        <p className="text-xs text-navy-500">Open gaps</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-navy-950">{openGaps}</p>
        <p className="text-xs text-navy-500">{summary.metCount} skills already at target</p>
      </div>
    </div>
  );
}

/** Celebration card shown when the learning plan has no open gaps. */
export function AllCoveredCard(): React.JSX.Element {
  return (
    <div className="card text-center">
      <GraduationCap className="mx-auto h-8 w-8 text-emerald-600" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold">Every target skill is covered</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-navy-600">
        Your next leverage is depth: ship a harder project or run an interview to test the
        knowledge.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <Link to="/build" className={buttonStyles('primary', 'sm')}>
          Find a project
        </Link>
        <Link to="/interview" className={buttonStyles('secondary', 'sm')}>
          Practise an interview
        </Link>
      </div>
    </div>
  );
}

/** One resource tile inside a learning step; opens in a new tab. */
export function ResourceCard({ resource }: { resource: LearningResource }): React.JSX.Element {
  return (
    <li>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full flex-col rounded-xl border border-navy-100 p-3 transition-colors hover:border-electric-200 hover:bg-electric-50/40"
      >
        <span className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-navy-500">
          {KIND_LABEL[resource.kind]}
          <ExternalLink
            className="h-3.5 w-3.5 text-navy-400 group-hover:text-electric-600"
            aria-hidden="true"
          />
        </span>
        <span className="mt-1 text-sm font-medium text-navy-900">{resource.title}</span>
        <span className="text-xs text-navy-500">
          {resource.provider}
          {resource.note ? ` · ${resource.note}` : ''}
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </li>
  );
}

/** A single ordered learning step with its badges, rationale and resources. */
export function LearningStepCard({ step }: { step: LearningStep }): React.JSX.Element {
  return (
    <li className="card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-electric-600 text-sm font-bold text-white"
          aria-hidden="true"
        >
          {step.order}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-navy-950">{step.name}</h2>
            <Badge tone={step.target - step.current >= 2 ? 'amber' : 'blue'}>
              Level {step.current} → {step.target}
            </Badge>
            <span className="flex items-center gap-1 text-xs text-navy-500">
              <Clock className="h-3 w-3" aria-hidden="true" /> ~{step.estimatedHours}h
            </span>
          </div>
          <p className="mt-1 text-sm text-navy-600">{step.rationale}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {step.resources.map((resource) => (
              <ResourceCard key={resource.url} resource={resource} />
            ))}
            {step.resources.length === 0 ? (
              <li className="rounded-xl border border-dashed border-navy-200 p-3 text-xs text-navy-500">
                No curated link yet — ask the AI Career Agent for a starting point.
              </li>
            ) : null}
          </ul>
        </div>
        <Link
          to={`/assessment?skill=${step.skillId}`}
          className={buttonStyles('secondary', 'sm', 'shrink-0')}
        >
          Check level <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

/** Ordered list of learning steps built from the learner's open skill gaps. */
export function LearningPlanList({ plan }: { plan: readonly LearningStep[] }): React.JSX.Element {
  return (
    <ol className="space-y-3">
      {plan.map((step) => (
        <LearningStepCard key={step.skillId} step={step} />
      ))}
    </ol>
  );
}
