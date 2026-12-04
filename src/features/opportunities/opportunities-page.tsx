import { useMemo, useState } from 'react';
import { CalendarClock, ExternalLink, Search, Trophy } from 'lucide-react';
import { getCareer } from '@shared/data/careers';
import { OPPORTUNITIES } from '@shared/data/opportunities';
import { skillName } from '@shared/data/skills';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeSkillGaps } from '@shared/engine/gaps';
import { rankOpportunities } from '@shared/engine/ranking';
import type { OpportunityType, RankedOpportunity } from '@shared/types';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Badge, EmptyState } from '@/components/ui/surface';
import { Button } from '@/components/ui/button';
import { DemoBadge } from '@/components/ui/badges';
import { useCareer, useCareerState } from '@/store/career-context';
import { useDebouncedValue } from '@/lib/hooks';
import { daysUntil, deadlineLabel, formatDate, humanize } from '@/lib/utils';

const TYPES: readonly (OpportunityType | 'all')[] = [
  'all',
  'hackathon',
  'internship',
  'competition',
  'open-source',
  'workshop',
  'scholarship',
];

function matches(opportunity: RankedOpportunity, query: string): boolean {
  const haystack = [
    opportunity.title,
    opportunity.organisation,
    opportunity.summary,
    ...opportunity.skillIds.map(skillName),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

function OpportunityCard({
  opportunity,
  saved,
  onSave,
}: {
  opportunity: RankedOpportunity;
  saved: boolean;
  onSave: () => void;
}): React.JSX.Element {
  const days = daysUntil(opportunity.deadline);
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="violet">{humanize(opportunity.type)}</Badge>
          <Badge tone="slate">{humanize(opportunity.level)}</Badge>
          <Badge tone="blue">{opportunity.mode}</Badge>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold tabular-nums text-navy-950">{opportunity.matchScore}%</p>
          <p className="text-[0.6rem] uppercase tracking-wide text-navy-400">match</p>
        </div>
      </div>
      <h2 className="mt-3 text-base font-semibold text-navy-950">{opportunity.title}</h2>
      <p className="text-xs text-navy-500">
        {opportunity.organisation} · {opportunity.location}
      </p>
      <p className="mt-2 text-sm text-navy-600">{opportunity.summary}</p>
      <ul className="mt-3 space-y-1">
        {opportunity.reasons.map((reason) => (
          <li key={reason} className="text-xs text-electric-800">
            • {reason}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap gap-1">
        {opportunity.skillIds.slice(0, 4).map((skillId) => (
          <span key={skillId} className="chip bg-navy-100 text-[0.65rem] text-navy-600">
            {skillName(skillId)}
          </span>
        ))}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-navy-100 pt-3 text-xs">
        <span className="flex items-center gap-1.5 text-navy-600">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDate(opportunity.deadline)} · {deadlineLabel(opportunity.deadline)}
        </span>
        <div className="flex gap-1.5">
          <a
            href={opportunity.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-navy-700 hover:bg-navy-100"
          >
            Details <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <Button
            size="sm"
            variant={saved ? 'secondary' : 'primary'}
            disabled={saved || days < 0}
            onClick={onSave}
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
        </div>
      </div>
    </article>
  );
}

/** Ranked opportunity matches with explainable scores. */
export default function OpportunitiesPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<(typeof TYPES)[number]>('all');
  const debounced = useDebouncedValue(query);
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const gaps = computeSkillGaps(profile, career);
  const ranked = useMemo(() => rankOpportunities(OPPORTUNITIES, profile, gaps), [profile, gaps]);
  const filtered = useMemo(
    () =>
      ranked.filter(
        (opportunity) =>
          (type === 'all' || opportunity.type === type) &&
          matches(opportunity, debounced.trim().toLowerCase()),
      ),
    [ranked, type, debounced],
  );

  const save = (opportunity: RankedOpportunity): void => {
    actions.addApplication({
      role: opportunity.title,
      company: opportunity.organisation,
      link: opportunity.link,
      stage: 'saved',
      notes: `Saved from Opportunities · deadline ${formatDate(opportunity.deadline)}`,
      skillIds: opportunity.skillIds,
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Building block 5 · Opportunities"
        title="Opportunities"
        question="Where can I participate?"
        description="Hackathons, internships, competitions and open-source programmes ranked by your goal and open gaps, each with a reason."
        actions={<DemoBadge />}
      />
      <ConnectedStrip module="opportunities" />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="opportunity-search" className="sr-only">
            Search opportunities
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400"
            aria-hidden="true"
          />
          <input
            id="opportunity-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by skill, organisation or topic"
            className="input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by type">
          {TYPES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setType(option)}
              aria-pressed={type === option}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${type === option ? 'bg-navy-950 text-white' : 'bg-navy-100 text-navy-700 hover:bg-navy-200'}`}
            >
              {option === 'all' ? 'All' : humanize(option)}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3 text-xs text-navy-500" aria-live="polite">
        {filtered.length} opportunit{filtered.length === 1 ? 'y' : 'ies'} shown · sample listings,
        verify dates on the official page
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No matches"
          description="Try a broader search or another type. Opportunities are sample data and updated by the demo seed."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((opportunity) => (
            <OpportunityCard
              key={opportunity.id}
              opportunity={opportunity}
              saved={state.applications.some(
                (application) =>
                  application.role === opportunity.title &&
                  application.company === opportunity.organisation,
              )}
              onSave={() => save(opportunity)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
