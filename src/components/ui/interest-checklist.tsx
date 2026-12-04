import { INTEREST_OPTIONS } from '@shared/data/skills';
import { CheckCard } from '@/components/ui/form';
import { cn } from '@/lib/utils';

/** Multi-select interest fieldset shared by onboarding and the Discover module. */
export function InterestChecklist({
  legend,
  interests,
  onToggle,
  twoColumns = false,
  className,
}: {
  legend: string;
  interests: readonly string[];
  onToggle: (interest: string) => void;
  twoColumns?: boolean;
  className?: string;
}): React.JSX.Element {
  return (
    <fieldset className={className}>
      <legend className="label">{legend}</legend>
      <div className={cn('mt-2 grid gap-2', twoColumns && 'sm:grid-cols-2')}>
        {INTEREST_OPTIONS.map((interest) => (
          <CheckCard
            key={interest}
            label={interest}
            checked={interests.includes(interest)}
            onChange={() => onToggle(interest)}
          />
        ))}
      </div>
    </fieldset>
  );
}
