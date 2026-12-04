import { aiEngineer } from './ai-engineer';
import { businessAnalyst } from './business-analyst';
import { cloudDevOpsEngineer } from './cloud-devops-engineer';
import { cybersecurityAnalyst } from './cybersecurity-analyst';
import { dataScientist } from './data-scientist';
import { fullStackDeveloper } from './full-stack-developer';
import { productManager } from './product-manager';
import type { CareerPath } from './types';
import { uxDesigner } from './ux-designer';

export type { CareerPath, CareerPhase, ProjectIdea } from './types';

export const CAREER_PATHS: readonly CareerPath[] = [
  aiEngineer,
  dataScientist,
  fullStackDeveloper,
  cloudDevOpsEngineer,
  cybersecurityAnalyst,
  productManager,
  uxDesigner,
  businessAnalyst,
];

const CAREER_BY_ID = new Map(CAREER_PATHS.map((career) => [career.id, career]));

/** Returns a career path by id, if it exists. */
export function getCareer(careerId: string | null): CareerPath | undefined {
  if (!careerId) {
    return undefined;
  }
  return CAREER_BY_ID.get(careerId);
}

/** All career ids, useful for validation and tests. */
export const CAREER_IDS: readonly string[] = CAREER_PATHS.map((career) => career.id);
