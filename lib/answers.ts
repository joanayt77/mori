import type { AppState, MoriAnswer, AckPayload } from "./types";

/* ------------------------------------------------------------------ */
/* Suggested prompts                                                   */
/* ------------------------------------------------------------------ */

export interface Prompt {
  id: string;
  label: string;
  /** shown only after the centerpiece correction */
  postCorrectionOnly?: boolean;
}

export const PROMPTS: Prompt[] = [
  { id: "learned", label: "What have you learned about me?" },
  { id: "stress", label: "What helps when I'm stressed?" },
  { id: "unsure", label: "What are you still unsure about?" },
  { id: "social", label: "Why do you think social things drain me?" },
  { id: "wrong", label: "What have you gotten wrong about me?" },
  { id: "sleep", label: "What do you know about my sleep?" },
  { id: "changed", label: "What changed after my correction?", postCorrectionOnly: true },
];

export const BLOCK_TITLES: Record<string, string> = {
  noticed: "What I've noticed",
  evidence: "What evidence supports it",
  uncertain: "What I'm uncertain about",
  alternative: "What alternative explanation may exist",
  next: "What we could observe next",
};

/* ------------------------------------------------------------------ */
/* Answer builders — everything cites archive entries by id            */
/* ------------------------------------------------------------------ */

const has = (s: AppState, id: string) => s.entries.some((e) => e.id === id && !e.hidden);

export function buildAnswer(promptId: string, s: AppState): MoriAnswer {
  switch (promptId) {
    case "learned":
      return answerLearned(s);
    case "stress":
      return answerStress(s);
    case "unsure":
      return answerUnsure(s);
    case "social":
      return answerSocial(s);
    case "wrong":
      return answerWrong(s);
    case "sleep":
      return answerSleep(s);
    case "changed":
      return answerChanged(s);
    default:
      return fallbackAnswer(s);
  }
}

