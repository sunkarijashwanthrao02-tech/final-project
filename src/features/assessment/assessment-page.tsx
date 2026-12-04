import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buildAssessment } from '@shared/data/assessment';
import { getCareer } from '@shared/data/careers';
import { scoreAssessment, type AssessmentResult } from '@shared/engine/assessment';
import { computeSkillGaps } from '@shared/engine/gaps';
import { effectiveProfile } from '@shared/engine/evidence';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Badge } from '@/components/ui/surface';
import { useCareer, useCareerState } from '@/store/career-context';
import { AssessmentCheckSection } from './assessment-sections';
import { AssessmentWhyCard, RecentChecksCard } from './assessment-side-panels';

/** Skill Assessment Lab: pick a skill, answer five questions and record the scored level. */
export default function AssessmentPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const [params, setParams] = useSearchParams();
  const profile = effectiveProfile(state.profile, state.roadmap);
  const gaps = computeSkillGaps(profile, getCareer(profile.goalCareerId));
  const initialSkill = params.get('skill') ?? gaps[0]?.skillId ?? 'prog-python';
  const [skillId, setSkillId] = useState(initialSkill);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const questions = useMemo(() => buildAssessment(skillId), [skillId]);
  const answered = questions.filter((question) => answers[question.id] !== undefined).length;
  const before = state.profile.skills.find((skill) => skill.id === skillId)?.level ?? 0;

  const chooseSkill = (next: string): void => {
    setSkillId(next);
    setAnswers({});
    setResult(null);
    setParams({ skill: next }, { replace: true });
  };

  const selectAnswer = (questionId: string, points: number): void => {
    setAnswers((current) => ({ ...current, [questionId]: points }));
  };

  const clearResult = (): void => {
    setAnswers({});
    setResult(null);
  };

  const submit = (): void => {
    const points = questions.reduce((sum, question) => sum + (answers[question.id] ?? 0), 0);
    const scored = scoreAssessment(
      questions,
      questions.map((question) => answers[question.id] ?? 0),
    );
    actions.recordAssessment(skillId, points, scored.maxPoints);
    setResult(scored);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Practice · Skill Assessment Lab"
        title="Skill Assessment Lab"
        question="How do I know my real level?"
        description="Five calibrated questions turn self-reporting into an evidence-based level. Your gaps and readiness update immediately."
        actions={<Badge tone="slate">{state.assessments.length} checks taken</Badge>}
      />
      <ConnectedStrip module="assessment" />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <AssessmentCheckSection
          skillId={skillId}
          onChooseSkill={chooseSkill}
          questions={questions}
          answers={answers}
          answered={answered}
          result={result}
          before={before}
          onSelect={selectAnswer}
          onClear={clearResult}
          onRetake={() => chooseSkill(skillId)}
          onSubmit={submit}
        />

        <aside className="space-y-4">
          <AssessmentWhyCard />
          <RecentChecksCard assessments={state.assessments} />
        </aside>
      </div>
    </div>
  );
}
