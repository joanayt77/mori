"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMemoryStore, nextId } from "@/lib/store";
import { buildAnswer, PROMPTS, BLOCK_TITLES } from "@/lib/answers";
import type { AnswerPoint, ChatMessage } from "@/lib/types";
import { MoriFace } from "@/components/Mori";
import { RefChip } from "@/components/RefChip";

const SUGGESTED_SOCIAL_CORRECTION =
  "Large group events drain me, but time alone with a close friend helps.";

function matchPrompt(text: string, socialCorrected: boolean): string {
  const t = text.toLowerCase();
  if (/(changed|correction|update)/.test(t) && socialCorrected) return "changed";
  if (/(learn|know).*(me|about)/.test(t) || /what have you learned/.test(t)) return "learned";
  if (/stress|overwhelm|anxi/.test(t)) return "stress";
  if (/unsure|uncertain|not sure|doubt/.test(t)) return "unsure";
  if (/social|drain|people|group|introvert/.test(t)) return "social";
  if (/wrong|mistake|error|misread/.test(t)) return "wrong";
  if (/sleep|tired|night|rest/.test(t)) return "sleep";
  return "fallback";
}

const BLOCK_ICONS: Record<string, string> = {
  noticed: "🔍",
  evidence: "🗂",
  uncertain: "🌫",
  alternative: "🔀",
  next: "🧭",
};

function messageToHistory(message: ChatMessage): { role: "user" | "assistant"; content: string } | null {
  if (message.role === "user" && message.text) {
    return { role: "user", content: message.text };
  }

  if (message.role === "mori") {
    if (message.text) return { role: "assistant", content: message.text };
    if (message.answer) {
      return {
        role: "assistant",
        content: [
          message.answer.lead,
          ...message.answer.blocks.flatMap((block) => block.points.map((point) => point.text)),
        ].join("\n"),
      };
    }
    if (message.ack) return { role: "assistant", content: message.ack.ackText };
  }

  return null;
}

