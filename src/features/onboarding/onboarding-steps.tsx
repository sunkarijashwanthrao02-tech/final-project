import { CheckCircle2 } from 'lucide-react';
import { SKILLS, type SkillCategory } from '@shared/data/skills';
import type { EducationLevel, StudyYear } from '@shared/types';
import { SelectField, TextArea, TextInput } from '@/components/ui/form';
import { EducationSelectField } from '@/components/ui/education-select';
import { InterestChecklist } from '@/components/ui/interest-checklist';

const ONBOARDING_SKILL_IDS = [
  'prog-c',
  'prog-python',
  'prog-js',
  'dsa',
  'sql',
  'git',
  'stats',
  'communication',
  'problem-solving',
  'figma',
];

const SKILL_CHOICES = SKILLS.filter((skill) => ONBOARDING_SKILL_IDS.includes(skill.id));

const STEP_LABELS = ['About you', 'Interests & skills', 'Ambition'] as const;

/** Progress indicator: numbered circles with a check for completed steps. */
export function Stepper({ step }: { step: number }): React.JSX.Element {
  return (
    <>
      <div className="mt-6 flex items-center gap-3">
        {STEP_LABELS.map((label, index) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${index <= step ? 'bg-electric-600 text-white' : 'bg-navy-200 text-navy-600'}`}
              aria-hidden="true"
            >
              {index < step ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
            </span>
            <span
              className={`hidden text-xs font-medium sm:block ${index === step ? 'text-navy-950' : 'text-navy-500'}`}
            >
              {label}
            </span>
            {index < STEP_LABELS.length - 1 ? (
              <span className="h-px flex-1 bg-navy-200" aria-hidden="true" />
            ) : null}
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Step {step + 1} of {STEP_LABELS.length}: {STEP_LABELS[step]}
      </p>
    </>
  );
}

export interface BasicsDraft {
  name: string;
  education: EducationLevel;
  institution: string;
  year: StudyYear;
  weeklyHours: number;
}

/** Step 1: identity and study context. */
export function StepBasics({
  draft,
  onChange,
}: {
  draft: BasicsDraft;
  onChange: (patch: Partial<BasicsDraft>) => void;
}): React.JSX.Element {
  return (
    <div className="space-y-4">
      <TextInput
        id="onb-name"
        label="Your name"
        value={draft.name}
        onChange={(event) => onChange({ name: event.target.value })}
        maxLength={60}
        autoComplete="name"
      />
      <EducationSelectField
        id="onb-education"
        value={draft.education}
        onChange={(education) => onChange({ education })}
      />
      <TextInput
        id="onb-institution"
        label="Institution (optional)"
        value={draft.institution}
        onChange={(event) => onChange({ institution: event.target.value })}
        maxLength={120}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="onb-year"
          label="Year of study"
          value={draft.year}
          onChange={(event) => onChange({ year: Number(event.target.value) as StudyYear })}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <option key={value} value={value}>
              Year {value}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="onb-hours"
          label="Hours per week"
          value={draft.weeklyHours}
          onChange={(event) => onChange({ weeklyHours: Number(event.target.value) })}
        >
          {[3, 5, 8, 10, 15, 20].map((value) => (
            <option key={value} value={value}>
              {value} hours
            </option>
          ))}
        </SelectField>
      </div>
    </div>
  );
}

/** Step 2: interests and current skill levels. */
export function StepInterestsSkills({
  interests,
  levels,
  onToggle,
  onLevel,
}: {
  interests: readonly string[];
  levels: Readonly<Record<string, number>>;
  onToggle: (interest: string) => void;
  onLevel: (skillId: string, level: number) => void;
}): React.JSX.Element {
  return (
    <div className="space-y-6">
      <InterestChecklist
        legend="What pulls your attention?"
        interests={interests}
        onToggle={onToggle}
        twoColumns
      />
      <fieldset>
        <legend className="label">Where are your skills today?</legend>
        <p className="hint mb-3">
          Be honest — self-reported levels are only a starting point. The Skill Assessment Lab
          calibrates them.
        </p>
        <div className="space-y-2">
          {SKILL_CHOICES.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center gap-3 rounded-xl border border-navy-100 p-2.5"
            >
              <label className="flex flex-1 items-center gap-2 text-sm text-navy-800">
                <input
                  type="checkbox"
                  checked={(levels[skill.id] ?? 0) > 0}
                  onChange={(event) => onLevel(skill.id, event.target.checked ? 1 : 0)}
                  className="h-4 w-4 rounded border-navy-300 text-electric-600"
                />
                <span>
                  {skill.name}
                  <span className="block text-xs text-navy-500">
                    {skill.category as SkillCategory}
                  </span>
                </span>
              </label>
              <label className="sr-only" htmlFor={`level-${skill.id}`}>
                {skill.name} level
              </label>
              <select
                id={`level-${skill.id}`}
                value={levels[skill.id] ?? 0}
                onChange={(event) => onLevel(skill.id, Number(event.target.value))}
                className="input w-36 py-1.5 text-xs"
                disabled={(levels[skill.id] ?? 0) === 0}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    Level {value}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

/** Step 3: ambition statement plus a preview of what happens next. */
export function StepAmbition({
  ambition,
  onChange,
}: {
  ambition: string;
  onChange: (value: string) => void;
}): React.JSX.Element {
  return (
    <div className="space-y-4">
      <TextArea
        id="onb-ambition"
        label="In one or two sentences, what do you want to become?"
        value={ambition}
        onChange={(event) => onChange(event.target.value)}
        maxLength={200}
        hint="Example: I want to build AI products that help students learn faster."
      />
      <div className="rounded-xl bg-navy-50 p-4 text-sm text-navy-600">
        <p className="font-medium text-navy-900">What happens next</p>
        <p className="mt-1">
          Discover turns this into three explainable career paths. Choosing one generates a 24-week
          roadmap, ranked skill gaps and a readiness baseline.
        </p>
      </div>
    </div>
  );
}