function answerLearned(s: AppState): MoriAnswer {
  const corrected = s.socialCorrected;
  return {
    lead: "Here's an honest map of what I currently believe about you — with what you told me kept clearly apart from what I've merely guessed.",
    blocks: [
      {
        key: "noticed",
        points: [
          ...(has(s, "e-walk")
            ? [{
                text: "A short walk after lunch reliably steadies you on rough days. You confirmed this one yourself in May.",
                refs: ["e-walk"],
              }]
            : []),
          ...(has(s, "e-stress-unclear")
            ? [{
                text: "It's unclear expectations — not workload — that stress you. Your words: “I don't mind hard weeks, I mind guessing what's wanted.”",
                refs: ["e-stress-unclear"],
              }]
            : []),
          ...(has(s, "e-sleep-6h")
            ? [{
                text: "Short nights (under about 6½ hours) almost always come before heavy mornings.",
                refs: ["e-sleep-6h"],
              }]
            : []),
          ...(has(s, "e-support-listen")
            ? [{
                text: "When you're upset you want to be heard first; solutions only if you ask. I learned this the hard way in April.",
                refs: ["e-support-listen"],
              }]
            : []),
          ...(corrected && has(s, "e-people-close")
            ? [{
                text: "And — newly corrected by you — it's large group events that drain you, while time alone with a close friend actually restores you.",
                refs: ["e-people-close", "e-drain-social"],
              }]
            : !corrected && has(s, "e-drain-social")
              ? [{
                  text: "I also hold a more tentative guess: social interactions seem to drain you. I want to flag that this is my inference, not something you've said — and I could be reading it wrong.",
                  refs: ["e-drain-social"],
                  entryId: "e-drain-social",
                }]
              : []),
        ],
      },
      {
        key: "evidence",
        points: [
          {
            text: "The walk pattern rests on three separate occasions across ten weeks, including one you confirmed in your own words.",
            refs: ["e-walk"],
          },
          {
            text: "The sleep–mood link held on 9 of 10 heavy mornings between April and June; you looked at the pattern and said “that tracks completely.”",
            refs: ["e-sleep-6h"],
          },
          ...(!corrected && has(s, "e-drain-social")
            ? [{
                text: "The social-energy guess rests on only three events — the offsite, your cousin's birthday dinner, and the conference. Three is thin, which is why it's marked medium confidence.",
                refs: ["e-drain-social"],
              }]
            : []),
        ],
      },
      {
        key: "uncertain",
        points: [
          ...(!corrected && has(s, "e-drain-social")
            ? [{
                text: "I'm least sure about the social-energy hypothesis. If it's off, please correct me — that genuinely improves the map.",
                refs: ["e-drain-social"],
                entryId: "e-drain-social",
              }]
            : []),
          ...(has(s, "e-joy-small")
            ? [{
                text: "I'm also unsure whether small finished tasks really lift you more than big-project progress — two data points so far.",
                refs: ["e-joy-small"],
                entryId: "e-joy-small",
              }]
            : []),
          ...(has(s, "e-stress-email")
            ? [{
                text: "The morning-email idea is barely more than a hunch (low confidence, still observing).",
                refs: ["e-stress-email"],
                entryId: "e-stress-email",
              }]
            : []),
        ],
      },
      {
        key: "alternative",
        points: [
          ...(!corrected && has(s, "e-drain-social")
            ? [{
                text: "For the social-energy guess in particular: all three draining events were large groups. It might not be “people” at all — it could be crowd size, duration, or being on show. Your walks with Sam point the other way entirely.",
                refs: ["e-drain-social", "e-people-sam"],
              }]
            : [{
                text: "For the Sunday dread: it may not be about Monday at all — your phrase “the freedom runs out at 6pm” suggests it could be about losing unstructured time.",
                refs: ["e-stress-sunday", "q-sunday"],
              }]),
        ],
      },
      {
        key: "next",
        points: [
          ...(!corrected
            ? [{
                text: "Next time a social plan comes up, I'd like to note its size and how you feel after — that would tell us whether my guess survives.",
                refs: ["e-drain-social"],
              }]
            : [{
                text: "After your correction, I'd like to notice where the line sits: how big does a gathering get before it starts to cost you?",
                refs: ["q-groups"],
              }]),
          {
            text: "I'd also love to learn what makes the lunch walk work — movement, daylight, or just the break. Winter will want an answer.",
            refs: ["q-walk"],
          },
        ],
      },
    ],
    footnote:
      "Every claim above links to its card in your Atlas, where you can see the evidence and correct, confirm, or delete it.",
  };
}

function answerStress(s: AppState): MoriAnswer {
  return {
    lead: "When a day goes sideways, here's what your own history says helps — ranked by how sure I am.",
    blocks: [
      {
        key: "noticed",
        points: [
          { text: "The most reliable steadier on record: a short walk after lunch. You confirmed it, and it has held three times.", refs: ["e-walk"] },
          { text: "Being heard before being helped. When you're upset, advice too early makes things worse, not better.", refs: ["e-support-listen"] },
          ...(s.socialCorrected && has(s, "e-people-close")
            ? [{ text: "Since your correction: quiet time with one close person — a walk with Sam, a call with Lena — belongs on this list too.", refs: ["e-people-close", "e-people-lena"] }]
            : [{ text: "Calling your sister Lena — she's “the one person you don't rehearse for.”", refs: ["e-people-lena"] }]),
        ],
      },
      {
        key: "evidence",
        points: [
          { text: "The walk: rated a rough afternoon 2 → 4 after twenty minutes outside (29 Apr), confirmed by you (6 May), and it even helped mid-conference (14 Jun).", refs: ["e-walk"] },
          { text: "The listen-first rule came from a real failure: my suggestions mid-vent in April landed badly, and you told me what to do instead.", refs: ["e-support-listen"] },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "Desk-tidying before work might help you settle, but it's a medium-confidence guess from two mornings.", refs: ["e-restore-tidy"], entryId: "e-restore-tidy" },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "It's possible the walk works mostly through daylight or simply the break — in which case other breaks might work just as well. I don't know yet.", refs: ["q-walk"] },
        ],
      },
      {
        key: "next",
        points: [
          { text: "On the next stressful day, we could try the walk and note whether an indoor break works as well — that would separate the ingredients.", refs: ["q-walk", "e-walk"] },
        ],
      },
    ],
  };
}

