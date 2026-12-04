import type { Application, ApplicationStage, CareerState } from '../../types';
import { applyAction, changeEntry } from '../action-core';
import { MAX_APPLICATIONS } from '../constants';
import { newId } from '../ids';

export interface NewApplicationInput {
  readonly role: string;
  readonly company: string;
  readonly link: string;
  readonly stage: ApplicationStage;
  readonly notes: string;
  readonly skillIds: readonly string[];
}

/** Adds a saved role to the application tracker. */
export function addApplication(
  state: CareerState,
  input: NewApplicationInput,
  now: Date = new Date(),
): CareerState {
  if (state.applications.length >= MAX_APPLICATIONS) {
    return state;
  }
  const at = now.toISOString();
  const application: Application = { id: newId('application'), ...input, appliedAt: at };
  return applyAction(
    state,
    { ...state, applications: [application, ...state.applications] },
    { title: 'Opportunity saved', module: 'jobs' },
    [
      changeEntry('jobs', `Saved ${application.role} at ${application.company}`, 'progress'),
      changeEntry('opportunities', 'Tracker updated', 'info'),
    ],
    now,
  );
}

/** Moves an application to a new stage or edits its details. */
export function updateApplication(
  state: CareerState,
  applicationId: string,
  patch: Partial<Pick<Application, 'stage' | 'notes' | 'role' | 'company' | 'link'>>,
  now: Date = new Date(),
): CareerState {
  const existing = state.applications.find((application) => application.id === applicationId);
  if (!existing) {
    return state;
  }
  const updated: Application = { ...existing, ...patch };
  return applyAction(
    state,
    {
      ...state,
      applications: state.applications.map((application) =>
        application.id === applicationId ? updated : application,
      ),
    },
    { title: 'Application updated', module: 'jobs' },
    [changeEntry('jobs', `${updated.role} moved to ${updated.stage}`, 'progress')],
    now,
  );
}

/** Deletes an application from the tracker. */
export function deleteApplication(
  state: CareerState,
  applicationId: string,
  now: Date = new Date(),
): CareerState {
  const application = state.applications.find((item) => item.id === applicationId);
  if (!application) {
    return state;
  }
  return applyAction(
    state,
    {
      ...state,
      applications: state.applications.filter((item) => item.id !== applicationId),
    },
    { title: 'Application removed', module: 'jobs' },
    [changeEntry('jobs', `Removed ${application.role} from the tracker`, 'content')],
    now,
  );
}
