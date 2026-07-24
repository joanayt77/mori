"use client";

import { useState } from "react";
import Link from "next/link";
import { useMemoryStore } from "@/lib/store";
import { STATUS_LABEL } from "@/lib/data";

/** A chip linking an answer back to the archive entry it rests on,
 *  with inline-expandable evidence. */
export function RefChip({ entryId }: { entryId: string }) {
  const { state } = useMemoryStore();
  const [open, setOpen] = useState(false);
  const entry = state.entries.find((e) => e.id === entryId);
  if (!entry) return null;

  return (
    <span className="inline-block align-top">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex max-w-full items-center gap-1 rounded-full border border-sky/30 bg-sky-soft/70 px-2 py-0.5 text-[11px] font-semibold text-sky hover:border-sky transition-colors"
        title="See the archive entry behind this"
      >
        <span aria-hidden="true">🗂</span>
        <span className="truncate">
          {entry.content.length > 44 ? entry.content.slice(0, 44) + "…" : entry.content}
        </span>
        <span className="text-sky/60">{open ? "▾" : "▸"}</span>
      </button>
      {open && (
        <span className="animate-pop mt-1.5 block rounded-xl border border-line bg-card p-3 text-left card-shadow">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-faint">
            {STATUS_LABEL[entry.status]}
            {entry.confidence ? ` · ${entry.confidence} confidence` : ""}
          </span>
          <span className="mt-1 block font-display text-sm text-ink">{entry.content}</span>
          {entry.observations.length > 0 && (
            <span className="mt-2 block space-y-1 border-l-2 border-line pl-2.5">
              {entry.observations.slice(0, 3).map((o, i) => (
                <span key={i} className="block text-[12px] leading-relaxed text-ink-soft">
                  <span className="font-semibold text-ink">{o.date}</span> — {o.text}
                </span>
              ))}
            </span>
          )}
          <Link
            href={`/atlas#${entry.id}`}
            className="mt-2 inline-block text-[12px] font-semibold text-terra underline decoration-dotted hover:text-terra-deep"
          >
            Open this card in your Atlas →
          </Link>
        </span>
      )}
    </span>
  );
}
