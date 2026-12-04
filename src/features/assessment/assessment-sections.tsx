import { CheckCircle2 } from 'lucide-react';
import type { AssessmentQuestion } from '@shared/data/assessment';
import { SKILLS, SKILL_LEVEL_LABELS, skillName } from '@shared/data/skills';
import type { AssessmentResult } from '@shared/engine/assessment';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/surface';

/** Props for the green summary card shown once a check has been scored. */
interface AssessmentResultCardProps {
  readonly result: AssessmentResult;
  readonly before: number;
  readonly onClear: () => void;
  readonly onRetake: () => void;
}

/** Summary card announcing the scored level of the latest check. */
export function AssessmentResultCard({
  result,
  before,
  onClear,
  onRetake,
}: AssessmentResultCardProps): React.JSX.Element {
  return (
    <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5" role="status">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
        <h3 className="text-base font-semibold text-emerald-900">
          Level {result.level} · {SKILL_LEVEL_LABELS[result.level]}
        </h3>
      </div>
      <p className="mt-1 text-sm text-emerald-900">{result.verdict}</p>
      <p className="mt-2 text-xs text-emerald-800">
        {result.points}/{result.maxPoints} points · stored level {before} →{' '}
        {Math.max(before, result.level)}. Gaps and readiness were recalculated.
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={onClear}>
          Check another skill
        </Button>
        <Button size="sm" variant="secondary" onClick={onRetake}>
          Retake this skill
        </Button>
      </div>
    </div>
  );
}

/** Props for a single numbered assessment question fieldset. */
interface AssessmentQuestionFieldsetProps {
  readonly question: AssessmentQuestion;
  readonly index: number;
  readonly selected: number | undefined;
  readonly onSelect: (points: number) => void;
}

/** One numbered question with its radio options and explanation. */
export function AssessmentQuestionFieldset({
  question,
  index,
  selected,
  onSelect,
}: AssessmentQuestionFieldsetProps): React.JSX.Element {
  return (
    <fieldset className="rounded-xl border border-navy-100 p-4">
      <legend className="px-1 text-sm font-semibold text-navy-900">
        {index + 1}. {question.prompt}
      </legend>
      <div className="mt-2 grid gap-1.5">
        {question.options.map((option) => (
          <label
            key={option.label}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-navy-700 hover:bg-navy-50"
          >
            <input
              type="radio"
              name={question.id}
              value={option.points}
              checked={selected === option.points}
              onChange={() => onSelect(option.points)}
              className="h-4 w-4 border-navy-300 text-electric-600 focus:ring-electric-500"
            />
            {option.label}
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-navy-500">{question.explanation}</p>
    </fieldset>
  );
}

/** Props for the answer form of the current check. */
interface AssessmentFormProps {
  readonly questions: readonly AssessmentQuestion[];
  readonly answers: Record<string, number>;
  readonly answered: number;
  readonly skillId: string;
  readonly onSelect: (questionId: string, points: number) => void;
  readonly onSubmit: () => void;
}

/** The five-question form that scores the selected skill. */
export function AssessmentForm({
  questions,
  answers,
  answered,
  skillId,
  onSelect,
  onSubmit,
}: AssessmentFormProps): React.JSX.Element {
  return (
    <form
      className="mt-4 space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {questions.map((question, index) => (
        <AssessmentQuestionFieldset
          key={question.id}
          question={question}
          index={index}
          selected={answers[question.id]}
          onSelect={(points) => onSelect(question.id, points)}
        />
      ))}
      <Button type="submit" disabled={answered < questions.length}>
        Save result for {skillName(skillId)}
      </Button>
    </form>
  );
}

/** Props for the main "Check a skill" card. */
interface AssessmentCheckSectionProps {
  readonly skillId: string;
  readonly onChooseSkill: (next: string) => void;
  readonly questions: readonly AssessmentQuestion[];
  readonly answers: Record<string, number>;
  readonly answered: number;
  readonly result: AssessmentResult | null;
  readonly before: number;
  readonly onSelect: (questionId: string, points: number) => void;
  readonly onClear: () => void;
  readonly onRetake: () => void;
  readonly onSubmit: () => void;
}

/** Skill picker, progress bar and either the result card or the question form. */
export function AssessmentCheckSection({
  skillId,
  onChooseSkill,
  questions,
  answers,
  answered,
  result,
  before,
  onSelect,
  onClear,
  onRetake,
  onSubmit,
}: AssessmentCheckSectionProps): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="check-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="check-title" className="section-title">
            Check a skill
          </h2>
          <p className="mt-0.5 text-xs text-navy-500">Pick the skill you want to calibrate.</p>
        </div>
        <div>
          <label htmlFor="skill-select" className="sr-only">
            Skill to assess
          </label>
          <select
            id="skill-select"
            value={skillId}
            onChange={(event) => onChooseSkill(event.target.value)}
            className="input w-64 py-2 text-sm"
          >
            {SKILLS.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          value={(answered / questions.length) * 100}
          label={`${answered} of ${questions.length} answered`}
          showValue={false}
        />
      </div>

      {result ? (
        <AssessmentResultCard
          result={result}
          before={before}
          onClear={onClear}
          onRetake={onRetake}
        />
      ) : (
        <AssessmentForm
          questions={questions}
          answers={answers}
          answered={answered}
          skillId={skillId}
          onSelect={onSelect}
          onSubmit={onSubmit}
        />
      )}
    </section>
  );
}
