"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { thirtyOneTouchPoints } from "@/lib/content/31-touch-points";
import { theUnspokenDistance } from "@/lib/content/the-unspoken-distance";
import { whenSheGoesQuiet } from "@/lib/content/when-she-goes-quiet";
import { betweenTouches } from "@/lib/content/between-touches";
import { theSacredNo } from "@/lib/content/the-sacred-no";
import { oneTouch } from "@/lib/content/one-touch";
import { touchMap } from "@/lib/content/touch-map";
import { dayOf } from "@/lib/content/31-touch-points-drip";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabaseBrowser } from "@/lib/supabase/client";
import { readPhoneBites, type PhoneBite } from "@/lib/bites-on-phone";
import { AppHomeScreen } from "@/components/AppHomeScreen";
import { getCompletedSlugs } from "@/lib/entitlements/progress";
import { COLLECTION_DECK_TYPES, PURCHASE_URLS, FREE_DECK_TYPES, MEMBERSHIP_UNLOCKS, membershipMonth, type MembershipUnlock } from "@/lib/entitlements/config";

// ===========================================================================
// THE HOME, rebuilt dark 24 Oct 2026 (specs/feel-fully-you-app-home.md).
// Juliette: "I love the way that the cards look, so I want to carry this on
// into the other app too." 31 Touch Points leads, because it is where she
// sends almost everyone. The order is: Today (if you own something) or the
// featured 31 Touch Points, then Start free, then Yours, then More ways in.
// 24 Nov 2026 (Juliette, from Viv's test): NEW ORDER. Check-in, then Today and Yours, then Free, then More ways in
// (31 Touch Points with day one free). Nothing leads with a sale any more.
//
// Everything the old shelf did still happens here: the same purchase URLs,
// the 31 Days Closer pin under 31 Touch Points, interest tracking on tiles
// for things you do not own, and the free
// guide routing through sign in. History of each decision is in git (the
// previous page.tsx, commit b398b83 and earlier).
// ===========================================================================

function isFreeCollection(slug: string): boolean {
  return FREE_DECK_TYPES.includes(COLLECTION_DECK_TYPES[slug]);
}

// Tiles show the same photo as each sales page (Juliette, 29 Oct 2026: "make sure all the tiles are the same as the sales pages").
// The in-app hub keeps its own hero; only the tile changes.
const TILE_IMAGE: Record<string, string> = {
  "one-touch": "/offers/sales/one-touch.jpg",
  "the-sacred-no": "/offers/sales/the-sacred-no.jpg",
};
// Where each tile photo sits in its square, so heads are never cut off (Juliette, 30 Oct 2026).
const TILE_POS: Record<string, string> = {
  "/offers/free-cards-app.jpg": "50% 0%",
  "/offers/sales/sacred-no-quiz.jpg": "50% 6%",
  "/when-she-goes-quiet/real/hero.jpg": "50% 4%",
  "/offers/sales/repair-kit.jpg": "50% 16%",
  "/how-to-feel-like-a-woman/juliette-boudoir.jpg": "78% 45%",
};
function tileImage(c: { slug: string; heroImage: string }): string {
  return TILE_IMAGE[c.slug] ?? c.heroImage;
}

// Paid collections, in display order. When She Goes Quiet is free and sits
// in Start free. Between Touches is back in Start free (27 Oct 2026, her yes).
const PAID_COLLECTIONS = [thirtyOneTouchPoints, oneTouch, touchMap, theUnspokenDistance, theSacredNo];

// PARKED, 30 Oct 2026, Juliette: "too many things, we're overwhelming people... take them down,
// but in a way that we can reinstate them in no time." Anything listed here disappears from the
// library for people who don't own it. Nothing is deleted: the pages, content and links all still
// work, and anyone who BOUGHT one still sees it under "Yours". To bring one back, delete its line.
// What stays on show: the quiz, Between Touches and Touch Base (free; Touch Base back 30 Oct, her call), 31 Touch Points, 31 Days Closer,
// One Touch, The Unspoken Distance, How to Feel Like a Woman.
const PARKED = new Set<string>([
  // "touch-map" back on show 15 Nov 2026, Juliette: "Open it in the app library too"
  "the-sacred-no",
  "sacred-no-quiz",
  "when-she-goes-quiet",
  "repair-kit",
]);
const shown = (slug: string) => !PARKED.has(slug);

