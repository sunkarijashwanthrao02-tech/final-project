import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { LANDING_MODULES, BEFORE, AFTER } from './landing-content';

export function Clarity(): React.JSX.Element {
  return (
    <section id="clarity" className="mx-auto max-w-content scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="eyebrow">Confusion to clarity</p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
          The same student, twelve weeks apart
        </h2>
        <p className="mt-2 text-sm text-navy-600">
          CareerOS does not promise a job. It replaces scattered effort with a connected plan you
          can act on today.
        </p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-navy-200 bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-500">
            Before · career confusion
          </p>
          <ul className="mt-4 space-y-3">
            {BEFORE.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-navy-700">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-electric-200 bg-gradient-to-br from-electric-50 to-violet-50 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-electric-700">
            After · career clarity
          </p>
          <ul className="mt-4 space-y-3">
            {AFTER.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-navy-800">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-electric-600"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Modules(): React.JSX.Element {
  return (
    <section id="modules" className="scroll-mt-24 bg-white py-16">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Eight building blocks</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">One connected career ecosystem</h2>
          <p className="mt-2 text-sm text-navy-600">
            Each module answers one question, reads from the modules before it and feeds the ones
            after it.
          </p>
        </div>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_MODULES.map((module) => (
            <li key={module.title}>
              <Link
                to="/auth"
                className="group flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-4 transition hover:-translate-y-0.5 hover:border-electric-200 hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-electric-50 text-electric-700">
                    <module.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-navy-500">
                    0{module.step}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-navy-950">{module.title}</h3>
                <p className="mt-1 text-xs text-navy-600">{module.question}</p>
                <span className="mt-3 flex items-center gap-1 text-xs font-medium text-electric-700 opacity-0 transition group-hover:opacity-100">
                  Open <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HowItWorks(): React.JSX.Element {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  const steps = [
    {
      title: 'Tell us where you are',
      body: 'Year, interests, current skills and the ambition you can put into words.',
    },
    {
      title: 'Get one connected plan',
      body: 'Three explainable paths, a 24-week roadmap, ranked gaps and free resources.',
    },
    {
      title: 'Do the next best thing',
      body: 'Complete a task, ship a project, save an opportunity — and watch readiness move.',
    },
  ];
  return (
    <section id="how" className="mx-auto max-w-content scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Built for the messy middle of student life
          </h2>
          <p className="mt-2 text-sm text-navy-600">
            No perfect profile required. Start with what you have; the engine recalculates gaps and
            readiness after every action, and tells you what changed.
          </p>
          <ol className="mt-6 space-y-4">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-950 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-navy-950">{step.title}</h3>
                  <p className="mt-0.5 text-sm text-navy-600">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl bg-navy-950 p-8 text-white">
          <p className="eyebrow text-electric-300">Try it in one click</p>
          <h2 className="mt-2 text-2xl font-bold text-white">Meet the demo student</h2>
          <p className="mt-2 text-sm text-navy-200">
            First-year B.Tech, comfortable in C, basic Python, curious about AI, aiming at AI
            Engineer. Explore a fully seeded journey — every number comes from the same engine you
            will use.
          </p>
          <Button
            variant="white"
            className="mt-6"
            onClick={() => {
              startDemo();
              navigate('/dashboard');
            }}
          >
            Open the demo dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <p className="mt-4 text-xs text-navy-300">
            Demo data is labelled throughout. Reset it any time in Settings.
          </p>
        </div>
      </div>
    </section>
  );
}
