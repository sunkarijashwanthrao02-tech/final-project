import { Check, FileText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resumeBullets } from '@shared/engine/projects';
import type { Profile, Project, Skill } from '@shared/types';
import { Badge, EmptyState, ProgressBar } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';

/** Shape returned by the portfolio summary engine helper. */
export interface PortfolioSummaryView {
  readonly headline: string;
  readonly summary: string;
  readonly highlights: readonly string[];
}

const CHECKLIST = [
  'At least one project added',
  'A project is in progress or shipped',
  'A shipped project with a repository link',
  'A clear headline and skill summary',
];

/** Dark hero card showing the generated portfolio headline, summary and highlights. */
export function PortfolioSummarySection({
  profile,
  summary,
}: {
  profile: Profile;
  summary: PortfolioSummaryView;
}): React.JSX.Element {
  return (
    <section
      className="overflow-hidden rounded-2xl bg-navy-950 text-white shadow-lift"
      aria-labelledby="portfolio-title"
    >
      <div className="p-6">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-electric-300">
          Portfolio summary
        </p>
        <h2 id="portfolio-title" className="mt-2 text-2xl font-bold text-white">
          {summary.headline}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-navy-200">{summary.summary}</p>
        <ul className="mt-4 space-y-1.5">
          {summary.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2 text-sm text-navy-100">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              {highlight}
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-white/10 bg-white/5 px-6 py-3 text-xs text-navy-300">
        {profile.institution || 'Institution not set'} · Year {profile.year} ·{' '}
        {profile.interests.join(', ') || 'Interests not set'}
      </div>
    </section>
  );
}

/** Resume bullet list grouped per project, with an empty state when nothing is generated. */
export function ResumeBulletsSection({
  projects,
  bulletCount,
}: {
  projects: readonly Project[];
  bulletCount: number;
}): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="bullets-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-electric-600" aria-hidden="true" />
          <h2 id="bullets-title" className="section-title">
            Resume bullets
          </h2>
        </div>
        <Badge tone="violet" icon={Sparkles}>
          {bulletCount} generated
        </Badge>
      </div>
      {bulletCount === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="No bullets yet"
            description="Add a project in Build & Showcase and resume bullets will appear here automatically."
            action={
              <Link to="/build" className={buttonStyles('primary', 'sm')}>
                Add a project
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {projects.map((project) => (
            <li key={project.id} className="rounded-xl border border-navy-100 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                {project.status} · {project.tech.join(' · ') || 'Tech not listed'}
              </p>
              <ul className="mt-1.5 space-y-1">
                {resumeBullets(project).map((bullet) => (
                  <li key={bullet} className="text-sm text-navy-800">
                    • {bullet}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Grid of the profile's skills with level and source badge. */
export function SkillSummarySection({ skills }: { skills: readonly Skill[] }): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="skills-title">
      <h2 id="skills-title" className="section-title">
        Skill summary
      </h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {skills.length === 0 ? (
          <p className="text-sm text-navy-600">
            No skills listed yet. Add them in Profile or run a skill check.
          </p>
        ) : (
          skills.map((skill) => (
            <div
              key={skill.id}
              className="flex items-center justify-between rounded-lg bg-navy-50 px-3 py-2 text-sm"
            >
              <span className="text-navy-800">{skill.name}</span>
              <span className="flex items-center gap-2 text-xs text-navy-500">
                {skill.source === 'project' ? <Badge tone="violet">Roadmap</Badge> : null}
                <span className="tabular-nums">L{skill.level}</span>
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

/** Right-hand aside: identity completeness checklist and the "Make it stronger" card. */
export function IdentitySidePanel({ completeness }: { completeness: number }): React.JSX.Element {
  return (
    <aside className="space-y-6">
      <section className="card" aria-labelledby="complete-title">
        <h2 id="complete-title" className="section-title">
          Identity completeness
        </h2>
        <ProgressBar
          className="mt-3"
          value={completeness}
          label="Professional identity"
          tone="green"
        />
        <ul className="mt-4 space-y-2">
          {CHECKLIST.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-navy-600">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2 className="section-title">Make it stronger</h2>
        <p className="mt-1 text-sm text-navy-600">
          Ship one project, then ask the AI Career Agent to review your summary against your target
          role.
        </p>
        <Link to="/agent" className={buttonStyles('primary', 'sm', 'mt-3')}>
          Ask the agent
        </Link>
      </section>
    </aside>
  );
}
