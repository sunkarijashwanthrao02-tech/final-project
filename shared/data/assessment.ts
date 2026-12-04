import { skillName } from './skills';

export interface AssessmentOption {
  readonly label: string;
  readonly points: 0 | 1 | 2 | 3 | 4;
}

export interface AssessmentQuestion {
  readonly id: string;
  readonly skillId: string;
  readonly prompt: string;
  readonly options: readonly AssessmentOption[];
  readonly explanation: string;
}

interface Template {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly AssessmentOption[];
  readonly explanation: string;
}

const NEVER = { label: 'Never used it', points: 0 } as const;
const TUTORIAL = { label: 'Finished a tutorial', points: 1 } as const;
const COURSEWORK = { label: 'Used it in coursework', points: 2 } as const;
const PROJECT = { label: 'Used it in a real project', points: 3 } as const;
const TEACH = { label: 'Taught or reviewed others', points: 4 } as const;

const TEMPLATES: readonly Template[] = [
  {
    id: 'experience',
    prompt: 'How have you used {skill} so far?',
    options: [NEVER, TUTORIAL, COURSEWORK, PROJECT, TEACH],
    explanation: 'Evidence from real work counts more than passive study.',
  },
  {
    id: 'explain',
    prompt: 'If a friend asked, how well could you explain a core idea in {skill}?',
    options: [
      { label: 'I could not explain it yet', points: 0 },
      { label: 'I recognise the terms', points: 1 },
      { label: 'I can explain the basics', points: 2 },
      { label: 'I can explain trade-offs and when to use it', points: 3 },
      { label: 'I can explain it, defend choices and correct mistakes', points: 4 },
    ],
    explanation: 'Explaining is the fastest test of real understanding.',
  },
  {
    id: 'debug',
    prompt: 'When {skill} work goes wrong, what do you do?',
    options: [
      { label: 'I have not debugged it yet', points: 0 },
      { label: 'Ask someone for the answer', points: 1 },
      { label: 'Search documentation and retry', points: 2 },
      { label: 'Form a hypothesis, test it and isolate the cause', points: 3 },
      { label: 'Fix it systematically and prevent similar issues', points: 4 },
    ],
    explanation: 'Debugging shows whether knowledge survives contact with reality.',
  },
  {
    id: 'build',
    prompt: 'What have you built with {skill} without step-by-step guidance?',
    options: [
      { label: 'Nothing yet', points: 0 },
      { label: 'Small exercises', points: 1 },
      { label: 'A guided project', points: 2 },
      { label: 'An independent project', points: 3 },
      { label: 'Something used by other people', points: 4 },
    ],
    explanation: 'Independent building is the strongest signal of working knowledge.',
  },
  {
    id: 'recent',
    prompt: 'How recently did you practise {skill}?',
    options: [
      { label: 'Not in the last year', points: 0 },
      { label: 'Read about it recently', points: 1 },
      { label: 'Practised a few times this month', points: 2 },
      { label: 'Practised this week', points: 3 },
      { label: 'Practise almost every day', points: 4 },
    ],
    explanation: 'Recent practice keeps skills interview-ready.',
  },
];

/** Builds the five calibrated questions for a specific skill. */
export function buildAssessment(skillId: string): AssessmentQuestion[] {
  const name = skillName(skillId);
  return TEMPLATES.map((template) => ({
    id: `${skillId}-${template.id}`,
    skillId,
    prompt: template.prompt.replace('{skill}', name),
    options: template.options,
    explanation: template.explanation,
  }));
}
