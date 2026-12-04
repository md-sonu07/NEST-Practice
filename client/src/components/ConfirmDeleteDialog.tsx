import { useEffect, useId, useRef, useState } from 'react';
import type { Task } from '../types/task';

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
      className="modal-dialog modal-dialog-sm"
    >
      <div className="dialog-header">
        <h1 id={headingId} className="dialog-title">
          Delete this task?
        </h1>
      </div>

      <p className="dialog-copy">
        {task ? `"${task.title}" will be permanently removed.` : ''}
      </p>

      <div className="dialog-actions">
        <button
          type="button"
          className="btn btn-ghost"
          autoFocus
          onClick={onClose}
          disabled={deleting}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleConfirm}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </dialog>
  );
}
