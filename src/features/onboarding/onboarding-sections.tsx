import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  StepAmbition,
  StepBasics,
  StepInterestsSkills,
  type BasicsDraft,
} from './onboarding-steps';

export interface StepContentProps {
  step: number;
  basics: BasicsDraft;
  onBasicsChange: (patch: Partial<BasicsDraft>) => void;
  interests: readonly string[];
  levels: Readonly<Record<string, number>>;
  onToggleInterest: (interest: string) => void;
  onLevel: (skillId: string, level: number) => void;
  ambition: string;
  onAmbitionChange: (value: string) => void;
  error: string;
}

/** Renders the active onboarding step and its inline validation message. */
export function StepContent({
  step,
  basics,
  onBasicsChange,
  interests,
  levels,
  onToggleInterest,
  onLevel,
  ambition,
  onAmbitionChange,
  error,
}: StepContentProps): React.JSX.Element {
  return (
    <>
      {step === 0 ? <StepBasics draft={basics} onChange={onBasicsChange} /> : null}
      {step === 1 ? (
        <StepInterestsSkills
          interests={interests}
          levels={levels}
          onToggle={onToggleInterest}
          onLevel={onLevel}
        />
      ) : null}
      {step === 2 ? <StepAmbition ambition={ambition} onChange={onAmbitionChange} /> : null}

      {error ? (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}
    </>
  );
}

export interface StepNavigationProps {
  step: number;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
}

/** Footer navigation: skip link, conditional back button and continue/finish action. */
export function StepNavigation({
  step,
  onBack,
  onSkip,
  onNext,
}: StepNavigationProps): React.JSX.Element {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 pt-4">
      <Button variant="ghost" onClick={onSkip}>
        Skip for now
      </Button>
      <div className="flex gap-2">
        {step > 0 ? (
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
          </Button>
        ) : null}
        <Button onClick={onNext}>
          {step === 2 ? 'Finish setup' : 'Continue'}{' '}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
