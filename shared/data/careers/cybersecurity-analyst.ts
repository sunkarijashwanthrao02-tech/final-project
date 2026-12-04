import { req, type CareerPath } from './types';

export const cybersecurityAnalyst: CareerPath = {
  id: 'cybersecurity-analyst',
  title: 'Cybersecurity Analyst',
  tagline: 'Think like an attacker, defend like an engineer.',
  summary:
    'Security Analysts monitor threats, investigate incidents and harden systems through practical, evidence-led defence.',
  interests: ['Cybersecurity', 'Cloud & DevOps', 'Software Engineering'],
  requiredSkills: [
    req('networking', 4, 1.2),
    req('security', 4, 1.3),
    req('linux', 3, 1),
    req('prog-python', 3, 0.8),
    req('cloud', 2, 0.6),
    req('communication', 3, 0.8),
    req('problem-solving', 3, 0.7),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Networking and systems',
      description: 'Understand packets, ports and operating-system behaviour.',
      skillIds: ['networking', 'linux'],
    },
    {
      horizon: 'short',
      title: 'Security fundamentals',
      description: 'Learn the OWASP risks and build defensive habits.',
      skillIds: ['security'],
    },
    {
      horizon: 'medium',
      title: 'Detection with code',
      description: 'Automate log analysis and simple detections in Python.',
      skillIds: ['prog-python'],
    },
    {
      horizon: 'medium',
      title: 'Cloud attack surface',
      description: 'Review identity, storage and network exposure in the cloud.',
      skillIds: ['cloud', 'problem-solving'],
    },
    {
      horizon: 'long',
      title: 'Incident storytelling',
      description: 'Write clear incident reports and practise blue-team interviews.',
      skillIds: ['communication'],
    },
  ],
  roles: [
    {
      id: 'soc-intern',
      title: 'SOC Analyst Intern',
      level: 'Internship',
      skillIds: ['networking', 'security', 'linux'],
    },
    {
      id: 'security-analyst',
      title: 'Security Analyst',
      level: 'Entry-level',
      skillIds: ['security', 'prog-python', 'communication'],
    },
    {
      id: 'appsec-newgrad',
      title: 'Application Security Engineer',
      level: 'New grad',
      skillIds: ['security', 'prog-python', 'cloud'],
    },
  ],
  projectIdeas: [
    {
      id: 'log-detector',
      title: 'Suspicious login detector',
      description: 'Parse auth logs, flag impossible travel and visualise alerts.',
      tech: ['Python', 'pandas', 'Jupyter'],
      skillIds: ['prog-python', 'security', 'data-viz'],
      difficulty: 'starter',
    },
    {
      id: 'owasp-lab',
      title: 'OWASP Top 10 lab write-up',
      description: 'Exploit and then fix each vulnerability in a deliberately insecure app.',
      tech: ['Burp Suite', 'Docker', 'OWASP Juice Shop'],
      skillIds: ['security', 'linux', 'networking'],
      difficulty: 'intermediate',
    },
    {
      id: 'cloud-posture',
      title: 'Cloud misconfiguration scanner',
      description:
        'Check a cloud account for public buckets and over-permissive roles, with remediation notes.',
      tech: ['Python', 'Cloud SDK', 'CIS Benchmarks'],
      skillIds: ['cloud', 'security', 'problem-solving'],
      difficulty: 'advanced',
    },
  ],
};