function answerUnsure(s: AppState): MoriAnswer {
  const hyps = s.entries.filter((e) => e.status === "hypothesis" && !e.hidden);
  const qs = s.entries.filter((e) => e.status === "question" && !e.hidden);
  return {
    lead: `Plenty. Right now I hold ${hyps.length} unproven ${hyps.length === 1 ? "hypothesis" : "hypotheses"} and ${qs.length} open questions — here are the ones I'd most like your eyes on.`,
    blocks: [
      {
        key: "noticed",
        points: hyps.slice(0, 4).map((h) => ({
          text: `${h.content} (${h.confidence} confidence)`,
          refs: [h.id],
          entryId: h.id,
        })),
      },
      {
        key: "evidence",
        points: [
          {
            text: "Each of these rests on just two or three observations — you can open any card to see exactly which moments I'm leaning on.",
            refs: hyps.slice(0, 4).map((h) => h.id),
          },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "By definition, all of it. These are guesses I've chosen to show you rather than quietly act on.", refs: [] },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "Every one of these has at least one rival explanation — that's exactly why they live in “Current hypotheses” and not “Confirmed patterns.”", refs: [] },
        ],
      },
      {
        key: "next",
        points: qs.slice(0, 3).map((q) => ({ text: q.content, refs: [q.id] })),
      },
    ],
    footnote: "Confirming or correcting any of these takes one tap on its card.",
  };
}

function answerSocial(s: AppState): MoriAnswer {
  if (s.socialCorrected) {
    return {
      lead: "I used to think that — until you corrected me. Here's the honest before-and-after.",
      blocks: [
        {
          key: "noticed",
          points: [
            { text: "My old guess was “social interactions seem to drain you.” You showed me the real shape: large group events drain you, but time alone with a close friend restores you.", refs: ["e-drain-social", "e-people-close"] },
          ],
        },
        {
          key: "evidence",
          points: [
            { text: "Re-read with your correction, the evidence agrees: every draining event was a big group (offsite, twenty-person dinner, conference), and your one-on-one time — the canal walk with Sam — left you lighter, not tired.", refs: ["e-people-close", "e-people-sam"] },
          ],
        },
        {
          key: "uncertain",
          points: [
            { text: "I don't yet know where the line is — how big, how long, or how unfamiliar a gathering must be before it costs you.", refs: ["q-groups"] },
          ],
        },
        {
          key: "alternative",
          points: [
            { text: "It may also matter whether you're “on show” — the offsite and conference both had a performance element. I'm holding that possibility alongside group size.", refs: ["q-groups"] },
          ],
        },
        {
          key: "next",
          points: [
            { text: "After your next few gatherings, I'll gently ask about size and how you felt after — and we'll find the line together.", refs: ["q-groups"] },
          ],
        },
      ],
    };
  }
  return {
    lead: "That's my inference, not your statement — so let me show you exactly what it stands on, and where it might be wrong.",
    blocks: [
      {
        key: "noticed",
        points: [
          { text: "Across May and June, social events were followed by depleted days often enough that I formed the hypothesis: social interactions seem to drain you. Medium confidence.", refs: ["e-drain-social"], entryId: "e-drain-social" },
        ],
      },
      {
        key: "evidence",
        points: [
          { text: "18 May — after the team offsite you said you felt “completely wrung out.”", refs: ["e-drain-social"] },
          { text: "31 May — you cancelled plans the day after your cousin's birthday dinner (about twenty people).", refs: ["e-drain-social"] },
          { text: "14 Jun — after the conference you said you needed “a silent day.”", refs: ["e-drain-social"] },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "Three events is thin evidence, and I notice they have something else in common besides being social. I'd rather you check me than trust me here.", refs: ["e-drain-social"], entryId: "e-drain-social" },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "All three were large groups. Meanwhile, your walk with Sam on 6 May left you “the least tired in weeks.” So the real pattern might be about group size — not people at all.", refs: ["e-drain-social", "e-people-sam"] },
        ],
      },
      {
        key: "next",
        points: [
          { text: "If you know the answer already, correct me right here — I'll update the whole map. Otherwise, next social plan, we note the size and how you feel after.", refs: ["e-drain-social"], entryId: "e-drain-social" },
        ],
      },
    ],
    footnote: "This is the hypothesis I'm least sure of. Correcting it is genuinely useful, not rude.",
  };
}

