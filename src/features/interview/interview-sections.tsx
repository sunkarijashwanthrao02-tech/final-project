import { RotateCcw, Trophy } from 'lucide-react';
import type { InterviewQuestion } from '@shared/data/interview';
import type { AnswerFeedback } from '@shared/engine/interview';
import { sessionScore } from '@shared/engine/interview';
import type { InterviewAttempt } from '@shared/types';
import { Button } from '@/components/ui/button';
import { RuleBasedBadge } from '@/components/ui/badges';
import { ProgressBar } from '@/components/ui/surface';
import { formatDate } from '@/lib/utils';

/** A question paired with the feedback produced when the session was scored. */
export interface GradedAnswer {
  readonly question: InterviewQuestion;
  readonly feedback: AnswerFeedback;
}

/** Props for the target-role input bar. */
interface RoleBarProps {
  readonly role: string;
  readonly onRoleChange: (next: string) => void;
  readonly onRestart: () => void;
}

/** Target role input and the "Clear answers" button above the question list. */
export function RoleBar({ role, onRoleChange, onRestart }: RoleBarProps): React.JSX.Element {
  return (
    <div className="mb-5 flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="role-input" className="label">
          Target role
        </label>
        <input
          id="role-input"
          value={role}
          onChange={(event) => onRoleChange(event.target.value)}
          className="input mt-1 w-72 py-2 text-sm"
          maxLength={80}
        />
      </div>
      <Button type="button" variant="secondary" onClick={onRestart}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear answers
      </Button>
    </div>
  );
}

/** Props for one interview question with its answer box and optional feedback. */
interface QuestionCardProps {
  readonly question: InterviewQuestion;
  readonly index: number;
  readonly value: string;
  readonly graded?: AnswerFeedback;
  readonly onChange: (text: string) => void;
}

/** One numbered question, its textarea and the per-answer rubric feedback. */
export function QuestionCard({
  question,
  index,
  value,
  graded,
  onChange,
}: QuestionCardProps): React.JSX.Element {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  return (
    <fieldset className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
      <legend className="px-1 text-sm font-semibold text-navy-950">
        {index + 1}. {question.prompt}
      </legend>
      <p className="mt-0.5 text-xs text-navy-500">{question.guidance}</p>
      <label htmlFor={`answer-${question.id}`} className="sr-only">
        Your answer to question {index + 1}
      </label>
      <textarea
        id={`answer-${question.id}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        maxLength={1200}
        placeholder="Use Situation → Action → Result. Specific numbers help."
        className="input mt-2 resize-y text-sm"
      />
      <p className="mt-1 text-[0.7rem] text-navy-400">
        {words} words · aim for 45+ with a concrete example
      </p>
      {graded ? (
        <div className="mt-2 rounded-xl bg-navy-50 p-3" role="status">
          <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
            <span>Answer score</span>
            <span>{graded.score}/100</span>
          </div>
          <ProgressBar value={graded.score} label="Answer score" showValue={false} />
          <p className="mt-2 text-xs text-emerald-800">+ {graded.strengths.join(' · ')}</p>
          {graded.improvements.length > 0 ? (
            <p className="mt-1 text-xs text-amber-800">
              Improve: {graded.improvements.join(' · ')}
            </p>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}

/** Props for the dark session summary banner. */
interface SessionSummaryProps {
  readonly graded: readonly GradedAnswer[];
  readonly answeredCount: number;
  readonly total: number;
  readonly role: string;
  readonly onRestart: () => void;
}

/** Dark banner showing the scored interview readiness estimate for the session. */
export function SessionSummary({
  graded,
  answeredCount,
  total,
  role,
  onRestart,
}: SessionSummaryProps): React.JSX.Element {
  return (
    <section
      className="mb-6 rounded-2xl bg-gradient-to-br from-navy-950 to-navy-800 p-6 text-white"
      aria-label="Session summary"
    >
      <p className="eyebrow text-electric-300">Session complete</p>
      <div className="mt-1 flex flex-wrap items-end gap-4">
        <p className="text-5xl font-bold">{sessionScore(graded.map((item) => item.feedback))}</p>
        <div className="pb-1 text-sm text-navy-200">
          <p>/100 interview readiness estimate</p>
          <p>
            {answeredCount}/{total} substantive answers · {role}
          </p>
        </div>
        <RuleBasedBadge />
      </div>
      <p className="mt-3 max-w-2xl text-sm text-navy-200">
        This deterministic rubric scores length, keyword signals and structure. It is coaching
        feedback, not a hiring prediction. Per-question notes are below.
      </p>
      <Button className="mt-4" variant="white" size="sm" onClick={onRestart}>
        Practise again
      </Button>
    </section>
  );
}

/** Card listing the five most recent interview sessions. */
export function RecentSessionsCard({
  interviews,
}: {
  interviews: readonly InterviewAttempt[];
}): React.JSX.Element {
  return (
    <section className="card">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-navy-950">
        <Trophy className="h-4 w-4 text-violet-600" aria-hidden="true" /> Recent sessions
      </h2>
      {interviews.length === 0 ? (
        <p className="mt-2 text-xs text-navy-600">
          No sessions yet — your first attempt sets the baseline.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {[...interviews]
            .reverse()
            .slice(0, 5)
            .map((attempt) => (
              <li
                key={attempt.id}
                className="flex items-center justify-between gap-2 text-xs text-navy-600"
              >
                <span className="truncate">{attempt.role}</span>
                <span className="font-semibold text-navy-900">{attempt.score}/100</span>
                <span className="text-navy-400">{formatDate(attempt.at)}</span>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}

/** Explainer card describing the STAR answer habit. */
export function StarHabitCard(): React.JSX.Element {
  return (
    <section className="card">
      <h2 className="text-sm font-semibold text-navy-950">The STAR habit</h2>
      <ul className="mt-2 space-y-1 text-xs text-navy-600">
        <li>
          <strong>S</strong>ituation — one line of context
        </li>
        <li>
          <strong>T</strong>ask — what you owned
        </li>
        <li>
          <strong>A</strong>ction — the decisions you made
        </li>
        <li>
          <strong>R</strong>esult — a number or a learning
        </li>
      </ul>
    </section>
  );
}
