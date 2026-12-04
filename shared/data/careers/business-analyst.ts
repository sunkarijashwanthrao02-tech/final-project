import { req, type CareerPath } from './types';

export const businessAnalyst: CareerPath = {
  id: 'business-analyst',
  title: 'Business Analyst',
  tagline: 'Translate business questions into answers.',
  summary:
    'Business Analysts bridge stakeholders and delivery teams: clarifying requirements, analysing data and improving processes.',
  interests: ['Business', 'Data & Analytics', 'Product Management'],
  requiredSkills: [
    req('communication', 4, 1.2),
    req('sql', 3, 1),
    req('data-viz', 3, 0.9),
    req('stats', 3, 0.8),
    req('product-thinking', 3, 0.8),
    req('problem-solving', 4, 1),
    req('git', 1, 0.2),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Business and process literacy',
      description: 'Map a process, find waste and write clear requirements.',
      skillIds: ['product-thinking', 'problem-solving'],
    },
    {
      horizon: 'short',
      title: 'SQL for analysis',
      description: 'Answer real questions directly from the database.',
      skillIds: ['sql'],
    },
    {
      horizon: 'medium',
      title: 'Quantitative analysis',
      description: 'Summarise data and test claims with statistics.',
      skillIds: ['stats', 'data-viz'],
    },
    {
      horizon: 'medium',
      title: 'Stakeholder communication',
      description: 'Turn analysis into decisions with clear narratives.',
      skillIds: ['communication'],
    },
    {
      horizon: 'long',
      title: 'Case-study portfolio',
      description: 'Publish two business cases with quantified impact.',
      skillIds: ['data-viz', 'communication'],
    },
  ],
  roles: [
    {
      id: 'ba-intern',
      title: 'Business Analyst Intern',
      level: 'Internship',
      skillIds: ['communication', 'sql', 'data-viz'],
    },
    {
      id: 'ba-newgrad',
      title: 'Business Analyst',
      level: 'New grad',
      skillIds: ['problem-solving', 'stats', 'communication'],
    },
    {
      id: 'ops-analyst',
      title: 'Operations Analyst',
      level: 'Entry-level',
      skillIds: ['sql', 'product-thinking', 'data-viz'],
    },
  ],
  projectIdeas: [
    {
      id: 'campus-canteen-analysis',
      title: 'Canteen demand analysis',
      description: 'Analyse sales data to reduce queue times and waste.',
      tech: ['Excel', 'SQL', 'Power BI'],
      skillIds: ['sql', 'data-viz', 'stats'],
      difficulty: 'starter',
    },
    {
      id: 'process-automation-case',
      title: 'Process automation business case',
      description: 'Map an inefficient workflow and quantify the savings of automating it.',
      tech: ['Visio', 'Excel'],
      skillIds: ['problem-solving', 'communication'],
      difficulty: 'intermediate',
    },
    {
      id: 'requirements-spec',
      title: 'Requirements specification pack',
      description:
        'Write user stories, acceptance criteria and a traceability matrix for a feature.',
      tech: ['Jira', 'Confluence'],
      skillIds: ['product-thinking', 'communication'],
      difficulty: 'intermediate',
    },
  ],
};
