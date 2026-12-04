import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NextBestAction } from '@shared/engine/next-action';
import type { CareerState } from '@shared/types';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';

const QUICK_SKILLS = ['sql', 'ml', 'llm', 'git'];

/** Sidebar: the computed next best action, agent context and one-click skills. */
export function AgentAside({
  nextAction,
  state,
  onAddSkill,
}: {
  nextAction: NextBestAction;
  state: CareerState;
  onAddSkill: (skillId: string) => void;
}): React.JSX.Element {
  const missing = QUICK_SKILLS.filter(
    (id) => !state.profile.skills.some((skill) => skill.id === id),
  );
  return (
    <aside className="space-y-4">
      <section className="rounded-2xl bg-navy-950 p-5 text-white shadow-card">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-electric-300">
          Next best action
        </p>
        <h2 className="mt-1 text-base font-semibold text-white">{nextAction.title}</h2>
        <p className="mt-1 text-xs text-navy-200">{nextAction.reason}</p>
        <Link to={nextAction.href} className={buttonStyles('white', 'sm', 'mt-3')}>
          {nextAction.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </section>
      <section className="card">
        <h2 className="text-sm font-semibold text-navy-950">What the agent can see</h2>
        <ul className="mt-2 space-y-1 text-xs text-navy-600">
          <li>Goal and readiness breakdown</li>
          <li>Top skill gaps and roadmap progress</li>
          <li>Projects and application count</li>
        </ul>
        <p className="mt-3 rounded-lg bg-navy-50 p-2 text-[0.7rem] text-navy-500">
          Your email and user id are never sent to the model. Answers are cached by a profile hash.
        </p>
      </section>
      <section className="card">
        <h2 className="text-sm font-semibold text-navy-950">One-click profile actions</h2>
        <p className="mt-1 text-xs text-navy-600">
          When the agent suggests adding a missing skill, confirm it here.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {missing.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onAddSkill(id)}>
              + {id.toUpperCase()}
            </Button>
          ))}
        </div>
      </section>
    </aside>
  );
}
