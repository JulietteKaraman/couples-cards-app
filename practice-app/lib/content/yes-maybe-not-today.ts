// YES, MAYBE, NOT TODAY. specs/yes-maybe-not-today.md (24 Dec 2026).
// Juliette's own words, her colour key and the comparison rules live here and nowhere else,
// so the page, the share link and the monthly report all read the same thing.
// The touches themselves are in yes-maybe-not-today-touches.json (the report script reads that file too).

import touchData from "./yes-maybe-not-today-touches.json";

// ---- Kit ------------------------------------------------------------------------------
// Kit tag 27817129 and sequence 3028702 (24 Dec 2026), wired in app/api/kit-signup/route.ts.
// Nothing has been created in Kit. The real id goes in app/api/kit-signup/route.ts
// (YMNT_KIT_TAG_ID) once she says yes; until then sign-ups only get the plain "app signup" tag.
export const YMNT_FREEBIE = "yes-maybe-not-today" as const;

// ---- Paths and links ------------------------------------------------------------------
export const YMNT_PATH = "/practice/yes-maybe-not-today";
export const TOUCH_MAP_URL = "https://feelfullyyou.com/touch-map";
// The app's existing 31 Touch Points door, the same one the other practices send people to
// (app/practice/the-full-stop, between-touches, BitePage). Price from brain/canon.md.
export const THIRTY_ONE_URL = "https://feelfullyyou.com/31-touch-points";
export const THIRTY_ONE_PRICE = "£27";
export const THIRTY_ONE_DECK = "31-touch-points"; // the collection slug the app checks for ownership
// Juliette, 24 Dec 2026: 31 Touch Points is for couples. "If they are single the way in is ONE TOUCH."
// One Touch: £97, seven days of guided touch on your own (feelfullyyou.com/one-touch, brain/canon.md).
export const ONE_TOUCH_URL = "https://feelfullyyou.com/one-touch";
export const ONE_TOUCH_PRICE = "£97";
export const ONE_TOUCH_DECK = "one-touch";
export type With = "solo" | "couple";
export const WITH = [
  { id: "solo", label: "On my own" },
  { id: "couple", label: "With a partner" },
] as const;

// ---- The colour key (R5) --------------------------------------------------------------
export type Colour = "green" | "orange" | "red" | "blue" | "black";
export type Side = "giving" | "receiving";

export const COLOURS: { id: Colour; name: string; label: string; hex: string; ink: string }[] = [
  { id: "green", name: "Green", label: "You may", hex: "#3F9B63", ink: "#06150c" },
  { id: "orange", name: "Orange", label: "Ask me first", hex: "#E58A2B", ink: "#1f1200" },
  { id: "red", name: "Red", label: "Not today", hex: "#D1432F", ink: "#ffffff" },
  { id: "blue", name: "Blue", label: "I'd like to try", hex: "#D8DFE1", ink: "#0d1a1c" },
  { id: "black", name: "Black", label: "You may not", hex: "#000000", ink: "#ffffff" },
];
export const COLOUR_BY_ID = Object.fromEntries(COLOURS.map((c) => [c.id, c])) as Record<Colour, (typeof COLOURS)[number]>;
export const BLACK_NOTE = "a limit, always, until I say otherwise";
export const RED_VS_BLACK = "Not today is about today. You may not is always.";

// ---- The touches (R7) -----------------------------------------------------------------
export type Touch = { id: string; text: string };
export type Section = { id: string; name: string; touches: Touch[] };
export const SECTIONS: Section[] = touchData.sections;
export const KINKY_ID = "kinky";
export const ALL_TOUCHES: Touch[] = SECTIONS.flatMap((s) => s.touches);
export const TOUCH_TEXT: Record<string, string> = Object.fromEntries(ALL_TOUCHES.map((t) => [t.id, t.text]));
export const TOUCH_IDS = new Set(ALL_TOUCHES.map((t) => t.id));
export const KINKY_IDS = SECTIONS.find((s) => s.id === KINKY_ID)!.touches.map((t) => t.id);

