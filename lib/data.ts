import type {
  MemoryEntry,
  Source,
  ShortTermItem,
  Prefs,
  SectionId,
  Status,
  Confidence,
} from "./types";

/* ------------------------------------------------------------------ */
/* Sections of the Atlas                                               */
/* ------------------------------------------------------------------ */

export const SECTIONS: {
  id: SectionId;
  title: string;
  blurb: string;
  emoji: string;
}[] = [
  { id: "joy", title: "What brings you joy", emoji: "🌼", blurb: "Small and large things that reliably light you up." },
  { id: "stress", title: "Stress triggers", emoji: "🌩", blurb: "What tends to set off tension — named by you or noticed by Mori." },
  { id: "restore", title: "What restores you", emoji: "🫖", blurb: "Activities that refill you when you're running low." },
  { id: "draining", title: "Draining situations", emoji: "🕯", blurb: "Situations that seem to cost you more energy than they give." },
  { id: "people", title: "People & social contexts", emoji: "🧶", blurb: "Who matters, and how different company lands with you." },
  { id: "sleep", title: "Sleep & rhythms", emoji: "🌙", blurb: "How rest, timing, and daily rhythm shape your days." },
  { id: "support", title: "Support that works for you", emoji: "🪺", blurb: "How you like to be met when things are hard." },
  { id: "remember", title: "Things you asked Mori to remember", emoji: "🔖", blurb: "Explicit requests — kept exactly as you gave them." },
  { id: "hypotheses", title: "Current hypotheses", emoji: "🌱", blurb: "Mori's tentative guesses. Unproven, clearly labeled, yours to correct." },
  { id: "confirmed", title: "Confirmed patterns", emoji: "✳️", blurb: "Inferences you've looked at and said: yes, that's true of me." },
  { id: "corrected", title: "Corrected & rejected", emoji: "🩹", blurb: "Things Mori got wrong — kept visible, because the mistakes matter too." },
  { id: "questions", title: "Open questions", emoji: "🧭", blurb: "What Mori is still wondering about, gently." },
];

export const STATUS_LABEL: Record<Status, string> = {
  stated: "You told me",
  confirmed: "You confirmed this",
  hypothesis: "Mori's hypothesis",
  corrected: "Corrected",
  question: "Open question",
};

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  low: "Low — could easily be wrong",
  medium: "Medium — a pattern, but thin evidence",
  high: "High — seen many times, or in your own words",
};

/* ------------------------------------------------------------------ */
/* Sources (conversations the memories came from)                      */
/* ------------------------------------------------------------------ */

export const SOURCES: Source[] = [
  { id: "src-0408", title: "First conversation", date: "8 Apr 2026", kind: "conversation" },
  { id: "src-0412", title: "Evening check-in", date: "12 Apr 2026", kind: "check-in" },
  { id: "src-0418", title: "Late-night talk", date: "18 Apr 2026", kind: "conversation" },
  { id: "src-0429", title: "Morning note", date: "29 Apr 2026", kind: "note" },
  { id: "src-0506", title: "Lunch check-in", date: "6 May 2026", kind: "check-in" },
  { id: "src-0518", title: "After the team offsite", date: "18 May 2026", kind: "conversation" },
  { id: "src-0520", title: "A talk about work", date: "20 May 2026", kind: "conversation" },
  { id: "src-0531", title: "Weekend check-in", date: "31 May 2026", kind: "check-in" },
  { id: "src-0602", title: "Evening check-in", date: "2 Jun 2026", kind: "check-in" },
  { id: "src-0614", title: "After the conference", date: "14 Jun 2026", kind: "conversation" },
  { id: "src-0628", title: "Sunday evening", date: "28 Jun 2026", kind: "check-in" },
  { id: "src-0710", title: "Catch-up after a quiet week", date: "10 Jul 2026", kind: "conversation" },
];

