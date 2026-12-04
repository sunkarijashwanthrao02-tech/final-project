import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCareer } from '@shared/data/careers';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeSkillGaps, summarizeGaps } from '@shared/engine/gaps';
import { buildLearningPlan, estimateWeeks, totalLearningHours } from '@shared/engine/learning';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { EmptyState } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';
import { useCareerState } from '@/store/career-context';
import { AllCoveredCard, LearnStatsSection, LearningPlanList } from './learn-sections';

/** Learn & Upskill page: gap-driven learning plan with free resources. */
export default function LearnPage(): React.JSX.Element {
  const state = useCareerState();
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const gaps = computeSkillGaps(profile, career);
  const plan = buildLearningPlan(gaps);
  const summary = summarizeGaps(gaps);
  const hours = totalLearningHours(plan);
  const weeks = estimateWeeks(plan, state.profile.weeklyHours);

  return (
    <div>
      <PageHeader
        eyebrow="Building block 3 · Learn & Upskill"
        title="Learn & Upskill"
        question="What should I learn?"
        description="Your gaps ordered by leverage, with genuinely free resources. Complete a roadmap task to add evidence, or run a skill check to calibrate."
        actions={
          <Link to="/assessment" className={buttonStyles('secondary', 'sm')}>
            Skill Assessment Lab
          </Link>
        }
      />
      <ConnectedStrip module="learn" />

      {!career ? (
        <EmptyState
          icon={BookOpen}
          title="Pick a goal first"
          description="Learning recommendations are ranked against a target role. Discover gives you three explainable options."
          action={
            <Link to="/discover" className={buttonStyles('primary', 'sm')}>
              Open Discover
            </Link>
          }
        />
      ) : (
        <>
          <LearnStatsSection
            summary={summary}
            hours={hours}
            weeks={weeks}
            weeklyHours={state.profile.weeklyHours}
            openGaps={plan.length}
          />

          {plan.length === 0 ? <AllCoveredCard /> : <LearningPlanList plan={plan} />}
        </>
      )}
    </div>
  );
}
