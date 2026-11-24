import Button from "./Button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-10 text-center ${className}`}>
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface-2 text-muted mb-4">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {(actionLabel && (actionTo || onAction)) && (
        <div className="mt-6">
          <Button to={actionTo} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
