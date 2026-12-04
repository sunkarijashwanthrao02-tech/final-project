import { ClipboardCheck } from 'lucide-react';
import { skillName } from '@shared/data/skills';
import type { AssessmentAttempt } from '@shared/types';
import { formatDate } from '@/lib/utils';

/** Explainer card describing how checks turn answers into evidence. */
export function AssessmentWhyCard(): React.JSX.Element {
  return (
    <section className="card">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-950">
        <ClipboardCheck className="h-4 w-4 text-electric-600" aria-hidden="true" /> Why this works
      </h2>
      <p className="mt-1 text-xs text-navy-600">
        Each answer maps to a depth of evidence, from "never used it" to "taught others". The
        average becomes a level from 0 to 5, so the result is explainable rather than a mystery
        score.
      </p>
      <p className="mt-2 text-xs text-navy-500">
        Checks never lower a stored level — they only add evidence.
      </p>
    </section>
  );
}

/** Card listing the five most recent assessment attempts. */
export function RecentChecksCard({
  assessments,
}: {
  assessments: readonly AssessmentAttempt[];
}): React.JSX.Element {
  return (
    <section className="card">
      <h2 className="text-sm font-semibold text-navy-950">Recent checks</h2>
      {assessments.length === 0 ? (
        <p className="mt-2 text-xs text-navy-600">No checks yet.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {[...assessments]
            .reverse()
            .slice(0, 5)
            .map((attempt) => (
              <li key={attempt.id} className="text-xs text-navy-600">
                <span className="font-medium text-navy-900">
                  {attempt.skillIds.map(skillName).join(', ')}
                </span>
                <span className="block">
                  {attempt.correct}/{attempt.total} points · {formatDate(attempt.at)}
                </span>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
