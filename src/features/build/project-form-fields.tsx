import { skillName } from '@shared/data/skills';
import type { NewProjectInput } from '@shared/engine/actions';
import type { ProjectStatus } from '@shared/types';
import { Button } from '@/components/ui/button';
import { SelectField, TextArea, TextInput } from '@/components/ui/form';

export interface ProjectIdentityFieldsProps {
  readonly title: string;
  readonly description: string;
  readonly errors: Record<string, string>;
  readonly onChange: (change: Partial<NewProjectInput>) => void;
}

/** Title and description inputs for the project form. */
export function ProjectIdentityFields({
  title,
  description,
  errors,
  onChange,
}: ProjectIdentityFieldsProps): React.JSX.Element {
  return (
    <>
      <TextInput
        id="project-title"
        label="Title"
        value={title}
        onChange={(event) => onChange({ title: event.target.value })}
        error={errors.title}
        maxLength={120}
      />
      <TextArea
        id="project-description"
        label="What does it do?"
        value={description}
        onChange={(event) => onChange({ description: event.target.value })}
        error={errors.description}
        maxLength={1200}
      />
    </>
  );
}

export interface ProjectDetailsFieldsProps {
  readonly tech: string;
  readonly status: ProjectStatus;
  readonly githubUrl: string;
  readonly errors: Record<string, string>;
  readonly onTechChange: (tech: string) => void;
  readonly onStatusChange: (status: ProjectStatus) => void;
  readonly onGithubChange: (githubUrl: string) => void;
}

/** Tech stack, status and repository link inputs for the project form. */
export function ProjectDetailsFields({
  tech,
  status,
  githubUrl,
  errors,
  onTechChange,
  onStatusChange,
  onGithubChange,
}: ProjectDetailsFieldsProps): React.JSX.Element {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          id="project-tech"
          label="Tech stack"
          value={tech}
          onChange={(event) => onTechChange(event.target.value)}
          hint="Comma-separated, e.g. React, Node.js"
        />
        <SelectField
          id="project-status"
          label="Status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value as ProjectStatus)}
        >
          <option value="idea">Idea</option>
          <option value="building">Building</option>
          <option value="shipped">Shipped</option>
        </SelectField>
      </div>
      <TextInput
        id="project-github"
        label="GitHub link (optional)"
        value={githubUrl}
        onChange={(event) => onGithubChange(event.target.value)}
        error={errors.githubUrl}
        placeholder="https://github.com/…"
        maxLength={300}
      />
    </>
  );
}

export interface ProjectSkillPickerProps {
  readonly skillChoices: readonly string[];
  readonly selectedSkillIds: readonly string[];
  readonly onToggle: (skillId: string) => void;
}

/** Skill checklist tying a project to the skills it demonstrates. */
export function ProjectSkillPicker({
  skillChoices,
  selectedSkillIds,
  onToggle,
}: ProjectSkillPickerProps): React.JSX.Element | null {
  if (skillChoices.length === 0) {
    return null;
  }
  return (
    <fieldset>
      <legend className="label">Skills demonstrated</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {skillChoices.map((skillId) => (
          <label key={skillId} className="cursor-pointer">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={selectedSkillIds.includes(skillId)}
              onChange={() => onToggle(skillId)}
            />
            <span className="chip bg-navy-100 text-navy-700 ring-1 ring-inset ring-navy-200 peer-checked:bg-electric-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-electric-500">
              {skillName(skillId)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface ProjectFormFooterProps {
  readonly isEditing: boolean;
  readonly onClose: () => void;
}

/** Cancel and submit buttons rendered in the project modal footer. */
export function ProjectFormFooter({
  isEditing,
  onClose,
}: ProjectFormFooterProps): React.JSX.Element {
  return (
    <>
      <Button variant="ghost" onClick={onClose}>
        Cancel
      </Button>
      <Button type="submit" form="project-form">
        {isEditing ? 'Save changes' : 'Add project'}
      </Button>
    </>
  );
}
