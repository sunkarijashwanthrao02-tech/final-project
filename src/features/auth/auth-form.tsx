import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TextInput } from '@/components/ui/form';

export type AuthMode = 'login' | 'register';
export type AuthErrors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

const COPY = {
  login: {
    heading: 'Welcome back',
    sub: 'Continue building from where you left off.',
    cta: 'Sign in',
  },
  register: {
    heading: 'Create your account',
    sub: 'Takes about a minute. No email is sent.',
    cta: 'Create account',
  },
} as const;

/** Shared sign-in / registration form with mode-aware copy and validation messages. */
export function AuthForm({
  mode,
  name,
  email,
  password,
  errors,
  busy,
  onName,
  onEmail,
  onPassword,
  onSubmit,
  onDemo,
}: {
  mode: AuthMode;
  name: string;
  email: string;
  password: string;
  errors: AuthErrors;
  busy: boolean;
  onName: (value: string) => void;
  onEmail: (value: string) => void;
  onPassword: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onDemo: () => void;
}): React.JSX.Element {
  const copy = COPY[mode];
  return (
    <>
      <h1 className="text-2xl font-bold">{copy.heading}</h1>
      <p className="mt-1 text-sm text-navy-600">{copy.sub}</p>

      {errors.form ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-inset ring-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {errors.form}
        </p>
      ) : null}

      <form
        className="mt-5 space-y-4"
        onSubmit={onSubmit}
        noValidate
        aria-label="Authentication form"
      >
        {mode === 'register' ? (
          <TextInput
            id="auth-name"
            label="Full name"
            autoComplete="name"
            value={name}
            onChange={(event) => onName(event.target.value)}
            error={errors.name}
            maxLength={60}
          />
        ) : null}
        <TextInput
          id="auth-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => onEmail(event.target.value)}
          error={errors.email}
          maxLength={160}
        />
        <TextInput
          id="auth-password"
          label="Password"
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(event) => onPassword(event.target.value)}
          error={errors.password}
          hint={
            mode === 'register' ? 'At least 8 characters, with a letter and a number.' : undefined
          }
          maxLength={72}
        />
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Please wait…' : copy.cta}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-navy-400">
        <span className="h-px flex-1 bg-navy-200" /> or <span className="h-px flex-1 bg-navy-200" />
      </div>
      <Button variant="secondary" className="w-full" onClick={onDemo}>
        Try the demo student
      </Button>
    </>
  );
}
