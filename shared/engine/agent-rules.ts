import { getCareer } from '../data/careers';
import type { CareerState } from '../types';
import { computeSkillGaps, type SkillGap } from './gaps';
import type { ModuleKey } from './modules';
import { computeNextBestAction } from './next-action';
import { computeReadiness } from './readiness';
import { nextTask } from './roadmap';

export type AgentActionKind = 'navigate' | 'add-skill';

export interface AgentAction {
  readonly id: string;
  readonly label: string;
  readonly kind: AgentActionKind;
  readonly href: string;
  readonly skillId?: string;
}

export interface AgentAnswer {
  readonly content: string;
  readonly modules: readonly ModuleKey[];
  readonly actions: readonly AgentAction[];
}

const has = (text: string, words: readonly string[]): boolean =>
  words.some((word) => text.includes(word));

/** Rule-based answer that cites real state; used when Gemini is offline. */
export function ruleBasedAnswer(state: CareerState, question: string): AgentAnswer {
  const text = question.toLowerCase();
  if (has(text, ['skill', 'gap', 'learn', 'study'])) {
    return learningAnswer(state);
  }
  if (has(text, ['job', 'internship', 'apply', 'application', 'hire'])) {
    return jobsAnswer(state);
  }
  if (has(text, ['project', 'portfolio', 'showcase', 'build'])) {
    return projectAnswer(state);
  }
  if (has(text, ['roadmap', 'plan', 'next', 'week', 'task'])) {
    return roadmapAnswer(state);
  }
  return overviewAnswer(state);
}

function learningAnswer(state: CareerState): AgentAnswer {
  const career = getCareer(state.profile.goalCareerId);
  const gaps = computeSkillGaps(state.profile, career).filter((gap) => gap.gap > 0);
  const focus = gaps[0];
  if (!career || !focus) {
    return {
      content:
        'Set a goal in Discover first. Without a target role there is no honest way to rank gaps, so any learning list would be generic.',
      modules: ['discover'],
      actions: [{ id: 'go-discover', label: 'Open Discover', kind: 'navigate', href: '/discover' }],
    };
  }
  const actions = learningActions(focus);
  const nextGaps =
    gaps
      .slice(1, 3)
      .map((gap) => gap.name)
      .join(' and ') || 'already covered';
  return {
    content: `Your biggest gap for ${career.title} is ${focus.name}: level ${focus.current} of ${focus.target}. Start with the free resources in Learn & Upskill, then prove it with a small artefact. The next ${Math.min(2, gaps.length)} gaps are ${nextGaps}.`,
    modules: ['learn', 'roadmap', 'assessment'],
    actions,
  };
}

/** Base learning actions plus a one-click "add skill" when the gap starts at zero. */
function learningActions(focus: SkillGap): AgentAction[] {
  const actions: AgentAction[] = [
    { id: 'go-learn', label: 'Open Learn & Upskill', kind: 'navigate', href: '/learn' },
    {
      id: 'go-check',
      label: `Check your ${focus.name} level`,
      kind: 'navigate',
      href: '/assessment',
    },
  ];
  if (focus.current === 0) {
    actions.unshift({
      id: `add-${focus.skillId}`,
      label: `Add ${focus.name} to my profile`,
      kind: 'add-skill',
      href: '/profile',
      skillId: focus.skillId,
    });
  }
  return actions;
}

function jobsAnswer(state: CareerState): AgentAnswer {
  const readiness = computeReadiness(state);
  const next = computeNextBestAction(state);
  return {
    content: `Readiness is ${readiness.total}/100 (${readiness.label}). Skills contribute ${readiness.skills}, roadmap ${readiness.roadmap} and market signal ${readiness.market}. ${next.reason}`,
    modules: ['jobs', 'opportunities', 'identity'],
    actions: [
      { id: 'go-jobs', label: 'See role matches', kind: 'navigate', href: '/jobs' },
      { id: 'go-opps', label: 'Browse opportunities', kind: 'navigate', href: '/opportunities' },
      { id: 'go-interview', label: 'Practise an interview', kind: 'navigate', href: '/interview' },
    ],
  };
}

function projectAnswer(state: CareerState): AgentAnswer {
  const shipped = state.projects.filter((project) => project.status === 'shipped').length;
  return {
    content: `You have ${state.projects.length} project${state.projects.length === 1 ? '' : 's'} in the showcase, ${shipped} shipped. Project ideas in Build & Showcase are matched to your goal and open gaps; shipping one adds to portfolio readiness and generates resume bullets in Professional Identity.`,
    modules: ['build', 'identity'],
    actions: [
      { id: 'go-build', label: 'Open Build & Showcase', kind: 'navigate', href: '/build' },
      { id: 'go-identity', label: 'View resume bullets', kind: 'navigate', href: '/identity' },
    ],
  };
}

function roadmapAnswer(state: CareerState): AgentAnswer {
  const task = nextTask(state.roadmap);
  if (!state.roadmap) {
    return {
      content:
        'You do not have a roadmap yet. Generate one from your goal; it turns your gaps into 24 weeks of concrete tasks.',
      modules: ['roadmap', 'discover'],
      actions: [
        { id: 'go-roadmap', label: 'Generate roadmap', kind: 'navigate', href: '/roadmap' },
      ],
    };
  }
  return {
    content: task
      ? `The next task is "${task.task.title}" in week ${task.task.week} (${task.milestone.title}). Completing it adds skill evidence and moves readiness immediately.`
      : 'Every roadmap task is complete. Regenerate the plan from your goal or raise the bar in the Skill Assessment Lab.',
    modules: ['roadmap', 'learn'],
    actions: [{ id: 'go-roadmap', label: 'Open Roadmap', kind: 'navigate', href: '/roadmap' }],
  };
}

function overviewAnswer(state: CareerState): AgentAnswer {
  const readiness = computeReadiness(state);
  const next = computeNextBestAction(state);
  return {
    content: `You are at ${readiness.total}/100 (${readiness.label}). ${next.title} is the best next step: ${next.reason}`,
    modules: ['dashboard', 'roadmap', 'learn', 'jobs'],
    actions: [{ id: 'go-next', label: next.cta, kind: 'navigate', href: next.href }],
  };
}
