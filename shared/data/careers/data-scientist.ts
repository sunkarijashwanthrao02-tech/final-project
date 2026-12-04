import { req, type CareerPath } from './types';

export const dataScientist: CareerPath = {
  id: 'data-scientist',
  title: 'Data Scientist',
  tagline: 'Find the signal that changes the decision.',
  summary:
    'Data Scientists turn messy data into models and recommendations, pairing statistics with business judgement and clear communication.',
  interests: ['Data & Analytics', 'AI & Machine Learning', 'Business'],
  requiredSkills: [
    req('prog-python', 3, 1.1),
    req('stats', 4, 1.2),
    req('sql', 4, 1.2),
    req('ml', 3, 1),
    req('data-viz', 3, 0.8),
    req('communication', 3, 0.8),
    req('git', 2, 0.5),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'SQL and Python fluency',
      description: 'Query real tables and automate analysis with pandas.',
      skillIds: ['sql', 'prog-python'],
    },
    {
      horizon: 'short',
      title: 'Statistical thinking',
      description: 'Design experiments and avoid the classic inference traps.',
      skillIds: ['stats'],
    },
    {
      horizon: 'medium',
      title: 'Predictive modelling',
      description: 'Build, validate and explain models that generalise.',
      skillIds: ['ml'],
    },
    {
      horizon: 'medium',
      title: 'Analytics storytelling',
      description: 'Turn findings into charts and recommendations stakeholders act on.',
      skillIds: ['data-viz', 'communication'],
    },
    {
      horizon: 'long',
      title: 'End-to-end case studies',
      description: 'Publish two case studies that show business impact, not just accuracy.',
      skillIds: ['git', 'communication'],
    },
  ],
  roles: [
    {
      id: 'data-analyst-intern',
      title: 'Data Analyst Intern',
      level: 'Internship',
      skillIds: ['sql', 'prog-python', 'data-viz'],
    },
    {
      id: 'data-scientist-junior',
      title: 'Junior Data Scientist',
      level: 'New grad',
      skillIds: ['stats', 'ml', 'prog-python'],
    },
    {
      id: 'product-analyst',
      title: 'Product Analyst',
      level: 'Entry-level',
      skillIds: ['sql', 'stats', 'communication'],
    },
  ],
  projectIdeas: [
    {
      id: 'city-bike-forecast',
      title: 'City mobility demand forecast',
      description:
        'Forecast hourly bike demand with weather and calendar features, then publish a dashboard.',
      tech: ['Python', 'scikit-learn', 'Streamlit'],
      skillIds: ['ml', 'stats', 'data-viz'],
      difficulty: 'intermediate',
    },
    {
      id: 'ab-test-analyzer',
      title: 'A/B test decision tool',
      description:
        'A calculator that chooses the right test, checks power and explains the result in plain language.',
      tech: ['Python', 'SciPy', 'React'],
      skillIds: ['stats', 'prog-python', 'react'],
      difficulty: 'starter',
    },
    {
      id: 'job-market-insights',
      title: 'Job market insights notebook',
      description: 'Import job postings, extract skills and visualise demand shifts by city.',
      tech: ['Python', 'pandas', 'SQL'],
      skillIds: ['sql', 'data-viz', 'prog-python'],
      difficulty: 'starter',
    },
  ],
};
