import { req, type CareerPath } from './types';

export const cloudDevOpsEngineer: CareerPath = {
  id: 'cloud-devops-engineer',
  title: 'Cloud & DevOps Engineer',
  tagline: 'Make shipping software boring and safe.',
  summary:
    'Cloud and DevOps Engineers automate the path from commit to production: infrastructure, pipelines and observability.',
  interests: ['Cloud & DevOps', 'Software Engineering', 'Cybersecurity'],
  requiredSkills: [
    req('linux', 4, 1.2),
    req('networking', 3, 0.9),
    req('cloud', 4, 1.2),
    req('docker', 4, 1.1),
    req('prog-python', 3, 0.8),
    req('git', 3, 0.7),
    req('security', 3, 0.9),
    req('system-design', 3, 0.8),
  ],
  phases: [
    {
      horizon: 'short',
      title: 'Linux and networking essentials',
      description: 'Get comfortable in a shell and reason about how traffic flows.',
      skillIds: ['linux', 'networking'],
    },
    {
      horizon: 'short',
      title: 'Version control and scripting',
      description: 'Automate repetitive work with Python and Git.',
      skillIds: ['git', 'prog-python'],
    },
    {
      horizon: 'medium',
      title: 'Containers and CI/CD',
      description: 'Package services and build pipelines that deploy them.',
      skillIds: ['docker'],
    },
    {
      horizon: 'medium',
      title: 'Cloud infrastructure',
      description: 'Provision compute, storage and identity with least privilege.',
      skillIds: ['cloud', 'security'],
    },
    {
      horizon: 'long',
      title: 'Reliability and interviews',
      description: 'Design for failure and explain trade-offs under pressure.',
      skillIds: ['system-design', 'communication'],
    },
  ],
  roles: [
    {
      id: 'devops-intern',
      title: 'DevOps Intern',
      level: 'Internship',
      skillIds: ['linux', 'git', 'docker'],
    },
    {
      id: 'cloud-support',
      title: 'Cloud Support Associate',
      level: 'Entry-level',
      skillIds: ['cloud', 'networking', 'linux'],
    },
    {
      id: 'sre-newgrad',
      title: 'Site Reliability Engineer',
      level: 'New grad',
      skillIds: ['system-design', 'docker', 'prog-python'],
    },
  ],
  projectIdeas: [
    {
      id: 'deploy-pipeline',
      title: 'Zero-downtime deploy pipeline',
      description: 'Containerise an app, add tests, scan images and deploy with rollback.',
      tech: ['Docker', 'GitHub Actions', 'Cloud'],
      skillIds: ['docker', 'cloud', 'git'],
      difficulty: 'intermediate',
    },
    {
      id: 'homelab-monitor',
      title: 'Homelab monitoring stack',
      description: 'Run a small server, collect metrics and alert on failures.',
      tech: ['Linux', 'Prometheus', 'Grafana'],
      skillIds: ['linux', 'networking', 'system-design'],
      difficulty: 'starter',
    },
    {
      id: 'terraform-baseline',
      title: 'Terraform cloud baseline',
      description:
        'Codify a secure network, storage bucket and identity policy, then destroy it cleanly.',
      tech: ['Terraform', 'Cloud', 'IAM'],
      skillIds: ['cloud', 'security'],
      difficulty: 'advanced',
    },
  ],
};
