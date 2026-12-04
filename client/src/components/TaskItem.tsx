import type { Task, TaskStatus } from '../types/task';

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_LABELS: Record<Task['priority'], string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

const DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function TaskItem({
  task,
  busy,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const isDone = task.status === 'DONE';

  return (
    <li className={`task-item card ${isDone ? 'is-done' : ''}`}>
      <div className="task-main">
        <label className="task-check">
          <input
            type="checkbox"
            checked={isDone}
            disabled={busy}
            onChange={(e) =>
              onStatusChange(task, e.target.checked ? 'DONE' : 'OPEN')
            }
            aria-label={`Mark "${task.title}" as ${isDone ? 'open' : 'done'}`}
          />
        </label>

        <div className="task-body">
          <div className="task-header">
            <h3 className="task-title">{task.title}</h3>
            <span className={`badge badge-priority-${task.priority.toLowerCase()}`}>
              {PRIORITY_LABELS[task.priority]}
            </span>
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          <div className="task-meta">
            <span>Updated {DATE_FORMATTER.format(new Date(task.updatedAt))}</span>
          </div>
        </div>
      </div>

      <div className="task-controls">
        <select
          aria-label={`Status for "${task.title}"`}
          value={task.status}
          disabled={busy}
          onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
          className={`status-select status-${task.status.toLowerCase()}`}
        >
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <button
          type="button"
          className="btn btn-ghost"
          disabled={busy}
          onClick={() => onEdit(task)}
        >
          Edit
        </button>

        <button
          type="button"
          className="btn btn-danger-ghost"
          disabled={busy}
          onClick={() => onDelete(task)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
