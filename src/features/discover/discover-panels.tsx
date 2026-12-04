import { ArrowRight, Compass, Loader2, Sparkles } from 'lucide-react';
import type { Skill } from '@shared/types';
import { Button } from '@/components/ui/button';
import { TextArea } from '@/components/ui/form';
import { InterestChecklist } from '@/components/ui/interest-checklist';
import { AiBadge, RuleBasedBadge } from '@/components/ui/badges';
import { PathCard, type PathView } from './path-card';

const skillsSummary = (skills: readonly Skill[]): string =>
  skills.length > 0
    ? skills.map((skill) => `${skill.name} ${skill.level}/5`).join(' · ')
    : 'None listed yet — you can add skills in Profile.';

/** Left panel: interests, ambition and the current skill snapshot. */
export function DiscoverInputs({
  interests,
  ambition,
  error,
  busy,
  skills,
  onToggle,
  onAmbition,
  onSubmit,
}: {
  interests: readonly string[];
  ambition: string;
  error: string;
  busy: boolean;
  skills: readonly Skill[];
  onToggle: (interest: string) => void;
  onAmbition: (value: string) => void;
  onSubmit: () => void;
}): React.JSX.Element {
  return (
    <section className="card h-fit" aria-labelledby="discover-form-title">
      <h2 id="discover-form-title" className="section-title">
        Your inputs
      </h2>
      <p className="mt-1 text-sm text-navy-600">
        The more honest the inputs, the more useful the paths.
      </p>
      <InterestChecklist
        legend="Interests"
        interests={interests}
        onToggle={onToggle}
        className="mt-4"
      />
      <div className="mt-4">
        <TextArea
          id="ambition"
          label="Your ambition"
          value={ambition}
          onChange={(event) => onAmbition(event.target.value)}
          maxLength={400}
          hint="What do you want to build or become?"
        />
      </div>
      <div className="mt-3 rounded-xl bg-navy-50 p-3 text-xs text-navy-600">
        <p className="font-medium text-navy-800">Current skills</p>
        <p className="mt-1">{skillsSummary(skills)}</p>
      </div>
      {error ? (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <Button className="mt-4 w-full" onClick={onSubmit} disabled={busy}>
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
        {busy ? 'Finding paths…' : 'Suggest three paths'}
      </Button>
      <p className="mt-2 text-center text-xs text-navy-500">
        Uses Gemini when configured; otherwise the same engine rules.
      </p>
    </section>
  );
}

function EmptyPaths(): React.JSX.Element {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-16 text-center">
      <Compass className="h-8 w-8 text-navy-400" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-navy-900">No paths yet</h3>
      <p className="mt-1 max-w-sm text-sm text-navy-600">
        Choose a few interests, describe your ambition, and run the suggestion engine.
      </p>
    </div>
  );
}

/** Right panel: AI/rule provenance, explainable path cards and the current goal. */
export function DiscoverResults({
  paths,
  source,
  offlineReason,
  goal,
  onChoose,
  onOpenRoadmap,
}: {
  paths: readonly PathView[];
  source: 'gemini' | 'rules' | null;
  offlineReason: string;
  goal: { careerId: string; title: string } | null;
  onChoose: (path: PathView) => void;
  onOpenRoadmap: () => void;
}): React.JSX.Element {
  return (
    <section aria-labelledby="discover-results-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="discover-results-title" className="section-title">
          Your paths
        </h2>
        {source === 'gemini' ? <AiBadge /> : null}
        {source === 'rules' ? <RuleBasedBadge /> : null}
      </div>
      {offlineReason ? (
        <p
          role="status"
          className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200"
        >
          {offlineReason}
        </p>
      ) : null}
      {paths.length === 0 ? (
        <EmptyPaths />
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          {paths.map((path) => (
            <PathCard
              key={path.careerId}
              path={path}
              isGoal={goal?.careerId === path.careerId}
              onChoose={() => onChoose(path)}
            />
          ))}
        </div>
      )}
      {goal ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-navy-600">
          Current goal: <strong className="text-navy-950">{goal.title}</strong>
          <Button variant="ghost" size="sm" onClick={onOpenRoadmap}>
            Open roadmap <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </p>
      ) : null}
    </section>
  );
}