/* ------------------------------------------------------------------ */
/* The archive                                                         */
/* ------------------------------------------------------------------ */

export const ENTRIES: MemoryEntry[] = [
  /* ---------- Joy ---------- */
  {
    id: "e-joy-sketch",
    topic: "joy",
    status: "stated",
    origin: "user",
    content: "Sketching outdoors is one of your most reliable joys.",
    detail: "In your words: “An hour with my sketchbook in the park fixes something in me.”",
    sourceId: "src-0412",
    period: "Since April 2026",
    confidence: "high",
    observations: [
      { date: "12 Apr", text: "You described the park sketching hour as the best part of your week." },
      { date: "17 May", text: "You shared a finished sketch of the canal and said the afternoon “felt like mine.”" },
    ],
    whyStored: "You named it directly as a source of joy; Mori uses it to suggest genuinely restorative activities rather than generic ones.",
  },
  {
    id: "e-joy-cook",
    topic: "joy",
    status: "stated",
    origin: "user",
    content: "Cooking for people you love lights you up.",
    detail: "Making dumplings with your sister Lena left you “the best kind of tired.”",
    sourceId: "src-0531",
    period: "May 2026",
    confidence: "high",
    observations: [
      { date: "31 May", text: "You told the dumpling story unprompted and lingered on it — the longest happy stretch of that check-in." },
    ],
    whyStored: "Direct statement of joy involving a named person, useful for understanding what connection looks like for you.",
  },
  {
    id: "e-joy-small",
    topic: "joy",
    status: "hypothesis",
    origin: "mori",
    content: "Finishing small, self-contained things may lift you more than progress on big projects.",
    sourceId: "src-0710",
    period: "April – July 2026",
    confidence: "medium",
    observations: [
      { date: "29 Apr", text: "Fixing the wobbly shelf made your whole morning — your words were “ten minutes, and I felt like a person.”" },
      { date: "10 Jul", text: "Clearing your inbox visibly brightened your tone; a real milestone on the big work project got one flat sentence." },
    ],
    whyStored: "A tentative pattern about what kind of accomplishment actually lands for you. Mori is watching whether it holds.",
  },

  /* ---------- Stress ---------- */
  {
    id: "e-stress-unclear",
    topic: "stress",
    status: "confirmed",
    origin: "mori",
    content: "Unclear expectations stress you more than a heavy workload.",
    detail: "You confirmed this on 2 June: “I don't mind hard weeks. I mind guessing what's wanted.”",
    sourceId: "src-0602",
    period: "May – June 2026",
    confidence: "high",
    observations: [
      { date: "18 May", text: "The offsite brief was vague and you spiraled preparing for it — the workload itself was small." },
      { date: "2 Jun", text: "Mori asked directly; you confirmed and put it better than the hypothesis did." },
    ],
    whyStored: "Confirmed pattern; helps Mori ask the useful question (“is the ask unclear?”) instead of the obvious one (“is it too much?”).",
  },
  {
    id: "e-stress-sunday",
    topic: "stress",
    status: "stated",
    origin: "user",
    content: "Sunday evenings often bring a wave of dread about the week.",
    sourceId: "src-0628",
    period: "Recurring, most weeks",
    confidence: "high",
    observations: [
      { date: "28 Jun", text: "You named it yourself: “the Sunday static is back.”" },
      { date: "5 Jul", text: "Mentioned again, briefly, same phrasing." },
    ],
    whyStored: "You named a recurring hard moment; Mori keeps Sunday check-ins gentler and never schedules planning talks then.",
  },
  {
    id: "e-stress-email",
    topic: "stress",
    status: "hypothesis",
    origin: "mori",
    content: "Checking email first thing in the morning may set an anxious tone for your whole day.",
    sourceId: "src-0710",
    period: "July 2026",
    confidence: "low",
    keepObserving: true,
    observations: [
      { date: "7 Jul", text: "An anxious morning followed reading a tense thread in bed." },
      { date: "10 Jul", text: "You mentioned a calm morning — and, in passing, that your phone had been dead until 10am." },
    ],
    whyStored: "Only two data points. Marked low confidence and kept under observation rather than treated as true.",
  },
  {
    id: "e-corr-job",
    topic: "stress",
    status: "corrected",
    origin: "mori",
    content: "You like your work itself — it's the constant context-switching that wears you down.",
    sourceId: "src-0520",
    period: "Corrected 20 May 2026",
    confidence: "high",
    observations: [
      { date: "Apr – May", text: "Mori read three weeks of work-related low moods as “dislikes the job.”" },
      { date: "20 May", text: "You corrected it directly, and the pattern finally made sense: the bad days were the fragmented ones." },
    ],
    whyStored: "Kept as a corrected record so the old mistake stays visible and can't quietly return.",
    correction: {
      original: "You seem to dislike your job.",
      correctedTo: "You like the work itself — it's the constant context-switching that wears you down.",
      date: "20 May 2026",
      userWords: "“I don't hate my job. I hate doing eight jobs an hour.”",
      whatChanged: [
        "Mori stopped nudging toward “is this job right for you?” reflections.",
        "Mori started asking about focus blocks and fragmented days instead.",
      ],
    },
  },

  /* ---------- Restores ---------- */
  {
    id: "e-walk",
    topic: "restore",
    status: "confirmed",
    origin: "mori",
    content: "A short walk after lunch reliably steadies you on stressful days.",
    detail: "First noticed by Mori on 29 April; you confirmed it on 6 May — “the walk thing is real, by the way.”",
    sourceId: "src-0506",
    period: "April – July 2026",
    confidence: "high",
    observations: [
      { date: "29 Apr", text: "After a 20-minute walk you re-rated a rough afternoon from 2 to 4 — first time Mori flagged the pattern." },
      { date: "6 May", text: "You confirmed it in your own words: “the walk thing is real, by the way.”" },
      { date: "14 Jun", text: "Even mid-conference, stepping outside at lunch was the one thing that helped that day." },
    ],
    whyStored: "A confirmed, repeatable steadier — one of the first things Mori reaches for when you say a day is going sideways.",
  },
  {
    id: "e-restore-tidy",
    topic: "restore",
    status: "hypothesis",
    origin: "mori",
    content: "Tidying your desk before starting seems to help you settle into work.",
    sourceId: "src-0429",
    period: "April – June 2026",
    confidence: "medium",
    observations: [
      { date: "29 Apr", text: "A ten-minute desk reset preceded your most focused morning that week." },
      { date: "11 Jun", text: "You mentioned “clearing the decks” before a good writing session." },
    ],
    whyStored: "Tentative ritual worth testing — Mori sometimes suggests it on scattered mornings, flagged as an experiment.",
  },

  /* ---------- Draining ---------- */
  {
    id: "e-drain-social",
    topic: "draining",
    status: "hypothesis",
    origin: "mori",
    content: "Social interactions seem to drain you.",
    sourceId: "src-0614",
    period: "May – June 2026",
    confidence: "medium",
    observations: [
      { date: "18 May", text: "After the team offsite you said you felt “completely wrung out.”" },
      { date: "31 May", text: "You cancelled plans the day after your cousin's birthday dinner (about twenty people)." },
      { date: "14 Jun", text: "After the conference you said you needed “a silent day.”" },
    ],
    whyStored: "If true, Mori should avoid suggesting social plans on low-energy days. Held as a hypothesis — it rests on only three events, and they may share something else in common.",
  },
  {
    id: "e-drain-calls",
    topic: "draining",
    status: "stated",
    origin: "user",
    content: "Back-to-back video calls leave you foggy for hours.",
    sourceId: "src-0518",
    period: "Ongoing",
    confidence: "high",
    observations: [
      { date: "18 May", text: "You described “call fog” after four meetings in a row." },
      { date: "9 Jun", text: "Same phrase again after a stacked afternoon." },
    ],
    whyStored: "Direct statement; Mori uses it to suggest buffers between calls when you plan your day together.",
  },

  /* ---------- People ---------- */
  {
    id: "e-people-lena",
    topic: "people",
    status: "stated",
    origin: "user",
    content: "Your sister Lena is your first call when things get hard.",
    sourceId: "src-0418",
    period: "Longstanding",
    confidence: "high",
    observations: [
      { date: "18 Apr", text: "You said Lena is “the one person I don't rehearse for.”" },
      { date: "31 May", text: "The dumpling evening with Lena was your brightest moment of that month." },
    ],
    whyStored: "Knowing who your safe person is helps Mori suggest reaching out to a real human when that's the better move.",
  },
  {
    id: "e-people-sam",
    topic: "people",
    status: "stated",
    origin: "user",
    content: "Walks with your friend Sam are “easy silence” — no performance required.",
    sourceId: "src-0506",
    period: "Since May 2026",
    confidence: "high",
    observations: [
      { date: "6 May", text: "You described the canal walk with Sam as the least tired you'd felt in weeks." },
    ],
    whyStored: "You singled this friendship out as effortless — a useful counterexample when reading your social energy.",
  },
  {
    id: "e-people-manager",
    topic: "people",
    status: "hypothesis",
    origin: "mori",
    content: "One-on-ones with your manager may leave you second-guessing yourself.",
    sourceId: "src-0602",
    period: "June 2026",
    confidence: "low",
    keepObserving: true,
    observations: [
      { date: "2 Jun", text: "After a one-on-one you re-read your own messages “to check if I sounded stupid.”" },
      { date: "24 Jun", text: "A flat mood the evening after another one-on-one — but that day had other stressors too." },
    ],
    whyStored: "Low confidence and personally sensitive, so Mori holds it loosely and won't act on it without checking with you first.",
  },

  /* ---------- Sleep ---------- */
  {
    id: "e-sleep-6h",
    topic: "sleep",
    status: "confirmed",
    origin: "mori",
    content: "Nights under about 6½ hours reliably precede low-mood mornings.",
    detail: "You confirmed this on 28 June after Mori showed you the pattern across nine mornings.",
    sourceId: "src-0628",
    period: "April – June 2026",
    confidence: "high",
    observations: [
      { date: "Apr – Jun", text: "9 of 10 mornings you rated “heavy” followed a night you'd described as short." },
      { date: "28 Jun", text: "You looked at the pattern and confirmed: “yeah, that tracks completely.”" },
    ],
    whyStored: "Confirmed link between sleep and mood; Mori reads hard mornings through this lens before assuming anything deeper.",
  },
  {
    id: "e-sleep-owl",
    topic: "sleep",
    status: "stated",
    origin: "user",
    content: "You're a night owl by nature — your schedule just isn't.",
    sourceId: "src-0408",
    period: "Longstanding",
    confidence: "high",
    observations: [
      { date: "8 Apr", text: "From your very first conversation: “my best brain shows up at 11pm, which is unfortunate.”" },
    ],
    whyStored: "Background fact about your rhythm; keeps Mori from moralizing about early mornings.",
  },
  {
    id: "e-sleep-fiction",
    topic: "sleep",
    status: "hypothesis",
    origin: "mori",
    content: "Reading fiction before bed seems to help you fall asleep faster than scrolling does.",
    sourceId: "src-0710",
    period: "June – July 2026",
    confidence: "medium",
    observations: [
      { date: "19 Jun", text: "You slept well after two chapters of a novel; you'd mentioned starting it that evening." },
      { date: "10 Jul", text: "You connected a restless night to “an hour of doomscrolling” — your framing, not Mori's." },
    ],
    whyStored: "A promising lever for the sleep–mood link above. Needs more nights to be more than a guess.",
  },

  /* ---------- Support ---------- */
  {
    id: "e-support-listen",
    topic: "support",
    status: "confirmed",
    origin: "mori",
    content: "When you're upset, you want to be heard first — solutions only if you ask.",
    detail: "Confirmed 18 April, ten days in: “If I want fixing, I'll say ‘fix it.’”",
    sourceId: "src-0418",
    period: "Since April 2026",
    confidence: "high",
    observations: [
      { date: "14 Apr", text: "Mori offered three suggestions mid-vent; your replies went short and cool." },
      { date: "18 Apr", text: "Mori asked what it should have done instead. You told it, plainly. Rule adopted." },
    ],
    whyStored: "The single most important rule for how Mori responds when you're low. Confirmed by you, early and clearly.",
  },
  {
    id: "e-support-humor",
    topic: "support",
    status: "stated",
    origin: "user",
    content: "Gentle humor helps — except when the topic is family.",
    sourceId: "src-0531",
    period: "Since May 2026",
    confidence: "high",
    observations: [
      { date: "31 May", text: "You asked Mori to keep jokes away from family topics after one landed badly." },
    ],
    whyStored: "A boundary you set explicitly. Mori's humor setting has a hard exception carved out for family topics.",
  },

  /* ---------- Things you asked Mori to remember ---------- */
  {
    id: "e-rem-mombday",
    topic: "remember",
    status: "stated",
    origin: "user",
    content: "Your mother's birthday is 3 September — you want to start planning early this year.",
    sourceId: "src-0628",
    period: "Noted 28 Jun 2026",
    confidence: "high",
    observations: [{ date: "28 Jun", text: "“Remind me in early August, not the week before like last year.”" }],
    whyStored: "You explicitly asked Mori to hold this date and the early reminder.",
  },
  {
    id: "e-rem-lazy",
    topic: "remember",
    status: "stated",
    origin: "user",
    content: "Flag it when you call yourself “lazy” — you're retiring that word.",
    sourceId: "src-0602",
    period: "Noted 2 Jun 2026",
    confidence: "high",
    observations: [{ date: "2 Jun", text: "“It's never true and it's never kind. Catch me when I use it.”" }],
    whyStored: "A standing request from you. Mori has flagged it twice since; both times you thanked it.",
  },
  {
    id: "e-rem-therapy",
    topic: "remember",
    status: "stated",
    origin: "user",
    content: "Therapy is on Tuesdays — you prefer a lighter check-in those evenings.",
    sourceId: "src-0429",
    period: "Noted 29 Apr 2026",
    confidence: "high",
    observations: [{ date: "29 Apr", text: "“Tuesdays I'm already opened up. Keep our talks easy those nights.”" }],
    whyStored: "Scheduling boundary you set; Mori keeps Tuesday evenings short and soft.",
  },

  /* ---------- Open questions ---------- */
  {
    id: "q-walk",
    topic: "restore",
    status: "question",
    origin: "mori",
    content: "Is it the movement, the daylight, or simply the break that makes the lunch walk work?",
    sourceId: "src-0506",
    period: "Open since May 2026",
    observations: [
      { date: "6 May", text: "The walk is confirmed to help — but Mori doesn't yet know which ingredient matters." },
    ],
    whyStored: "If the answer is “daylight,” winter will need a different plan. Worth finding out before November.",
  },
  {
    id: "q-sunday",
    topic: "stress",
    status: "question",
    origin: "mori",
    content: "Is the Sunday dread about the week ahead — or about losing the weekend's unstructured time?",
    sourceId: "src-0628",
    period: "Open since June 2026",
    observations: [
      { date: "28 Jun", text: "Your phrase “the freedom runs out at 6pm” hints it may not be about Monday at all." },
    ],
    whyStored: "The two explanations call for very different Sunday-evening support, so Mori is holding both.",
  },
  {
    id: "q-paper",
    topic: "joy",
    status: "question",
    origin: "mori",
    content: "Does sketching on paper give you something the tablet doesn't? You've hinted at it, never quite said it.",
    sourceId: "src-0412",
    period: "Open since April 2026",
    observations: [
      { date: "17 May", text: "“The tablet sketches never feel finished” — said in passing, never followed up." },
    ],
    whyStored: "A small curiosity about a big joy. Low stakes; Mori will ask someday when it fits.",
  },
  {
    id: "q-dad",
    topic: "people",
    status: "question",
    origin: "mori",
    content: "You steer around the subject of your dad. Would you like Mori to leave it alone entirely, or hold it gently for someday?",
    sourceId: "src-0710",
    period: "Open since July 2026",
    observations: [
      { date: "18 Apr & 10 Jul", text: "Twice the subject came near and you changed direction. Mori followed your lead both times, and will keep doing so." },
    ],
    whyStored: "Stored as a question rather than an inference, because it's yours to define — you can also make it off-limits on the Teach page.",
  },
];