export default function AskPage() {
  const { state, dispatch, correctSocial, correctGeneric } = useMemoryStore();
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [answerMode, setAnswerMode] = useState<"deepseek" | "fallback" | null>(null);
  const [correctingEntry, setCorrectingEntry] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const scrollDown = () =>
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 80);

  const ask = async (label: string, promptId?: string) => {
    const id = promptId ?? matchPrompt(label, state.socialCorrected);
    const userMsg: ChatMessage = { id: nextId(), role: "user", text: label };
    dispatch({ type: "pushChat", messages: [userMsg] });
    setThinking(true);
    scrollDown();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: label,
          entries: state.entries.filter((entry) => !entry.hidden),
          preferences: state.prefs,
          history: state.chat.slice(-8).map(messageToHistory).filter(Boolean),
        }),
      });
      if (!response.ok) throw new Error("Model unavailable");

      const payload = (await response.json()) as { answer?: ReturnType<typeof buildAnswer> };
      if (!payload.answer) throw new Error("Invalid model response");
      dispatch({
        type: "pushChat",
        messages: [{ id: nextId(), role: "mori", answer: payload.answer }],
      });
      setAnswerMode("deepseek");
    } catch {
      dispatch({
        type: "pushChat",
        messages: [{ id: nextId(), role: "mori", answer: buildAnswer(id, state) }],
      });
      setAnswerMode("fallback");
    } finally {
      setThinking(false);
      scrollDown();
    }
  };

  const confirmPoint = (entryId: string) => {
    dispatch({ type: "confirm", id: entryId });
    const entry = state.entries.find((e) => e.id === entryId);
    dispatch({
      type: "pushChat",
      messages: [
        { id: nextId(), role: "user", text: "Yes — that one's true." },
        {
          id: nextId(),
          role: "mori",
          text: `Noted, and thank you. “${entry?.content ?? "That"}” just moved from Current hypotheses to Confirmed patterns in your Atlas, at high confidence — with today's confirmation added to its evidence.`,
        },
      ],
    });
    scrollDown();
  };

  const submitCorrection = () => {
    const text = draft.trim();
    if (!text || !correctingEntry) return;
    setThinking(true);
    const entryId = correctingEntry;
    setCorrectingEntry(null);
    setDraft("");
    setTimeout(() => {
      if (entryId === "e-drain-social" && !state.socialCorrected) {
        correctSocial(text);
      } else {
        correctGeneric(entryId, text);
      }
      setThinking(false);
      scrollDown();
    }, 900);
  };

  useEffect(() => {
    scrollDown();
  }, []);

  const prompts = PROMPTS.filter((p) => !p.postCorrectionOnly || state.socialCorrected);

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 pb-10" style={{ minHeight: "calc(100vh - 120px)" }}>
      <div className="pt-8 text-center">
        <p className="font-hand text-2xl text-terra">every answer shows its work</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Ask Mori About Me</h1>
        <p className="mx-auto mt-2 max-w-lg text-[13px] leading-relaxed text-ink-soft">
          Mori answers only from your archive — never from thin air. Each answer separates
          what it noticed, the evidence, its uncertainty, rival explanations, and what to
          watch next. Tap any <span className="rounded-full border border-sky/30 bg-sky-soft px-1.5 text-[11px] font-semibold text-sky">🗂 chip</span> to inspect the memory behind a claim.
        </p>
        <p className="mx-auto mt-2 max-w-lg text-[11px] leading-relaxed text-ink-faint">
          When configured, DeepSeek receives your question and visible Atlas entries to compose
          this answer. Hidden entries are never sent.
        </p>
      </div>

      {/* chat area */}
      <div className="mt-6 flex-1 space-y-5">
        {state.chat.length === 0 && !thinking && (
          <div className="flex items-start gap-3">
            <MoriFace size={44} mood="happy" palette={state.prefs.appearance} />
            <div className="animate-pop max-w-lg rounded-2xl rounded-tl-sm border border-line bg-card px-4 py-3 card-shadow">
              <p className="text-sm leading-relaxed text-ink">
                Hi {state.prefs.address}. Ask me anything about what I've learned about you —
                I'll show you exactly what each answer stands on. Honestly? Start with{" "}
                <em>“What have you learned about me?”</em> — there's a guess in there I'm
                not sure about, and I'd like your eyes on it.
              </p>
            </div>
          </div>
        )}

        {state.chat.map((m) => (
          <Message
            key={m.id}
            m={m}
            palette={state.prefs.appearance}
            onConfirm={confirmPoint}
            onCorrect={(entryId) => {
              setCorrectingEntry(entryId);
              setDraft(entryId === "e-drain-social" ? "" : "");
              scrollDown();
            }}
            socialCorrected={state.socialCorrected}
          />
        ))}

        {thinking && (
          <div className="flex items-start gap-3">
            <MoriFace size={44} mood="thinking" palette={state.prefs.appearance} />
            <div className="rounded-2xl rounded-tl-sm border border-line bg-card px-4 py-3 card-shadow">
              <p className="text-sm italic text-ink-faint">Mori is checking the archive…</p>
            </div>
          </div>
        )}

        {/* correction composer */}
        {correctingEntry && (
          <div className="animate-pop rounded-2xl border border-clay/40 bg-clay-soft/50 p-4">
            <p className="text-sm font-bold text-clay">
              Correct Mori — say what's actually true, in your own words.
            </p>
            {correctingEntry === "e-drain-social" && (
              <button
                onClick={() => setDraft(SUGGESTED_SOCIAL_CORRECTION)}
                className="mt-1.5 block text-left font-hand text-lg leading-tight text-clay underline decoration-dotted"
              >
                tap to use: “{SUGGESTED_SOCIAL_CORRECTION}”
              </button>
            )}
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              autoFocus
              placeholder="What Mori should believe instead…"
              className="mt-2 w-full resize-none rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-clay"
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={submitCorrection}
                disabled={!draft.trim()}
                className="rounded-full bg-clay px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:brightness-110"
              >
                Send correction
              </button>
              <button
                onClick={() => setCorrectingEntry(null)}
                className="rounded-full px-3 py-1.5 text-xs text-ink-faint hover:text-ink"
              >
                Never mind
              </button>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* prompts + input */}
      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-line bg-paper/95 px-4 pb-4 pt-3 backdrop-blur">
        <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-2">
          {prompts.map((p) => (
            <button
              key={p.id}
              onClick={() => ask(p.label, p.id)}
              disabled={thinking}
              className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition disabled:opacity-50 ${
                p.id === "learned" && state.chat.length === 0
                  ? "border-terra bg-terra text-white hover:bg-terra-deep"
                  : "border-line bg-card text-ink-soft hover:border-terra hover:text-terra"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim() || thinking) return;
            ask(input.trim());
            setInput("");
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Mori about yourself…"
            className="min-w-0 flex-1 rounded-full border border-line bg-card px-4 py-2.5 text-sm text-ink outline-none focus:border-terra"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-terra disabled:opacity-40"
          >
            Ask
          </button>
        </form>
        {answerMode && (
          <p className={`mt-2 text-center text-[11px] ${answerMode === "deepseek" ? "text-sage" : "text-amber"}`}>
            {answerMode === "deepseek"
              ? "DeepSeek answer · grounded in your Atlas"
              : "DeepSeek unavailable · showing Mori’s built-in archive answer"}
          </p>
        )}
        {state.chat.length > 0 && (
          <button
            onClick={() => dispatch({ type: "clearChat" })}
            className="mt-2 text-[11px] text-ink-faint underline decoration-dotted hover:text-terra"
          >
            clear this conversation
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Message({
  m,
  palette,
  onConfirm,
  onCorrect,
  socialCorrected,
}: {
  m: ChatMessage;
  palette: "ember" | "moss" | "dusk";
  onConfirm: (entryId: string) => void;
  onCorrect: (entryId: string) => void;
  socialCorrected: boolean;
}) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="animate-pop max-w-md rounded-2xl rounded-tr-sm bg-ink px-4 py-2.5 text-sm leading-relaxed text-paper">
          {m.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <MoriFace size={44} mood={m.ack ? "sorry" : "calm"} palette={palette} />
      <div className="animate-pop min-w-0 max-w-xl flex-1 rounded-2xl rounded-tl-sm border border-line bg-card px-4 py-3.5 card-shadow">
        {m.text && <p className="text-sm leading-relaxed text-ink">{m.text}</p>}

        {m.answer && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-ink">{m.answer.lead}</p>
            {m.answer.blocks
              .filter((b) => b.points.length > 0)
              .map((b) => (
                <div key={b.key}>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">
                    <span className="mr-1">{BLOCK_ICONS[b.key]}</span>
                    {BLOCK_TITLES[b.key]}
                  </p>
                  <ul className="mt-1.5 space-y-2.5">
                    {b.points.map((p, i) => (
                      <PointRow
                        key={i}
                        point={p}
                        onConfirm={onConfirm}
                        onCorrect={onCorrect}
                        socialCorrected={socialCorrected}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            {m.answer.footnote && (
              <p className="border-t border-line pt-2 text-[12px] italic text-ink-faint">
                {m.answer.footnote}
              </p>
            )}
          </div>
        )}

        {m.ack && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-ink">{m.ack.ackText}</p>
            <div className="rounded-xl border border-terra/30 bg-terra-soft/50 p-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-terra-deep">
                ✦ What just changed in your Atlas
              </p>
              <ul className="mt-2 space-y-2.5">
                {m.ack.changes.map((c, i) => (
                  <li key={i} className="text-[13px] leading-relaxed text-ink-soft">
                    <span className="font-bold text-ink">{c.label}:</span> {c.text}
                    {c.refs && c.refs.length > 0 && (
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {c.refs.map((r) => (
                          <RefChip key={r} entryId={r} />
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            {m.ack.askDifferently && (
              <div className="rounded-xl bg-paper px-3 py-2.5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-ink-faint">
                  How my questions change
                </p>
                <p className="mt-1 text-[13px] text-ink-faint line-through decoration-clay/50">
                  {m.ack.askDifferently.before}
                </p>
                <p className="mt-1 font-hand text-lg leading-tight text-sage">
                  {m.ack.askDifferently.now}
                </p>
              </div>
            )}
            <p className="text-[12px] italic text-ink-faint">
              See it all in place:{" "}
              <Link href="/atlas" className="font-semibold text-terra underline decoration-dotted">
                open your Atlas →
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function PointRow({
  point,
  onConfirm,
  onCorrect,
  socialCorrected,
}: {
  point: AnswerPoint;
  onConfirm: (id: string) => void;
  onCorrect: (id: string) => void;
  socialCorrected: boolean;
}) {
  const correctable =
    point.entryId && !(point.entryId === "e-drain-social" && socialCorrected);
  return (
    <li className="text-[13.5px] leading-relaxed text-ink-soft">
      {point.text}
      {(point.refs?.length || correctable) && (
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {point.refs?.map((r) => (
            <RefChip key={r} entryId={r} />
          ))}
          {correctable && (
            <>
              <button
                onClick={() => onConfirm(point.entryId!)}
                className="rounded-full border border-sage/40 bg-sage-soft px-2.5 py-0.5 text-[11px] font-bold text-sage hover:brightness-95"
              >
                ✓ That's right
              </button>
              <button
                onClick={() => onCorrect(point.entryId!)}
                className="rounded-full border border-clay/40 bg-clay-soft px-2.5 py-0.5 text-[11px] font-bold text-clay hover:brightness-95"
              >
                ✎ Not quite — correct it
              </button>
            </>
          )}
        </span>
      )}
    </li>
  );
}
