import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

/** Label + control + hint/error wrapper with proper aria wiring. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
  className,
}: FieldProps): React.JSX.Element {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="error-text" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

export function TextInput({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: TextInputProps): React.JSX.Element {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        className={cn('input', error && 'ring-red-400 focus:ring-red-500', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
    </Field>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

export function TextArea({
  id,
  label,
  hint,
  error,
  className,
  rows = 4,
  ...props
}: TextAreaProps): React.JSX.Element {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        className={cn('input resize-y', error && 'ring-red-400 focus:ring-red-500', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
    </Field>
  );
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly children: ReactNode;
}

export function SelectField({
  id,
  label,
  hint,
  error,
  className,
  children,
  ...props
}: SelectFieldProps): React.JSX.Element {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        className={cn('input appearance-none bg-[right_0.75rem_center] pr-9', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

/** Checkbox rendered as a tappable card, used for skill and interest pickers. */
export function CheckCard({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}): React.JSX.Element {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm transition-colors',
        checked
          ? 'border-electric-400 bg-electric-50 text-navy-900 ring-1 ring-electric-300'
          : 'border-navy-200 bg-white text-navy-700 hover:border-navy-300 hover:bg-navy-50',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-navy-300 text-electric-600 focus:ring-electric-500"
      />
      <span>
        <span className="block font-medium">{label}</span>
        {description ? <span className="block text-xs text-navy-500">{description}</span> : null}
      </span>
    </label>
  );
}
