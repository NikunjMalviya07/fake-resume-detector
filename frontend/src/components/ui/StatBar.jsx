export default function StatBar({ label, count = 0, total = 0, color = "var(--accent)", className = "" }) {
  const percentage = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-muted">{label}</span>
        <span className="text-ink font-medium">{count}{total > 0 ? ` / ${total}` : ""}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
