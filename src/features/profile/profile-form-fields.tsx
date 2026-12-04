import { INTEREST_OPTIONS } from '@shared/data/skills';
import type { StudyYear } from '@shared/types';
import type { ProfileDraft } from './profile-draft';
import { SelectField, TextInput } from '@/components/ui/form';
import { EducationSelectField } from '@/components/ui/education-select';
import { cn } from '@/lib/utils';

const YEARS: readonly StudyYear[] = [1, 2, 3, 4, 5];

export interface ProfileIdentityFieldsProps {
  readonly draft: ProfileDraft;
  readonly email: string;
  readonly onChange: (change: Partial<ProfileDraft>) => void;
}

/** Name, email, headline and institution inputs for the profile form. */
export function ProfileIdentityFields({
  draft,
  email,
  onChange,
}: ProfileIdentityFieldsProps): React.JSX.Element {
  return (
    <>
      <TextInput
        id="name"
        label="Full name"
        value={draft.name}
        onChange={(event) => onChange({ name: event.target.value })}
        required
        maxLength={60}
      />
      <TextInput id="email" label="Email" value={email} disabled />
      <TextInput
        id="headline"
        label="Headline"
        hint="One line a recruiter should remember."
        value={draft.headline}
        onChange={(event) => onChange({ headline: event.target.value })}
        maxLength={100}
      />
      <TextInput
        id="institution"
        label="Institution"
        value={draft.institution}
        onChange={(event) => onChange({ institution: event.target.value })}
        maxLength={100}
      />
    </>
  );
}

export interface ProfileStudyFieldsProps {
  readonly draft: ProfileDraft;
  readonly onChange: (change: Partial<ProfileDraft>) => void;
}

/** Education, year of study and weekly hours inputs for the profile form. */
export function ProfileStudyFields({
  draft,
  onChange,
}: ProfileStudyFieldsProps): React.JSX.Element {
  return (
    <>
      <EducationSelectField
        id="education"
        value={draft.education}
        onChange={(education) => onChange({ education })}
      />
      <SelectField
        id="year"
        label="Year of study"
        value={String(draft.year)}
        onChange={(event) => onChange({ year: Number(event.target.value) as StudyYear })}
      >
        {YEARS.map((year) => (
          <option key={year} value={year}>
            Year {year}
          </option>
        ))}
      </SelectField>
      <TextInput
        id="hours"
        label="Weekly learning hours"
        type="number"
        min={1}
        max={40}
        value={draft.weeklyHours}
        onChange={(event) => onChange({ weeklyHours: Number(event.target.value) })}
      />
    </>
  );
}

export interface ProfileInterestPickerProps {
  readonly interests: readonly string[];
  readonly onToggleInterest: (interest: string) => void;
}

/** Toggleable interest chips for the profile form. */
export function ProfileInterestPicker({
  interests,
  onToggleInterest,
}: ProfileInterestPickerProps): React.JSX.Element {
  return (
    <fieldset className="mt-4">
      <legend className="label">Interests</legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {INTEREST_OPTIONS.map((interest) => {
          const active = interests.includes(interest);
          return (
            <button
              key={interest}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleInterest(interest)}
              className={cn(
                'chip',
                active
                  ? 'bg-electric-600 text-white'
                  : 'bg-navy-100 text-navy-700 hover:bg-navy-200',
              )}
            >
              {interest}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
