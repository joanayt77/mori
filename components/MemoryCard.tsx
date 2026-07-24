"use client";

import { useState } from "react";
import Link from "next/link";
import type { MemoryEntry } from "@/lib/types";
import { useMemoryStore } from "@/lib/store";
import { StatusBadge, OriginBadge, ConfidenceMeter, FreshBadge } from "./badges";

const SUGGESTED_SOCIAL_CORRECTION =
  "Large group events drain me, but time alone with a close friend helps.";

export function MemoryCard({
  entry,
  highlight = false,
  anchorId,
}: {
  entry: MemoryEntry;
  highlight?: boolean;
  /** unique DOM id when the same card renders in multiple sections */
  anchorId?: string;
}) {
  const { dispatch, correctSocial, correctGeneric } = useMemoryStore();
  const [showObs, setShowObs] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draft, setDraft] = useState("");

  const { state } = useMemoryStore();
  const source = state.sources.find((s) => s.id === entry.sourceId);

  const submitCorrection = () => {
    const text = draft.trim();
    if (!text) return;
    if (entry.id === "e-drain-social" && !state.socialCorrected) {
      correctSocial(text);
    } else {
      correctGeneric(entry.id, text);
    }
    setCorrecting(false);
    setDraft("");
  };

  if (entry.hidden) {
    return (
      <div id={anchorId ?? entry.id} className="rounded-xl border border-dashed border-line bg-paper px-4 py-3 text-sm text-ink-faint flex items-center justify-between gap-3">
        <span className="italic">Hidden: “{entry.content.slice(0, 60)}{entry.content.length > 60 ? "…" : ""}” — Mori still remembers this but won't surface it.</span>
        <button
          onClick={() => dispatch({ type: "toggleHide", id: entry.id })}
          className="shrink-0 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink-soft hover:border-terra hover:text-terra"
        >
          Unhide
        </button>
      </div>
    );
  }

  return (
    <article
      id={anchorId ?? entry.id}
      className={`card-shadow rounded-2xl border bg-card p-5 scroll-mt-28 ${
        highlight ? "border-terra animate-glow" : "border-line"
      } ${entry.freshness ? "animate-pop" : ""}`}
    >
      {/* badges row */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={entry.status} />
        <OriginBadge origin={entry.origin} />
        {entry.confidence && <ConfidenceMeter level={entry.confidence} />}
        {entry.keepObserving && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber/40 bg-amber-soft px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
            👁 Still observing
          </span>
        )}
        {entry.freshness && <FreshBadge kind={entry.freshness} />}
      </div>

      {/* content */}
      <div className="mt-3">
        {entry.correction ? (
          <div className="space-y-2">
            <p className="text-sm text-ink-faint line-through decoration-clay/60">
              {entry.correction.original}
            </p>
            <p className="font-display text-[17px] leading-snug text-ink">
              {entry.correction.correctedTo}
            </p>
            <p className="font-hand text-lg leading-tight text-clay">
              Your words, {entry.correction.date}: {entry.correction.userWords}
            </p>
          </div>
        ) : (
          <p className="font-display text-[17px] leading-snug text-ink">{entry.content}</p>
        )}
        {entry.detail && !entry.correction && (
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{entry.detail}</p>
        )}
      </div>

      {/* correction ripple */}
      {entry.correction && entry.correction.whatChanged.length > 0 && (
        <div className="mt-3 rounded-xl bg-clay-soft/60 px-3.5 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-clay">What changed because of this</p>
          <ul className="mt-1 space-y-1">
            {entry.correction.whatChanged.map((w, i) => (
              <li key={i} className="text-[13px] leading-relaxed text-ink-soft">— {w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* meta */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
        <span>
          Source:{" "}
          <span className="font-medium text-ink-soft">
            {source ? `${source.title} · ${source.date}` : "Source deleted"}
          </span>
        </span>
        <span>Period: <span className="font-medium text-ink-soft">{entry.period}</span></span>
      </div>

      {/* observations */}
      {entry.observations.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowObs((v) => !v)}
            className="text-xs font-semibold text-sky hover:text-terra transition-colors"
          >
            {showObs ? "▾ Hide" : "▸ Show"} supporting observations ({entry.observations.length})
          </button>
          {showObs && (
            <ul className="mt-2 space-y-1.5 border-l-2 border-line pl-3">
              {entry.observations.map((o, i) => (
                <li key={i} className="text-[13px] leading-relaxed text-ink-soft">
                  <span className="font-semibold text-ink">{o.date}</span> — {o.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* why stored */}
      <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-[12px] leading-relaxed text-ink-faint">
        <span className="font-semibold text-ink-soft">Why Mori keeps this:</span> {entry.whyStored}
      </p>

      {/* controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        {(entry.status === "hypothesis" || entry.status === "question") && (
          <button
            onClick={() => dispatch({ type: "confirm", id: entry.id })}
            className="rounded-full border border-sage/40 bg-sage-soft px-3 py-1 text-xs font-semibold text-sage hover:brightness-95"
          >
            ✓ Confirm — that's true
          </button>
        )}
        {entry.status !== "corrected" && (
          <button
            onClick={() => {
              setCorrecting((v) => !v);
              if (entry.id === "e-drain-social") setDraft(SUGGESTED_SOCIAL_CORRECTION);
            }}
            className="rounded-full border border-clay/40 bg-clay-soft px-3 py-1 text-xs font-semibold text-clay hover:brightness-95"
          >
            ✎ Correct this
          </button>
        )}
        {(entry.status === "hypothesis" || entry.status === "question") && (
          <button
            onClick={() => dispatch({ type: "keepObserving", id: entry.id })}
            className="rounded-full border border-amber/40 bg-amber-soft px-3 py-1 text-xs font-semibold text-ink-soft hover:brightness-95"
          >
            👁 {entry.keepObserving ? "Stop observing" : "Keep observing"}
          </button>
        )}
        <button
          onClick={() => dispatch({ type: "toggleHide", id: entry.id })}
          className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-soft hover:border-ink-faint"
        >
          Hide
        </button>
        {confirmDelete ? (
          <span className="inline-flex items-center gap-2 text-xs">
            <span className="text-ink-soft">Forget forever?</span>
            <button
              onClick={() => dispatch({ type: "deleteEntry", id: entry.id })}
              className="rounded-full bg-clay px-3 py-1 font-semibold text-white hover:brightness-110"
            >
              Yes, delete
            </button>
            <button onClick={() => setConfirmDelete(false)} className="text-ink-faint underline">
              keep it
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-faint hover:border-clay hover:text-clay"
          >
            Delete
          </button>
        )}
        <Link
          href="/privacy"
          className="ml-auto text-[11px] text-ink-faint underline decoration-dotted hover:text-terra"
        >
          memory controls
        </Link>
      </div>

      {/* correction form */}
      {correcting && (
        <div className="animate-pop mt-3 rounded-xl border border-clay/30 bg-clay-soft/40 p-3">
          <p className="text-xs font-semibold text-clay">
            Tell Mori what's actually true — your words will replace its version.
          </p>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="What Mori should believe instead…"
            className="mt-2 w-full resize-none rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-clay"
          />
          {entry.id === "e-drain-social" && (
            <button
              onClick={() => setDraft(SUGGESTED_SOCIAL_CORRECTION)}
              className="mt-1 font-hand text-base text-clay underline decoration-dotted"
            >
              suggestion: “{SUGGESTED_SOCIAL_CORRECTION}”
            </button>
          )}
          <div className="mt-2 flex gap-2">
            <button
              onClick={submitCorrection}
              disabled={!draft.trim()}
              className="rounded-full bg-clay px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:brightness-110"
            >
              Send correction
            </button>
            <button
              onClick={() => setCorrecting(false)}
              className="rounded-full px-3 py-1.5 text-xs text-ink-faint hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
