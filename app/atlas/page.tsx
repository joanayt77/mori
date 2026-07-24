"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMemoryStore } from "@/lib/store";
import { SECTIONS } from "@/lib/data";
import type { MemoryEntry, SectionId } from "@/lib/types";
import { MemoryCard } from "@/components/MemoryCard";
import { MoriFace } from "@/components/Mori";

function entriesFor(section: SectionId, entries: MemoryEntry[]): MemoryEntry[] {
  switch (section) {
    case "hypotheses":
      return entries.filter((e) => e.status === "hypothesis");
    case "confirmed":
      return entries.filter((e) => e.status === "confirmed");
    case "corrected":
      return entries.filter((e) => e.status === "corrected");
    case "questions":
      return entries.filter((e) => e.status === "question");
    default:
      // topical sections show everything on that topic except open questions
      return entries.filter((e) => e.topic === section && e.status !== "question");
  }
}

export default function AtlasPage() {
  const { state, dispatch } = useMemoryStore();
  const [flash, setFlash] = useState<string | null>(null);

  // highlight + scroll when arriving with a #hash
  useEffect(() => {
    const goto = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash) return;
      setFlash(hash);
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    };
    goto();
    window.addEventListener("hashchange", goto);
    return () => window.removeEventListener("hashchange", goto);
  }, []);

  const visible = useMemo(() => state.entries, [state.entries]);
  const recent = state.recentChanges;

  if (state.dataDeleted && state.entries.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
        <MoriFace size={90} mood="sorry" palette={state.prefs.appearance} />
        <h1 className="font-display text-3xl font-semibold text-ink">The Atlas is empty.</h1>
        <p className="text-sm leading-relaxed text-ink-soft">
          You deleted everything Mori remembered — and it's really gone. Mori starts from a
          blank page whenever you say so. For this demo, you can bring the sample archive back.
        </p>
        <button
          onClick={() => dispatch({ type: "restoreDemo" })}
          className="rounded-full bg-terra px-5 py-2 text-sm font-bold text-white hover:bg-terra-deep"
        >
          Restore the demo archive
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20">
      {/* header */}
      <div className="flex flex-col items-start gap-4 pt-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-hand text-2xl text-terra">a notebook, not a report</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">My Atlas</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Everything Mori currently believes about you, in twelve sections. What you said
            and what Mori guessed never share a label. Anything here can be confirmed,
            corrected, hidden, or deleted — the book is yours.
          </p>
        </div>
        <MoriFace size={72} mood="calm" palette={state.prefs.appearance} float />
      </div>

      {/* recent changes banner */}
      {recent.length > 0 && (
        <div className="animate-pop mt-6 rounded-2xl border border-terra/30 bg-terra-soft/50 px-4 py-3">
          <p className="text-sm font-bold text-terra-deep">
            ✦ {recent.length} {recent.length === 1 ? "entry" : "entries"} changed in this session
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {recent.map((id) => {
              const e = state.entries.find((x) => x.id === id);
              if (!e) return null;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setFlash(id)}
                  className="rounded-full border border-terra/30 bg-card px-3 py-1 text-xs font-semibold text-ink-soft hover:border-terra hover:text-terra"
                >
                  {e.content.slice(0, 48)}
                  {e.content.length > 48 ? "…" : ""}
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-8 flex gap-8">
        {/* section index */}
        <aside className="sticky top-24 hidden h-fit w-56 shrink-0 lg:block">
          <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">Sections</p>
          <ul className="mt-2 space-y-0.5">
            {SECTIONS.map((s) => {
              const count = entriesFor(s.id, visible).length;
              return (
                <li key={s.id}>
                  <a
                    href={`#section-${s.id}`}
                    className="flex items-baseline justify-between gap-2 rounded-lg px-2 py-1 text-[13px] text-ink-soft hover:bg-paper-deep hover:text-ink"
                  >
                    <span>
                      <span className="mr-1.5">{s.emoji}</span>
                      {s.title}
                    </span>
                    <span className="text-[11px] text-ink-faint">{count}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded-xl border border-line bg-card p-3 text-[12px] leading-relaxed text-ink-soft card-shadow">
            <span className="font-hand text-lg text-terra">how to read this book:</span>{" "}
            green means you said or confirmed it, blue is Mori's guess, red is a fixed
            mistake, purple is a question Mori is holding.
          </div>
        </aside>

        {/* sections */}
        <div className="min-w-0 flex-1 space-y-12">
          {SECTIONS.map((s) => {
            const list = entriesFor(s.id, visible);
            return (
              <section key={s.id} id={`section-${s.id}`} className="scroll-mt-28">
                <div className="flex items-baseline gap-3 border-b-2 border-line pb-2">
                  <span className="text-xl" aria-hidden="true">{s.emoji}</span>
                  <h2 className="font-display text-xl font-semibold text-ink">{s.title}</h2>
                  <span className="text-xs text-ink-faint">
                    {list.length} {list.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] italic text-ink-faint">{s.blurb}</p>
                <div className="mt-4 space-y-4">
                  {list.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-ink-faint">
                      Nothing here right now
                      {s.id === "corrected"
                        ? " — Mori hasn't been corrected on anything… yet."
                        : "."}
                    </p>
                  ) : (
                    list.map((e) => {
                      const isAgg = ["hypotheses", "confirmed", "corrected"].includes(s.id);
                      return (
                        <MemoryCard
                          key={`${s.id}-${e.id}`}
                          entry={e}
                          anchorId={isAgg ? `${s.id}-${e.id}` : e.id}
                          highlight={flash === e.id && !isAgg}
                        />
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}

          <div className="rounded-2xl border border-line bg-card p-5 text-center text-sm text-ink-soft card-shadow">
            Want to see what Mori does with all this?{" "}
            <Link href="/ask" className="font-bold text-terra underline decoration-dotted">
              Ask Mori about yourself →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
