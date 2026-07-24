"use client";

import type { Confidence, Status } from "@/lib/types";
import { STATUS_LABEL, CONFIDENCE_LABEL } from "@/lib/data";

const STATUS_STYLES: Record<Status, string> = {
  stated: "bg-sage-soft text-sage border-sage/30",
  confirmed: "bg-sage-soft text-sage border-sage/30",
  hypothesis: "bg-sky-soft text-sky border-sky/30",
  corrected: "bg-clay-soft text-clay border-clay/30",
  question: "bg-plum-soft text-plum border-plum/30",
};

const STATUS_ICON: Record<Status, string> = {
  stated: "❝",
  confirmed: "✓",
  hypothesis: "?",
  corrected: "✎",
  question: "◦",
};

export function StatusBadge({ status, small = false }: { status: Status; small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold tracking-wide ${STATUS_STYLES[status]} ${
        small ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <span aria-hidden="true">{STATUS_ICON[status]}</span>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function OriginBadge({ origin }: { origin: "user" | "mori" }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
      {origin === "user" ? "Your statement" : "Mori's inference"}
    </span>
  );
}

export function ConfidenceMeter({ level }: { level: Confidence }) {
  const filled = level === "high" ? 3 : level === "medium" ? 2 : 1;
  const color = level === "high" ? "bg-sage" : level === "medium" ? "bg-amber" : "bg-clay";
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] text-ink-soft"
      title={CONFIDENCE_LABEL[level]}
    >
      <span className="flex items-center gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${i < filled ? color : "bg-line"}`}
          />
        ))}
      </span>
      <span className="capitalize font-medium">{level} confidence</span>
    </span>
  );
}

export function FreshBadge({ kind }: { kind: "new" | "updated" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-terra px-2.5 py-0.5 text-[11px] font-bold text-white">
      {kind === "new" ? "✦ New — just added" : "✦ Updated just now"}
    </span>
  );
}
