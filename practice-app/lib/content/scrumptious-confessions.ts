// Scrumptious Confessions membership (specs/scrumptious-confessions-membership.md).
// Server only: read by /api/confessions after it has checked access, so dates and
// audio paths never reach anyone who hasn't paid. One line per story or card.
// publish_on = the UK day it opens. Audio: AAC with faststart, unguessable file name.
export type ConfessionStory = { id: string; publish_on: string; title: string; line: string; audio: string };
export type ConfessionCard = { id: string; publish_on: string; prompt: string };

export const CONFESSION_STORIES: ConfessionStory[] = [
  // Recorded 17 Nov 2026 from the new-direction scripts (confessions that teach).
  { id: "tolerated-touch", publish_on: "2026-11-23", title: "The touch you tolerate", line: "The one about the touch you just put up with, and what it teaches your body.", audio: "/scrumptious-confessions/audio/confession-2026-11-23-589d6e26.m4a" },
  { id: "no-is-complete", publish_on: "2026-11-30", title: "No is a complete sentence", line: "The one about what happens in your body when you hear no.", audio: "/scrumptious-confessions/audio/confession-2026-11-30-dd4e2afd.m4a" },
  // 23 Nov 2026 (Juliette): "Tilt your beard" is a Smut Story, not a confession. It now lives in the Library's Smut Stories.
  // Recorded 23 Nov 2026 (her own twist on the vigilance centre). Title, line and card approved by Juliette 23 Nov.
  { id: "table-by-the-wall", publish_on: "2026-12-07", title: "The table by the wall", line: "The one about a restaurant in Edinburgh, and why her body wants the wall behind her.", audio: "/scrumptious-confessions/audio/confession-2026-12-07-b7e43f15.m4a" },
  // Recorded 14 Dec 2026 ("14 dec.m4a"). Put live on Juliette's yes in chat, 14 Dec. Title and line from the Confessions notes page (number 10).
  { id: "do-that-over", publish_on: "2026-12-14", title: "Can we do that over?", line: "The one about the four words that saved an evening.", audio: "/scrumptious-confessions/audio/confession-2026-12-14-2a5ee502.m4a" },
  // Recorded 14 Dec 2026 ("21 dec.m4a"). Put live on Juliette's yes in chat, 28 Dec. Title and line from the Confessions notes page (number 6).
  { id: "how-big-is-too-big", publish_on: "2026-12-28", title: "How big is too big?", line: "The one where two men asked me the same thing, from opposite ends.", audio: "/scrumptious-confessions/audio/confession-2026-12-28-26fb3c76.m4a" },
  // Recorded 29 Dec 2026 ("Dont yuck my yum.m4a"). Title and line from the Confessions notes page (number 15). Put live on Juliette's yes, 29 Dec.
  { id: "dont-yuck-my-yum", publish_on: "2027-01-04", title: "Don't yuck my yum", line: "The one about why we're ashamed of what turns us on.", audio: "/scrumptious-confessions/audio/confession-2027-01-04-40e43de0.m4a" },
];

export const CONFESSION_CARDS: ConfessionCard[] = [
  { id: "body-said-yes", publish_on: "2026-11-02", prompt: "Tell me the last time your body said yes before your head got involved." },
  // Juliette's new cards for the membership (17 Nov 2026), paired with that week's confession. 20 Nov 2026 (her daily
  // rhythm: Mon confession, Tue card, Wed poem, Thu answers, Fri meditation, Sat card, Sun Touch Base): Tuesdays and Saturdays.
  { id: "touch-you-put-up-with", publish_on: "2026-11-24", prompt: "Tell me a kind of touch you put up with, and what you'd rather have instead." },
  { id: "no-never-said", publish_on: "2026-12-01", prompt: "Tell me about a no you never said out loud." },
  { id: "safest-in-a-room", publish_on: "2026-12-08", prompt: "Tell me where you feel safest in a busy room." }, // goes with The table by the wall (approved 23 Nov)
  { id: "truly-met", publish_on: "2026-12-15", prompt: "Tell me the last time you felt truly met." }, // goes with Can we do that over? (her plan for 14 Dec, named in the recording)
  { id: "wish-someone-told-you", publish_on: "2026-12-29", prompt: "Tell me what you wish someone had told you about touch when you were younger." }, // goes with How big is too big? (ticked on the notes page, 28 Dec)
  { id: "would-surprise-them", publish_on: "2027-01-05", prompt: "Tell me something that turns you on that would surprise the people who know you." }, // goes with Don't yuck my yum (named in the recording)
  // Second card (Juliette 17 Nov: "maybe 2 different cards"): Tuesday's echoes the confession, Saturday's moves them on.
  { id: "safe-enough", publish_on: "2026-11-28", prompt: "Tell me what makes you feel safe enough to be touched." },
  { id: "need-to-hear", publish_on: "2026-12-05", prompt: "Tell me what you need to hear before you can say yes." },
  { id: "fifteen-perfect", publish_on: "2026-12-12", prompt: "Tell me what fifteen minutes of perfect touch would look like for you." },
  { id: "received-as-you-are", publish_on: "2027-01-02", prompt: "Tell me what it would feel like to be received exactly as you are." },
];
