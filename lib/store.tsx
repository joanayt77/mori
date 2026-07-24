"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from "react";
import type {
  AppState,
  ChatMessage,
  MemoryEntry,
  Prefs,
} from "./types";
import {
  ENTRIES,
  SOURCES,
  SHORT_TERM,
  DEFAULT_PREFS,
  CORRECTION_NEW_ENTRY,
  CORRECTION_NEW_QUESTION,
  NOW_SOURCE,
} from "./data";
import { buildCorrectionAck, buildGenericAck } from "./answers";

const STORAGE_KEY = "mori-atlas-v3";

function initialState(): AppState {
  return {
    entries: ENTRIES.map((e) => ({ ...e })),
    sources: SOURCES.map((s) => ({ ...s })),
    shortTerm: SHORT_TERM.map((s) => ({ ...s })),
    prefs: { ...DEFAULT_PREFS },
    chat: [],
    memoryPaused: false,
    forgetThisConversation: false,
    recentChanges: [],
    socialCorrected: false,
    dataDeleted: false,
  };
}

type Action =
  | { type: "hydrate"; state: AppState }
  | { type: "confirm"; id: string }
  | { type: "keepObserving"; id: string }
  | { type: "toggleHide"; id: string }
  | { type: "deleteEntry"; id: string }
  | { type: "correctEntry"; id: string; text: string }
  | { type: "correctSocial"; text: string }
  | { type: "deleteSource"; id: string }
  | { type: "deleteAll" }
  | { type: "restoreDemo" }
  | { type: "setPrefs"; prefs: Partial<Prefs> }
  | { type: "pushChat"; messages: ChatMessage[] }
  | { type: "clearChat" }
  | { type: "togglePause" }
  | { type: "toggleForget" }
  | { type: "forgetShortTerm"; id: string }
  | { type: "keepShortTerm"; id: string };

