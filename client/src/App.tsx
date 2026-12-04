import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from './api/tasks';
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog';
import { EditTaskDialog } from './components/EditTaskDialog';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { Button } from './components/ui/Button';
import { Dropdown, type DropdownOption } from './components/ui/Dropdown';
import { Input } from './components/ui/Input';
import { useToast } from './components/ui/Toaster';
import type {
  CreateTaskPayload,
  PaginationMeta,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from './types/task';

type ThemeMode = 'system' | 'light' | 'dark';

const STATUS_TABS: { label: string; value: TaskStatus | '' }[] = [
  { label: 'All', value: '' },
  { label: 'Open', value: 'OPEN' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Done', value: 'DONE' },
];

const PRIORITY_FILTER_OPTIONS: DropdownOption<TaskPriority | ''>[] = [
  { value: '', label: 'All priorities' },
  { value: 'HIGH', label: 'High priority', dotClass: 'bg-rose-500' },
  { value: 'MEDIUM', label: 'Medium priority', dotClass: 'bg-amber-500' },
  { value: 'LOW', label: 'Low priority', dotClass: 'bg-zinc-400' },
];

export default function App() {
  const { toast } = useToast();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('system');

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolved =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      root.setAttribute('data-theme', resolved);
      root.style.colorScheme = theme === 'system' ? 'light dark' : theme;
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listTasks({
        page,
        limit: 10,
        status: statusFilter,
        priority: priorityFilter,
        search: searchQuery,
      });
      setTasks(result.items);
      setMeta(result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, priorityFilter, searchQuery]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  async function handleCreate(payload: CreateTaskPayload) {
    const created = await createTask(payload);
    setPage(1);
    await fetchTasks();
    toast({
      variant: 'success',
      title: 'Task added',
      description: created.title,
    });
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    setBusyId(task.id);
    setError(null);
    try {
      await updateTask(task.id, { status });
      await fetchTasks();
      toast({
        variant: 'success',
        title:
          status === 'DONE'
            ? 'Marked as done'
            : status === 'IN_PROGRESS'
              ? 'Moved to in progress'
              : 'Reopened task',
        description: task.title,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update task status.';
      setError(message);
      toast({
        variant: 'error',
        title: 'Could not update task',
        description: message,
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEdit(id: string, payload: UpdateTaskPayload) {
    setBusyId(id);
    try {
      const updated = await updateTask(id, payload);
      await fetchTasks();
      toast({
        variant: 'success',
        title: 'Task updated',
        description: updated.title,
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete(task: Task) {
    setBusyId(task.id);
    setError(null);
    try {
      await deleteTask(task.id);
      if (tasks.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchTasks();
      }
      toast({
        variant: 'info',
        title: 'Task deleted',
        description: task.title,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete task.';
      setError(message);
      toast({
        variant: 'error',
        title: 'Could not delete task',
        description: message,
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Tasks
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Stay organized and track your work in one place.
            </p>
          </div>

          <div
            className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
            role="group"
            aria-label="Theme"
          >
            {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                aria-pressed={theme === mode}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                  theme === mode
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </header>

        <main className="space-y-5">
          <TaskForm onCreate={handleCreate} />

          <section
            aria-label="Task filters"
            className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Filter by status"
            >
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setStatusFilter(tab.value);
                      setPage(1);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_190px]">
              <Input
                type="search"
                aria-label="Search tasks"
                placeholder="Search title or notes..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                leadingIcon={
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                      clipRule="evenodd"
                    />
                  </svg>
                }
              />

              <Dropdown
                ariaLabel="Filter by priority"
                value={priorityFilter}
                options={PRIORITY_FILTER_OPTIONS}
                onChange={(nextPriority) => {
                  setPriorityFilter(nextPriority);
                  setPage(1);
                }}
              />
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <span>{error}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void fetchTasks()}
              >
                Retry
              </Button>
            </div>
          )}

          <section aria-label="Tasks list">
            <div className="mb-2.5 flex items-center justify-between px-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>
                {meta.total} {meta.total === 1 ? 'task' : 'tasks'}
                {statusFilter || priorityFilter || searchQuery
                  ? ' matching filters'
                  : ''}
              </span>
              {meta.totalPages > 1 && (
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
              )}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                Loading tasks...
              </div>
            ) : tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  No tasks found
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {statusFilter || priorityFilter || searchQuery
                    ? 'Try clearing your filters or search query.'
                    : 'Create your first task using the form above.'}
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    busy={busyId === task.id}
                    onStatusChange={handleStatusChange}
                    onEdit={setEditingTask}
                    onDelete={setDeletingTask}
                  />
                ))}
              </ul>
            )}

            {meta.totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                  {page} / {meta.totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= meta.totalPages || loading}
                  onClick={() =>
                    setPage((p) => Math.min(meta.totalPages, p + 1))
                  }
                >
                  Next
                </Button>
              </div>
            )}
          </section>
        </main>

        <EditTaskDialog
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveEdit}
        />

        <ConfirmDeleteDialog
          task={deletingTask}
          onClose={() => setDeletingTask(null)}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </div>
  );
}
