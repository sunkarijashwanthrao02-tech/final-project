import { useState, type FormEvent } from 'react';
import { Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from './auth-context';
import { AuthError } from './auth-storage';
import { AuthForm, type AuthErrors, type AuthMode } from './auth-form';

const email = z.string().trim().email('Enter a valid email address').max(160);
const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60),
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/\d/, 'Include at least one number'),
});

const FIELD_KEYS = ['name', 'email', 'password'] as const;

function collectErrors(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): AuthErrors {
  const next: AuthErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && FIELD_KEYS.includes(key as (typeof FIELD_KEYS)[number])) {
      next[key as keyof AuthErrors] = issue.message;
    }
  }
  return next;
}

function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    return String((state as { from: unknown }).from);
  }
  return '/dashboard';
}

function ModeSwitch({
  mode,
  onChange,
}: {
  mode: AuthMode;
  onChange: (mode: AuthMode) => void;
}): React.JSX.Element {
  const options: readonly { value: AuthMode; label: string }[] = [
    { value: 'login', label: 'Sign in' },
    { value: 'register', label: 'Create account' },
  ];
  return (
    <div
      className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-navy-100 p-1"
      role="group"
      aria-label="Authentication mode"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={mode === option.value}
          className={`rounded-lg px-3 py-2 text-sm font-medium ${mode === option.value ? 'bg-white text-navy-950 shadow-sm' : 'text-navy-600 hover:text-navy-900'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Optional sign-in screen; the demo works without signing in. */
export default function AuthPage(): React.JSX.Element {
  const { login, register, startDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const result = (mode === 'login' ? loginSchema : registerSchema).safeParse({
      name,
      email: emailValue,
      password,
    });
    if (!result.success) {
      setErrors(collectErrors(result.error.issues));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(emailValue, password);
      } else {
        await register(name, emailValue, password);
      }
      navigate(redirectTarget(location.state), { replace: true });
    } catch (error) {
      setErrors({
        form: error instanceof AuthError ? error.message : 'Something went wrong. Try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  const startDemoSession = (): void => {
    startDemo();
    navigate('/dashboard');
  };

  return (
    <div className="mx-auto grid max-w-content gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-16">
      <section
        className="hidden rounded-3xl bg-navy-950 p-10 text-white lg:block"
        aria-label="Why CareerOS"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-electric-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Your career operating system
        </span>
        <h1 className="mt-6 text-3xl font-bold text-white">One account. One connected journey.</h1>
        <p className="mt-3 text-sm leading-relaxed text-navy-200">
          Your goal, skills, roadmap, projects and applications live in one place. Every module
          reads from it, so advice stops contradicting itself.
        </p>
        <ul className="mt-8 space-y-4 text-sm text-navy-200">
          <li className="flex gap-3">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden="true" />
            Discover three explainable paths, not generic lists.
          </li>
          <li className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden="true" />
            Demo accounts stay in this browser. Nothing is uploaded without a configured backend.
          </li>
        </ul>
        <p className="mt-10 text-xs text-navy-400">
          Demo authentication is local to this browser and not a production identity system.
        </p>
      </section>

      <section className="mx-auto w-full max-w-md rounded-2xl bg-white p-6 shadow-card ring-1 ring-navy-100 sm:p-8">
        <ModeSwitch
          mode={mode}
          onChange={(next) => {
            setMode(next);
            setErrors({});
          }}
        />
        <AuthForm
          mode={mode}
          name={name}
          email={emailValue}
          password={password}
          errors={errors}
          busy={busy}
          onName={setName}
          onEmail={setEmailValue}
          onPassword={setPassword}
          onSubmit={(event) => void submit(event)}
          onDemo={startDemoSession}
        />
        <p className="mt-4 text-center text-xs text-navy-500">
          <Link to="/" className="link">
            Back to home
          </Link>
        </p>
      </section>
    </div>
  );
}