export type Answers = Record<string, Partial<Record<Side, Colour>>>;

// ---- Words ----------------------------------------------------------------------------
export const COPY = {
  title: "You May, You May Not",
  tagline: "Know your yes and your no in 15 minutes, so they stop having to guess.",
  // What "you may" means, from her book (Where Did the Touch Go?, "Two words" and "Nobody asked me"). Never invent to it.
  youMayTitle: "What \"you may\" means",
  youMay: [
    "Before Alex touches me, I say two words: \"You may.\" Every single time, years in, with a man I trust completely.",
    "A surprise leaves your body no time to agree. The hand arrives first, your yes arrives second, and the flinch happens in between.",
    "When your yes comes first, your body collects one more piece of evidence that being reached for can end in being met. That is how a nervous system changes its mind.",
    "This list is where you find your own you may, and your own you may not.",
  ],
  what: "Mark how each touch feels today, for giving and for receiving. About 15 minutes, and everything you mark is saved on this phone.",
  today: "For today: your answers can change, and that's the point",
  glimpseBefore: "This is a glimpse of what ",
  glimpseLink: "The Touch Map",
  glimpseAfter: " does.",
  counted: "We count answers anonymously, to learn what people want. Your name is never attached.",
  iamLabel: "I am (you can leave this)",
  noStorage: "Your answers will not be saved on this phone in this browser. They stay while this page is open.",
  badLink: "This link didn't open. Ask them to send it again.",
  skipKinky: "Skip this section",
  skippedKinky: "You skipped this section. Those touches stay blank.",
  openKinky: "Open it again",
  dyad: "Sit facing each other. Take one touch at a time. Tell me what happened inside you when you read it.",
  dyadFrom: "Where Did the Touch Go?, Chapter 9",
  guarantee: "Do 21 of the 31 days. If it wasn't for you, ask for your money back between day 31 and day 60.",
  offerLine: "A month of small touch dates for the two of you. One short audio a day, starting at three minutes, on your phone.",
  oneTouchLine: "Seven days of guided touch, just you. Your own hands, your own body, your own pace.",
  oneTouchGuarantee: "Not for you? Email me within 2 days of starting and I'll refund 90% of what you paid.",
  withLabel: "Right now I'm doing this",
  withAsk: "Are you doing this on your own, or with a partner?",
  touchMapQuiet: "When you want your whole body mapped, that's The Touch Map.",
  ownerLine: "You already have 31 Touch Points.",
  ownerLineSolo: "You already have One Touch.",
  shareExplain: "The link carries your answers inside it, after the # sign, so they never reach a server. Send it yourself, to one person.",
  partnerBanner: "They sent you their answers. Fill in yours first, from a fresh list. You see how you meet when you have finished.",
  backExplain: "Send your answers back, so they can see how you meet too.",
  noOwnYet: "Fill in your own list first, then open this link again.",
};

export const IAM = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
  { id: "non-binary", label: "Non-binary" },
] as const;
export type Iam = (typeof IAM)[number]["id"];

// ---- Map groups (R12) -----------------------------------------------------------------
export const MAP_ORDER: Colour[] = ["green", "blue", "orange", "red", "black"];
export const MAP_HEADING: Record<Colour, string> = {
  green: "You may",
  blue: "I'd like to try",
  orange: "Ask me first",
  red: "Not today",
  black: "You may not",
};

export type MapRow = { touchId: string; text: string; sides: string };
export function buildMap(a: Answers): Record<Colour, MapRow[]> {
  const out: Record<Colour, MapRow[]> = { green: [], blue: [], orange: [], red: [], black: [] };
  for (const t of ALL_TOUCHES) {
    const v = a[t.id];
    if (!v) continue;
    for (const c of MAP_ORDER) {
      const g = v.giving === c;
      const r = v.receiving === c;
      if (!g && !r) continue;
      out[c].push({ touchId: t.id, text: t.text, sides: g && r ? "Giving and receiving" : g ? "Giving" : "Receiving" });
    }
  }
  return out;
}

