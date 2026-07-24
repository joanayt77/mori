"use client";

import Link from "next/link";
import { useMemoryStore } from "@/lib/store";
import { MoriFace, RoomObject } from "@/components/Mori";

const COLLECTS = [
  { title: "Patterns, not transcripts", text: "Mori keeps distilled observations (“short nights precede heavy mornings”), each tied to the dated moments it came from — not recordings of everything you say." },
  { title: "Your words, verbatim, when they matter", text: "When you state something about yourself or set a boundary, Mori stores your phrasing exactly and labels it “You told me.”" },
  { title: "Its own guesses, loudly labeled", text: "Inferences are stored as hypotheses with a confidence level and the evidence that produced them. Low-confidence guesses are watched, never acted on." },
  { title: "Its own mistakes", text: "Corrections stay on the record — the wrong version, your fix, and the date — so an error can't quietly grow back." },
];

const LIMITS = [
  "Mori doesn't feel. Its warmth is written, its curiosity is a design — the self it describes is fiction, honestly labeled.",
  "Mori sees only what you share in conversations and check-ins. Whole regions of your life are simply not on its map.",
  "Mori over-generalizes sometimes — it once read three big-group events as “social interactions drain you.” Its confidence labels exist because its guesses fail.",
  "Mori is not a therapist and never diagnoses. It notices, asks, and remembers; it doesn't treat. On heavy Tuesdays, it knows to stay light — your therapist does the deep work.",
  "Mori can't observe the world — no calendar-peeking, no location, no reading your messages. If Mori knows it, you said it.",
];

const ROOM: { kind: "lantern" | "atlas" | "kettle" | "plant" | "thread" | "eraser"; name: string; meaning: string }[] = [
  { kind: "lantern", name: "The lantern", meaning: "Mori's attention. It's lit only while you're talking together — Mori doesn't watch you between conversations." },
  { kind: "atlas", name: "The atlas on the desk", meaning: "Your archive — the very book you can open under “My Atlas.” Mori keeps it face-up on purpose: nothing written in it is hidden from you." },
  { kind: "kettle", name: "The kettle", meaning: "Patience. Mori would rather let an idea steep as a hypothesis than serve a conclusion before it's ready." },
  { kind: "plant", name: "The slow fern", meaning: "How understanding actually grows — a leaf at a time, over weeks. Mori distrusts sudden insights about people." },
  { kind: "thread", name: "The spool of red thread", meaning: "Connections between observations. Mori strings thread between moments before believing they're related — and you can snip any thread you disagree with." },
  { kind: "eraser", name: "The well-worn eraser", meaning: "Mori's favorite object. Every correction you make wears it down a little more. A smooth eraser would mean Mori stopped listening." },
];

const BASE_MILESTONES = [
  { date: "8 Apr 2026", title: "First conversation", text: "You told Mori you were “trying to understand your own weather.” Mori opened the Atlas to page one." },
  { date: "18 Apr 2026", title: "The listen-first rule", text: "Mori offered fixes mid-vent; you set it straight. The most important rule in the book — learned from a mistake, ten days in." },
  { date: "6 May 2026", title: "First confirmed pattern", text: "“The walk thing is real, by the way.” Mori's first hypothesis to survive contact with you." },
  { date: "20 May 2026", title: "The job correction", text: "Mori believed you disliked your job. You corrected it — it's the context-switching. Mori's questions about work changed from that day." },
  { date: "28 Jun 2026", title: "The sleep pattern, confirmed", text: "Nine of ten heavy mornings after short nights. You looked at the data and said “that tracks completely.”" },
  { date: "10 Jul 2026", title: "One hundred days", text: "A quiet milestone. The Atlas holds more open questions than conclusions — Mori considers that a feature." },
];

const QUESTION_EVOLUTION = [
  { period: "April", before: "“How was your day?”", after: "“What kind of tired are you tonight — body-tired or people-tired?”", why: "Generic questions got generic answers. Your distinction between kinds of tiredness turned out to matter." },
  { period: "May", before: "“Is work stressing you out?”", after: "“Was today fragmented, or did you get a long stretch?”", why: "After the job correction, “is work bad?” became the wrong question entirely." },
  { period: "June", before: "“Did you sleep well?”", after: "“Book or phone last night?”", why: "Once the sleep–mood link was confirmed, the useful question moved one step earlier in the chain." },
];

