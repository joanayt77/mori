"use client";

import { useState } from "react";
import { useMemoryStore } from "@/lib/store";
import type { Prefs } from "@/lib/types";
import { MoriFace } from "@/components/Mori";

/* Build the sample reply Mori would send on a hard evening, from current prefs */
function previewMessage(p: Prefs): string {
  const name = p.address.trim() || "friend";
  const gentle = p.directness < 40;
  const direct = p.directness > 65;

  let opening: string;
  if (direct) opening = `${name} — rough day. I'm here.`;
  else if (gentle) opening = `Hey ${name}. That sounds like it was a lot to carry today. I'm glad you told me.`;
  else opening = `Hey ${name}. Today sounded heavy — thank you for telling me.`;

  let middle: string;
  switch (p.whenLow) {
    case "listen":
      middle = "I'm not going to suggest anything unless you ask. Say as much or as little as you want — I'm listening.";
      break;
    case "name":
      middle = direct
        ? "Want to try naming it? One word is enough to start."
        : "If it helps, we could try putting a name to the feeling — one word is plenty, and wrong words are allowed.";
      break;
    case "distract":
      middle = "Want me to change the subject for a bit? I have three good tangents saved and zero pride about using them.";
      break;
    case "smallstep":
      middle = direct
        ? "One small thing that's helped before: the walk. Twenty minutes. Want me to hold you to it?"
        : "When you're ready — no rush — one small thing has helped before: a short walk. Only if it feels possible.";
      break;
  }

  let closing = "";
  if (p.questionsVsSummaries > 60) {
    closing = gentle
      ? "What kind of tired is it tonight — body-tired, or people-tired?"
      : "What kind of tired is it — body or people?";
  } else if (p.questionsVsSummaries < 40) {
    closing = "For what it's worth: this is the third heavy evening after a fragmented day this month. The pattern isn't you failing — it's a schedule shape.";
  } else {
    closing = "We can sit with it, or look at the pattern together — your call.";
  }

  let joke = "";
  if (p.humor === "playful") joke = " (The kettle's on. It's fictional, but so is my ability to relax until you feel better.)";
  else if (p.humor === "light") joke = "";

  const parts =
    p.length === "brief"
      ? [opening, middle]
      : p.length === "thorough"
        ? [opening, middle, closing, joke && joke.trim()]
        : [opening, middle, p.questionsVsSummaries >= 40 ? closing : ""];

  let msg = parts.filter(Boolean).join(" ");
  if (p.length === "thorough" && p.humor === "light") {
    msg += " And your quiet hours start soon — after this, I'll go quiet unless you call.";
  }
  return msg;
}

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-line bg-card p-5 card-shadow">
    <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
    {hint && <p className="mt-0.5 text-[12.5px] italic text-ink-faint">{hint}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

function Radio<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { v: T; label: string; sub?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={`rounded-xl border px-3.5 py-2 text-left text-[13px] transition ${
            value === o.v
              ? "border-terra bg-terra-soft/60 font-bold text-terra-deep"
              : "border-line bg-paper text-ink-soft hover:border-ink-faint"
          }`}
        >
          {o.label}
          {o.sub && <span className="block text-[11px] font-normal text-ink-faint">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

export default function TeachPage() {
  const { state, dispatch } = useMemoryStore();
  const p = state.prefs;
  const set = (prefs: Partial<Prefs>) => dispatch({ type: "setPrefs", prefs });
  const [newTopic, setNewTopic] = useState("");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20">
      <div className="pt-10">
        <p className="font-hand text-2xl text-terra">the relationship is a setting too</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
          Teach Mori how to accompany you
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          None of this is guessed. How Mori speaks to you, when it stays quiet, and what it
          never brings up are rules you set here — and the preview updates as you change them.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        {/* controls */}
        <div className="space-y-5">
          <Section title="What Mori calls you">
            <input
              value={p.address}
              onChange={(e) => set({ address: e.target.value })}
              maxLength={24}
              className="w-full max-w-xs rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink outline-none focus:border-terra"
              placeholder="Your name or nickname"
            />
          </Section>

          <Section title="Language: gentle ↔ direct" hint="Both are kind. One cushions, the other gets to the point.">
            <input
              type="range"
              min={0}
              max={100}
              value={p.directness}
              onChange={(e) => set({ directness: Number(e.target.value) })}
              className="w-full accent-terra"
            />
            <div className="flex justify-between text-[11px] font-semibold text-ink-faint">
              <span>very gentle</span>
              <span>plain-spoken</span>
              <span>very direct</span>
            </div>
          </Section>

          <Section title="Response length">
            <Radio
              value={p.length}
              onChange={(v) => set({ length: v })}
              options={[
                { v: "brief", label: "Brief", sub: "a line or two" },
                { v: "balanced", label: "Balanced", sub: "a short paragraph" },
                { v: "thorough", label: "Thorough", sub: "the full thought" },
              ]}
            />
          </Section>

          <Section title="Questions ↔ summaries" hint="Should Mori mostly ask, or mostly reflect back what it sees?">
            <input
              type="range"
              min={0}
              max={100}
              value={p.questionsVsSummaries}
              onChange={(e) => set({ questionsVsSummaries: Number(e.target.value) })}
              className="w-full accent-terra"
            />
            <div className="flex justify-between text-[11px] font-semibold text-ink-faint">
              <span>summaries &amp; reflections</span>
              <span>a mix</span>
              <span>questions</span>
            </div>
          </Section>

          <Section title="Text or voice">
            <Radio
              value={p.channel}
              onChange={(v) => set({ channel: v })}
              options={[
                { v: "text", label: "💬 Text", sub: "read at your pace" },
                { v: "voice", label: "🔊 Voice", sub: "Mori reads aloud" },
              ]}
            />
          </Section>

          <Section title="Humor" hint="Your standing rule already applies: never about family.">
            <Radio
              value={p.humor}
              onChange={(v) => set({ humor: v })}
              options={[
                { v: "none", label: "None", sub: "keep it earnest" },
                { v: "light", label: "Light", sub: "a warm aside, rarely" },
                { v: "playful", label: "Playful", sub: "Mori may be a little silly" },
              ]}
            />
          </Section>

          <Section
            title="Off-limits topics"
            hint="Mori will not raise these, infer about them, or store observations on them. Removing one un-restricts it."
          >
            <div className="flex flex-wrap gap-2">
              {p.offLimits.map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-clay/40 bg-clay-soft px-3 py-1 text-[12.5px] font-semibold text-clay">
                  ⛔ {t}
                  <button
                    onClick={() => set({ offLimits: p.offLimits.filter((x) => x !== t) })}
                    className="hover:text-ink"
                    aria-label={`Remove ${t}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const t = newTopic.trim();
                if (t && !p.offLimits.includes(t)) set({ offLimits: [...p.offLimits, t] });
                setNewTopic("");
              }}
              className="mt-2.5 flex gap-2"
            >
              <input
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Add a topic (e.g. “my dad”)…"
                className="w-full max-w-xs rounded-xl border border-line bg-paper px-3.5 py-2 text-sm outline-none focus:border-terra"
              />
              <button type="submit" className="rounded-xl border border-line bg-paper px-3.5 py-2 text-sm font-bold text-ink-soft hover:border-terra hover:text-terra">
                Add
              </button>
            </form>
          </Section>

          <Section title="When you're feeling low, Mori should…">
            <Radio
              value={p.whenLow}
              onChange={(v) => set({ whenLow: v })}
              options={[
                { v: "listen", label: "Just listen", sub: "no suggestions unless asked" },
                { v: "name", label: "Help me name it", sub: "gentle labeling together" },
                { v: "distract", label: "Distract me a little", sub: "change the subject kindly" },
                { v: "smallstep", label: "Offer one small step", sub: "like the lunch walk" },
              ]}
            />
          </Section>

          <Section title="Check-ins & quiet hours" hint="Mori never pings during quiet hours — and never counts your silence against you.">
            <Radio
              value={p.notifFreq}
              onChange={(v) => set({ notifFreq: v })}
              options={[
                { v: "daily", label: "Daily", sub: "one gentle check-in" },
                { v: "few", label: "A few per week", sub: "the current setting" },
                { v: "weekly", label: "Weekly", sub: "a Sunday note" },
                { v: "off", label: "Only when I start", sub: "Mori never initiates" },
              ]}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
              <label className="flex items-center gap-2">
                Quiet from
                <input
                  type="time"
                  value={p.quietStart}
                  onChange={(e) => set({ quietStart: e.target.value })}
                  className="rounded-lg border border-line bg-paper px-2 py-1 text-sm"
                />
              </label>
              <label className="flex items-center gap-2">
                until
                <input
                  type="time"
                  value={p.quietEnd}
                  onChange={(e) => set({ quietEnd: e.target.value })}
                  className="rounded-lg border border-line bg-paper px-2 py-1 text-sm"
                />
              </label>
            </div>
          </Section>

          <Section title="Mori's appearance, voice & room" hint="Cosmetic, and honestly so — changing Mori's color changes nothing about your data.">
            <p className="text-[12px] font-bold uppercase tracking-widest text-ink-faint">Appearance</p>
            <div className="mt-2 flex gap-3">
              {(["ember", "moss", "dusk"] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => set({ appearance: a })}
                  className={`flex flex-col items-center gap-1 rounded-2xl border p-3 transition ${
                    p.appearance === a ? "border-terra bg-terra-soft/50" : "border-line bg-paper hover:border-ink-faint"
                  }`}
                >
                  <MoriFace size={52} palette={a} mood={p.appearance === a ? "happy" : "calm"} />
                  <span className="text-[12px] font-bold capitalize text-ink-soft">{a}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-[12px] font-bold uppercase tracking-widest text-ink-faint">Voice</p>
            <div className="mt-2">
              <Radio
                value={p.voice}
                onChange={(v) => set({ voice: v })}
                options={[
                  { v: "warm", label: "Warm", sub: "low and steady" },
                  { v: "bright", label: "Bright", sub: "lighter, quicker" },
                  { v: "quiet", label: "Quiet", sub: "almost a whisper" },
                ]}
              />
            </div>
            <p className="mt-4 text-[12px] font-bold uppercase tracking-widest text-ink-faint">The view from Mori's window</p>
            <div className="mt-2">
              <Radio
                value={p.room}
                onChange={(v) => set({ room: v })}
                options={[
                  { v: "city", label: "🌆 Evening city", sub: "lit windows, far off" },
                  { v: "forest", label: "🌲 Pine forest", sub: "slow weather" },
                  { v: "sea", label: "🌊 Grey sea", sub: "a lighthouse, blinking" },
                ]}
              />
            </div>
          </Section>
        </div>

        {/* live preview */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-line bg-card p-5 card-shadow">
            <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">
              Live preview — a hard evening, with your settings
            </p>
            <div className="mt-4 flex items-start gap-3">
              <MoriFace size={46} mood="calm" palette={p.appearance} />
              <div className="rounded-2xl rounded-tl-sm bg-paper px-4 py-3">
                <p className="text-[13.5px] leading-relaxed text-ink">{previewMessage(p)}</p>
                {p.channel === "voice" && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-ink-faint">
                    🔊 spoken in Mori's {p.voice} voice
                    <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                      {[3, 6, 4, 8, 5].map((h, i) => (
                        <span key={i} className="w-0.5 rounded bg-terra" style={{ height: h }} />
                      ))}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12px] leading-relaxed text-ink-soft">
              <p>— Checks in <strong>{{ daily: "daily", few: "a few times a week", weekly: "weekly", off: "never first" }[p.notifFreq]}</strong>, silent {p.quietStart}–{p.quietEnd}.</p>
              <p>— When you're low: <strong>{{ listen: "listens first, no advice", name: "helps you name the feeling", distract: "offers a kind distraction", smallstep: "offers one small step" }[p.whenLow]}</strong>.</p>
              {p.offLimits.length > 0 && (
                <p>— Will never bring up: <strong>{p.offLimits.join(", ")}</strong>.</p>
              )}
            </div>
          </div>
          <p className="mt-3 text-center text-[11.5px] italic text-ink-faint">
            Settings save instantly and apply everywhere — even Mori's face in the header.
          </p>
        </aside>
      </div>
    </div>
  );
}
