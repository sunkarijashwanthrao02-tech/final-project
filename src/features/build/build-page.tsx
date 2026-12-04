import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { getCareer, type ProjectIdea } from '@shared/data/careers';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeSkillGaps } from '@shared/engine/gaps';
import { portfolioCompleteness, suggestProjects } from '@shared/engine/projects';
import type { Project } from '@shared/types';
import type { NewProjectInput } from '@shared/engine/actions';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm';
import { useCareer, useCareerState } from '@/store/career-context';
import { ProjectForm } from './project-form';
import { IdeasSection, PortfolioSummary, ProjectsSection } from './build-sections';

/** Projects and applications pipeline for the Build module. */
export default function BuildPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [idea, setIdea] = useState<ProjectIdea | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const gaps = computeSkillGaps(profile, career);
  const ideas = useMemo(() => suggestProjects(profile, career, gaps, 3), [profile, career, gaps]);
  const completeness = portfolioCompleteness(state.projects);

  const openCreate = (selected: ProjectIdea | null = null): void => {
    setEditing(null);
    setIdea(selected);
    setFormOpen(true);
  };

  const openEdit = (project: Project): void => {
    setEditing(project);
    setIdea(null);
    setFormOpen(true);
  };

  const save = (input: NewProjectInput): void => {
    if (editing) {
      actions.updateProject(editing.id, input);
    } else {
      actions.addProject(input);
    }
  };

  const confirmDelete = (): void => {
    if (deleteTarget) {
      actions.deleteProject(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Building block 4 · Build & Showcase"
        title="Build & Showcase"
        question="What can I create?"
        description="Ideas matched to your goal and open gaps, plus a portfolio you own. Shipped projects become resume bullets and raise portfolio readiness."
        actions={
          <Button size="sm" onClick={() => openCreate()}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add project
          </Button>
        }
      />
      <ConnectedStrip module="build" />

      <PortfolioSummary count={state.projects.length} completeness={completeness} />
      <IdeasSection ideas={ideas} careerTitle={career?.title ?? 'you'} onUse={openCreate} />
      <ProjectsSection
        projects={state.projects}
        onCreate={() => openCreate()}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
      />

      {formOpen ? (
        <ProjectForm
          key={editing?.id ?? idea?.title ?? 'new'}
          open
          onClose={() => setFormOpen(false)}
          project={editing}
          idea={idea}
          careerId={profile.goalCareerId}
          onSave={save}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="This removes the project and its resume bullets. This cannot be undone."
        confirmLabel="Delete project"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