function answerWrong(s: AppState): MoriAnswer {
  const points = [
    {
      text: "In May I believed you disliked your job. You corrected me: you love the work — it's the constant context-switching that wears you down. That correction changed the questions I ask about your workdays.",
      refs: ["e-corr-job"],
    },
    ...(s.socialCorrected
      ? [{
          text: "And today you corrected my guess that social interactions drain you — it's large groups that drain you, while time with a close friend restores you.",
          refs: ["e-drain-social", "e-people-close"],
        }]
      : []),
    {
      text: "Smaller misfire, April: I offered solutions while you were venting. You told me to listen first. That's now my most important rule for hard moments.",
      refs: ["e-support-listen"],
    },
  ];
  return {
    lead: "I keep my mistakes on the record on purpose — here's what you've had to correct so far.",
    blocks: [
      { key: "noticed", points },
      {
        key: "evidence",
        points: [
          { text: "Every corrected belief keeps both versions visible: my old guess, your words, and the date you set me straight. Nothing gets quietly rewritten.", refs: ["e-corr-job"] },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "There are almost certainly wrong beliefs I haven't caught yet — most likely among my current hypotheses, which is why they're labeled so loudly.", refs: [] },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "A pattern in my errors: I over-generalize from mood data (“bad days at work” → “dislikes job”). Worth remembering when you read my other guesses.", refs: ["e-corr-job"] },
        ],
      },
      {
        key: "next",
        points: [
          { text: "If any current hypothesis smells wrong to you, that's the next mistake waiting to be caught.", refs: ["e-joy-small", "e-stress-email"] },
        ],
      },
    ],
  };
}

function answerSleep(s: AppState): MoriAnswer {
  return {
    lead: "Sleep is one of the better-mapped regions of your Atlas — one confirmed pattern, one fact from you, one guess.",
    blocks: [
      {
        key: "noticed",
        points: [
          { text: "Confirmed: nights under about 6½ hours reliably precede low-mood mornings — 9 of 10 heavy mornings followed a short night.", refs: ["e-sleep-6h"] },
          { text: "From you, day one: you're a night owl by nature, and your schedule isn't.", refs: ["e-sleep-owl"] },
        ],
      },
      {
        key: "evidence",
        points: [
          { text: "The 6½-hour pattern comes from ten weeks of morning check-ins; you reviewed it yourself on 28 June and said “yeah, that tracks completely.”", refs: ["e-sleep-6h"] },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "My guess that fiction before bed beats scrolling rests on two nights. It could easily be coincidence.", refs: ["e-sleep-fiction"], entryId: "e-sleep-fiction" },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "The short-night → heavy-morning link might partly run the other way: harder days may cause worse nights. The pattern is real; the arrow is less certain.", refs: ["e-sleep-6h"] },
        ],
      },
      {
        key: "next",
        points: [
          { text: "A week of noting “book or phone?” at bedtime would settle the fiction hypothesis for good.", refs: ["e-sleep-fiction"] },
        ],
      },
    ],
  };
}

