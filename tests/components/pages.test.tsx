import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider, useAuth } from '@/features/auth/auth-context';
import { CareerProvider, useCareer } from '@/store/career-context';
import { nextTask } from '@shared/engine/roadmap';
import LandingPage from '@/features/landing/landing-page';
import NotFoundPage from '@/features/not-found/not-found-page';
import AuthPage from '@/features/auth/auth-page';

function DashboardStub(): React.JSX.Element {
  return <h1>Dashboard stub</h1>;
}

describe('Landing page', () => {
  it('shows the mission and the demo call to action', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Stop Guessing Your Future/,
    );
    expect(screen.getByRole('button', { name: /Explore the demo student/ })).toBeInTheDocument();
  });

  it('starts a demo session and navigates to the dashboard', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardStub />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Explore the demo student/ }));
    expect(await screen.findByRole('heading', { name: 'Dashboard stub' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe('Auth page', () => {
  it('renders labelled fields and a demo entry point', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try the demo student/ })).toBeInTheDocument();
  });

  it('shows a validation message for a short password on registration', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AuthPage />
        </AuthProvider>
      </MemoryRouter>,
    );
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Authentication mode' })).getByRole('button', {
        name: 'Create account',
      }),
    );
    await userEvent.type(screen.getByLabelText('Full name'), 'Test Learner');
    await userEvent.type(screen.getByLabelText('Email'), 'learner@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'short1');
    await userEvent.click(
      within(screen.getByRole('form', { name: 'Authentication form' })).getByRole('button', {
        name: /Create account/,
      }),
    );
    expect(await screen.findByText(/Use at least 8 characters/i)).toBeInTheDocument();
  });
});

describe('Not found page', () => {
  it('offers a route back to the dashboard', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/This page isn't on your roadmap/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });
});

function FlowHarness(): React.JSX.Element {
  const { user, startDemo } = useAuth();
  const { state, actions } = useCareer();
  if (!user) {
    return <button onClick={startDemo}>Start demo</button>;
  }
  if (!state) {
    return <p>Loading career state</p>;
  }
  const task = nextTask(state.roadmap)?.task;
  return (
    <div>
      <p data-testid="score">{state.readinessHistory.at(-1)?.score}</p>
      <p data-testid="user">{state.profile.name}</p>
      {task ? (
        <button onClick={() => actions.completeTask(task.id, true)}>Complete {task.title}</button>
      ) : null}
      {state.lastChange ? <p role="status">{state.lastChange.title}</p> : null}
    </div>
  );
}

describe('Career store integration', () => {
  it('loads the demo student and applies an action through the provider', async () => {
    render(
      <AuthProvider>
        <CareerProvider>
          <FlowHarness />
        </CareerProvider>
      </AuthProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Start demo' }));
    expect(await screen.findByTestId('user')).toHaveTextContent('Aarav Sharma');
    await waitFor(() => expect(screen.getByTestId('score')).not.toBeEmptyDOMElement());
    await userEvent.click(screen.getByRole('button', { name: /^Complete / }));
    expect(await screen.findByRole('status')).toHaveTextContent('Task completed');
    await waitFor(() =>
      expect(window.localStorage.getItem('careeros.state.v1.demo-student')).toBeTruthy(),
    );
  });
});
