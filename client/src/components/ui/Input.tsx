import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string | null;
  leadingIcon?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  leadingIcon,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          {label}
          {hint && (
            <span className="ml-1 font-normal text-zinc-400 dark:text-zinc-500">
              {hint}
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={hasError ? errorId : undefined}
          className={`w-full rounded-xl border bg-zinc-50/70 py-2 text-sm text-zinc-900 placeholder-zinc-400 transition focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:outline-none dark:bg-zinc-800/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:bg-zinc-800 dark:focus:ring-zinc-100/10 ${
            leadingIcon ? 'pr-3 pl-9' : 'px-3.5'
          } ${
            hasError
              ? 'border-rose-500 focus:border-rose-500'
              : 'border-zinc-200 focus:border-zinc-400 dark:border-zinc-700 dark:focus:border-zinc-500'
          } ${className}`}
          {...props}
        />
      </div>

      {hasError && (
        <p
          id={errorId}
          className="text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
