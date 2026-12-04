import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import type { ProjectIdea } from '@shared/data/careers';
import { getCareer } from '@shared/data/careers';
import type { NewProjectInput } from '@shared/engine/actions';
import type { Project } from '@shared/types';
import { Modal } from '@/components/ui/modal';
import {
  ProjectDetailsFields,
  ProjectFormFooter,
  ProjectIdentityFields,
  ProjectSkillPicker,
} from './project-form-fields';

const projectSchema = z.object({
  title: z.string().trim().min(3, 'Give the project a title').max(120),
  description: z.string().trim().min(10, 'Describe what it does').max(1200),
  githubUrl: z
    .string()
    .trim()
    .max(300)
    .refine((value) => value === '' || /^https:\/\//.test(value), 'Use a full https:// link'),
});

const EMPTY: NewProjectInput = {
  title: '',
  description: '',
  tech: [],
  githubUrl: '',
  status: 'idea',
  skillIds: [],
};

const initialInput = (project: Project | null, idea: ProjectIdea | null): NewProjectInput => {
  if (project) {
    const { title, description, tech, githubUrl, status, skillIds } = project;
    return { title, description, tech, githubUrl, status, skillIds };
  }
  if (idea) {
    return {
      title: idea.title,
      description: idea.description,
      tech: idea.tech,
      githubUrl: '',
      status: 'idea',
      skillIds: idea.skillIds,
    };
  }
  return EMPTY;
};

const parseTech = (tech: string): string[] =>
  tech
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 10);

/** Modal form for creating or editing a showcase project. */
export function ProjectForm({
  open,
  onClose,
  project,
  idea,
  careerId,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  project: Project | null;
  idea: ProjectIdea | null;
  careerId: string | null;
  onSave: (input: NewProjectInput) => void;
}): React.JSX.Element {
  const [form, setForm] = useState<NewProjectInput>(() => initialInput(project, idea));
  const [tech, setTech] = useState(() => (project?.tech ?? idea?.tech ?? []).join(', '));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const career = getCareer(careerId);
  const skillChoices = (career?.requiredSkills ?? []).map((requirement) => requirement.skillId);

  const update = (change: Partial<NewProjectInput>): void => {
    setForm((current) => ({ ...current, ...change }));
  };

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    const result = projectSchema.safeParse({
      title: form.title,
      description: form.description,
      githubUrl: form.githubUrl,
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      githubUrl: form.githubUrl.trim(),
      tech: parseTech(tech),
    });
    onClose();
  };

  const toggleSkill = (skillId: string): void => {
    setForm((current) => ({
      ...current,
      skillIds: current.skillIds.includes(skillId)
        ? current.skillIds.filter((id) => id !== skillId)
        : [...current.skillIds, skillId],
    }));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'Add a project'}
      description="Real work beats course lists. Keep the description honest and specific."
      size="lg"
      footer={<ProjectFormFooter isEditing={project !== null} onClose={onClose} />}
    >
      <form id="project-form" className="space-y-4" onSubmit={submit} noValidate>
        <ProjectIdentityFields
          title={form.title}
          description={form.description}
          errors={errors}
          onChange={update}
        />
        <ProjectDetailsFields
          tech={tech}
          status={form.status}
          githubUrl={form.githubUrl}
          errors={errors}
          onTechChange={setTech}
          onStatusChange={(status) => update({ status })}
          onGithubChange={(githubUrl) => update({ githubUrl })}
        />
        <ProjectSkillPicker
          skillChoices={skillChoices}
          selectedSkillIds={form.skillIds}
          onToggle={toggleSkill}
        />
      </form>
    </Modal>
  );
}
