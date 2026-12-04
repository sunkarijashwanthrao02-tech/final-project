import { Briefcase, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { skillName } from '@shared/data/skills';
import { levelFor } from '@shared/engine/gaps';
import type { RoleMatch } from '@shared/engine/ranking';
import type { CareerPath } from '@shared/data/careers';
import type { Profile } from '@shared/types';
import { EmptyState } from '@/components/ui/surface';

const TARGET_LEVEL = 3;

function RoleCard({ role }: { role: RoleMatch }): React.JSX.Element {
  return (
    <article className="card flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-navy-950">{role.title}</h3>
          <p className="text-xs text-navy-500">{role.level}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold tabular-nums text-navy-950">{role.matchScore}%</p>
          <p className="text-[0.6rem] uppercase tracking-wide text-navy-400">match</p>
        </div>
      </div>
      <div className="mt-3">
        <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-emerald-700">
          Strengths
        </p>
        <p className="text-xs text-navy-600">
          {role.strengths.length > 0
            ? role.strengths.join(', ')
            : 'None yet — start with the roadmap.'}
        </p>
      </div>
      <div className="mt-2">
        <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-amber-700">
          Gaps to close
        </p>
        <p className="text-xs text-navy-600">
          {role.missingSkills.length > 0
            ? role.missingSkills.join(', ')
            : 'All core skills started.'}
        </p>
      </div>
      <Link
        to={`/interview?role=${encodeURIComponent(role.title)}`}
        className="mt-auto pt-3 text-xs font-medium text-electric-700 hover:underline"
      >
        Practise for this role
      </Link>
    </article>
  );
}

/** Role matches for the chosen goal, or a prompt to pick one. */
export function RolesSection({
  career,
  roles,
}: {
  career: CareerPath | undefined;
  roles: readonly RoleMatch[];
}): React.JSX.Element {
  if (!career) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Choose a goal to see role matches"
        description="Roles are compared against the skills your target career requires."
        action={
          <Link
            to="/discover"
            className="rounded-xl bg-electric-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Open Discover
          </Link>
        }
      />
    );
  }
  return (
    <section aria-labelledby="roles-title" className="mb-8">
      <h2 id="roles-title" className="section-title">
        Roles to target as a {career.title}
      </h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {roles.map((role) => (
          <RoleCard key={role.roleId} role={role} />
        ))}
      </div>
    </section>
  );
}

/** Side-by-side table of the learner's level and the typical target. */
export function SkillMatchTable({
  career,
  profile,
  topRole,
}: {
  career: CareerPath;
  profile: Profile;
  topRole: RoleMatch;
}): React.JSX.Element {
  const skillIds = career.roles.find((role) => role.id === topRole.roleId)?.skillIds ?? [];
  return (
    <section className="card mb-8" aria-labelledby="compare-title">
      <div className="flex items-center gap-2">
        <Target className="h-4 w-4 text-electric-600" aria-hidden="true" />
        <h2 id="compare-title" className="section-title">
          Skill match: {topRole.title}
        </h2>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            Your level compared with the typical target for the closest role
          </caption>
          <thead>
            <tr className="text-xs uppercase tracking-wide text-navy-500">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Skill
              </th>
              <th scope="col" className="py-2 pr-3 font-semibold">
                Your level
              </th>
              <th scope="col" className="py-2 font-semibold">
                Typical target
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-100">
            {skillIds.map((skillId) => {
              const level = levelFor(profile, skillId);
              return (
                <tr key={skillId}>
                  <td className="py-2 pr-3 text-navy-900">{skillName(skillId)}</td>
                  <td className="py-2 pr-3">
                    <span className={level >= 2 ? 'text-emerald-700' : 'text-amber-700'}>
                      Level {level}
                    </span>
                  </td>
                  <td className="py-2 text-navy-600">Level {TARGET_LEVEL}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
