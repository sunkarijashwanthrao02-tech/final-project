import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SKILLS } from '@shared/data/skills';
import type { Skill } from '@shared/types';
import { useCareerState, useCareer } from '@/store/career-context';
import { Stepper, type BasicsDraft } from './onboarding-steps';
import { StepContent, StepNavigation } from './onboarding-sections';

const validateStep = (
  step: number,
  basics: BasicsDraft,
  interests: readonly string[],
  ambition: string,
): string => {
  if (step === 0 && basics.name.trim().length < 2) {
    return 'Please enter your name before continuing.';
  }
  if (step === 1 && interests.length === 0) {
    return 'Pick at least one interest so recommendations are not generic.';
  }
  if (step === 2 && ambition.trim().length < 10) {
    return 'Describe your ambition in at least ten characters.';
  }
  return '';
};

/** Onboarding wizard shell: holds the draft state and advances through the three steps. */
export default function OnboardingPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [basics, setBasics] = useState<BasicsDraft>({
    name: state.profile.name,
    education: state.profile.education,
    institution: state.profile.institution,
    year: state.profile.year,
    weeklyHours: state.profile.weeklyHours,
  });
  const [interests, setInterests] = useState<string[]>([...state.profile.interests]);
  const [levels, setLevels] = useState<Record<string, number>>(() =>
    Object.fromEntries(state.profile.skills.map((skill) => [skill.id, skill.level])),
  );
  const [ambition, setAmbition] = useState(state.profile.goalStatement);
  const [error, setError] = useState('');

  const skills: Skill[] = Object.entries(levels)
    .filter(([, level]) => level > 0)
    .map(([id, level]) => ({
      id,
      name: SKILLS.find((skill) => skill.id === id)?.name ?? id,
      level: level as Skill['level'],
      source: 'self',
      updatedAt: new Date().toISOString(),
    }));

  const toggleInterest = (interest: string): void =>
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );

  const finish = (skip = false): void => {
    if (!skip && basics.name.trim().length < 2) {
      setStep(0);
      setError('Please enter your name before continuing.');
      return;
    }
    actions.updateProfile({
      ...basics,
      name: basics.name.trim() || state.profile.name,
      institution: basics.institution.trim(),
      interests,
      skills,
      goalStatement: ambition.trim(),
      onboardingComplete: true,
    });
    navigate(skip ? '/dashboard' : '/discover', { replace: true });
  };

  const next = (): void => {
    const message = validateStep(step, basics, interests, ambition);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    if (step === 2) {
      finish();
    } else {
      setStep((current) => current + 1);
    }
  };

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-16">
      <p className="eyebrow">Welcome to CareerOS</p>
      <h1 className="mt-2 text-3xl font-bold">Let&apos;s calibrate your starting point</h1>
      <p className="mt-2 text-sm text-navy-600">
        Three quick steps. You can change everything later, and nothing is sent anywhere without
        your action.
      </p>
      <Stepper step={step} />

      <section className="card mt-6">
        <StepContent
          step={step}
          basics={basics}
          onBasicsChange={(patch) => setBasics((current) => ({ ...current, ...patch }))}
          interests={interests}
          levels={levels}
          onToggleInterest={toggleInterest}
          onLevel={(skillId, level) => setLevels((current) => ({ ...current, [skillId]: level }))}
          ambition={ambition}
          onAmbitionChange={setAmbition}
          error={error}
        />

        <StepNavigation
          step={step}
          onBack={() => setStep((current) => current - 1)}
          onSkip={() => finish(true)}
          onNext={next}
        />
      </section>
    </main>
  );
}
