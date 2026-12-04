import type { EducationLevel } from '@shared/types';
import { SelectField } from '@/components/ui/form';

const EDUCATION_OPTIONS: readonly { value: EducationLevel; label: string }[] = [
  { value: 'high-school', label: 'High school' },
  { value: 'btech', label: 'B.Tech' },
  { value: 'bsc', label: 'B.Sc' },
  { value: 'bca', label: 'BCA' },
  { value: 'mtech', label: 'M.Tech' },
  { value: 'mba', label: 'MBA' },
  { value: 'other', label: 'Other' },
];

export interface EducationSelectFieldProps {
  readonly id: string;
  readonly value: EducationLevel;
  readonly onChange: (level: EducationLevel) => void;
}

/** Education-level dropdown shared by onboarding and the profile form. */
export function EducationSelectField({
  id,
  value,
  onChange,
}: EducationSelectFieldProps): React.JSX.Element {
  return (
    <SelectField
      id={id}
      label="Education"
      value={value}
      onChange={(event) => onChange(event.target.value as EducationLevel)}
    >
      {EDUCATION_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </SelectField>
  );
}
