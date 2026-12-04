export interface InterviewQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly guidance: string;
  readonly keywords: readonly string[];
  readonly skillId: string;
}

/** Behavioural and role-fit questions, with signals a strong answer contains. */
export const INTERVIEW_QUESTIONS: readonly InterviewQuestion[] = [
  {
    id: 'intro',
    prompt: 'Tell me about yourself in 60 seconds.',
    guidance: 'Name, year, one strength with evidence, and the role you want next.',
    keywords: ['year', 'project', 'skill', 'goal', 'learn', 'build'],
    skillId: 'communication',
  },
  {
    id: 'why-role',
    prompt: 'Why this role, and why now?',
    guidance: 'Connect a concrete experience to the role and the company.',
    keywords: ['because', 'role', 'problem', 'impact', 'team', 'learn'],
    skillId: 'communication',
  },
  {
    id: 'project-deep-dive',
    prompt: 'Walk me through a project you are proud of. What was your contribution?',
    guidance: 'Situation, your decisions, trade-offs, result and what you would change.',
    keywords: ['built', 'decided', 'because', 'trade-off', 'result', 'learned'],
    skillId: 'problem-solving',
  },
  {
    id: 'debugging',
    prompt: 'Describe a bug that took you a long time to fix. How did you find it?',
    guidance: 'Show a systematic method: reproduce, isolate, hypothesise, verify.',
    keywords: ['reproduce', 'isolate', 'hypothesis', 'logs', 'test', 'fix'],
    skillId: 'problem-solving',
  },
  {
    id: 'teamwork',
    prompt: 'Tell me about a disagreement in a team and how you handled it.',
    guidance: 'Focus on listening, evidence and the decision, not blame.',
    keywords: ['listened', 'team', 'evidence', 'agreed', 'decision', 'outcome'],
    skillId: 'communication',
  },
  {
    id: 'learning',
    prompt: 'What is something you learned recently, and how did you learn it?',
    guidance: 'Name the resource, the practice and the proof it stuck.',
    keywords: ['learned', 'course', 'practice', 'project', 'documentation', 'applied'],
    skillId: 'communication',
  },
  {
    id: 'next-steps',
    prompt: 'What would you learn in your first three months in this role?',
    guidance: 'Tie it to the team priorities and the gaps you know you have.',
    keywords: ['first', 'learn', 'team', 'priority', 'contribute', 'feedback'],
    skillId: 'product-thinking',
  },
];

/** Five questions for a session, always starting with the introduction. */
export function interviewQuestionsFor(role: string): InterviewQuestion[] {
  const roleQuestion: InterviewQuestion = {
    id: 'role-specific',
    prompt: `What would you do in your first week as a ${role}?`,
    guidance: 'Show curiosity: ask about users, codebase, metrics and how success is measured.',
    keywords: ['users', 'codebase', 'metrics', 'ask', 'team', 'plan'],
    skillId: 'product-thinking',
  };
  return [
    INTERVIEW_QUESTIONS[0] as InterviewQuestion,
    roleQuestion,
    ...INTERVIEW_QUESTIONS.slice(1, 4),
  ];
}
