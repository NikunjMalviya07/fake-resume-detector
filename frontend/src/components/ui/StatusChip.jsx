import { Check, CircleDot, HelpCircle, X } from "lucide-react";

const CONFIG = {
  pass: {
    label: "Pass",
    icon: Check,
    cls: "text-pass border-pass/30 bg-pass/10",
  },
  partial: {
    label: "Partial",
    icon: CircleDot,
    cls: "text-partial border-partial/30 bg-partial/10",
  },
  uncertain: {
    label: "Uncertain",
    icon: HelpCircle,
    cls: "text-uncertain border-uncertain/30 bg-uncertain/10",
  },
  not_recognized: {
    label: "Uncertain",
    icon: HelpCircle,
    cls: "text-uncertain border-uncertain/30 bg-uncertain/10",
  },
  not_mentioned: {
    label: "Not mentioned",
    icon: HelpCircle,
    cls: "text-muted border-line bg-surface-2",
  },
  pending: {
    label: "Pending",
    icon: CircleDot,
    cls: "text-partial border-partial/30 bg-partial/10",
  },
  fail: {
    label: "Fail",
    icon: X,
    cls: "text-fail border-fail/30 bg-fail/10",
  },
};

export default function StatusChip({ status, label: customLabel, className = "" }) {
  const normalized = (status || "").toLowerCase();
  const item = CONFIG[normalized] || CONFIG.uncertain;
  const Icon = item.icon;
  const displayLabel = customLabel || item.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${item.cls} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
}
