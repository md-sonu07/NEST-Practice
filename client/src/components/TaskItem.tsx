import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Dropdown, type DropdownOption } from './ui/Dropdown';

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_META: Record<
  TaskPriority,
  { label: string; tone: 'rose' | 'amber' | 'neutral' }
> = {
  HIGH: { label: 'High', tone: 'rose' },
  MEDIUM: { label: 'Medium', tone: 'amber' },
  LOW: { label: 'Low', tone: 'neutral' },
};

const STATUS_OPTIONS: DropdownOption<TaskStatus>[] = [
  { value: 'OPEN', label: 'Open', dotClass: 'bg-zinc-400' },
  { value: 'IN_PROGRESS', label: 'In Progress', dotClass: 'bg-sky-500' },
  { value: 'DONE', label: 'Done', dotClass: 'bg-emerald-500' },
];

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
  const priorityMeta = PRIORITY_META[task.priority];

  return (
    <li
      className={`rounded-2xl border bg-white p-4 shadow-2xs transition hover:border-zinc-300 dark:bg-zinc-900 dark:hover:border-zinc-700 ${
        isDone
          ? 'border-zinc-200/70 opacity-75 dark:border-zinc-800/70'
          : 'border-zinc-200/90 dark:border-zinc-800'
      }`}
    >
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <input
            type="checkbox"
            checked={isDone}
            disabled={busy}
            onChange={(e) =>
              onStatusChange(task, e.target.checked ? 'DONE' : 'OPEN')
            }
            aria-label={`Mark "${task.title}" as ${isDone ? 'open' : 'done'}`}
            className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-300 accent-zinc-900 focus:ring-2 focus:ring-zinc-900/20 disabled:cursor-not-allowed dark:border-zinc-600 dark:accent-zinc-100"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`text-sm font-medium break-words sm:text-[15px] ${
                  isDone
                    ? 'text-zinc-400 line-through dark:text-zinc-500'
                    : 'text-zinc-900 dark:text-zinc-100'
                }`}
              >
                {task.title}
              </h3>

              <Badge tone={priorityMeta.tone}>{priorityMeta.label}</Badge>
            </div>

            {task.description && (
              <p className="mt-1 text-sm whitespace-pre-wrap break-words text-zinc-600 dark:text-zinc-400">
                {task.description}
              </p>
            )}

            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              Updated {DATE_FORMATTER.format(new Date(task.updatedAt))}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
          <Dropdown
            ariaLabel={`Status for "${task.title}"`}
            value={task.status}
            options={STATUS_OPTIONS}
            disabled={busy}
            size="sm"
            onChange={(nextStatus) => onStatusChange(task, nextStatus)}
            className="w-32"
          />

          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => onEdit(task)}
          >
            Edit
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => onDelete(task)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
          >
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}
