import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function Toast({ message, type = "info", onClose }) {
  if (!message) return null;

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-pass shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-fail shrink-0" />,
    info: <Info className="h-4 w-4 text-accent shrink-0" />,
  };

  return (
    <aside
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-lg"
    >
      {icons[type] || icons.info}
      <span className="font-sans">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Close notification"
          className="ml-2 text-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </aside>
  );
}
