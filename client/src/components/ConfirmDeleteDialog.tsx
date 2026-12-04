import { useEffect, useId, useRef, useState } from 'react';
import type { Task } from '../types/task';
import { Button } from './ui/Button';

interface ConfirmDeleteDialogProps {
  task: Task | null;
  onClose: () => void;
  onConfirm: (task: Task) => Promise<void>;
}

export function ConfirmDeleteDialog({
  task,
  onClose,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (task) {
      setDeleting(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [task]);

  async function handleConfirm() {
    if (!task) return;
    setDeleting(true);
    try {
      await onConfirm(task);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        if (!deleting) onClose();
      }}
      className="m-auto w-[min(25rem,calc(100vw-2rem))] rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
          <svg
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        <div className="space-y-1">
          <h1 id={headingId} className="text-base font-semibold">
            Delete this task?
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {task ? `"${task.title}" will be permanently removed.` : ''}
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button
          variant="secondary"
          autoFocus
          onClick={onClose}
          disabled={deleting}
        >
          Cancel
        </Button>
        <Button variant="danger" onClick={handleConfirm} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete'}
        </Button>
      </div>
    </dialog>
  );
}
