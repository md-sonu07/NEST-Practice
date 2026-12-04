import { useId, type TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string | null;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const hasError = Boolean(error);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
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

      <textarea
        id={textareaId}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? errorId : undefined}
        className={`w-full resize-y rounded-xl border bg-zinc-50/70 px-3.5 py-2 text-sm text-zinc-900 placeholder-zinc-400 transition focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:outline-none dark:bg-zinc-800/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:bg-zinc-800 dark:focus:ring-zinc-100/10 ${
          hasError
            ? 'border-rose-500 focus:border-rose-500'
            : 'border-zinc-200 focus:border-zinc-400 dark:border-zinc-700 dark:focus:border-zinc-500'
        } ${className}`}
        {...props}
      />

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
