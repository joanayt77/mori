export type TopicId =
  | "joy"
  | "stress"
  | "restore"
  | "draining"
  | "people"
  | "sleep"
  | "support"
  | "remember";

export type SectionId =
  | TopicId
  | "hypotheses"
  | "confirmed"
  | "corrected"
  | "questions";

/** stated = user statement · confirmed = user confirmed Mori's inference ·
 *  hypothesis = Mori's tentative inference · corrected = user corrected it ·
 *  question = an open question Mori is holding */
export type Status = "stated" | "confirmed" | "hypothesis" | "corrected" | "question";

export type Confidence = "low" | "medium" | "high";

export interface Observation {
  date: string;
  text: string;
}

export interface Correction {
  original: string;
  correctedTo: string;
  date: string;
  userWords: string;
  whatChanged: string[];
}

export interface MemoryEntry {
  id: string;
  topic: TopicId;
  status: Status;
  /** user = something you said · mori = something Mori inferred */
  origin: "user" | "mori";
  content: string;
  detail?: string;
  sourceId: string;
  period: string;
  confidence?: Confidence;
  observations: Observation[];
  whyStored: string;
  correction?: Correction;
  hidden?: boolean;
  keepObserving?: boolean;
  /** set on entries created/changed during this demo session, for "new/updated" badges */
  freshness?: "new" | "updated";
}

export interface Source {
  id: string;
  title: string;
  date: string;
  kind: "check-in" | "conversation" | "note";
}

export interface ShortTermItem {
  id: string;
  text: string;
  noted: string;
}

export interface Prefs {
  address: string;
  directness: number; // 0 gentle — 100 direct
  length: "brief" | "balanced" | "thorough";
  questionsVsSummaries: number; // 0 mostly summaries — 100 mostly questions
  channel: "text" | "voice";
  humor: "none" | "light" | "playful";
  offLimits: string[];
  whenLow: "listen" | "name" | "distract" | "smallstep";
  notifFreq: "daily" | "few" | "weekly" | "off";
  quietStart: string;
  quietEnd: string;
  appearance: "ember" | "moss" | "dusk";
  voice: "warm" | "bright" | "quiet";
  room: "city" | "forest" | "sea";
}

/* ---------- Ask Mori (chat) ---------- */

export interface AnswerPoint {
  text: string;
  /** archive entries this point rests on */
  refs?: string[];
  /** if set, this point can be confirmed / corrected inline */
  entryId?: string;
}

export interface AnswerBlock {
  key: "noticed" | "evidence" | "uncertain" | "alternative" | "next";
  points: AnswerPoint[];
}

export interface MoriAnswer {
  lead: string;
  blocks: AnswerBlock[];
  footnote?: string;
}

export interface AckPayload {
  ackText: string;
  changes: { label: string; text: string; refs?: string[] }[];
  askDifferently?: { before: string; now: string };
}

export interface ChatMessage {
  id: string;
  role: "user" | "mori";
  text?: string;
  answer?: MoriAnswer;
  ack?: AckPayload;
}

export interface AppState {
  entries: MemoryEntry[];
  sources: Source[];
  shortTerm: ShortTermItem[];
  prefs: Prefs;
  chat: ChatMessage[];
  memoryPaused: boolean;
  forgetThisConversation: boolean;
  /** ids of entries touched during the live demo, newest first */
  recentChanges: string[];
  /** whether the centerpiece correction has happened */
  socialCorrected: boolean;
  dataDeleted: boolean;
}
