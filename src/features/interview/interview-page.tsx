import { useMemo, useState } from 'react';
import { Mic } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { interviewQuestionsFor } from '@shared/data/interview';
import { getCareer } from '@shared/data/careers';
import { scoreAnswer, sessionScore } from '@shared/engine/interview';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Badge } from '@/components/ui/surface';
import { Button } from '@/components/ui/button';
import { useCareer, useCareerState } from '@/store/career-context';
import {
  QuestionCard,
  RecentSessionsCard,
  RoleBar,
  SessionSummary,
  StarHabitCard,
  type GradedAnswer,
} from './interview-sections';

/** Interview Studio: answer role-fit questions and score them with the rubric. */
export default function InterviewPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const [params] = useSearchParams();
  const defaultRole = getCareer(state.profile.goalCareerId)?.title ?? 'Software Engineer';
  const [role, setRole] = useState(params.get('role') ?? defaultRole);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<GradedAnswer[] | null>(null);
  const questions = useMemo(() => interviewQuestionsFor(role), [role]);
  const answeredCount = questions.filter(
    (question) => (answers[question.id] ?? '').trim().length > 20,
  ).length;

  const submit = (): void => {
    const results = questions.map((question) => ({
      question,
      feedback: scoreAnswer(question, answers[question.id] ?? ''),
    }));
    setGraded(results);
    actions.recordInterview(
      role,
      sessionScore(results.map((item) => item.feedback)),
      answeredCount,
      questions.length,
    );
  };

  const restart = (): void => {
    setAnswers({});
    setGraded(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Practice · Interview Studio"
        title="Interview Studio"
        question="Can I explain my work?"
        description="Answer realistic behavioural and role-fit questions. Feedback checks evidence, structure and the signals interviewers listen for."
        actions={
          <Badge tone="slate" icon={Mic}>
            {state.interviews.length} sessions
          </Badge>
        }
      />
      <ConnectedStrip module="interview" />

      <RoleBar
        role={role}
        onRoleChange={(next) => {
          setRole(next);
          setGraded(null);
        }}
        onRestart={restart}
      />

      {graded ? (
        <SessionSummary
          graded={graded}
          answeredCount={answeredCount}
          total={questions.length}
          role={role}
          onRestart={restart}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {questions.map((question, index) => (
            <QuestionCard
              key={`${role}-${question.id}`}
              question={question}
              index={index}
              value={answers[question.id] ?? ''}
              graded={graded?.find((item) => item.question.id === question.id)?.feedback}
              onChange={(text) => setAnswers((current) => ({ ...current, [question.id]: text }))}
            />
          ))}
          <Button type="submit" disabled={answeredCount === 0}>
            Score my answers ({answeredCount}/{questions.length} ready)
          </Button>
        </form>

        <aside className="space-y-4">
          <RecentSessionsCard interviews={state.interviews} />
          <StarHabitCard />
        </aside>
      </div>
    </div>
  );
}