/* ------------------------------------------------------------------ */
/* Entries created by the centerpiece correction                       */
/* ------------------------------------------------------------------ */

export const CORRECTION_NEW_ENTRY: MemoryEntry = {
  id: "e-people-close",
  topic: "people",
  status: "stated",
  origin: "user",
  content: "Large group events drain you — but time alone with a close friend restores you.",
  detail: "Your correction, in your own words, replacing Mori's broader guess about “social interactions.”",
  sourceId: "src-now",
  period: "Corrected today",
  confidence: "high",
  freshness: "new",
  observations: [
    { date: "Today", text: "You corrected Mori's hypothesis directly — this entry is your words, not an inference." },
    { date: "6 May", text: "Re-read in this light: the canal walk with Sam left you “the least tired in weeks.” The evidence was there all along." },
    { date: "18 May & 14 Jun", text: "The draining events — offsite, birthday dinner, conference — were all large groups. The pattern was about size, not people." },
  ],
  whyStored: "A direct correction from you. It replaces a hypothesis and now shapes how Mori reads your social energy.",
};

export const CORRECTION_NEW_QUESTION: MemoryEntry = {
  id: "q-groups",
  topic: "draining",
  status: "question",
  origin: "mori",
  content: "What makes a gathering draining — the number of people, how well you know them, or how long it runs?",
  sourceId: "src-now",
  period: "Opened today, after your correction",
  freshness: "new",
  observations: [
    { date: "Today", text: "Your correction narrowed the pattern to large groups. Mori is now curious about where exactly the line sits." },
  ],
  whyStored: "Opened because of your correction — the refined question your feedback made possible.",
};

export const NOW_SOURCE: Source = {
  id: "src-now",
  title: "Today's conversation (this demo)",
  date: "Today",
  kind: "conversation",
};

/* ------------------------------------------------------------------ */
/* Short-term context (this session only)                              */
/* ------------------------------------------------------------------ */

export const SHORT_TERM: ShortTermItem[] = [
  { id: "st-1", text: "You mentioned a dull headache this afternoon.", noted: "Today, 2:14 pm" },
  { id: "st-2", text: "You're preparing for Thursday's presentation.", noted: "Today, 2:16 pm" },
  { id: "st-3", text: "You asked for a “light” conversation day today.", noted: "Today, 2:17 pm" },
];

/* ------------------------------------------------------------------ */
/* Default preferences (Teach Mori)                                    */
/* ------------------------------------------------------------------ */

export const DEFAULT_PREFS: Prefs = {
  address: "Jamie",
  directness: 40,
  length: "balanced",
  questionsVsSummaries: 55,
  channel: "text",
  humor: "light",
  offLimits: ["Weight & body talk"],
  whenLow: "listen",
  notifFreq: "few",
  quietStart: "21:30",
  quietEnd: "08:00",
  appearance: "ember",
  voice: "warm",
  room: "city",
};
