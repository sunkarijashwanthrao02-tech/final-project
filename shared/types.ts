/**
 * Shared domain model for CareerOS.
 *
 * These types are used by the browser application, the pure Career
 * Intelligence Engine, and the Express API. They deliberately contain no
 * framework or runtime dependencies so the engine stays portable and testable.
 */

export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type SkillSource = 'self' | 'assessment' | 'project' | 'verified';

export interface Skill {
  readonly id: string;
  readonly name: string;
  readonly level: SkillLevel;
  readonly source: SkillSource;
  readonly updatedAt: string;
}

export type EducationLevel = 'high-school' | 'btech' | 'bsc' | 'bca' | 'mtech' | 'mba' | 'other';

export type StudyYear = 1 | 2 | 3 | 4 | 5;

export interface Profile {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly headline: string;
  readonly education: EducationLevel;
  readonly institution: string;
  readonly year: StudyYear;
  readonly interests: readonly string[];
  readonly goalCareerId: string | null;
  readonly goalStatement: string;
  readonly weeklyHours: number;
  readonly skills: readonly Skill[];
  readonly onboardingComplete: boolean;
  readonly tourComplete: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type Horizon = 'short' | 'medium' | 'long';

export interface RoadmapTask {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly skillIds: readonly string[];
  readonly week: number;
  readonly horizon: Horizon;
  readonly done: boolean;
  readonly completedAt: string | null;
}

export interface Milestone {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly horizon: Horizon;
  readonly skillIds: readonly string[];
  readonly tasks: readonly RoadmapTask[];
  readonly done: boolean;
  readonly completedAt: string | null;
}

export interface Roadmap {
  readonly careerId: string;
  readonly generatedAt: string;
  readonly milestones: readonly Milestone[];
}

export type ProjectStatus = 'idea' | 'building' | 'shipped';

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly tech: readonly string[];
  readonly githubUrl: string;
  readonly status: ProjectStatus;
  readonly skillIds: readonly string[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type OpportunityType =
  'hackathon' | 'internship' | 'competition' | 'scholarship' | 'open-source' | 'workshop';

export interface Opportunity {
  readonly id: string;
  readonly title: string;
  readonly organisation: string;
  readonly type: OpportunityType;
  readonly mode: 'online' | 'hybrid' | 'in-person';
  readonly location: string;
  readonly deadline: string;
  readonly link: string;
  readonly summary: string;
  readonly skillIds: readonly string[];
  readonly careerIds: readonly string[];
  readonly level: 'beginner' | 'intermediate' | 'advanced';
}

export interface RankedOpportunity extends Opportunity {
  readonly matchScore: number;
  readonly reasons: readonly string[];
}

export type ApplicationStage =
  'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected' | 'withdrawn';

export interface Application {
  readonly id: string;
  readonly role: string;
  readonly company: string;
  readonly link: string;
  readonly stage: ApplicationStage;
  readonly appliedAt: string;
  readonly notes: string;
  readonly skillIds: readonly string[];
}

export interface Achievement {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly earnedAt: string;
  readonly icon: 'flag' | 'sparkles' | 'target' | 'rocket' | 'trophy' | 'compass';
}

export interface ReadinessSnapshot {
  readonly id: string;
  readonly at: string;
  readonly score: number;
  readonly skills: number;
  readonly roadmap: number;
  readonly portfolio: number;
  readonly market: number;
  readonly consistency: number;
  readonly label: string;
}

export interface ActivityEntry {
  readonly id: string;
  readonly at: string;
  readonly module: string;
  readonly message: string;
}

export interface ChangeEntry {
  readonly id: string;
  readonly module: string;
  readonly message: string;
  readonly kind: 'progress' | 'skill' | 'readiness' | 'content' | 'info';
}

export interface ChangeNotice {
  readonly at: string;
  readonly title: string;
  readonly entries: readonly ChangeEntry[];
}

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly createdAt: string;
  readonly modules: readonly string[];
  readonly source: 'gemini' | 'rules';
}

export interface AssessmentAttempt {
  readonly id: string;
  readonly at: string;
  readonly skillIds: readonly string[];
  readonly correct: number;
  readonly total: number;
}

export interface InterviewAttempt {
  readonly id: string;
  readonly at: string;
  readonly role: string;
  readonly score: number;
  readonly answered: number;
  readonly total: number;
}

export interface Settings {
  readonly reduceMotion: boolean;
  readonly compactMode: boolean;
  readonly showDemoData: boolean;
}

export interface CareerState {
  readonly version: 1;
  readonly profile: Profile;
  readonly roadmap: Roadmap | null;
  readonly projects: readonly Project[];
  readonly applications: readonly Application[];
  readonly achievements: readonly Achievement[];
  readonly readinessHistory: readonly ReadinessSnapshot[];
  readonly activities: readonly ActivityEntry[];
  readonly chat: readonly ChatMessage[];
  readonly assessments: readonly AssessmentAttempt[];
  readonly interviews: readonly InterviewAttempt[];
  readonly settings: Settings;
  readonly lastChange: ChangeNotice | null;
  readonly lastActiveAt: string;
}
