import { req, type CareerPath } from './types';

export const fullStackDeveloper: CareerPath = {
  id: 'full-stack-developer',
  title: 'Full-Stack Developer',
  tagline: 'Ship complete products, from pixel to database.',
  summary:
    'Full-Stack Developers own features end to end: accessible interfaces, validated APIs and reliable data storage.',
  interests: ['Software Engineering', 'Product Management', 'Design'],
  requiredSkills: [
    req('prog-js', 4, 1.1),
    req('prog-ts', 4, 1.1),
    req('react', 4, 1.2),
    req('node', 3, 1),
    req('sql', 3, 0.8),
    req('git', 3, 0.7),
    req('testing', 2, 0.7),
    req('system-design', 2, 0.6),
    req('communication', 2, 0.5),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Modern JavaScript and TypeScript',
      description: 'Master the language features real codebases rely on.',
      skillIds: ['prog-js', 'prog-ts'],
    },
    {
      horizon: 'short',
      title: 'React interfaces',
      description: 'Build accessible, stateful interfaces with reusable components.',
      skillIds: ['react'],
    },
    {
      horizon: 'medium',
      title: 'APIs and databases',
      description: 'Design REST contracts, validate inputs and model relational data.',
      skillIds: ['node', 'sql'],
    },
    {
      horizon: 'medium',
      title: 'Testing and delivery',
      description: 'Add automated tests and ship through CI.',
      skillIds: ['testing', 'git'],
    },
    {
      horizon: 'long',
      title: 'Production thinking',
      description: 'Handle auth, performance and the trade-offs behind system design.',
      skillIds: ['system-design', 'communication'],
    },
  ],
  roles: [
    {
      id: 'frontend-intern',
      title: 'Frontend Engineer Intern',
      level: 'Internship',
      skillIds: ['prog-js', 'react', 'git'],
    },
    {
      id: 'fullstack-junior',
      title: 'Full-Stack Developer',
      level: 'Entry-level',
      skillIds: ['prog-ts', 'react', 'node', 'sql'],
    },
    {
      id: 'platform-engineer-newgrad',
      title: 'Platform Engineer (New grad)',
      level: 'New grad',
      skillIds: ['node', 'docker', 'system-design'],
    },
  ],
  projectIdeas: [
    {
      id: 'habit-tracker',
      title: 'Offline-first habit tracker',
      description: 'A PWA that works offline, syncs when online and passes an accessibility audit.',
      tech: ['React', 'TypeScript', 'IndexedDB'],
      skillIds: ['react', 'prog-ts', 'testing'],
      difficulty: 'starter',
    },
    {
      id: 'campus-marketplace',
      title: 'Campus marketplace',
      description: 'Listings, search and messaging with authentication and moderation.',
      tech: ['React', 'Node.js', 'PostgreSQL'],
      skillIds: ['node', 'sql', 'react'],
      difficulty: 'intermediate',
    },
    {
      id: 'api-observability',
      title: 'API health dashboard',
      description: 'Instrument an API, collect latency metrics and visualise incidents.',
      tech: ['Node.js', 'TypeScript', 'Recharts'],
      skillIds: ['node', 'system-design', 'data-viz'],
      difficulty: 'advanced',
    },
  ],
};
