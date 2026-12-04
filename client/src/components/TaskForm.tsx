import { useId, useState, type FormEvent } from 'react';
import type { CreateTaskPayload, TaskPriority } from '../types/task';

interface TaskFormProps {
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskForm({ onCreate }: TaskFormProps) {
  const titleId = useId();
  const titleErrorId = useId();
  const descId = useId();
  const priorityId = useId();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [titleTouched, setTitleTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const trimmedTitle = title.trim();
  const titleInvalid = titleTouched && trimmedTitle.length === 0;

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
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Failed to create task.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="task-form card" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="field field-grow">
          <label htmlFor={titleId}>Task title</label>
          <input
            id={titleId}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => setTitleTouched(true)}
            placeholder="What needs to get done?"
            required
            maxLength={120}
            aria-invalid={titleInvalid ? 'true' : 'false'}
            aria-describedby={titleInvalid ? titleErrorId : undefined}
            className={titleInvalid ? 'is-invalid' : undefined}
          />
          {titleInvalid && (
            <p id={titleErrorId} className="error-msg">
              Please enter a task title (up to 120 characters).
            </p>
          )}
        </div>

        <div className="field field-priority">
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

      <div className="field">
        <label htmlFor={descId}>
          Description <span className="optional-tag">(optional)</span>
        </label>
        <textarea
          id={descId}
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add context, links, or acceptance notes..."
          maxLength={500}
        />
      </div>

      {submitError && (
        <p className="error-msg" role="alert">
          {submitError}
        </p>
      )}

      <div className="form-actions">
        <span className="char-hint">{trimmedTitle.length}/120</span>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}