// 31 Days Closer lives in the cards app. Pinned under 31 Touch Points
// (Juliette, 30 Sep 2026): a month of touch and a month of conversation.
const CARDS_COMPANION = {
  slug: "31-days-closer",
  title: "31 Days Closer",
  subtitle:
    "The other half of the month. Thirty one conversation prompts, one a day, fifteen minutes each.",
  heroImage: "/offers/sales/31-days-closer.jpg",
  purchaseUrl: "https://feelfullyyou.com/31-days-closer",
  note: "Lives in the cards app · £17",
};

// Juliette, 30 Oct 2026: tapping the black card tile took her (owner of everything)
// to a sales page. Card decks live in the cards app, so a signed-in person goes
// straight there; it shows what they own and offers the rest. The owner gets every
// deck unlocked on that phone.
// How to Feel Like a Woman is closed to new buyers (Juliette, 18 Nov 2026). Never re-run.
const HTFLAW_ON_SALE = false;
const CARDS_APP = "https://feelfullyyou.com/my-cards/";
const HOLIDAY_KIT_URL = CARDS_APP + "?unlock=holiday";
const CARDS_APP_ALL = CARDS_APP + "?unlock=31-days-closer,couples,friends-family,trust-repair,repair-kit,touch-languages,holiday,three-answers,fifteen-after,essence,reconnect,one-touch";

// Offers with no content in this app: they unlock elsewhere (a deck, a code).
const EXTERNAL_OFFERS = [
  {
    slug: "repair-kit",
    title: "The Romantic Relationship Repair Kit",
    subtitle: "31 days, one prompt a day, for couples finding their way back to each other.",
    heroImage: "/offers/sales/repair-kit.jpg",
    purchaseUrl: "https://feelfullyyou.com/romantic-relationship-repair-kit",
    note: "Delivered as a card deck · code by email",
  },
];

// Clicking something you do not own is a real signal of interest
// (9 Aug 2026). Fire and forget, never blocks the link.
function trackInterest(slug?: string, email?: string | null) {
  if (!slug || !email) return;
  fetch("/api/track-interest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, offerSlug: slug }),
  }).catch(() => {});
}

const tileBase =
  "ffy-rise group relative flex items-center gap-4 overflow-hidden rounded-2xl border-[1.5px] border-[rgba(221,201,142,0.55)] bg-[linear-gradient(135deg,rgba(13,53,53,0.55),rgba(254,252,250,0.04))] p-3.5 shadow-[0_0_30px_-18px_rgba(221,201,142,0.6)] transition duration-300 hover:-translate-y-0.5 hover:border-[#DDC98E] sm:p-4";

