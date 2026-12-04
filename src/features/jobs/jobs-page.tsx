import { useState } from 'react';
import { MessagesSquare, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCareer } from '@shared/data/careers';
import { effectiveProfile } from '@shared/engine/evidence';
import { recommendRoles } from '@shared/engine/ranking';
import type { Application, ApplicationStage } from '@shared/types';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm';
import { useCareer, useCareerState } from '@/store/career-context';
import { ApplicationForm } from './application-form';
import { RolesSection, SkillMatchTable } from './jobs-sections';
import { TrackerSection } from './tracker-section';

/** Building block 7: role matches, an honest skill comparison and an application tracker. */
export default function JobsPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null);
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const roles = recommendRoles(profile, career);
  const topRole = roles[0];

  const setStage = (id: string, stage: ApplicationStage): void => {
    actions.updateApplication(id, { stage });
  };

  const confirmDelete = (): void => {
    if (deleteTarget) {
      actions.deleteApplication(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Building block 7 · Internships & Jobs"
        title="Internships & Jobs"
        question="How do I get selected?"
        description="Role matches, an honest skill comparison and a tracker that turns intent into applications."
        actions={
          <>
            <Link
              to="/interview"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy-800 ring-1 ring-inset ring-navy-200 hover:bg-navy-50"
            >
              <MessagesSquare className="h-3.5 w-3.5" aria-hidden="true" /> Interview Simulator
            </Link>
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add application
            </Button>
          </>
        }
      />
      <ConnectedStrip module="jobs" />
      <RolesSection career={career} roles={roles} />
      {career && topRole ? (
        <SkillMatchTable career={career} profile={profile} topRole={topRole} />
      ) : null}
      <TrackerSection
        applications={state.applications}
        onAdd={() => setFormOpen(true)}
        onStage={setStage}
        onDelete={setDeleteTarget}
      />
      {formOpen ? (
        <ApplicationForm
          open
          onClose={() => setFormOpen(false)}
          onSave={(input) => actions.addApplication(input)}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.role ?? 'application'}?`}
        description="This deletes the tracker entry. Your readiness history stays intact."
        confirmLabel="Remove entry"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
