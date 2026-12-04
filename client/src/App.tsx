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

export default function App() {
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
    if (theme === 'system') {
      root.style.colorScheme = 'light dark';
      root.removeAttribute('data-theme');
    } else {
      root.style.colorScheme = theme;
      root.setAttribute('data-theme', theme);
    }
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
      setError(
        err instanceof Error ? err.message : 'Unable to load tasks.',
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, priorityFilter, searchQuery]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  async function handleCreate(payload: CreateTaskPayload) {
    await createTask(payload);
    setPage(1);
    await fetchTasks();
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    setBusyId(task.id);
    setError(null);
    try {
      await updateTask(task.id, { status });
      await fetchTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update task status.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEdit(id: string, payload: UpdateTaskPayload) {
    setBusyId(id);
    try {
      await updateTask(id, payload);
      await fetchTasks();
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
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete task.',
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">NestJS + React Full-Stack</p>
          <h1>TaskFlow</h1>
        </div>

        <div className="header-actions">
          <label className="theme-picker">
            <span className="visually-hidden">Theme</span>
            <select
              aria-label="Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as ThemeMode)}
            >
              <option value="system">Theme: System</option>
              <option value="light">Theme: Light</option>
              <option value="dark">Theme: Dark</option>
            </select>
          </label>
        </div>
      </header>

      <main className="app-main">
        <TaskForm onCreate={handleCreate} />

        <section className="filters card" aria-label="Task filters">
          <div className="status-tabs" role="tablist" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`tab-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setStatusFilter(tab.value);
                    setPage(1);
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="filter-inputs">
            <input
              type="search"
              aria-label="Search tasks"
              placeholder="Search title or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value as TaskPriority | '');
                setPage(1);
              }}
            >
              <option value="">All priorities</option>
              <option value="HIGH">High priority</option>
              <option value="MEDIUM">Medium priority</option>
              <option value="LOW">Low priority</option>
            </select>
          </div>
        </section>

        {error && (
          <div className="banner-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => void fetchTasks()}
            >
              Retry
            </button>
          </div>
        )}

        <section aria-label="Tasks list">
          <div className="list-summary">
            <span>
              {meta.total} {meta.total === 1 ? 'task' : 'tasks'}
              {statusFilter || priorityFilter || searchQuery ? ' matching filters' : ''}
            </span>
            {meta.totalPages > 1 && (
              <span>
                Page {meta.page} of {meta.totalPages}
              </span>
            )}
          </div>

          {loading ? (
            <div className="empty-state card">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state card">
              <p>No tasks found.</p>
              <p className="empty-hint">
                {statusFilter || priorityFilter || searchQuery
                  ? 'Try clearing your filters or search query.'
                  : 'Create your first task using the form above.'}
              </p>
            </div>
          ) : (
            <ul className="task-list">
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
            <div className="pagination">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="pagination-label">
                {page} / {meta.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page >= meta.totalPages || loading}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                Next
              </button>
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
  );
}
