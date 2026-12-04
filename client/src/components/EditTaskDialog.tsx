import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type {
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/task';
import { Button } from './ui/Button';
import { Dropdown, type DropdownOption } from './ui/Dropdown';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';

interface EditTaskDialogProps {
  task: Task | null;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTaskPayload) => Promise<void>;
}

const STATUS_OPTIONS: DropdownOption<TaskStatus>[] = [
  { value: 'OPEN', label: 'Open', dotClass: 'bg-zinc-400' },
  { value: 'IN_PROGRESS', label: 'In Progress', dotClass: 'bg-sky-500' },
  { value: 'DONE', label: 'Done', dotClass: 'bg-emerald-500' },
];

const PRIORITY_OPTIONS: DropdownOption<TaskPriority>[] = [
  { value: 'LOW', label: 'Low', dotClass: 'bg-zinc-400' },
  { value: 'MEDIUM', label: 'Medium', dotClass: 'bg-amber-500' },
  { value: 'HIGH', label: 'High', dotClass: 'bg-rose-500' },
];

export function EditTaskDialog({ task, onClose, onSave }: EditTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('OPEN');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [titleTouched, setTitleTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setStatus(task.status);
      setPriority(task.priority);
      setTitleTouched(false);
      setError(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [task]);

  const trimmedTitle = title.trim();
  const titleError =
    titleTouched && trimmedTitle.length === 0 ? 'Title cannot be empty.' : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task) return;

    setTitleTouched(true);
    setError(null);

    if (!trimmedTitle) {
      return;
    }

    setSaving(true);
    try {
      const trimmedDescription = description.trim();
      await onSave(task.id, {
        title: trimmedTitle,
        description: trimmedDescription ? trimmedDescription : null,
        status,
        priority,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] overflow-visible rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="mb-4 flex items-center justify-between">
        <h1 id={headingId} className="text-base font-semibold">
          Edit task
        </h1>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close edit dialog"
          className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Title"
          type="text"
          autoFocus
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => setTitleTouched(true)}
          error={titleError}
        />

        <Textarea
          label="Notes"
          rows={3}
          maxLength={500}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Leave empty to clear notes"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Dropdown
            label="Status"
            value={status}
            options={STATUS_OPTIONS}
            onChange={setStatus}
          />
          <Dropdown
            label="Priority"
            value={priority}
            options={PRIORITY_OPTIONS}
            onChange={setPriority}
          />
        </div>

        {error && (
          <p
            className="text-xs font-medium text-rose-600 dark:text-rose-400"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
