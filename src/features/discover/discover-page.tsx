import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCareer } from '@shared/data/careers';
import { suggestCareerPaths } from '@shared/engine/discover';
import { PageHeader, ConnectedStrip } from '@/components/ui/page';
import { useCareer, useCareerState } from '@/store/career-context';
import { discoverWithAi } from '@/features/ai/ai-client';
import type { PathView } from './path-card';
import { DiscoverInputs, DiscoverResults } from './discover-panels';
import { buildPathViews, validateDiscoverInputs, type PathSeed } from './discover-views';

/** Discover page: turns interests and ambition into three explainable career paths. */
export default function DiscoverPage(): React.JSX.Element {
  const state = useCareerState();
  const { actions } = useCareer();
  const navigate = useNavigate();
  const [interests, setInterests] = useState<string[]>([...state.profile.interests]);
  const [ambition, setAmbition] = useState(state.profile.goalStatement);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [paths, setPaths] = useState<PathView[]>([]);
  const [source, setSource] = useState<'gemini' | 'rules' | null>(null);
  const [offlineReason, setOfflineReason] = useState('');

  const toggle = (interest: string): void =>
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );

  const toViews = (items: readonly PathSeed[]): PathView[] =>
    buildPathViews({ profile: state.profile, interests, ambition }, items);

  const runRules = (): void => {
    setPaths(toViews(suggestCareerPaths({ ...state.profile, interests }, ambition)));
    setSource('rules');
  };

  const submit = async (): Promise<void> => {
    const message = validateDiscoverInputs(interests, ambition);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setBusy(true);
    const result = await discoverWithAi(
      { ...state, profile: { ...state.profile, interests } },
      ambition,
    );
    setBusy(false);
    if (result.status === 'ok') {
      setPaths(toViews(result.data.paths));
      setSource('gemini');
      setOfflineReason('');
      return;
    }
    setOfflineReason(result.reason);
    runRules();
  };

  const choose = (path: PathView): void => {
    actions.setGoal(path.careerId, ambition);
    navigate('/roadmap');
  };

  const goalCareer = getCareer(state.profile.goalCareerId);
  const goal = goalCareer ? { careerId: goalCareer.id, title: goalCareer.title } : null;

  return (
    <div>
      <PageHeader
        eyebrow="Building block 1 · Discover"
        title="Discover"
        question="Where should I start?"
        description="Turn your interests, year and current skills into three explainable career paths — each grounded in a real skill map."
      />
      <ConnectedStrip module="discover" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <DiscoverInputs
          interests={interests}
          ambition={ambition}
          error={error}
          busy={busy}
          skills={state.profile.skills}
          onToggle={toggle}
          onAmbition={setAmbition}
          onSubmit={() => void submit()}
        />
        <DiscoverResults
          paths={paths}
          source={source}
          offlineReason={offlineReason}
          goal={goal}
          onChoose={choose}
          onOpenRoadmap={() => navigate('/roadmap')}
        />
      </div>
    </div>
  );
}
