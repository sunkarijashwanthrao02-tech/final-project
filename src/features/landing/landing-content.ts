import {
  Bot,
  Briefcase,
  ClipboardCheck,
  Compass,
  FolderGit2,
  IdCard,
  Map,
  Trophy,
} from 'lucide-react';

/** The eight building blocks shown on the landing page. */
export const LANDING_MODULES = [
  { step: 1, title: 'Discover', question: 'Where should I start?', icon: Compass },
  { step: 2, title: 'Roadmap', question: 'What should I do next?', icon: Map },
  { step: 3, title: 'Learn & Upskill', question: 'What should I learn?', icon: ClipboardCheck },
  { step: 4, title: 'Build & Showcase', question: 'What can I create?', icon: FolderGit2 },
  { step: 5, title: 'Opportunities', question: 'Where can I participate?', icon: Trophy },
  { step: 6, title: 'Professional Identity', question: 'How do I present myself?', icon: IdCard },
  { step: 7, title: 'Internships & Jobs', question: 'How do I get selected?', icon: Briefcase },
  { step: 8, title: 'AI Career Agent', question: 'What connects it all?', icon: Bot },
] as const;

/** "Confusion to clarity" before/after copy. */
export const BEFORE = [
  'Ten tabs of advice, no shared plan',
  'A resume that lists courses, not proof',
  'Applying everywhere and hearing nothing',
  'No idea whether you are improving',
];

export const AFTER = [
  'One goal feeding one 24-week roadmap',
  'Resume bullets generated from shipped work',
  'Opportunities ranked by your gaps',
  'A readiness score that moves with you',
];
