"use client";

import { useState } from "react";
import Link from "next/link";
import { useMemoryStore } from "@/lib/store";
import { STATUS_LABEL } from "@/lib/data";
import { MoriFace } from "@/components/Mori";

export default function PrivacyPage() {
  const { state, dispatch } = useMemoryStore();
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [exported, setExported] = useState(false);

  const visibleEntries = state.entries;
  const hiddenCount = state.entries.filter((e) => e.hidden).length;

  const exportArchive = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: "Your complete Mori archive. Everything Mori knows about you is in this file — there is no second, secret copy.",
      preferences: state.prefs,
      longTermMemories: state.entries,
      shortTermContext: state.shortTerm,
      sources: state.sources,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mori-atlas-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20">
      <div className="pt-10">
        <p className="font-hand text-2xl text-terra">a glass box, not a black one</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">Memory &amp; Privacy</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          Every lever here is real in this demo: things you delete are gone, pauses actually
          pause, and the export contains everything. Mori's memory only works one way — visibly.
        </p>
      </div>

      {/* at a glance */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-4 card-shadow">
          <p className="font-display text-3xl font-semibold text-ink">{visibleEntries.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">long-term memories</p>
          <p className="mt-1 text-[12px] text-ink-soft">{hiddenCount > 0 ? `${hiddenCount} hidden by you` : "none hidden"}</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4 card-shadow">
          <p className="font-display text-3xl font-semibold text-ink">{state.shortTerm.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">short-term notes</p>
          <p className="mt-1 text-[12px] text-ink-soft">forgotten when this session ends</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4 card-shadow">
          <p className="font-display text-3xl font-semibold text-ink">{state.sources.length}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">source conversations</p>
          <p className="mt-1 text-[12px] text-ink-soft">every memory traces to one</p>
        </div>
      </div>

      {/* short-term vs long-term */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">Short-term context vs. long-term memory</h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
          Not everything you say becomes a memory. Mori holds session context — today's headache,
          Thursday's presentation — only until the conversation ends. Nothing moves to long-term
          memory without a reason you can read, and you can override either direction.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-sky/30 bg-sky-soft/40 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky">⏳ Short-term — expires with this session</p>
            <ul className="mt-3 space-y-2.5">
              {state.shortTerm.length === 0 ? (
                <li className="text-sm italic text-ink-faint">Nothing held right now.</li>
              ) : (
                state.shortTerm.map((s) => (
                  <li key={s.id} className="rounded-xl border border-line bg-card p-3">
                    <p className="text-[13.5px] text-ink">{s.text}</p>
                    <p className="mt-0.5 text-[11px] text-ink-faint">{s.noted}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => dispatch({ type: "keepShortTerm", id: s.id })}
                        className="rounded-full border border-sage/40 bg-sage-soft px-2.5 py-0.5 text-[11px] font-bold text-sage hover:brightness-95"
                      >
                        Keep long-term
                      </button>
                      <button
                        onClick={() => dispatch({ type: "forgetShortTerm", id: s.id })}
                        className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-[11px] font-bold text-ink-faint hover:border-clay hover:text-clay"
                      >
                        Forget now
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className="rounded-2xl border border-sage/30 bg-sage-soft/40 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sage">📖 Long-term — the Atlas</p>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
              {visibleEntries.length} entries, each with a stated reason for existing, its source
              conversation, and full controls on the card itself.
            </p>
            <Link
              href="/atlas"
              className="mt-3 inline-block rounded-full bg-ink px-4 py-1.5 text-[12.5px] font-bold text-paper hover:bg-terra"
            >
              Inspect everything →
            </Link>
          </div>
        </div>
      </section>

      {/* everything remembered + why */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">Everything remembered — and why</h2>
        <p className="mt-1 text-[13px] italic text-ink-faint">
          The complete list. No memory exists that isn't on it.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card card-shadow">
          {(showAll ? visibleEntries : visibleEntries.slice(0, 6)).map((e) => (
            <div key={e.id} className="border-b border-line px-4 py-3 last:border-b-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <Link href={`/atlas#${e.id}`} className="text-[13.5px] font-semibold text-ink hover:text-terra">
                  {e.content}
                </Link>
                <span className="text-[11px] text-ink-faint">· {STATUS_LABEL[e.status]}{e.hidden ? " · hidden" : ""}</span>
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">
                <span className="font-semibold">Why it's stored:</span> {e.whyStored}
              </p>
            </div>
          ))}
          {visibleEntries.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-ink-faint">Nothing is remembered.</p>
          )}
          {visibleEntries.length > 6 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="w-full bg-paper px-4 py-2.5 text-center text-[12.5px] font-bold text-terra hover:bg-paper-deep"
            >
              {showAll ? "Show fewer" : `Show all ${visibleEntries.length} memories`}
            </button>
          )}
        </div>
      </section>

      {/* sources */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">Source conversations</h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
          Every memory traces back to a conversation. Deleting a source also deletes every
          memory that came from it — Mori keeps no orphaned conclusions.
        </p>
        <div className="mt-4 space-y-2">
          {state.sources.map((s) => {
            const derived = state.entries.filter((e) => e.sourceId === s.id);
            return (
              <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card px-4 py-2.5 card-shadow">
                <span className="text-lg" aria-hidden="true">
                  {s.kind === "note" ? "📝" : s.kind === "check-in" ? "🕰" : "💬"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-ink">{s.title}</p>
                  <p className="text-[11.5px] text-ink-faint">
                    {s.date} · {derived.length} {derived.length === 1 ? "memory" : "memories"} derived
                  </p>
                </div>
                <DeleteSourceButton
                  count={derived.length}
                  onDelete={() => dispatch({ type: "deleteSource", id: s.id })}
                />
              </div>
            );
          })}
          {state.sources.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-ink-faint">
              No source conversations on record.
            </p>
          )}
        </div>
      </section>

      {/* toggles + export + wipe */}
      <section className="mt-10 rounded-2xl border border-sky/30 bg-sky-soft/40 p-5">
        <h2 className="font-display text-xl font-semibold text-ink">How AI answers are processed</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          When DeepSeek is configured, asking Mori sends your question, recent chat context, and
          visible Atlas entries to the DeepSeek API. Hidden entries are excluded. Mori keeps its
          archive in this browser, but DeepSeek processes the submitted data under its own API
          terms and privacy policy.
        </p>
        <a
          href="https://platform.deepseek.com/downloads/DeepSeek%20Privacy%20Policy.html"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-[12.5px] font-semibold text-sky underline decoration-dotted"
        >
          Read DeepSeek’s privacy policy →
        </a>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-5 card-shadow">
          <h3 className="font-display text-lg font-semibold text-ink">⏸ Pause memory</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Mori keeps talking with you but forms no new long-term memories until you resume.
            A banner stays visible the whole time — pausing is never silent.
          </p>
          <button
            onClick={() => dispatch({ type: "togglePause" })}
            className={`mt-3 rounded-full px-4 py-1.5 text-[12.5px] font-bold transition ${
              state.memoryPaused
                ? "bg-amber text-ink hover:brightness-105"
                : "border border-line bg-paper text-ink-soft hover:border-amber"
            }`}
          >
            {state.memoryPaused ? "▶ Resume memory" : "⏸ Pause memory"}
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 card-shadow">
          <h3 className="font-display text-lg font-semibold text-ink">🕊 Don't remember this conversation</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Marks the current conversation off the record: nothing said in it is stored, quoted
            later, or used as evidence for any hypothesis.
          </p>
          <button
            onClick={() => dispatch({ type: "toggleForget" })}
            className={`mt-3 rounded-full px-4 py-1.5 text-[12.5px] font-bold transition ${
              state.forgetThisConversation
                ? "bg-sky text-white hover:brightness-110"
                : "border border-line bg-paper text-ink-soft hover:border-sky"
            }`}
          >
            {state.forgetThisConversation ? "✓ Off the record — undo" : "Mark off the record"}
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 card-shadow">
          <h3 className="font-display text-lg font-semibold text-ink">📦 Export your archive</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Download everything — memories, evidence, preferences, sources — as a single
            readable file. What's in the file is all there is.
          </p>
          <button
            onClick={exportArchive}
            className="mt-3 rounded-full border border-line bg-paper px-4 py-1.5 text-[12.5px] font-bold text-ink-soft transition hover:border-terra hover:text-terra"
          >
            {exported ? "✓ Downloaded" : "Export as JSON"}
          </button>
        </div>

        <div className="rounded-2xl border border-clay/40 bg-clay-soft/30 p-5">
          <h3 className="font-display text-lg font-semibold text-clay">🔥 Delete all data</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Erases every memory, observation, and source. The Atlas goes blank. Mori starts
            over as a stranger — truly, not theatrically.
          </p>
          {confirmWipe ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] font-bold text-clay">Erase everything Mori knows?</span>
              <button
                onClick={() => {
                  dispatch({ type: "deleteAll" });
                  setConfirmWipe(false);
                }}
                className="rounded-full bg-clay px-4 py-1.5 text-[12.5px] font-bold text-white hover:brightness-110"
              >
                Yes — erase it all
              </button>
              <button
                onClick={() => setConfirmWipe(false)}
                className="text-[12.5px] font-semibold text-ink-faint underline"
              >
                cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmWipe(true)}
              className="mt-3 rounded-full border border-clay/50 bg-card px-4 py-1.5 text-[12.5px] font-bold text-clay transition hover:bg-clay hover:text-white"
            >
              Delete everything…
            </button>
          )}
        </div>
      </section>

      {/* restore for demo */}
      {state.dataDeleted && state.entries.length === 0 && (
        <div className="animate-pop mt-8 flex flex-col items-center gap-3 rounded-2xl border border-line bg-card p-6 text-center card-shadow">
          <MoriFace size={64} mood="sorry" palette={state.prefs.appearance} />
          <p className="max-w-md text-sm leading-relaxed text-ink-soft">
            Done. Mori remembers nothing — the Atlas, the evidence, all of it is gone.
            Since this is a demo, you can bring the sample archive back:
          </p>
          <button
            onClick={() => dispatch({ type: "restoreDemo" })}
            className="rounded-full bg-terra px-5 py-2 text-sm font-bold text-white hover:bg-terra-deep"
          >
            Restore the demo archive
          </button>
        </div>
      )}

      <p className="mt-10 text-center text-[12px] italic text-ink-faint">
        Individual memories can be corrected, hidden, or deleted directly on their cards in{" "}
        <Link href="/atlas" className="font-semibold text-terra underline decoration-dotted">My Atlas</Link>.
      </p>
    </div>
  );
}

function DeleteSourceButton({ count, onDelete }: { count: number; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <span className="flex items-center gap-2 text-[11.5px]">
        <span className="font-semibold text-clay">Also deletes {count} {count === 1 ? "memory" : "memories"}.</span>
        <button onClick={onDelete} className="rounded-full bg-clay px-3 py-1 font-bold text-white hover:brightness-110">
          Delete
        </button>
        <button onClick={() => setConfirming(false)} className="text-ink-faint underline">keep</button>
      </span>
    );
  }
  return (
    <button
      onClick={() => setConfirming(true)}
      className="rounded-full border border-line bg-paper px-3 py-1 text-[11.5px] font-bold text-ink-faint hover:border-clay hover:text-clay"
    >
      Delete source
    </button>
  );
}