function Tile({
  href,
  external,
  title,
  subtitle,
  heroImage,
  note,
  imageFit = "cover",
  onClick,
}: {
  href: string;
  external?: boolean;
  title: string;
  subtitle: string;
  heroImage: string;
  note: string;
  imageFit?: "cover" | "contain";
  onClick?: () => void;
}) {
  const inner = (
    <>
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#0d3535] sm:h-24 sm:w-24">
        <Image
          src={heroImage}
          alt={title}
          fill
          sizes="96px"
          className={imageFit === "contain" ? "object-contain p-2" : "object-cover"}
          style={TILE_POS[heroImage] ? { objectPosition: TILE_POS[heroImage] } : undefined}
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-lg font-normal leading-snug text-ffy-cream">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-[rgba(254,252,250,0.78)]">{subtitle}</p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-[#DDC98E]">{note}</p>
      </div>
      <span className="text-[#DDC98E] transition group-hover:translate-x-0.5">→</span>
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" onClick={onClick} className={tileBase}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} onClick={onClick} className={tileBase}>
      {inner}
    </Link>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-4 mt-12">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#DDC98E]">{eyebrow}</p>
      <h2 className="font-display mt-1 text-2xl font-light text-ffy-cream">{title}</h2>
    </div>
  );
}

function LibraryContent() {
  const { user, entitledCollections, signOut } = useAuth();
  const [completed, setCompleted] = useState<Record<string, string[]>>({});
  const [loaded, setLoaded] = useState(false);
  // Has this person EVER started Scrumptious Confessions (an ended free week counts)? Then the kit stays theirs.
  const [everJoined, setEverJoined] = useState(false);
  // 24 Nov 2026 (Juliette): every programme that has opened for them in Scrumptious Confessions shows under
  // "Your programmes", more the longer they stay, and stays theirs to keep after they leave.
  const [memberOpen, setMemberOpen] = useState<MembershipUnlock[]>([]);
  useEffect(() => {
    if (!user) { setEverJoined(false); setMemberOpen([]); return; }
    if (user.email?.toLowerCase() === "juliette@feelfullyyou.com") { setEverJoined(true); setMemberOpen(MEMBERSHIP_UNLOCKS); return; }
    supabaseBrowser.from("user_decks").select("purchased_at, expires_at, stripe_checkout_session_id").eq("user_id", user.id).eq("deck_type", "scrumptious-confessions").maybeSingle()
      .then(({ data: row }) => {
        if (!row) { setEverJoined(false); setMemberOpen([]); return; }
        setEverJoined(true);
        const sid = String(row.stripe_checkout_session_id || "");
        const paid = !!row.purchased_at && !/^(free|trial)-/.test(sid);
        if (!paid) { setMemberOpen(MEMBERSHIP_UNLOCKS.filter((u) => u.freeWeek)); return; }
        // Months count from the first payment; after they leave, what opened before they left stays.
        const end = row.expires_at && new Date(row.expires_at as string) < new Date() ? new Date(row.expires_at as string) : new Date();
        const m = membershipMonth(row.purchased_at as string, end);
        setMemberOpen(MEMBERSHIP_UNLOCKS.filter((u) => u.month <= m));
      });
  }, [user]);

  const owns = (slug: string) => !!user && entitledCollections.includes(slug);
  const ownedPaid = PAID_COLLECTIONS.filter((c) => owns(c.slug));
  const freeOpen = !!user ? [whenSheGoesQuiet, betweenTouches] : [];
  const progressCollections = [...ownedPaid, ...freeOpen];

  useEffect(() => {
    if (!user || progressCollections.length === 0) return;
    Promise.all(
      progressCollections.map((c) =>
        getCompletedSlugs(user.id, COLLECTION_DECK_TYPES[c.slug]).then((s) => [c.slug, s] as const)
      )
    ).then((r) => {
      setCompleted(Object.fromEntries(r));
      setLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, entitledCollections.join(",")]);

  // Count only real, distinct entries of that collection, so a renamed or
  // repeated entry can never show "37 of 35 done" (30 Oct 2026).
  const doneCount = (slug: string) => {
    const c = [...PAID_COLLECTIONS, whenSheGoesQuiet, betweenTouches].find((x) => x.slug === slug);
    const done = new Set(completed[slug] || []);
    return c ? (c.entries as { slug?: string }[]).filter((e) => !!e.slug && done.has(e.slug)).length || Math.min(done.size, c.entries.length) : done.size;
  };

  // TODAY: 31 Touch Points if owned, otherwise the owned practice with the
  // most progress. Day = days completed + 1, capped at 31.
  const owns31 = owns(thirtyOneTouchPoints.slug);
  const days31 = (completed[thirtyOneTouchPoints.slug] || []).filter((s) => dayOf(s) > 0).length;
  const nextDay = Math.min(31, days31 + 1);
  const finished31 = days31 >= 31;
  const todayOther = !owns31 && ownedPaid.length
    ? [...ownedPaid].sort((a, b) => doneCount(b.slug) - doneCount(a.slug))[0]
    : null;

  // The Communication Reboot Kit is removed for everyone, past buyers included (Juliette, 29 Oct 2026).
  const lockedPaid = PAID_COLLECTIONS.filter((c) => !owns(c.slug) && c.slug !== thirtyOneTouchPoints.slug && shown(c.slug));
  const externalShown = EXTERNAL_OFFERS.filter((o) => shown(o.slug));

  // 25 Nov 2026 (Juliette): one place for everything that is theirs, never twice. "Yours on this phone" and the
  // separate 31 Touch Points card are gone; it all lives in Your programmes. Someone who has anything sees it first;
  // someone with nothing sees Free first, then the Holiday Survival Kit offer.
  const [bites, setBites] = useState<PhoneBite[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- phone storage is only readable after mount
  useEffect(() => { setBites(readPhoneBites()); }, []);
  const bitesHere = bites.filter((b) => !ownedPaid.some((c) => c.slug === b.slug) && !memberOpen.some((u) => u.href.includes(b.slug)));
  const hasAny = everJoined || ownedPaid.length > 0 || bitesHere.length > 0 || entitledCollections.includes("scrumptious-confessions") || entitledCollections.includes("how-to-feel-like-a-woman");
  const programmesBlock = (
        <>
            <div className={hasAny ? "mb-4 mt-8" : "mb-4 mt-12"}>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#DDC98E]">Yours</p>
              <h2 className="font-display mt-1 text-2xl font-light text-[#DDC98E]">Your programmes</h2>
            </div>
            <div className="grid gap-3">
              {everJoined ? (
                <Tile
                  href={HOLIDAY_KIT_URL}
                  external
                  title="Holiday Survival Kit"
                  subtitle="Cards for the season: the drive there, the table, who isn't here."
                  heroImage="/offers/holiday-survival-kit.png"
                  note="Yours to keep · opens in the cards app"
                />
              ) : (
                <Tile
                  href="https://feelfullyyou.com/scrumptious-confessions-membership"
                  external
                  title="Holiday Survival Kit"
                  subtitle="Cards for the season: the drive there, the table, who isn't here."
                  heroImage="/offers/holiday-survival-kit.png"
                  note="Yours to keep when you try Scrumptious Confessions free for 7 days"
                  onClick={() => trackInterest("scrumptious-confessions", user?.email)}
                />
              )}
              {memberOpen.filter((u) => u.title !== "Holiday Survival Kit" && !ownedPaid.some((c) => c.slug === u.deck)).map((u) => {
                const ext = u.href.startsWith("http");
                const cls = "flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[rgba(221,201,142,0.55)] bg-[rgba(13,53,53,0.45)] px-4 py-3";
                const inner = (<><span><span className="block font-display text-lg font-normal leading-snug text-ffy-cream">{u.title}</span><span className="mt-0.5 block text-sm leading-snug text-[rgba(254,252,250,0.75)]">{u.line}</span></span><span className="shrink-0 text-[#DDC98E]">&rarr;</span></>);
                return ext
                  ? <a key={u.title} href={u.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
                  : <Link key={u.title} href={u.href} className={cls}>{inner}</Link>;
              })}
              {ownedPaid.map((c) => (
                <Tile
                  key={c.slug}
                  href={`/practice/${c.slug}`}
                  title={c.title}
                  subtitle={c.subtitle}
                  heroImage={tileImage(c)}
                  note={c.slug === thirtyOneTouchPoints.slug && !finished31 ? `Day ${nextDay} of 31 · open today's` : `${doneCount(c.slug)} of ${c.entries.length} done`}
                />
              ))}
              {bitesHere.map((b) => (
                <Tile key={b.slug} href={`/practice/${b.slug}`} title={b.title} subtitle="" heroImage={b.img} note="Yours to keep" />
              ))}
              {owns31 && (
                <Tile
                  href={user?.email?.toLowerCase() === "juliette@feelfullyyou.com" ? CARDS_APP_ALL : CARDS_APP}
                  external
                  title={CARDS_COMPANION.title}
                  subtitle={CARDS_COMPANION.subtitle}
                  heroImage={CARDS_COMPANION.heroImage}
                  note={CARDS_COMPANION.note}
                  onClick={() => trackInterest(CARDS_COMPANION.slug, user?.email)}
                />
              )}
              {entitledCollections.includes("how-to-feel-like-a-woman") && (
                <Tile
                  href="/practice/how-to-feel-like-a-woman"
                  title="How to Feel Like a Woman"
                  subtitle="Your cards, your practices, my voice. New things every week."
                  heroImage="/how-to-feel-like-a-woman/juliette-boudoir.jpg"
                  note="Practice Lab · cards · Scrumptious Confessions"
                />
              )}
              {entitledCollections.includes("scrumptious-confessions") && (
                <Tile
                  href="/practice/scrumptious-confessions"
                  title="Scrumptious Confessions"
                  subtitle="Every Monday, a confession in my voice. Your questions answered, anonymously. Every month, a programme opens that is yours to keep."
                  heroImage="/how-to-feel-like-a-woman/scrumptious-confessions.jpg"
                  note="Something new every day · questions wall · Touch Base · cards · library"
                />
              )}
              {/* "Talk to me" call tile removed 5 Nov 2026. Juliette: "I do not
                  want that on- I only want qualified leads". */}
            </div>
        </>
  );

  return (
    <main className="min-h-screen bg-[#070707] text-ffy-cream">
      <style>{`
        @keyframes ffyRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .ffy-rise { animation: ffyRise .7s cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .ffy-rise { animation: none; } }
      `}</style>

      {/* Hero */}
      <section className="relative flex h-[42vh] items-end overflow-hidden md:h-[58vh]">
        <Image src="/app/hero.jpg" alt="Juliette Karaman" fill priority className="object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/30 to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-7">
          <h1 className="font-display text-4xl font-light text-ffy-cream sm:text-5xl">The Feel Fully You App</h1>
          {/* 24 Nov 2026 (Juliette): what the app is, in one line. */}
          <p className="mt-2 text-[#DDC98E]">Daily practices and cards to bring Touch, desire and closeness back, into your body and your relationship.</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 [background-image:radial-gradient(90%_50%_at_50%_30%,rgba(13,53,53,0.55)_0%,rgba(7,7,7,0)_70%)]">
        {!user && (
          <p className="mb-2 text-sm text-[rgba(254,252,250,0.78)]">
            Already bought something?{" "}
            <Link href="/login" className="text-[#DDC98E] underline underline-offset-4">
              Sign in to open it
            </Link>
          </p>
        )}

        <AppHomeScreen />

        {hasAny && programmesBlock}

        {/* START FREE */}
        <SectionHead eyebrow="Free" title="Start here" />
        {/* Quiz card, 25 Nov 2026 (Juliette): "a bit smaller, more integrated". Same website look (cream, teal,
            gold italic), now the size of the other free tiles. It opens the quiz on the website, over the app. */}
        <a
          href="https://feelfullyyou.com/touch-reset-quiz"
          target="_blank"
          rel="noreferrer"
          className="ffy-rise group flex items-stretch overflow-hidden rounded-3xl bg-[#fefcfa] text-[#0D3535] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]"
        >
          <span className="relative w-[38%] shrink-0">
            <Image src="/offers/touch-reset-quiz-bw-full.jpg" alt="" fill sizes="160px" className="object-cover" style={{ objectPosition: "50% 24%" }} />
          </span>
          <span className="flex flex-1 flex-col justify-center px-4 py-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7a6236]">Free · two minutes</span>
            <span className="font-display mt-1 text-[1.45rem] font-semibold leading-[1.1]">The Touch Reset Quiz</span>
            <span className="font-display mt-0.5 text-[1.05rem] italic leading-snug text-[#A88538]">Where Did the Touch Go?</span>
            <span className="mt-1.5 text-[14px] leading-snug text-[#1c1714]">Eleven quick taps. Your body answers.</span>
            <span className="mt-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#0D3535]">Take the Touch Reset Quiz &rarr;</span>
          </span>
        </a>
        <div className="mt-3 grid gap-3">
          {shown("sacred-no-quiz") && <Tile
            href="https://feelfullyyou.com/sacred-no-quiz"
            external
            title="The Sacred No Quiz"
            subtitle="Are you saying yes when you mean no? Twelve honest questions. Let your body answer first."
            heroImage="/offers/sales/sacred-no-quiz.jpg"
            note="Free"
          />}
          {/* 24 Nov 2026 (Juliette): the Scrumptiousness Journal is NOT free. Never list it here. */}
          {/* Her ask, 1 Nov 2026. Goes to the website sign-up, so these people land on the list too. */}
          <Tile
            href="https://feelfullyyou.com/cards-free-taster"
            external
            title="Six free cards"
            subtitle="On your phone. Three for the two of you, three for the people you have known longest."
            heroImage="/offers/free-cards-app.jpg"
            note="Free · opens on the website"
          />
          {shown("touch-base") && <Tile
            href="/practice/touch-base"
            title="Touch Base®, the Anchor"
            subtitle="Two minutes, no equipment. A way back to yourself, anywhere, any time."
            heroImage="/offers/touch-base-logo.png"
            imageFit="contain"
            note="Free practice"
          />}
          {shown(whenSheGoesQuiet.slug) && <Tile
            href={`/practice/${whenSheGoesQuiet.slug}`}
            title={whenSheGoesQuiet.title}
            subtitle={whenSheGoesQuiet.subtitle}
            heroImage={whenSheGoesQuiet.heroImage}
            note={
              user
                ? `Free · ${doneCount(whenSheGoesQuiet.slug)} of ${whenSheGoesQuiet.entries.length} done`
                : "Free · open it now"
            }
          />}
          <Tile
            href={`/practice/${betweenTouches.slug}`}
            title={betweenTouches.title}
            subtitle={betweenTouches.subtitle}
            heroImage={betweenTouches.heroImage}
            note={
              user
                ? `Free · ${doneCount(betweenTouches.slug)} of ${betweenTouches.entries.length} done`
                : "Free"
            }
          />
          {/* Quiet Isn't Yes, the free evening for men. Juliette: "Yes, add the tile", 10 Nov 2026. */}
          <Tile
            href="/practice/quiet-isnt-yes"
            title="Quiet Isn't Yes"
            subtitle="For men who love women they can no longer reach. One evening, watched from her side."
            heroImage="/quiet-isnt-yes/hero.jpg"
            note="Free · for men"
          />
          {/* Yes, Maybe, Not Today (24 Dec 2026, specs/yes-maybe-not-today.md R19). Image is the existing Touch Map tile; swap it for her own pick. */}
          <Tile
            href="/practice/yes-maybe-not-today"
            title="Yes, Maybe, Not Today"
            subtitle="Mark what you want, what you might, and what is not for today. About 15 minutes, then compare with your partner."
            heroImage="/touch-map/tile.jpg"
            note="Free practice"
          />
        </div>

        {!hasAny && programmesBlock}

        {/* MORE WAYS IN. 24 Nov 2026 (Juliette): "the only way in is Scrumptious Confessions... not 5,000 things to
            choose from". Every programme opens inside the membership, month by month. No other paid tile here, ever. */}
        {!entitledCollections.includes("scrumptious-confessions") && (
          <>
            <SectionHead eyebrow="When you want more" title="Scrumptious Confessions" />
            <Tile
              href="https://feelfullyyou.com/scrumptious-confessions-membership"
              external
              title="Scrumptious Confessions"
              subtitle="Every Monday, a confession in my voice. Your questions answered, anonymously. Every month, a programme opens that is yours to keep."
              heroImage="/how-to-feel-like-a-woman/scrumptious-confessions.jpg"
              note="For you, or the two of you together · your first 7 days are free"
              onClick={() => trackInterest("scrumptious-confessions", user?.email)}
            />
          </>
        )}
        {/* 24 Nov 2026 (Juliette): The Touch Map is the only other thing to buy here. */}
        {!owns(touchMap.slug) && (
          <div className="mt-3">
            <Tile
              href={PURCHASE_URLS[touchMap.slug]}
              title={touchMap.title}
              subtitle={touchMap.subtitle}
              heroImage={tileImage(touchMap)}
              note="Buy once, keep it · see what is inside"
              onClick={() => trackInterest(touchMap.slug, user?.email)}
            />
          </div>
        )}

        {user && (
          <div className="mt-14 flex items-center justify-between border-t border-[rgba(221,201,142,0.15)] pt-5 text-xs text-[rgba(254,252,250,0.5)]">
            <span className="truncate pr-4">Signed in as {user.email}</span>
            <button onClick={signOut} className="min-h-[44px] shrink-0 text-[#DDC98E] underline underline-offset-4">
              Sign out
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

// The shelf is public (30 Sep 2026): signed out you can see everything,
// signing in is only needed to OPEN something, gated per collection.
export default function LibraryPage() {
  return <LibraryContent />;
}
