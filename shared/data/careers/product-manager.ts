import { req, type CareerPath } from './types';

export const productManager: CareerPath = {
  id: 'product-manager',
  title: 'Product Manager',
  tagline: 'Decide what to build, and why now.',
  summary:
    'Product Managers connect user problems, business goals and engineering reality into a roadmap teams can execute.',
  interests: ['Product Management', 'Business', 'Design', 'Data & Analytics'],
  requiredSkills: [
    req('product-thinking', 4, 1.3),
    req('communication', 4, 1.2),
    req('ux-research', 3, 0.9),
    req('sql', 3, 0.8),
    req('data-viz', 3, 0.7),
    req('problem-solving', 4, 1),
    req('figma', 2, 0.5),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Problem discovery',
      description: 'Interview users and frame problems worth solving.',
      skillIds: ['ux-research', 'problem-solving'],
    },
    {
      horizon: 'short',
      title: 'Product strategy basics',
      description: 'Write a one-page strategy with users, value and constraints.',
      skillIds: ['product-thinking'],
    },
    {
      horizon: 'medium',
      title: 'Data-informed decisions',
      description: 'Query product data and choose metrics that matter.',
      skillIds: ['sql', 'data-viz'],
    },
    {
      horizon: 'medium',
      title: 'Prototyping with designers',
      description: 'Sketch flows in Figma and test them quickly.',
      skillIds: ['figma'],
    },
    {
      horizon: 'long',
      title: 'Launch and storytelling',
      description: 'Ship a small feature and present the learning to stakeholders.',
      skillIds: ['communication'],
    },
  ],
  roles: [
    {
      id: 'apm-intern',
      title: 'Associate Product Manager Intern',
      level: 'Internship',
      skillIds: ['product-thinking', 'communication', 'ux-research'],
    },
    {
      id: 'pm-newgrad',
      title: 'Product Manager (New grad)',
      level: 'New grad',
      skillIds: ['product-thinking', 'sql', 'communication'],
    },
    {
      id: 'growth-analyst',
      title: 'Product Growth Analyst',
      level: 'Entry-level',
      skillIds: ['data-viz', 'sql', 'communication'],
    },
  ],
  projectIdeas: [
    {
      id: 'campus-product-teardown',
      title: 'Campus product teardown',
      description:
        'Pick an app students use, map the funnel and propose three evidence-backed improvements.',
      tech: ['Figma', 'Notion', 'Survey tools'],
      skillIds: ['product-thinking', 'ux-research'],
      difficulty: 'starter',
    },
    {
      id: 'feature-prd',
      title: 'Feature PRD and prototype',
      description: 'Write a PRD with success metrics, then prototype the core flow.',
      tech: ['Figma', 'Notion'],
      skillIds: ['figma', 'communication', 'product-thinking'],
      difficulty: 'intermediate',
    },
    {
      id: 'metrics-dashboard',
      title: 'Product metrics dashboard',
      description: 'Define an activation metric, query the data and visualise the funnel.',
      tech: ['SQL', 'Metabase'],
      skillIds: ['sql', 'data-viz'],
      difficulty: 'intermediate',
    },
  ],
};
