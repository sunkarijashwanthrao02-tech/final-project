import { useState } from 'react';
import { ClipboardCopy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { portfolioCompleteness, portfolioSummary, resumeBullets } from '@shared/engine/projects';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';
import { useCareerState } from '@/store/career-context';
import {
  IdentitySidePanel,
  PortfolioSummarySection,
  ResumeBulletsSection,
  SkillSummarySection,
} from './identity-sections';

/** Professional Identity page: portfolio summary, resume bullets and skill proof. */
export default function IdentityPage(): React.JSX.Element {
  const state = useCareerState();
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const summary = portfolioSummary(state.profile, state.projects);
  const bullets = state.projects.flatMap((project) => resumeBullets(project));
  const completeness = portfolioCompleteness(state.projects);

  const copyAll = async (): Promise<void> => {
    const text = [summary.headline, summary.summary, ...bullets].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Building block 6 · Professional Identity"
        title="Professional Identity"
        question="How do I present myself?"
        description="A portfolio summary, skill proof and resume bullets assembled from what you actually built — not from course titles."
        actions={
          <>
            <Link to="/profile" className={buttonStyles('secondary', 'sm')}>
              Edit profile
            </Link>
            <Button size="sm" onClick={() => void copyAll()} disabled={bullets.length === 0}>
              <ClipboardCopy className="h-4 w-4" aria-hidden="true" /> Copy resume pack
            </Button>
          </>
        }
      />
      <ConnectedStrip module="identity" />

      <p className="sr-only" role="status" aria-live="polite">
        {copied === 'done'
          ? 'Resume pack copied to clipboard.'
          : copied === 'failed'
            ? 'Clipboard is unavailable in this browser.'
            : ''}
      </p>
      {copied === 'failed' ? (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200">
          Clipboard access was blocked. Select the bullets below and copy them manually.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <PortfolioSummarySection profile={state.profile} summary={summary} />
          <ResumeBulletsSection projects={state.projects} bulletCount={bullets.length} />
          <SkillSummarySection skills={state.profile.skills} />
        </div>

        <IdentitySidePanel completeness={completeness} />
      </div>
    </div>
  );
}
