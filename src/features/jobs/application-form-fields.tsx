import type { ApplicationStage } from '@shared/types';
import { SelectField, TextArea, TextInput } from '@/components/ui/form';
import { STAGES } from './stages';

export interface ApplicationFieldsProps {
  readonly role: string;
  readonly company: string;
  readonly link: string;
  readonly errors: Record<string, string>;
  readonly onRoleChange: (role: string) => void;
  readonly onCompanyChange: (company: string) => void;
  readonly onLinkChange: (link: string) => void;
}

/** Role, company and job link inputs for the application form. */
export function ApplicationFields({
  role,
  company,
  link,
  errors,
  onRoleChange,
  onCompanyChange,
  onLinkChange,
}: ApplicationFieldsProps): React.JSX.Element {
  return (
    <>
      <TextInput
        id="app-role"
        label="Role"
        value={role}
        onChange={(event) => onRoleChange(event.target.value)}
        error={errors.role}
        maxLength={120}
      />
      <TextInput
        id="app-company"
        label="Company or lab"
        value={company}
        onChange={(event) => onCompanyChange(event.target.value)}
        error={errors.company}
        maxLength={120}
      />
      <TextInput
        id="app-link"
        label="Job link (optional)"
        value={link}
        onChange={(event) => onLinkChange(event.target.value)}
        error={errors.link}
        placeholder="https://"
        maxLength={300}
      />
    </>
  );
}

export interface ApplicationStageNotesProps {
  readonly stage: ApplicationStage;
  readonly notes: string;
  readonly onStageChange: (stage: ApplicationStage) => void;
  readonly onNotesChange: (notes: string) => void;
}

/** Stage select and notes area for the application form. */
export function ApplicationStageNotes({
  stage,
  notes,
  onStageChange,
  onNotesChange,
}: ApplicationStageNotesProps): React.JSX.Element {
  return (
    <>
      <SelectField
        id="app-stage"
        label="Stage"
        value={stage}
        onChange={(event) => onStageChange(event.target.value as ApplicationStage)}
      >
        {STAGES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
      <TextArea
        id="app-notes"
        label="Notes (optional)"
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        rows={3}
        maxLength={1000}
        hint="Next step, referral, interview date."
      />
    </>
  );
}
