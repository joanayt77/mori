"use client";

import Link from "next/link";
import { MoriFace } from "@/components/Mori";
import { MemoryCard } from "@/components/MemoryCard";
import { useMemoryStore } from "@/lib/store";

const SPACES = [
  {
    href: "/atlas",
    title: "My Atlas",
    emoji: "🗺",
    text: "A warm, illustrated notebook of everything Mori believes about you — twelve sections, every belief labeled, sourced, and correctable.",
  },
  {
    href: "/ask",
    title: "Ask Mori About Me",
    emoji: "💬",
    text: "Ask what Mori has learned. Every answer shows its evidence, its uncertainty, and rival explanations — and links back to the archive.",
  },
  {
    href: "/about",
    title: "About Mori",
    emoji: "🏮",
    text: "Mori's own archive: who the character is, what it collects, what it can't do, and the corrections it has learned from you.",
  },
  {
    href: "/teach",
    title: "Teach Mori",
    emoji: "🧵",
    text: "Shape the relationship — tone, length, humor, boundaries, quiet hours, and what Mori should do when you're low.",
  },
  {
    href: "/privacy",
    title: "Memory & Privacy",
    emoji: "🔐",
    text: "Inspect everything remembered and why. Correct, delete, export, pause — memory is a glass box, not a black one.",
  },
];

const DEMO_STEPS = [
  {
    n: "1",
    title: "Ask",
    text: "Open Ask Mori and tap “What have you learned about me?”",
  },
  {
    n: "2",
    title: "Inspect",
    text: "Open the evidence behind Mori's guess that “social interactions drain you.” Three events — all large groups.",
  },
  {
    n: "3",
    title: "Correct",
    text: "Tell Mori the truth: large group events drain you, but time alone with a close friend helps.",
  },
  {
    n: "4",
    title: "Watch it update",
    text: "Mori owns the mistake, shows exactly what changed in your Atlas — and asks better questions from now on.",
  },
];

export default function Home() {
  const { state } = useMemoryStore();
  const walkCard = state.entries.find((e) => e.id === "e-walk");
  const confirmed = state.entries.filter((e) => e.status === "confirmed" && !e.hidden).length;
  const hypotheses = state.entries.filter((e) => e.status === "hypothesis" && !e.hidden).length;
  const corrected = state.entries.filter((e) => e.status === "corrected" && !e.hidden).length;
  const questions = state.entries.filter((e) => e.status === "question" && !e.hidden).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      {/* Hero */}
      <section className="flex flex-col items-center gap-8 pt-12 text-center md:pt-16">
        <MoriFace size={110} mood="happy" palette={state.prefs.appearance} float />
        <div className="max-w-2xl">
          <p className="font-hand text-2xl text-terra">an AI companion that shows its work</p>
          <h1 className="mt-1 font-display text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Everything Mori believes about you,
            <br className="hidden sm:block" /> in a book you can edit.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            Most AI companions quietly build a picture of you and never show it.
            Mori keeps its picture in <strong className="text-ink">My Atlas</strong> — every belief
            labeled as your words or Mori's guess, backed by dated evidence, rated for
            confidence, and yours to confirm, correct, or erase.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/ask"
              className="rounded-full bg-terra px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-terra-deep"
            >
              Try the demo: “What have you learned about me?”
            </Link>
            <Link
              href="/atlas"
              className="rounded-full border border-line bg-card px-6 py-2.5 text-sm font-bold text-ink-soft transition hover:border-terra hover:text-terra"
            >
              Browse the Atlas
            </Link>
          </div>
        </div>

        {/* archive stats */}
        <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { n: confirmed, label: "confirmed patterns", tint: "text-sage" },
            { n: hypotheses, label: "open hypotheses", tint: "text-sky" },
            { n: corrected, label: "corrected by you", tint: "text-clay" },
            { n: questions, label: "open questions", tint: "text-plum" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-card px-3 py-4 card-shadow">
              <p className={`font-display text-3xl font-semibold ${s.tint}`}>{s.n}</p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* The demo flow */}
      <section className="mt-16">
        <div className="rounded-3xl border border-terra/25 bg-terra-soft/40 p-6 sm:p-8">
          <p className="font-hand text-2xl text-terra">the two-minute proof</p>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Catch Mori being wrong — then watch it change its mind in front of you.
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_STEPS.map((s) => (
              <div key={s.n} className="rounded-2xl border border-line bg-card p-4 card-shadow">
                <span className="font-display text-2xl font-semibold text-terra">{s.n}</span>
                <p className="mt-1 text-sm font-bold text-ink">{s.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{s.text}</p>
              </div>
            ))}
          </div>
          <Link
            href="/ask"
            className="mt-5 inline-block rounded-full bg-ink px-5 py-2 text-sm font-bold text-paper transition hover:bg-terra"
          >
            {state.socialCorrected ? "You've done it — see what changed →" : "Start the flow →"}
          </Link>
        </div>
      </section>

      {/* Sample card */}
      {walkCard && (
        <section className="mt-16 grid items-start gap-8 md:grid-cols-2">
          <div className="pt-2">
            <p className="font-hand text-2xl text-terra">anatomy of a memory</p>
            <h2 className="font-display text-2xl font-semibold leading-snug text-ink">
              Every memory card shows its receipts.
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-soft">
              <li>— <strong className="text-ink">Who said it:</strong> “You told me” vs. “Mori's hypothesis” — observation and interpretation never blur.</li>
              <li>— <strong className="text-ink">How sure:</strong> a confidence level Mori actually honors — low-confidence guesses are held, not acted on.</li>
              <li>— <strong className="text-ink">The evidence:</strong> dated observations you can open, from conversations you can trace.</li>
              <li>— <strong className="text-ink">Why it's kept:</strong> every entry explains what it's for.</li>
              <li>— <strong className="text-ink">Your controls:</strong> confirm, correct, keep observing, hide, or delete — right on the card.</li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-center font-hand text-xl text-ink-faint">
              a real card from the sample archive ↓
            </p>
            <MemoryCard entry={walkCard} />
          </div>
        </section>
      )}

      {/* Spaces */}
      <section className="mt-16">
        <h2 className="text-center font-display text-2xl font-semibold text-ink">
          Four connected spaces, one transparent memory
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPACES.map((sp) => (
            <Link
              key={sp.href}
              href={sp.href}
              className="group rounded-2xl border border-line bg-card p-5 card-shadow transition hover:-translate-y-0.5 hover:border-terra/50"
            >
              <span className="text-2xl" aria-hidden="true">{sp.emoji}</span>
              <p className="mt-2 font-display text-lg font-semibold text-ink group-hover:text-terra">
                {sp.title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{sp.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
