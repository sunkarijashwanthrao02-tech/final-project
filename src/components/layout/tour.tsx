import { useState } from 'react';
import { Compass, LayoutDashboard, Route, Sparkles, Wand2 } from 'lucide-react';
import { useCareer } from '@/store/career-context';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

const STEPS = [
  {
    icon: LayoutDashboard,
    title: 'One dashboard, one source of truth',
    body: 'Readiness, skill gaps, roadmap progress and your next best action all come from the same live state. No spreadsheet juggling.',
  },
  {
    icon: Route,
    title: 'Eight connected building blocks',
    body: 'Discover → Roadmap → Learn → Build → Opportunities → Identity → Jobs → Agent. Each page shows what it reads and what it feeds.',
  },
  {
    icon: Compass,
    title: 'Next Best Action, with a reason',
    body: 'The engine always picks the highest-leverage next step and explains why — a task, a skill check, an application or an interview.',
  },
  {
    icon: Sparkles,
    title: 'Every action shows "What changed"',
    body: 'Complete a task and the notice tells you the readiness delta, skill evidence, refreshed gaps and the new next action.',
  },
  {
    icon: Wand2,
    title: 'Your AI Career Agent',
    body: 'Ask it anything. With a Gemini key configured it answers from your full context and cites the modules it used; offline it falls back to the rule-based engine, clearly labelled.',
  },
] as const;

/** Five-step tour, skippable at any point and fully keyboard operable. */
export function TourDialog(): React.JSX.Element {
  const { state, actions } = useCareer();
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);
  const completed = state?.profile.tourComplete ?? true;
  const open = Boolean(state && !completed && !dismissed);

  const finish = (): void => {
    setDismissed(true);
    actions.completeTour();
  };

  const step = STEPS[index] ?? STEPS[0];
  const Icon = step.icon;
  const last = index === STEPS.length - 1;

  return (
    <Modal
      open={open}
      onClose={finish}
      title="A 3-minute tour of CareerOS"
      description="Skip any time — nothing here is locked."
      size="sm"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={finish}>
            Skip tour
          </Button>
          <div className="flex gap-2">
            {index > 0 ? (
              <Button variant="secondary" size="sm" onClick={() => setIndex((value) => value - 1)}>
                Back
              </Button>
            ) : null}
            <Button
              size="sm"
              onClick={() => {
                if (last) {
                  finish();
                } else {
                  setIndex((value) => value + 1);
                }
              }}
            >
              {last ? 'Start building' : 'Next'}
            </Button>
          </div>
        </>
      }
    >
      <div aria-live="polite">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-electric-50 to-violet-50 text-electric-700">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
            Step {index + 1} of {STEPS.length}
          </p>
        </div>
        <h3 className="text-lg font-semibold text-navy-950">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-navy-600">{step.body}</p>
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          {STEPS.map((item, stepIndex) => (
            <span
              key={item.title}
              className={`h-1.5 flex-1 rounded-full ${stepIndex <= index ? 'bg-electric-500' : 'bg-navy-200'}`}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
