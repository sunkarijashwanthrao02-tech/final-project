import { Briefcase, ExternalLink, Trash2 } from 'lucide-react';
import type { Application, ApplicationStage } from '@shared/types';
import { Badge, EmptyState } from '@/components/ui/surface';
import { Button } from '@/components/ui/button';
import { formatDate, humanize } from '@/lib/utils';
import { STAGES } from './stages';

const STAGE_TONE: Record<
  ApplicationStage,
  'slate' | 'blue' | 'violet' | 'green' | 'red' | 'amber'
> = {
  saved: 'slate',
  applied: 'blue',
  interviewing: 'violet',
  offer: 'green',
  rejected: 'red',
  withdrawn: 'amber',
};

/** One tracker row with stage control, job link and delete confirmation trigger. */
export function ApplicationRow({
  application,
  onStage,
  onDelete,
}: {
  application: Application;
  onStage: (stage: ApplicationStage) => void;
  onDelete: () => void;
}): React.JSX.Element {
  return (
    <article className="card-tight flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-navy-950">{application.role}</h3>
          <Badge tone={STAGE_TONE[application.stage]}>{humanize(application.stage)}</Badge>
        </div>
        <p className="text-xs text-navy-500">
          {application.company} · saved {formatDate(application.appliedAt)}
        </p>
        {application.notes ? (
          <p className="mt-0.5 text-xs text-navy-600">{application.notes}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor={`stage-${application.id}`} className="sr-only">
          Stage for {application.role}
        </label>
        <select
          id={`stage-${application.id}`}
          value={application.stage}
          onChange={(event) => onStage(event.target.value as ApplicationStage)}
          className="input w-36 py-1.5 text-xs"
        >
          {STAGES.map((stage) => (
            <option key={stage.value} value={stage.value}>
              {stage.label}
            </option>
          ))}
        </select>
        {application.link ? (
          <a
            href={application.link}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-navy-600 hover:bg-navy-100"
            aria-label={`Open job link for ${application.role}`}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          aria-label={`Delete ${application.role}`}
        >
          <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}

/** Tracker header, empty state and list. */
export function TrackerSection({
  applications,
  onAdd,
  onStage,
  onDelete,
}: {
  applications: readonly Application[];
  onAdd: () => void;
  onStage: (id: string, stage: ApplicationStage) => void;
  onDelete: (application: Application) => void;
}): React.JSX.Element {
  return (
    <section aria-labelledby="tracker-title">
      <div className="flex items-center justify-between">
        <h2 id="tracker-title" className="section-title">
          Application tracker
        </h2>
        <Badge tone="slate">{applications.length} saved</Badge>
      </div>
      {applications.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            icon={Briefcase}
            title="No applications yet"
            description="Save a role here to turn planning into market signal. Even a saved role counts."
            action={
              <Button size="sm" onClick={onAdd}>
                Add an application
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {applications.map((application) => (
            <ApplicationRow
              key={application.id}
              application={application}
              onStage={(stage) => onStage(application.id, stage)}
              onDelete={() => onDelete(application)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
