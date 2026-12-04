import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type {
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/task';

interface EditTaskDialogProps {
  task: Task | null;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTaskPayload) => Promise<void>;
}

export function EditTaskDialog({ task, onClose, onSave }: EditTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const titleId = useId();
  const titleErrorId = useId();
  const descId = useId();
  const statusId = useId();
  const priorityId = useId();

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
  const titleInvalid = titleTouched && trimmedTitle.length === 0;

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
      className="modal-dialog"
    >
      <div className="dialog-header">
        <h1 id={headingId} className="dialog-title">
          Edit Task
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="dialog-form" noValidate>
        <div className="field">
          <label htmlFor={titleId}>Title</label>
          <input
            id={titleId}
            type="text"
            autoFocus
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTitleTouched(true)}
            aria-invalid={titleInvalid ? 'true' : 'false'}
            aria-describedby={titleInvalid ? titleErrorId : undefined}
            className={titleInvalid ? 'is-invalid' : undefined}
          />
          {titleInvalid && (
            <p id={titleErrorId} className="error-msg">
              Title cannot be empty.
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor={descId}>Description</label>
          <textarea
            id={descId}
            rows={3}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Leave empty to clear description"
          />
        </div>

        <div className="form-row">
          <div className="field field-grow">
            <label htmlFor={statusId}>Status</label>
            <select
              id={statusId}
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>

          <div className="field field-grow">
            <label htmlFor={priorityId}>Priority</label>
            <select
              id={priorityId}
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="error-msg" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
