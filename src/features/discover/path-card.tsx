import { Check, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/surface';

export interface PathView {
  readonly careerId: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly matchScore: number;
  readonly reasons: readonly string[];
  readonly requiredSkills: readonly { readonly name: string; readonly target: number }[];
}

/** One explainable career suggestion with a direct "set as goal" action. */
export function PathCard({
  path,
  isGoal,
  onChoose,
}: {
  path: PathView;
  isGoal: boolean;
  onChoose: () => void;
}): React.JSX.Element {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-navy-950">{path.title}</h3>
          <p className="mt-0.5 text-sm text-electric-700">{path.tagline}</p>
        </div>
        <div
          className="shrink-0 rounded-xl bg-navy-950 px-3 py-2 text-center text-white"
          aria-label={`${path.matchScore}% match`}
        >
          <p className="text-lg font-bold tabular-nums leading-none">{path.matchScore}</p>
          <p className="mt-0.5 text-[0.6rem] uppercase tracking-wide text-navy-300">match</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-navy-600">{path.summary}</p>
      <ul className="mt-4 space-y-1.5">
        {path.reasons.map((reason) => (
          <li key={reason} className="flex items-start gap-2 text-xs text-navy-700">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            {reason}
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-navy-500">
          Skills this path needs
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {path.requiredSkills.slice(0, 6).map((skill) => (
            <Badge key={skill.name} tone="slate">
              {skill.name} · L{skill.target}
            </Badge>
          ))}
        </div>
      </div>
      <div className="mt-auto pt-5">
        {isGoal ? (
          <Badge tone="green" icon={Target}>
            This is your goal
          </Badge>
        ) : (
          <Button className="w-full" size="sm" onClick={onChoose}>
            Set as my goal
          </Button>
        )}
      </div>
    </article>
  );
}