// ---- The share link (R13): answers live after the # and never reach a server ------------
const CODE: Record<Colour, string> = { green: "g", orange: "o", red: "r", blue: "b", black: "k" };
const FROM_CODE: Record<string, Colour> = { g: "green", o: "orange", r: "red", b: "blue", k: "black" };

/** Two characters per touch (giving, receiving), "-" for blank, in the order of the list above. */
export function encodeAnswers(a: Answers): string {
  return ALL_TOUCHES.map((t) => {
    const v = a[t.id] ?? {};
    return (v.giving ? CODE[v.giving] : "-") + (v.receiving ? CODE[v.receiving] : "-");
  }).join("");
}
export function decodeAnswers(code: string): Answers | null {
  if (code.length !== ALL_TOUCHES.length * 2 || !/^[gorbk-]+$/.test(code)) return null;
  const a: Answers = {};
  ALL_TOUCHES.forEach((t, i) => {
    const g = FROM_CODE[code[i * 2]];
    const r = FROM_CODE[code[i * 2 + 1]];
    if (g || r) a[t.id] = { ...(g ? { giving: g } : {}), ...(r ? { receiving: r } : {}) };
  });
  return a;
}
export type LinkKind = "share" | "back";
export function makeHash(a: Answers, kind: LinkKind): string {
  return `#ymnt=1.${encodeAnswers(a)}${kind === "back" ? ".back" : ""}`;
}
/** null = no link at all; "bad" = a link that did not open (E13). */
export function parseHash(hash: string): { kind: LinkKind; theirs: Answers } | "bad" | null {
  if (!hash || !hash.includes("ymnt")) return null;
  const m = /^#ymnt=1\.([^.]+)(\.back)?$/.exec(hash);
  if (!m) return "bad";
  const theirs = decodeAnswers(m[1]);
  if (!theirs) return "bad";
  return { kind: m[2] ? "back" : "share", theirs };
}

// ---- The comparison (R14) ---------------------------------------------------------------
export type Verdict = "Yes, both of you" | "Leave this one" | "Not today" | "Talk about it";
export const VERDICT_ORDER: Verdict[] = ["Yes, both of you", "Talk about it", "Not today", "Leave this one"];

const isYes = (c: Colour) => c === "green" || c === "blue";

/** One pair: one person's Giving against the other's Receiving. A blank on either side shows nothing. */
export function verdict(giver: Colour | undefined, receiver: Colour | undefined): Verdict | null {
  if (!giver || !receiver) return null;
  if (isYes(giver) && isYes(receiver)) return "Yes, both of you";
  if (giver === "black" || receiver === "black") return "Leave this one";
  if (giver === "red" || receiver === "red") return "Not today";
  return "Talk about it";
}

export type CompareRow = { touchId: string; text: string; direction: "I give, they receive" | "They give, I receive" };
export function compare(mine: Answers, theirs: Answers): Record<Verdict, CompareRow[]> {
  const out: Record<Verdict, CompareRow[]> = { "Yes, both of you": [], "Talk about it": [], "Not today": [], "Leave this one": [] };
  for (const t of ALL_TOUCHES) {
    const a = verdict(mine[t.id]?.giving, theirs[t.id]?.receiving);
    if (a) out[a].push({ touchId: t.id, text: t.text, direction: "I give, they receive" });
    const b = verdict(theirs[t.id]?.giving, mine[t.id]?.receiving);
    if (b) out[b].push({ touchId: t.id, text: t.text, direction: "They give, I receive" });
  }
  return out;
}

export function answeredCount(a: Answers): number {
  let n = 0;
  for (const v of Object.values(a)) { if (v.giving) n++; if (v.receiving) n++; }
  return n;
}