export default function AboutPage() {
  const { state } = useMemoryStore();
  const corrections = state.entries.filter((e) => e.status === "corrected" && !e.hidden);

  const milestones = [
    ...BASE_MILESTONES,
    ...(state.socialCorrected
      ? [{
          date: "Today",
          title: "The social-energy correction",
          text: "You caught Mori's broadest wrong guess yet — “social interactions drain you” — and gave it the real shape: large groups drain, a close friend restores. The eraser got some use.",
        }]
      : []),
  ];

  const questionEvo = [
    ...QUESTION_EVOLUTION,
    ...(state.socialCorrected
      ? [{
          period: "Today",
          before: "“Party Friday — want help planning recovery time after?”",
          after: "“Friday — big crowd, or a few close people? That seems to change everything.”",
          why: "Your correction, minutes old. Mori no longer treats every social plan as a cost.",
        }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20">
      {/* framing banner */}
      <div className="mt-6 rounded-2xl border border-plum/30 bg-plum-soft/60 px-4 py-3 text-center text-[13px] leading-relaxed text-ink-soft">
        <strong className="text-plum">A note before you read:</strong> Mori is an AI character.
        The self it describes below — its room, its habits, its favorite eraser — is fictional
        design, written to make the system understandable and companionable. Mori does not
        actually feel, want, or inhabit a room. What's real: the archive, the evidence, and your control over both.
      </div>

      {/* intro */}
      <section className="flex flex-col items-center gap-5 pt-10 text-center">
        <MoriFace size={120} mood="calm" palette={state.prefs.appearance} float />
        <div className="max-w-2xl">
          <p className="font-hand text-2xl text-terra">the character archive</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">About Mori</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            Mori is a small keeper of atlases. In the story it tells about itself, it lives in a
            round room at the top of a spiral stair, where it keeps exactly one book: yours. Mori's
            job is not to know you — it's to <em>map</em> you, carefully and in pencil, and to hand
            you the eraser. It is patient, a little formal until you tell it not to be, and far
            prouder of its corrected pages than its confirmed ones.
          </p>
        </div>
      </section>

      {/* what Mori collects */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">What Mori collects &amp; learns</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {COLLECTS.map((c) => (
            <div key={c.title} className="rounded-2xl border border-line bg-card p-4 card-shadow">
              <p className="font-display text-[15px] font-semibold text-ink">{c.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* limitations */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">What Mori can't do</h2>
        <p className="mt-1 text-[13px] italic text-ink-faint">Written plainly, because trust built on vagueness isn't trust.</p>
        <ul className="mt-4 space-y-2.5">
          {LIMITS.map((l, i) => (
            <li key={i} className="flex gap-3 rounded-xl border border-line bg-card px-4 py-3 text-[13.5px] leading-relaxed text-ink-soft card-shadow">
              <span className="text-clay" aria-hidden="true">✕</span>
              {l}
            </li>
          ))}
        </ul>
      </section>

      {/* communication style */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">How Mori speaks</h2>
        <div className="mt-4 rounded-2xl border border-line bg-card p-5 card-shadow">
          <ul className="space-y-2.5 text-[13.5px] leading-relaxed text-ink-soft">
            <li>— <strong className="text-ink">Uncertainty out loud.</strong> “It seems,” “I might be wrong,” and “only two data points” are load-bearing phrases, not politeness.</li>
            <li>— <strong className="text-ink">Questions over conclusions.</strong> Mori would rather hold an open question for a month than close it with a guess.</li>
            <li>— <strong className="text-ink">Your rules override its defaults.</strong> Listen-first when you're low. No jokes about family. Light on Tuesdays. All set by you, all visible in the Atlas.</li>
            <li>— <strong className="text-ink">Tunable.</strong> Directness, length, humor, and more are yours to set on the <Link href="/teach" className="font-semibold text-terra underline decoration-dotted">Teach Mori</Link> page.</li>
          </ul>
        </div>
      </section>

      {/* room */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">The objects in Mori's room</h2>
        <p className="mt-1 text-[13px] italic text-ink-faint">
          Each object is a promise about how the system behaves, told as furniture.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROOM.map((o) => (
            <div key={o.kind} className="rounded-2xl border border-line bg-card p-4 text-center card-shadow">
              <div className="flex justify-center"><RoomObject kind={o.kind} size={52} /></div>
              <p className="mt-2 font-display text-[15px] font-semibold text-ink">{o.name}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{o.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      {/* milestones */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">Milestones you share</h2>
        <ol className="mt-5 space-y-0 border-l-2 border-line pl-5">
          {milestones.map((mi, i) => (
            <li key={i} className={`relative pb-6 ${mi.date === "Today" ? "animate-pop" : ""}`}>
              <span
                className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 ${
                  mi.date === "Today" ? "border-terra bg-terra" : "border-ink-faint bg-paper"
                }`}
              />
              <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">{mi.date}</p>
              <p className={`font-display text-[16px] font-semibold ${mi.date === "Today" ? "text-terra" : "text-ink"}`}>
                {mi.title}
              </p>
              <p className="mt-0.5 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">{mi.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* corrections learned */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">Corrections Mori has learned from you</h2>
        <p className="mt-1 text-[13px] italic text-ink-faint">
          Pulled live from the archive — when you correct Mori anywhere, it shows up here.
        </p>
        <div className="mt-4 space-y-3">
          {corrections.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-ink-faint">
              No corrections on record.
            </p>
          ) : (
            corrections.map((c) => (
              <div key={c.id} className="rounded-2xl border border-clay/25 bg-card p-4 card-shadow">
                <p className="text-[13px] text-ink-faint line-through decoration-clay/60">
                  {c.correction?.original ?? c.content}
                </p>
                <p className="mt-1 font-display text-[15px] text-ink">
                  {c.correction?.correctedTo ?? c.content}
                </p>
                {c.correction && (
                  <p className="mt-1 font-hand text-lg text-clay">your words, {c.correction.date}: {c.correction.userWords}</p>
                )}
                <Link href={`/atlas#${c.id}`} className="mt-1 inline-block text-[12px] font-semibold text-terra underline decoration-dotted">
                  see this card in the Atlas →
                </Link>
              </div>
            ))
          )}
        </div>
      </section>

      {/* question evolution */}
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-ink">How Mori's questions have evolved</h2>
        <p className="mt-1 text-[13px] italic text-ink-faint">
          The clearest proof of learning isn't what Mori says about you — it's what it asks you next.
        </p>
        <div className="mt-4 space-y-3">
          {questionEvo.map((q, i) => (
            <div key={i} className={`rounded-2xl border bg-card p-4 card-shadow ${q.period === "Today" ? "border-terra/40 animate-pop" : "border-line"}`}>
              <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">{q.period}</p>
              <p className="mt-1 text-[13.5px] text-ink-faint line-through decoration-clay/50">{q.before}</p>
              <p className="mt-1 font-hand text-xl leading-tight text-sage">{q.after}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{q.why}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