let seq = 0;
export const nextId = () => `m-${Date.now()}-${seq++}`;

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return action.state;

    case "confirm":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.id
            ? {
                ...e,
                status: "confirmed",
                confidence: "high",
                keepObserving: false,
                freshness: "updated",
                observations: [
                  ...e.observations,
                  { date: "Today", text: "You confirmed this yourself, in this demo session." },
                ],
              }
            : e
        ),
        recentChanges: [action.id, ...state.recentChanges.filter((i) => i !== action.id)],
      };

    case "keepObserving":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.id ? { ...e, keepObserving: !e.keepObserving } : e
        ),
      };

    case "toggleHide":
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.id ? { ...e, hidden: !e.hidden } : e
        ),
      };

    case "deleteEntry":
      return {
        ...state,
        entries: state.entries.filter((e) => e.id !== action.id),
        recentChanges: state.recentChanges.filter((i) => i !== action.id),
      };

    case "correctEntry": {
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.id
            ? {
                ...e,
                status: "corrected",
                confidence: "high",
                keepObserving: false,
                freshness: "updated",
                content: action.text,
                correction: {
                  original: e.content,
                  correctedTo: action.text,
                  date: "Today",
                  userWords: `“${action.text}”`,
                  whatChanged: [
                    "Mori replaced its guess with your words and will treat them as ground truth.",
                  ],
                },
              }
            : e
        ),
        recentChanges: [action.id, ...state.recentChanges.filter((i) => i !== action.id)],
      };
    }

    case "correctSocial": {
      const corrected = state.entries.map((e) =>
        e.id === "e-drain-social"
          ? {
              ...e,
              status: "corrected" as const,
              confidence: "high" as const,
              freshness: "updated" as const,
              content:
                "Large group events drain you — but time alone with a close friend restores you. (Replaces: “social interactions seem to drain you.”)",
              correction: {
                original: "Social interactions seem to drain you.",
                correctedTo:
                  "Large group events drain you, but time alone with a close friend helps.",
                date: "Today",
                userWords: `“${action.text}”`,
                whatChanged: [
                  "Mori will no longer read all social plans as an energy cost — only large gatherings.",
                  "One-on-one time with close friends is now on the list of things that restore you.",
                  "On low-energy days, Mori may now suggest a walk with Sam instead of only suggesting solitude.",
                ],
              },
            }
          : e
      );
      const hasNow = state.sources.some((s) => s.id === "src-now");
      return {
        ...state,
        entries: [
          ...corrected,
          { ...CORRECTION_NEW_ENTRY },
          { ...CORRECTION_NEW_QUESTION },
        ],
        sources: hasNow ? state.sources : [...state.sources, { ...NOW_SOURCE }],
        socialCorrected: true,
        recentChanges: [
          "e-drain-social",
          "e-people-close",
          "q-groups",
          ...state.recentChanges.filter(
            (i) => !["e-drain-social", "e-people-close", "q-groups"].includes(i)
          ),
        ],
      };
    }

    case "deleteSource":
      return {
        ...state,
        sources: state.sources.filter((s) => s.id !== action.id),
        entries: state.entries.filter((e) => e.sourceId !== action.id),
      };

    case "deleteAll":
      return {
        ...initialState(),
        prefs: state.prefs,
        entries: [],
        sources: [],
        shortTerm: [],
        chat: [],
        dataDeleted: true,
      };

    case "restoreDemo":
      return initialState();

    case "setPrefs":
      return { ...state, prefs: { ...state.prefs, ...action.prefs } };

    case "pushChat":
      return { ...state, chat: [...state.chat, ...action.messages] };

    case "clearChat":
      return { ...state, chat: [] };

    case "togglePause":
      return { ...state, memoryPaused: !state.memoryPaused };

    case "toggleForget":
      return { ...state, forgetThisConversation: !state.forgetThisConversation };

    case "forgetShortTerm":
      return { ...state, shortTerm: state.shortTerm.filter((s) => s.id !== action.id) };

    case "keepShortTerm": {
      const item = state.shortTerm.find((s) => s.id === action.id);
      if (!item) return state;
      const entry: MemoryEntry = {
        id: `lt-${item.id}`,
        topic: "remember",
        status: "stated",
        origin: "user",
        content: item.text,
        sourceId: "src-now",
        period: "Promoted from short-term today",
        confidence: "high",
        freshness: "new",
        observations: [{ date: "Today", text: "You chose to keep this beyond the current session." }],
        whyStored: "You promoted this from short-term context to long-term memory.",
      };
      const hasNow = state.sources.some((s) => s.id === "src-now");
      return {
        ...state,
        shortTerm: state.shortTerm.filter((s) => s.id !== action.id),
        entries: [...state.entries, entry],
        sources: hasNow ? state.sources : [...state.sources, { ...NOW_SOURCE }],
        recentChanges: [entry.id, ...state.recentChanges],
      };
    }

    default:
      return state;
  }
}

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  /** run the centerpiece correction and return the chat messages it produced */
  correctSocial: (userText: string) => ChatMessage[];
  correctGeneric: (entryId: string, userText: string) => ChatMessage[];
}

const StoreCtx = createContext<Ctx | null>(null);

export function MemoryProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed && Array.isArray(parsed.entries)) {
          dispatch({ type: "hydrate", state: { ...initialState(), ...parsed } });
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — fine for a demo */
    }
  }, [state]);

  const correctSocial = (userText: string): ChatMessage[] => {
    dispatch({ type: "correctSocial", text: userText });
    const msgs: ChatMessage[] = [
      { id: nextId(), role: "user", text: userText },
      { id: nextId(), role: "mori", ack: buildCorrectionAck(userText) },
    ];
    dispatch({ type: "pushChat", messages: msgs });
    return msgs;
  };

  const correctGeneric = (entryId: string, userText: string): ChatMessage[] => {
    const entry = state.entries.find((e) => e.id === entryId);
    dispatch({ type: "correctEntry", id: entryId, text: userText });
    const msgs: ChatMessage[] = [
      { id: nextId(), role: "user", text: userText },
      {
        id: nextId(),
        role: "mori",
        ack: buildGenericAck(entry?.content ?? "that", userText, entryId),
      },
    ];
    dispatch({ type: "pushChat", messages: msgs });
    return msgs;
  };

  return (
    <StoreCtx.Provider value={{ state, dispatch, correctSocial, correctGeneric }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useMemoryStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useMemoryStore must be used inside MemoryProvider");
  return ctx;
}
