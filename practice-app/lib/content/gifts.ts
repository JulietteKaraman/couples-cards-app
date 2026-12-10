// ONE GIFT PAGE, many doors (10 Dec 2026, Juliette). Each entry = one link:
// app.feelfullyyou.com/practice/gift/<slug>. Same offer for every gift: first month of Scrumptious Confessions
// free, then £55 a month for life (Stripe code SCRUMPTIOUS55). Each gift has its own Kit tag, and the
// checkout carries ?from=<slug> into the Stripe metadata ("source"), so you can see where everyone came from.
// To add a summit: make a Kit tag, add one line here, push.
export type Gift = { kicker: string; because: string; tagId: number };

export const GIFTS: Record<string, Gift> = {
  "reclaim-you": { kicker: "Your gift from Reclaim You", because: "because you came from Reclaim You", tagId: 27196945 },
  "confidence-global": { kicker: "Your gift from Confidence Global", because: "because you were in the room at Confidence Global", tagId: 27197520 },
  friends: { kicker: "A gift from me to you", because: "as my gift to you", tagId: 27197516 },
};

export function giftFor(slug: string): Gift {
  return GIFTS[slug] ?? GIFTS.friends;
}
