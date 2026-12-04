import { ExternalLink, FolderGit2, GitBranch, Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProjectIdea } from '@shared/data/careers';
import { skillName } from '@shared/data/skills';
import type { Project } from '@shared/types';
import { Badge, EmptyState, ProgressBar } from '@/components/ui/surface';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export type RankedIdea = ProjectIdea & { matchScore: number; reasons: readonly string[] };

const STATUS_TONE = { shipped: 'green', building: 'blue', idea: 'slate' } as const;

function IdeaCard({ idea, onUse }: { idea: RankedIdea; onUse: () => void }): React.JSX.Element {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-navy-950">{idea.title}</h3>
        <Badge tone="violet">{idea.matchScore}%</Badge>
      </div>
      <p className="mt-1 text-xs text-navy-600">{idea.description}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {idea.tech.map((tech) => (
          <span key={tech} className="chip bg-navy-100 text-[0.65rem] text-navy-600">
            {tech}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-electric-700">{idea.reasons.join(' · ')}</p>
      <Button variant="secondary" size="sm" className="mt-auto w-full" onClick={onUse}>
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Use this idea
      </Button>
    </article>
  );
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}): React.JSX.Element {
  return (
    <article className="card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-navy-950">{project.title}</h3>
          <p className="mt-0.5 text-xs text-navy-500">Updated {formatDate(project.updatedAt)}</p>
        </div>
        <Badge tone={STATUS_TONE[project.status]}>{project.status}</Badge>
      </div>
      <p className="mt-2 text-sm text-navy-600">{project.description}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {project.tech.map((tech) => (
          <span key={tech} className="chip bg-navy-100 text-[0.65rem] text-navy-600">
            {tech}
          </span>
        ))}
      </div>
      {project.skillIds.length > 0 ? (
        <p className="mt-2 text-xs text-navy-500">
          Skills: {project.skillIds.map(skillName).join(', ')}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-electric-700 hover:underline"
          >
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" /> Repository
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
        <div className="ml-auto flex gap-1">
          <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Edit ${project.title}`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            aria-label={`Delete ${project.title}`}
          >
            <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}

/** Portfolio completeness plus a note on how ideas are ranked. */
export function PortfolioSummary({
  count,
  completeness,
}: {
  count: number;
  completeness: number;
}): React.JSX.Element {
  const label = count === 1 ? 'project' : 'projects';
  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_18rem]">
      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Portfolio</h2>
          <Badge tone="slate">
            {count} {label}
          </Badge>
        </div>
        <ProgressBar
          className="mt-3"
          value={completeness}
          label="Portfolio completeness"
          tone="violet"
        />
        <p className="mt-2 text-xs text-navy-500">
          A complete portfolio has at least one shipped project with a repository link and a clear
          description.
        </p>
      </div>
      <div className="card-tight flex items-center gap-3">
        <Lightbulb className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
        <p className="text-xs text-navy-600">
          Ideas are ranked by gap coverage and your current strengths — not by popularity.
        </p>
      </div>
    </div>
  );
}

/** Matched project ideas for the current goal. */
export function IdeasSection({
  ideas,
  careerTitle,
  onUse,
}: {
  ideas: readonly RankedIdea[];
  careerTitle: string;
  onUse: (idea: ProjectIdea) => void;
}): React.JSX.Element {
  return (
    <section aria-labelledby="ideas-title" className="mb-8">
      <h2 id="ideas-title" className="section-title">
        Project ideas for {careerTitle}
      </h2>
      {ideas.length === 0 ? (
        <p className="mt-2 text-sm text-navy-600">
          Choose a goal to unlock matched ideas, or add your own project above.
        </p>
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {ideas.map((item) => (
            <IdeaCard key={item.id} idea={item} onUse={() => onUse(item)} />
          ))}
        </div>
      )}
    </section>
  );
}

/** The learner's showcase grid with edit/delete affordances. */
export function ProjectsSection({
  projects,
  onCreate,
  onEdit,
  onDelete,
}: {
  projects: readonly Project[];
  onCreate: () => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}): React.JSX.Element {
  return (
    <section aria-labelledby="projects-title">
      <h2 id="projects-title" className="section-title">
        Your projects
      </h2>
      {projects.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            icon={FolderGit2}
            title="No projects yet"
            description="Start with a small idea above. A project you can demo is worth more than ten tutorials."
            action={
              <Button size="sm" onClick={onCreate}>
                Add your first project
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={() => onEdit(project)}
              onDelete={() => onDelete(project)}
            />
          ))}
        </div>
      )}
      {projects.some((project) => project.status === 'shipped') ? (
        <p className="mt-4 flex items-center gap-1.5 text-sm text-navy-600">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Resume bullets generated from your shipped work are in{' '}
          <Link to="/identity" className="link">
            Professional Identity
          </Link>
          .
        </p>
      ) : null}
    </section>
  );
}
