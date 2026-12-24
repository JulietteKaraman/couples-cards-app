import { NextResponse } from "next/server";
import { giftFor } from "@/lib/content/gifts";

// Puts every app signup into Kit.
//
// Until 23 Aug 2026 this app could only READ from Kit (lib/kit/stack.ts) and
// apply interest tags to people who were already subscribers
// (app/api/track-interest). It never CREATED anyone. That meant someone could
// sign into the app with a magic link, unlock every free guide, read the lot,
// and never appear on Juliette's list at all — no tag, no sequence, no
// follow-up, nothing. The app was a delivery box that leaked.
//
// This route closes that. It runs on every established session (see
// AuthProvider), creates-or-finds the Kit subscriber by email, and applies the
// "app signup" tag so the app becomes a real front door: one email in, every
// free guide unlocked, and the person actually on the list.
//
// Design rules, all deliberate:
//  - IDEMPOTENT. Kit returns the existing subscriber rather than duplicating,
//    and re-applying a tag they already carry is a no-op. Safe to call on
//    every single session establish, which is exactly what it does.
//  - NEVER BLOCKS SIGN-IN. Every failure path returns 200. A Kit outage, a
//    missing key, a network blip: none of them are worth stopping someone
//    reaching the guide they just asked for. Failures are logged, never thrown.
//  - SERVER-SIDE KEY ONLY. KIT_API_KEY never reaches the browser.
const KIT_BASE = "https://api.kit.com/v4";

// "app signup" — created 23 Aug 2026 for exactly this. Everyone who has ever
// signed into the Practice App carries it, which makes "people who have the
// app but have bought nothing" a segment Juliette can actually mail.
const APP_SIGNUP_TAG_ID = 22701818;

// Yes, Maybe, Not Today (24 Dec 2026, specs/yes-maybe-not-today.md R3).
// TODO (needs Juliette's yes): the Kit tag for this practice has NOT been created. 0 is the placeholder.
// While it is 0, the person is still created in Kit and gets the plain "app signup" tag (below), so nobody
// is lost; put the real tag id here once she says yes, and nothing else needs to change.
const YMNT_KIT_TAG_ID = 0;

// The free practices ask for a first name and email before they open
// (FreeEmailGate, 1 Nov 2026). Same tags and welcome sequences as the website
// forms for these freebies, so both doors land in one place. Only these two
// can be asked for, so nobody can tag themselves into anything else from here.
// 28 Nov 2026 (Juliette: "one welcome at a time"): for the freebies marked viaAutomation, this route
// only TAGS. The Kit automation "Free gift welcome: ..." sees the tag and starts the welcome sequence,
// unless the person is already in a welcome (tag "Welcome running"). Enrolling here as well would bypass
// that check, so do not add the sequence call back for these.
const FREEBIES: Record<string, { tagId: number; sequenceId: number; viaAutomation?: boolean }> = {
  "between-touches": { tagId: 20896291, sequenceId: 2825129, viaAutomation: true },
  "touch-base": { tagId: 20896290, sequenceId: 2825130, viaAutomation: true },
  // Let Her Land, the free offering in the Already Her Bundle (3 Nov 2026). Its own tag and
  // sequence; it never touches the Touch Base or Between Touches ones. The sequence stays
  // empty and sends nothing until its email is published.
  "let-her-land": { tagId: 25392202, sequenceId: 2956349 },
  // Quiet Isn't Yes, the free piece for men (10 Nov 2026). Own tag and sequence. The sequence
  // sends nothing until its emails are written, approved and published.
  "quiet-isnt-yes": { tagId: 25673987, sequenceId: 2964949, viaAutomation: true },
  // The Fruit, the free 31 Touch Points taster (26 Nov 2026, Juliette: free things should put people on the list).
  // Same tag and sequence the ManyChat TOUCH DM uses, so both doors land in one place.
  "the-fruit": { tagId: 26235735, sequenceId: 2949146, viaAutomation: true },
  // Reclaim You summit gift page (10 Dec 2026): tag only, no sequence yet.
  "reclaim-you": { tagId: 27196945, sequenceId: 0, viaAutomation: true },
  // Yes, Maybe, Not Today: tag only, no sequence until the emails are loaded (after her yes).
  "yes-maybe-not-today": { tagId: YMNT_KIT_TAG_ID, sequenceId: 0, viaAutomation: true },
};

export async function POST(req: Request) {
  try {
    const { email, firstName, freebie, website } = await req.json();
    // The hidden bot trap on the form. People never fill it in.
    if (website) {
      return NextResponse.json({ ok: true, synced: false, reason: "trap" });
    }
    if (!email || typeof email !== "string") {
      return NextResponse.json({ ok: true, synced: false, reason: "no email" });
    }

    const emailAddress = email.toLowerCase().trim();

    const apiKey = process.env.KIT_API_KEY;
    if (!apiKey) {
      // Same reasoning as track-interest: loud in the logs, silent to the
      // user. A missing env var must never surface as a broken sign-in.
      console.error("kit-signup: KIT_API_KEY not configured on this Netlify site");
      return NextResponse.json({ ok: true, synced: false, reason: "not configured" });
    }

    const headers = {
      "X-Kit-Api-Key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    // Create-or-find. Kit treats an existing email as a match rather than a
    // duplicate, so a returning visitor signing in for the hundredth time
    // costs one no-op call and changes nothing about their record.
    const createRes = await fetch(`${KIT_BASE}/subscribers`, {
      method: "POST",
      headers,
      body: JSON.stringify(
        firstName
          ? { email_address: emailAddress, first_name: firstName }
          : { email_address: emailAddress }
      ),
    });

    // 422 is the "already exists" shape and is a success for our purposes —
    // we want them tagged either way, so only a genuine transport/auth
    // failure should stop us short of the tag call below.
    if (!createRes.ok && createRes.status !== 422) {
      console.error("kit-signup: subscriber create failed", emailAddress, createRes.status);
    }

    // 10 Dec 2026: the shared gift page sends "gift-<slug>"; its Kit tag comes from lib/content/gifts.ts.
    const free = typeof freebie === "string"
      ? FREEBIES[freebie] ?? (freebie.startsWith("gift-") ? { tagId: giftFor(freebie.slice(5)).tagId, sequenceId: 0, viaAutomation: true } : undefined)
      : undefined;

    // A freebie whose tag is still the 0 placeholder falls back to the plain app signup tag.
    const tagId = free && free.tagId > 0 ? free.tagId : APP_SIGNUP_TAG_ID;
    const tagRes = await fetch(`${KIT_BASE}/tags/${tagId}/subscribers`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email_address: emailAddress }),
    });

    if (free && !free.viaAutomation) {
      const seqRes = await fetch(`${KIT_BASE}/sequences/${free.sequenceId}/subscribers`, {
        method: "POST",
        headers,
        body: JSON.stringify({ email_address: emailAddress }),
      });
      if (!seqRes.ok) {
        console.error("kit-signup: sequence add failed", emailAddress, seqRes.status);
      }
    }

    if (!tagRes.ok) {
      console.error("kit-signup: tag apply failed", emailAddress, tagRes.status);
      return NextResponse.json({ ok: true, synced: false, reason: "kit error" });
    }

    return NextResponse.json({ ok: true, synced: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("kit-signup error:", message);
    return NextResponse.json({ ok: true, synced: false, reason: "server error" });
  }
}
