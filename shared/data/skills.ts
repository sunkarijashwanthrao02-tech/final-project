import type { SkillLevel } from '../types';

export type SkillCategory =
  | 'Programming'
  | 'Data & AI'
  | 'Web Engineering'
  | 'Cloud & Security'
  | 'Product & Design'
  | 'Professional';

export interface SkillDefinition {
  readonly id: string;
  readonly name: string;
  readonly category: SkillCategory;
  /** Short description shown in the Skill Assessment Lab and tooltips. */
  readonly blurb: string;
}

export const SKILL_LEVEL_LABELS: Readonly<Record<SkillLevel, string>> = {
  0: 'No experience',
  1: 'Aware',
  2: 'Beginner',
  3: 'Working knowledge',
  4: 'Confident',
  5: 'Expert',
};

export const SKILLS: readonly SkillDefinition[] = [
  {
    id: 'prog-c',
    name: 'C programming',
    category: 'Programming',
    blurb: 'Memory, pointers and algorithmic thinking in C.',
  },
  {
    id: 'prog-python',
    name: 'Python',
    category: 'Programming',
    blurb: 'Readable scripting, libraries and data handling.',
  },
  {
    id: 'prog-js',
    name: 'JavaScript',
    category: 'Programming',
    blurb: 'The language of the web, from DOM to Node.',
  },
  {
    id: 'prog-ts',
    name: 'TypeScript',
    category: 'Programming',
    blurb: 'Typed JavaScript for maintainable products.',
  },
  {
    id: 'dsa',
    name: 'Data structures & algorithms',
    category: 'Programming',
    blurb: 'Choosing the right structure and reasoning about cost.',
  },
  {
    id: 'git',
    name: 'Git & GitHub',
    category: 'Programming',
    blurb: 'Version control, branches and collaborative review.',
  },
  {
    id: 'sql',
    name: 'SQL & databases',
    category: 'Data & AI',
    blurb: 'Modelling, querying and joining real datasets.',
  },
  {
    id: 'stats',
    name: 'Statistics',
    category: 'Data & AI',
    blurb: 'Probability, distributions and sound inference.',
  },
  {
    id: 'ml',
    name: 'Machine learning',
    category: 'Data & AI',
    blurb: 'Supervised and unsupervised learning fundamentals.',
  },
  {
    id: 'deep-learning',
    name: 'Deep learning',
    category: 'Data & AI',
    blurb: 'Neural networks, training loops and evaluation.',
  },
  {
    id: 'llm',
    name: 'LLM applications',
    category: 'Data & AI',
    blurb: 'Prompting, retrieval and evaluating generative systems.',
  },
  {
    id: 'data-viz',
    name: 'Data visualisation',
    category: 'Data & AI',
    blurb: 'Turning tables into decisions with clear charts.',
  },
  {
    id: 'react',
    name: 'React',
    category: 'Web Engineering',
    blurb: 'Component thinking, state and accessible interfaces.',
  },
  {
    id: 'node',
    name: 'Node.js & APIs',
    category: 'Web Engineering',
    blurb: 'Servers, REST contracts and request validation.',
  },
  {
    id: 'testing',
    name: 'Testing',
    category: 'Web Engineering',
    blurb: 'Unit, integration and end-to-end confidence.',
  },
  {
    id: 'system-design',
    name: 'System design',
    category: 'Web Engineering',
    blurb: 'Trade-offs across data, scale and reliability.',
  },
  {
    id: 'linux',
    name: 'Linux & the command line',
    category: 'Cloud & Security',
    blurb: 'Files, processes, permissions and scripting.',
  },
  {
    id: 'networking',
    name: 'Networking',
    category: 'Cloud & Security',
    blurb: 'TCP/IP, DNS, HTTP and how packets travel.',
  },
  {
    id: 'cloud',
    name: 'Cloud platforms',
    category: 'Cloud & Security',
    blurb: 'Compute, storage and identity on modern clouds.',
  },
  {
    id: 'docker',
    name: 'Containers & CI/CD',
    category: 'Cloud & Security',
    blurb: 'Reproducible builds and automated delivery.',
  },
  {
    id: 'security',
    name: 'Security fundamentals',
    category: 'Cloud & Security',
    blurb: 'Threat models, OWASP risks and defensive habits.',
  },
  {
    id: 'product-thinking',
    name: 'Product thinking',
    category: 'Product & Design',
    blurb: 'Problems worth solving, users and prioritisation.',
  },
  {
    id: 'figma',
    name: 'Figma & prototyping',
    category: 'Product & Design',
    blurb: 'Wireframes, design systems and clickable flows.',
  },
  {
    id: 'ux-research',
    name: 'UX research',
    category: 'Product & Design',
    blurb: 'Interviews, usability tests and evidence-led design.',
  },
  {
    id: 'communication',
    name: 'Communication',
    category: 'Professional',
    blurb: 'Explaining work clearly to technical and non-technical people.',
  },
  {
    id: 'problem-solving',
    name: 'Structured problem solving',
    category: 'Professional',
    blurb: 'Breaking ambiguity into testable steps.',
  },
];

const SKILL_BY_ID = new Map(SKILLS.map((skill) => [skill.id, skill]));

/** Returns the catalog entry for a skill id, if it exists. */
export function getSkillDefinition(skillId: string): SkillDefinition | undefined {
  return SKILL_BY_ID.get(skillId);
}

/** Human-readable skill name, falling back to the raw id for forward compatibility. */
export function skillName(skillId: string): string {
  return SKILL_BY_ID.get(skillId)?.name ?? skillId;
}

export const INTEREST_OPTIONS = [
  'AI & Machine Learning',
  'Data & Analytics',
  'Software Engineering',
  'Cloud & DevOps',
  'Cybersecurity',
  'Product Management',
  'Design',
  'Business',
] as const;
