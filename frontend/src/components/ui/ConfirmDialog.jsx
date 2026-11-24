import { useEffect, useRef } from "react";
import Button from "./Button";

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
}) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", handleKeyDown);
    cancelBtnRef.current?.focus();

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm"
    >
      <div
        className="spot w-full max-w-md p-6 bg-surface border border-line shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-dialog-title" className="font-serif text-2xl text-ink">
          {title}
        </h3>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            onClick={onCancel}
            className="text-xs h-9 px-4"
          >
            {cancelLabel}
          </Button>
          <button
            onClick={onConfirm}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition ${
              danger
                ? "bg-fail text-bg hover:shadow-[0_0_20px_rgba(248,113,113,0.35)]"
                : "bg-accent text-bg hover:shadow-[0_0_24px_rgba(45,212,239,0.35)]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
