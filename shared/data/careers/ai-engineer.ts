import { req, type CareerPath } from './types';

export const aiEngineer: CareerPath = {
  id: 'ai-engineer',
  title: 'AI Engineer',
  tagline: 'Turn models into products people use.',
  summary:
    'AI Engineers combine software engineering with machine learning to ship intelligent features: retrieval systems, agents and model-powered workflows.',
  interests: ['AI & Machine Learning', 'Data & Analytics', 'Software Engineering'],
  requiredSkills: [
    req('prog-python', 4, 1.3),
    req('stats', 3, 0.9),
    req('ml', 3, 1.1),
    req('deep-learning', 3, 1),
    req('llm', 3, 1.1),
    req('sql', 2, 0.6),
    req('git', 2, 0.6),
    req('system-design', 2, 0.7),
    req('communication', 2, 0.5),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Python & engineering foundations',
      description: 'Write clean Python, use Git daily and understand how software is tested.',
      skillIds: ['prog-python', 'git'],
    },
    {
      horizon: 'short',
      title: 'Math and machine-learning foundations',
      description: 'Build intuition for statistics and train your first supervised models.',
      skillIds: ['stats', 'ml'],
    },
    {
      horizon: 'medium',
      title: 'Deep learning in practice',
      description: 'Train, evaluate and debug neural networks on real datasets.',
      skillIds: ['deep-learning'],
    },
    {
      horizon: 'medium',
      title: 'LLM product engineering',
      description: 'Design prompts, retrieval and evaluation for generative features.',
      skillIds: ['llm', 'sql'],
    },
    {
      horizon: 'long',
      title: 'Portfolio, system design and interviews',
      description: 'Package two strong projects and rehearse technical storytelling.',
      skillIds: ['system-design', 'communication'],
    },
  ],
  roles: [
    {
      id: 'ai-ml-intern',
      title: 'Machine Learning Intern',
      level: 'Internship',
      skillIds: ['prog-python', 'ml', 'git'],
    },
    {
      id: 'ai-llm-dev',
      title: 'AI Application Developer',
      level: 'Entry-level',
      skillIds: ['prog-python', 'llm', 'node'],
    },
    {
      id: 'ai-data-scientist',
      title: 'Data Scientist (New grad)',
      level: 'New grad',
      skillIds: ['sql', 'stats', 'ml', 'prog-python'],
    },
  ],
  projectIdeas: [
    {
      id: 'study-buddy-rag',
      title: 'Study Buddy: a retrieval-augmented tutor',
      description:
        'Upload lecture notes, embed them and answer questions with citations so students can verify every answer.',
      tech: ['Python', 'Gemini API', 'Vector search', 'React'],
      skillIds: ['llm', 'prog-python', 'react'],
      difficulty: 'intermediate',
    },
    {
      id: 'image-classifier',
      title: 'Deployable image classifier',
      description:
        'Train a small vision model on a public dataset, wrap it in an API and deploy it in a container.',
      tech: ['PyTorch', 'FastAPI', 'Docker'],
      skillIds: ['deep-learning', 'prog-python', 'docker'],
      difficulty: 'intermediate',
    },
    {
      id: 'prompt-eval-harness',
      title: 'Prompt evaluation harness',
      description:
        'Score prompt variants against a labelled test set and visualise accuracy, cost and latency trade-offs.',
      tech: ['Python', 'Pandas', 'Gemini API'],
      skillIds: ['llm', 'stats', 'data-viz'],
      difficulty: 'starter',
    },
  ],
};
