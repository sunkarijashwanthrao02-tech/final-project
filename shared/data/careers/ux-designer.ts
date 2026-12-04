import { req, type CareerPath } from './types';

export const uxDesigner: CareerPath = {
  id: 'ux-designer',
  title: 'UX Designer',
  tagline: 'Make the complex feel obvious.',
  summary:
    'UX Designers research human needs and shape flows, interfaces and design systems that are usable and accessible.',
  interests: ['Design', 'Product Management', 'Software Engineering'],
  requiredSkills: [
    req('ux-research', 4, 1.2),
    req('figma', 4, 1.3),
    req('product-thinking', 3, 0.9),
    req('communication', 3, 1),
    req('prog-js', 1, 0.3),
    req('data-viz', 2, 0.4),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Design foundations',
      description: 'Learn layout, type, colour and accessible contrast.',
      skillIds: ['figma', 'ux-research'],
    },
    {
      horizon: 'short',
      title: 'Research and insight',
      description: 'Run five interviews and synthesise them into themes.',
      skillIds: ['ux-research'],
    },
    {
      horizon: 'medium',
      title: 'Flows and prototypes',
      description: 'Design an end-to-end flow and test it with real users.',
      skillIds: ['figma', 'product-thinking'],
    },
    {
      horizon: 'medium',
      title: 'Design systems',
      description: 'Build reusable components with states and documentation.',
      skillIds: ['figma', 'prog-js'],
    },
    {
      horizon: 'long',
      title: 'Portfolio and critique',
      description: 'Present case studies that show decisions, not just screens.',
      skillIds: ['communication'],
    },
  ],
  roles: [
    {
      id: 'ux-intern',
      title: 'UX Design Intern',
      level: 'Internship',
      skillIds: ['figma', 'ux-research'],
    },
    {
      id: 'product-designer',
      title: 'Product Designer',
      level: 'Entry-level',
      skillIds: ['figma', 'product-thinking', 'communication'],
    },
    {
      id: 'design-systems',
      title: 'Design Systems Designer',
      level: 'New grad',
      skillIds: ['figma', 'prog-js', 'communication'],
    },
  ],
  projectIdeas: [
    {
      id: 'redesign-campus-app',
      title: 'Campus app redesign',
      description:
        'Research pain points, redesign two flows and document before/after usability tests.',
      tech: ['Figma', 'Maze', 'Google Forms'],
      skillIds: ['ux-research', 'figma'],
      difficulty: 'starter',
    },
    {
      id: 'accessible-components',
      title: 'Accessible component library',
      description: 'Design and code five components that pass WCAG AA checks.',
      tech: ['Figma', 'React', 'axe'],
      skillIds: ['figma', 'prog-js', 'communication'],
      difficulty: 'intermediate',
    },
    {
      id: 'design-system-kit',
      title: 'Design system starter kit',
      description: 'Tokens, variants and usage guidelines for a small product team.',
      tech: ['Figma', 'Storybook'],
      skillIds: ['figma', 'product-thinking'],
      difficulty: 'advanced',
    },
  ],
};
