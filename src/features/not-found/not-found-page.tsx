import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonStyles } from '@/lib/button-styles';

/** 404 screen with links back to the app. */
export default function NotFoundPage(): React.JSX.Element {
  return (
    <main className="grid min-h-[60vh] place-items-center px-4 py-16 text-center">
      <div className="max-w-md">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-electric-50 text-electric-700 ring-1 ring-electric-200">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-4">404 · Lost the path</p>
        <h1 className="mt-1 text-3xl font-bold">This page isn't on your roadmap</h1>
        <p className="mt-2 text-sm text-navy-600">
          The link may be old, or the page moved. Your career data is safe — head back to the
          dashboard and pick up where you left off.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link to="/dashboard" className={buttonStyles('primary')}>
            Go to dashboard
          </Link>
          <Link to="/" className={buttonStyles('secondary')}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
