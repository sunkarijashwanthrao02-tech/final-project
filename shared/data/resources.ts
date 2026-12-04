export type ResourceKind = 'course' | 'docs' | 'practice' | 'community';

export interface LearningResource {
  readonly title: string;
  readonly provider: string;
  readonly url: string;
  readonly kind: ResourceKind;
  readonly free: boolean;
  readonly note?: string;
}

const r = (
  title: string,
  provider: string,
  url: string,
  kind: ResourceKind,
  note?: string,
): LearningResource => ({ title, provider, url, kind, free: true, ...(note ? { note } : {}) });

/** Curated, genuinely free starting points. Links are checked in CI's link audit. */
export const RESOURCES: Readonly<Record<string, readonly LearningResource[]>> = {
  'prog-c': [
    r('CS50x', 'Harvard', 'https://cs50.harvard.edu/x/', 'course'),
    r("Beej's Guide to C Programming", 'Beej', 'https://beej.us/guide/bgc/', 'docs'),
  ],
  'prog-python': [
    r('Python for Everybody', 'University of Michigan', 'https://www.py4e.com/', 'course'),
    r(
      'The Python Tutorial',
      'Python Software Foundation',
      'https://docs.python.org/3/tutorial/',
      'docs',
    ),
  ],
  'prog-js': [
    r('The Modern JavaScript Tutorial', 'javascript.info', 'https://javascript.info/', 'course'),
    r(
      'JavaScript Guide',
      'MDN',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      'docs',
    ),
  ],
  'prog-ts': [
    r(
      'TypeScript Handbook',
      'Microsoft',
      'https://www.typescriptlang.org/docs/handbook/intro.html',
      'docs',
    ),
    r(
      'TypeScript tutorials',
      'Total TypeScript',
      'https://www.totaltypescript.com/tutorials',
      'course',
    ),
  ],
  dsa: [
    r('NeetCode Roadmap', 'NeetCode', 'https://neetcode.io/roadmap', 'practice'),
    r('VisuAlgo visualisations', 'VisuAlgo', 'https://visualgo.net/en', 'practice'),
  ],
  git: [
    r('GitHub Skills', 'GitHub', 'https://skills.github.com/', 'practice'),
    r('Pro Git (2nd edition)', 'Scott Chacon', 'https://git-scm.com/book/en/v2', 'docs'),
  ],
  sql: [
    r('SQLBolt interactive lessons', 'SQLBolt', 'https://sqlbolt.com/', 'practice'),
    r('SQL Tutorial for Data Analysis', 'Mode', 'https://mode.com/sql-tutorial/', 'course'),
  ],
  stats: [
    r('StatQuest with Josh Starmer', 'StatQuest', 'https://www.youtube.com/@statquest', 'course'),
    r('Seeing Theory', 'Brown University', 'https://seeing-theory.brown.edu/', 'practice'),
  ],
  ml: [
    r(
      'Machine Learning Crash Course',
      'Google',
      'https://developers.google.com/machine-learning/crash-course',
      'course',
    ),
    r(
      'Intro to Machine Learning',
      'Kaggle',
      'https://www.kaggle.com/learn/intro-to-machine-learning',
      'practice',
    ),
  ],
  'deep-learning': [
    r('Practical Deep Learning for Coders', 'fast.ai', 'https://course.fast.ai/', 'course'),
    r('PyTorch tutorials', 'PyTorch', 'https://pytorch.org/tutorials/', 'docs'),
  ],
  llm: [
    r('LLM Course', 'Hugging Face', 'https://huggingface.co/learn/llm-course', 'course'),
    r('Prompt Engineering Guide', 'DAIR.AI', 'https://www.promptingguide.ai/', 'docs'),
  ],
  'data-viz': [
    r('Data-to-Viz chart chooser', 'Data-to-Viz', 'https://www.data-to-viz.com/', 'docs'),
    r(
      'Data Visualization',
      'Kaggle',
      'https://www.kaggle.com/learn/data-visualization',
      'practice',
    ),
  ],
  react: [
    r('Learn React', 'react.dev', 'https://react.dev/learn', 'docs'),
    r(
      'React getting started',
      'MDN',
      'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/React_getting_started',
      'course',
    ),
  ],
  node: [
    r('Learn Node.js', 'Node.js', 'https://nodejs.org/en/learn', 'docs'),
    r('Express routing guide', 'Express', 'https://expressjs.com/en/guide/routing.html', 'docs'),
  ],
  testing: [
    r('Vitest guide', 'Vitest', 'https://vitest.dev/guide/', 'docs'),
    r('Testing Library docs', 'Testing Library', 'https://testing-library.com/docs/', 'docs'),
  ],
  'system-design': [
    r(
      'System Design Primer',
      'Donne Martin',
      'https://github.com/donnemartin/system-design-primer',
      'course',
    ),
    r('Backend developer roadmap', 'roadmap.sh', 'https://roadmap.sh/backend', 'docs'),
  ],
  linux: [
    r('Linux Journey', 'Linux Journey', 'https://linuxjourney.com/', 'course'),
    r(
      'The Missing Semester of Your CS Education',
      'MIT',
      'https://missing.csail.mit.edu/',
      'course',
    ),
  ],
  networking: [
    r('Learning Center', 'Cloudflare', 'https://www.cloudflare.com/learning/', 'docs'),
    r(
      'Networking Basics',
      'Cisco Networking Academy',
      'https://www.netacad.com/courses/networking-basics',
      'course',
    ),
  ],
  cloud: [
    r('AWS Skill Builder', 'AWS', 'https://skillbuilder.aws/', 'course'),
    r(
      'Google Cloud Skills Boost',
      'Google Cloud',
      'https://www.cloudskillsboost.google/',
      'course',
    ),
  ],
  docker: [
    r('Get started with Docker', 'Docker', 'https://docs.docker.com/get-started/', 'docs'),
    r('GitHub Actions documentation', 'GitHub', 'https://docs.github.com/en/actions', 'docs'),
  ],
  security: [
    r('OWASP Top 10', 'OWASP', 'https://owasp.org/www-project-top-ten/', 'docs'),
    r(
      'Pre Security path',
      'TryHackMe',
      'https://tryhackme.com/path/outline/presecurity',
      'practice',
    ),
  ],
  'product-thinking': [
    r('Articles on product discovery', 'SVPG', 'https://www.svpg.com/articles/', 'docs'),
    r(
      'Product management essays',
      "Lenny's Newsletter",
      'https://www.lennysnewsletter.com/',
      'community',
    ),
  ],
  figma: [
    r('Figma Learn', 'Figma', 'https://help.figma.com/hc/en-us/categories/360002051613', 'docs'),
    r('Refactoring UI tips', 'Refactoring UI', 'https://www.refactoringui.com/', 'docs'),
  ],
  'ux-research': [
    r('UX research articles', 'Nielsen Norman Group', 'https://www.nngroup.com/articles/', 'docs'),
    r(
      'Google UX Design Certificate',
      'Google / Coursera',
      'https://www.coursera.org/professional-certificates/google-ux-design',
      'course',
      'Free to audit',
    ),
  ],
  communication: [
    r(
      'Communication topic hub',
      'Harvard Business Review',
      'https://hbr.org/topic/subject/communication',
      'docs',
    ),
    r('Public speaking clubs', 'Toastmasters', 'https://www.toastmasters.org/', 'community'),
  ],
  'problem-solving': [
    r('Guided problem-solving practice', 'Brilliant', 'https://brilliant.org/', 'practice'),
    r('Fermi problem method', 'Wikipedia', 'https://en.wikipedia.org/wiki/Fermi_problem', 'docs'),
  ],
};

/** Resources for a skill, or an empty list for unknown ids. */
export function resourcesFor(skillId: string): readonly LearningResource[] {
  return RESOURCES[skillId] ?? [];
}
