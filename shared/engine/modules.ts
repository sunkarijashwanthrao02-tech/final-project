/** The eight building blocks plus the connective surfaces around them. */
export type ModuleKey =
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'build'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent'
  | 'assessment'
  | 'interview'
  | 'dashboard'
  | 'profile';

export interface ModuleMeta {
  readonly key: ModuleKey;
  readonly label: string;
  readonly path: string;
  readonly question: string;
  readonly description: string;
  readonly reads: readonly ModuleKey[];
  readonly feeds: readonly ModuleKey[];
  /** Position in the eight-step journey, when the module is a building block. */
  readonly step?: number;
}

export const MODULES: Readonly<Record<ModuleKey, ModuleMeta>> = {
  discover: {
    key: 'discover',
    label: 'Discover',
    path: '/discover',
    question: 'Where should I start?',
    description: 'Turn interests, year and current skills into three explainable career paths.',
    reads: ['profile'],
    feeds: ['roadmap', 'learn', 'agent'],
    step: 1,
  },
  roadmap: {
    key: 'roadmap',
    label: 'Roadmap',
    path: '/roadmap',
    question: 'What should I do next?',
    description: 'A 24-week plan with weekly tasks and milestones you can edit.',
    reads: ['discover', 'profile'],
    feeds: ['learn', 'build', 'dashboard', 'agent'],
    step: 2,
  },
  learn: {
    key: 'learn',
    label: 'Learn & Upskill',
    path: '/learn',
    question: 'What should I learn?',
    description: 'Skill gaps ordered by impact, with free resources for each step.',
    reads: ['roadmap', 'profile', 'assessment'],
    feeds: ['build', 'jobs', 'agent'],
    step: 3,
  },
  build: {
    key: 'build',
    label: 'Build & Showcase',
    path: '/build',
    question: 'What can I create?',
    description: 'Project ideas matched to your goal, plus a portfolio you own.',
    reads: ['learn', 'roadmap'],
    feeds: ['identity', 'jobs', 'dashboard', 'agent'],
    step: 4,
  },
  opportunities: {
    key: 'opportunities',
    label: 'Opportunities',
    path: '/opportunities',
    question: 'Where can I participate?',
    description: 'Hackathons, internships and competitions ranked by goal and gaps.',
    reads: ['discover', 'learn'],
    feeds: ['build', 'jobs', 'agent'],
    step: 5,
  },
  identity: {
    key: 'identity',
    label: 'Professional Identity',
    path: '/identity',
    question: 'How do I present myself?',
    description: 'Portfolio summary and resume bullets generated from real work.',
    reads: ['build', 'profile'],
    feeds: ['jobs', 'dashboard'],
    step: 6,
  },
  jobs: {
    key: 'jobs',
    label: 'Internships & Jobs',
    path: '/jobs',
    question: 'How do I get selected?',
    description: 'Role matches, skill comparison, interview prep and an application tracker.',
    reads: ['learn', 'identity', 'build'],
    feeds: ['agent', 'dashboard'],
    step: 7,
  },
  agent: {
    key: 'agent',
    label: 'AI Career Agent',
    path: '/agent',
    question: 'What would connect everything?',
    description:
      'A context-aware agent that names the modules it used and can act on your profile.',
    reads: ['discover', 'roadmap', 'learn', 'build', 'opportunities', 'identity', 'jobs'],
    feeds: ['profile', 'roadmap', 'learn', 'build', 'jobs'],
    step: 8,
  },
  assessment: {
    key: 'assessment',
    label: 'Skill Assessment Lab',
    path: '/assessment',
    question: 'How do I know my real level?',
    description: 'Short adaptive checks that update skills and gaps with evidence.',
    reads: ['profile', 'learn'],
    feeds: ['learn', 'roadmap', 'agent'],
  },
  interview: {
    key: 'interview',
    label: 'Interview Simulator',
    path: '/interview',
    question: 'Can I explain my thinking?',
    description: 'Role-specific practice with structured feedback and readiness impact.',
    reads: ['jobs', 'identity'],
    feeds: ['jobs', 'dashboard'],
  },
  dashboard: {
    key: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    question: 'Where am I now?',
    description: 'One view of goal, readiness, gaps, progress and what changed.',
    reads: ['roadmap', 'learn', 'build', 'jobs', 'identity'],
    feeds: ['agent'],
  },
  profile: {
    key: 'profile',
    label: 'Profile',
    path: '/profile',
    question: 'Who am I becoming?',
    description: 'The single source of truth every module reads from.',
    reads: [],
    feeds: ['discover', 'roadmap', 'learn', 'identity', 'agent'],
  },
};

/** Ordered building blocks used by the journey strip. */
export const JOURNEY_MODULES: readonly ModuleMeta[] = [
  MODULES.discover,
  MODULES.roadmap,
  MODULES.learn,
  MODULES.build,
  MODULES.opportunities,
  MODULES.identity,
  MODULES.jobs,
  MODULES.agent,
];
