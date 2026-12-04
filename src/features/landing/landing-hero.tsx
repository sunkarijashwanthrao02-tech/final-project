import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';
import { HeroPreview } from './hero-preview';

export function Hero(): React.JSX.Element {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  return (
    <section className="relative overflow-hidden bg-navy-950">
      <div
        className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-electric-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-content gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-electric-200 ring-1 ring-inset ring-white/15">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Your Personal AI Career Operating System
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
            Stop Guessing Your Future.
            <span className="mt-2 block bg-gradient-to-r from-electric-300 via-electric-400 to-violet-300 bg-clip-text text-transparent">
              Start Building It.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg">
            CareerOS connects discovery, planning, learning, projects, opportunities and job
            readiness into one intelligent journey — so every week moves you closer to a career you
            understand.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              onClick={() => {
                startDemo();
                navigate('/dashboard');
              }}
            >
              Explore the demo student <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Link
              to="/auth"
              className={buttonStyles(
                'secondary',
                'lg',
                'bg-white/10 text-white ring-white/20 hover:bg-white/15',
              )}
            >
              Start your own journey
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-navy-300">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> No
              sign-up for the demo
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />{' '}
              Gemini-powered when configured
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> Works
              offline with rules
            </li>
          </ul>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}