function answerChanged(s: AppState): MoriAnswer {
  return {
    lead: "Your correction rippled through the whole map. Here's the full accounting.",
    blocks: [
      {
        key: "noticed",
        points: [
          { text: "The hypothesis “social interactions seem to drain you” moved to Corrected & rejected — with my old guess and your words kept side by side.", refs: ["e-drain-social"] },
          { text: "A new entry, in your words, now lives under People & social contexts: large group events drain you; time alone with a close friend restores you.", refs: ["e-people-close"] },
        ],
      },
      {
        key: "evidence",
        points: [
          { text: "Old evidence, re-read: the offsite, the birthday dinner, and the conference were all large groups — and the walk with Sam was restorative all along.", refs: ["e-people-close", "e-people-sam"] },
        ],
      },
      {
        key: "uncertain",
        points: [
          { text: "Where the line sits — group size, familiarity, duration — is now an open question rather than an assumption.", refs: ["q-groups"] },
        ],
      },
      {
        key: "alternative",
        points: [
          { text: "I'm also keeping the “being on show” possibility alive: the two work events both had a performance element.", refs: ["q-groups"] },
        ],
      },
      {
        key: "next",
        points: [
          { text: "My future questions changed too. Before: “A party Friday — want help planning recovery time after?” Now: “Friday — big crowd, or a few close people? That seems to change everything for you.”", refs: ["q-groups"] },
        ],
      },
    ],
  };
}

function fallbackAnswer(s: AppState): MoriAnswer {
  return {
    lead: "In this demo I can only answer from your archive, so I'll be honest: I don't have a grounded answer to that. Here's what I can speak to instead.",
    blocks: [
      {
        key: "noticed",
        points: [
          { text: "Try one of the suggested questions below — each one draws only on entries you can inspect in your Atlas.", refs: [] },
        ],
      },
      {
        key: "next",
        points: [
          { text: s.socialCorrected
              ? "You've already done the correction — “What changed after my correction?” shows the full ripple."
              : "The most interesting path: ask “What have you learned about me?” and check my evidence on the social-energy guess.",
            refs: [] },
        ],
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Acknowledgement payloads                                            */
/* ------------------------------------------------------------------ */

export function buildCorrectionAck(userText: string): AckPayload {
  return {
    ackText:
      `Thank you — that correction matters, and it fits the evidence better than my guess did. I over-generalized: I saw three draining events and read them as “social interactions,” when all three were large groups. And I missed what was right in front of me — your walk with Sam left you lighter, not tired. I've updated your Atlas, and I've kept my mistake on the record so it can't quietly come back.`,
    changes: [
      {
        label: "Moved to Corrected & rejected",
        text: "“Social interactions seem to drain you” — my old guess now sits beside your words, marked Corrected.",
        refs: ["e-drain-social"],
      },
      {
        label: "New entry · You told me",
        text: "“Large group events drain you — but time alone with a close friend restores you.” Stored as your statement, high confidence.",
        refs: ["e-people-close"],
      },
      {
        label: "New open question",
        text: "What makes a gathering draining — the number of people, how well you know them, or how long it runs?",
        refs: ["q-groups"],
      },
      {
        label: "Behavior change",
        text: "On low-energy days I'll no longer only suggest solitude — a quiet walk with Sam is now on the table.",
      },
    ],
    askDifferently: {
      before: "“You have a party on Friday — want help planning recovery time afterwards?”",
      now: "“Friday's party — big crowd, or a few close people? That seems to change everything for you.”",
    },
  };
}

export function buildGenericAck(original: string, userText: string, entryId: string): AckPayload {
  return {
    ackText: `Got it — I've replaced my version with yours. My note said “${original}” — that's now marked Corrected, and your words are what I'll rely on from here.`,
    changes: [
      { label: "Moved to Corrected & rejected", text: `Old version kept visible next to your correction, dated today.`, refs: [entryId] },
      { label: "Behavior change", text: "Anything I was doing based on the old version stops now; I'll check with you before forming a replacement guess." },
    ],
  };
}
