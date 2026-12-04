import { useState, type FormEvent } from 'react';
import type { CreateTaskPayload, TaskPriority } from '../types/task';
import { Button } from './ui/Button';
import { Dropdown, type DropdownOption } from './ui/Dropdown';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';

interface TaskFormProps {
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
}

const PRIORITY_OPTIONS: DropdownOption<TaskPriority>[] = [
  { value: 'LOW', label: 'Low', dotClass: 'bg-zinc-400' },
  { value: 'MEDIUM', label: 'Medium', dotClass: 'bg-amber-500' },
  { value: 'HIGH', label: 'High', dotClass: 'bg-rose-500' },
];

export function TaskForm({ onCreate }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [titleTouched, setTitleTouched] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const trimmedTitle = title.trim();
  const titleError =
    titleTouched && trimmedTitle.length === 0
      ? 'Please enter a task title (up to 120 characters).'
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTitleTouched(true);
    setSubmitError(null);

    if (!trimmedTitle) {
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        title: trimmedTitle,
        description: description.trim() || undefined,
        priority,
      });
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setTitleTouched(false);
      setShowNotes(false);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Failed to create task.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start">
        <div className="flex-1">
          <Input
            label="Task title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTitleTouched(true)}
            placeholder="Write a clear, actionable task..."
            required
            maxLength={120}
            error={titleError}
          />
        </div>

        <Dropdown
          label="Priority"
          value={priority}
          options={PRIORITY_OPTIONS}
          onChange={setPriority}
          className="w-full sm:w-40"
        />
      </div>

      {showNotes && (
        <div className="mt-3.5">
          <Textarea
            label="Notes"
            hint="(optional)"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or details..."
            maxLength={500}
          />
        </div>
      )}

      {submitError && (
        <p
          className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          role="alert"
        >
          {submitError}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="text-xs font-medium text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            {showNotes ? 'Hide notes' : '+ Add notes'}
          </button>
          <span className="text-xs text-zinc-400 tabular-nums dark:text-zinc-500">
            {trimmedTitle.length}/120
          </span>
        </div>

        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add task'}
        </Button>
      </div>
    </form>
  );
}
