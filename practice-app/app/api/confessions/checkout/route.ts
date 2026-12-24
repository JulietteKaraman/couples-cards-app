import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/drops-server";

// GET /api/confessions/checkout: the "Start my 7 days free" button (Juliette, 19 Nov 2026:
// "they put their card in now; nothing is charged, and nothing opens, until Monday").
// Same £111 price as her payment link (read from the link itself, so it can never drift).
// The free week never starts before doors open: the trial ends 7 days from now, or at the
// end of the first free week (Mon 30 Nov 2026, 00:00 UK), whichever is later.
const PAYMENT_LINK = "plink_1UcVo0CCw18geY15ifq2MyD0";
const FIRST_CHARGE = Date.UTC(2026, 10, 30, 0, 0, 0) / 1000; // Mon 30 Nov 2026 00:00 UK (GMT)
const SALES = "https://feelfullyyou.com/scrumptious-confessions-membership";
const APP = "https://app.feelfullyyou.com/practice/scrumptious-confessions";

// 24 Dec 2026 (Juliette: "Pause, members stay"): Scrumptious Confessions is closed to NEW sign-ups.
// Only an admin, or someone who is or has been a member (any user_decks row for the deck, even an ended one),
// can still reach Stripe here. Everyone else is sent to the waitlist before any Stripe call.
// This route is a plain GET link with no sign-in header, so the only identity it has is the ?email= the
// app adds for a signed-in user. That is a soft gate, not a hard one: it keeps new sign-ups out, it does not
// stop someone who types a real member's address. Fails closed: any lookup error sends to the waitlist.
// To reopen: set PAUSED to false (or revert this commit).
const PAUSED = true;
const WAITLIST = "https://feelfullyyou.com/confessions-waitlist";

async function mayCheckout(email: string): Promise<boolean> {
  if (!email) return false;
  if (isAdmin(email)) return true;
  try {
    const want = email.toLowerCase();
    let userId: string | undefined;
    for (let page = 1; ; page++) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw new Error(error.message);
      userId = data.users.find((u) => u.email?.toLowerCase() === want)?.id;
      if (userId || data.users.length < 200) break;
    }
    if (!userId) return false;
    const { data, error } = await supabaseAdmin.from("user_decks").select("deck_type").eq("user_id", userId).eq("deck_type", "scrumptious-confessions").limit(1);
    if (error) throw new Error(error.message);
    return (data || []).length > 0;
  } catch (e) {
    console.error("confessions checkout member check:", (e as Error).message);
    return false;
  }
}

let priceCache: string | null = null;

// 21 Nov 2026 (Juliette, yes): FIRST50 = first paid month free, for her groups and testimonial-givers
// (feelfullyyou.com/first50). 100% off for 1 month from sign-up, which always covers the first
// payment after the 7 free days. Capped at 50, so it can never run past the first-50 price.
const FIRST50_COUPON = "confessions-first-month-free";
async function first50Coupon(stripe: Stripe, price: string): Promise<string | null> {
  try {
    const c = await stripe.coupons.retrieve(FIRST50_COUPON);
    return c.valid ? c.id : null;
  } catch {
    const p = await stripe.prices.retrieve(price);
    const product = typeof p.product === "string" ? p.product : p.product.id;
    const c = await stripe.coupons.create({
      id: FIRST50_COUPON,
      name: "First month free (FIRST50)",
      percent_off: 100,
      duration: "repeating",
      duration_in_months: 1,
      max_redemptions: 50,
      applies_to: { products: [product] },
    });
    return c.id;
  }
}

// 24 Nov 2026 (Juliette, yes): LETHERLAND = Kate's Already Her women (Let Her Land): £55 a month instead of £111,
// for as long as they stay (£56 off, forever). The code only works until the bundle ends (13 Dec 2026 00:00 UTC);
// anyone who joins in time keeps the price.
const LHL_COUPON = "confessions-letherland-55";
const LHL_ENDS = Date.UTC(2026, 11, 13, 0, 0, 0) / 1000;
async function lhlCoupon(stripe: Stripe, price: string): Promise<string | null> {
  try {
    const c = await stripe.coupons.retrieve(LHL_COUPON);
    if (!c.valid) console.error("confessions checkout LETHERLAND coupon not valid");
    return c.valid ? c.id : null;
  } catch {
    const p = await stripe.prices.retrieve(price);
    const product = typeof p.product === "string" ? p.product : p.product.id;
    const c = await stripe.coupons.create({
      id: LHL_COUPON,
      name: "Already Her: £55 a month (LETHERLAND)",
      amount_off: 5600,
      currency: p.currency,
      duration: "forever",
      applies_to: { products: [product] },
    });
    return c.id;
  }
}

// 24 Nov 2026 (Juliette): COLLECTIVE = her Scrumptious Collective women (Sue-Ann MacCara, Lucy Hall, Kate Caine,
// Penelope and one more): the same £55 a month for good. Its own coupon, capped at 6 uses, so a shared link can't run on.
const COLLECTIVE_COUPON = "confessions-collective-55";
async function collectiveCoupon(stripe: Stripe, price: string): Promise<string | null> {
  try {
    const c = await stripe.coupons.retrieve(COLLECTIVE_COUPON);
    return c.valid ? c.id : null;
  } catch {
    const p = await stripe.prices.retrieve(price);
    const product = typeof p.product === "string" ? p.product : p.product.id;
    const c = await stripe.coupons.create({
      id: COLLECTIVE_COUPON,
      name: "Scrumptious Collective: £55 a month (COLLECTIVE)",
      amount_off: 5600,
      currency: p.currency,
      duration: "forever",
      max_redemptions: 6,
      applies_to: { products: [product] },
    });
    return c.id;
  }
}

export async function GET(req: Request) {
  if (PAUSED) {
    const who = (new URL(req.url).searchParams.get("email") || "").trim();
    if (!(await mayCheckout(who))) return NextResponse.redirect(WAITLIST, 303);
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return NextResponse.redirect(SALES, 303);
  const stripe = new Stripe(key, { apiVersion: "2026-02-25.clover" });
  try {
    if (!priceCache) {
      const items = await stripe.paymentLinks.listLineItems(PAYMENT_LINK, { limit: 1 });
      priceCache = items.data[0]?.price?.id ?? null;
    }
    if (!priceCache) throw new Error("no price on the payment link");
    const now = Math.floor(Date.now() / 1000);
    const trialEnd = Math.max(now + 7 * 24 * 60 * 60 + 60 * 60, FIRST_CHARGE);
    // 21 Nov 2026: the "Build your first week" flow already has their email, so Stripe fills it in.
    const email = (new URL(req.url).searchParams.get("email") || "").trim();
    const code = (new URL(req.url).searchParams.get("code") || "").trim().toUpperCase();
    // 10 Dec 2026: the shared gift page adds ?from=<slug> (reclaim-you, confidence-global, friends...) so Stripe shows where she came from.
    const source = (new URL(req.url).searchParams.get("from") || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    const lhl = code === "LETHERLAND" && now < LHL_ENDS ? await lhlCoupon(stripe, priceCache).catch((e) => { console.error("confessions checkout LETHERLAND coupon:", (e as Error).message); return null; }) : null;
    const coll = code === "COLLECTIVE" ? await collectiveCoupon(stripe, priceCache).catch((e) => { console.error("confessions checkout COLLECTIVE coupon:", (e as Error).message); return null; }) : null;
    const coupon = lhl ?? coll ?? (code === "FIRST50" ? await first50Coupon(stripe, priceCache).catch(() => null) : null);
    // 25 Nov 2026 (Juliette: "I want to be able to use a coupon"): any other ?code= that is an ACTIVE Stripe
    // promotion code is applied for them (switch codes on and off in the Stripe dashboard, no code change needed).
    // With no discount applied, checkout shows Stripe's own "Add promotion code" box so they can type one.
    let promo: string | null = null;
    if (!coupon && code) {
      try {
        const pc = await stripe.promotionCodes.list({ code, active: true, limit: 1 });
        promo = pc.data[0]?.id ?? null;
      } catch (e) { console.error("confessions checkout promo lookup:", (e as Error).message); }
    }
    const codeTag = lhl ? "LETHERLAND" : coll ? "COLLECTIVE" : coupon ? "FIRST50" : promo ? code : null;
    // 10 Dec 2026 (Juliette, yes: "month free"): SCRUMPTIOUS55, her summit gift (Reclaim You speaker series),
    // = the first MONTH free instead of 7 days, then £55 a month for life (the code's own £56-off-forever coupon).
    const monthFree = !!promo && code === "SCRUMPTIOUS55";
    const sessionTrialEnd = monthFree ? now + 30 * 24 * 60 * 60 + 60 * 60 : trialEnd;
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { customer_email: email } : {}),
      line_items: [{ price: priceCache, quantity: 1 }],
      ...(coupon ? { discounts: [{ coupon }] } : promo ? { discounts: [{ promotion_code: promo }] } : { allow_promotion_codes: true }),
      payment_method_collection: "always",
      // The site's webhook sends the welcome email by payment link; this names the one it stands for.
      metadata: { payment_link: PAYMENT_LINK, ...(codeTag ? { code: codeTag } : {}), ...(source ? { source } : {}) },
      subscription_data: { trial_end: sessionTrialEnd, metadata: { payment_link: PAYMENT_LINK, ...(codeTag ? { code: codeTag } : {}), ...(source ? { source } : {}) } },
      // Stripe counts free days from today ("10 days free"); this says plainly when the week starts.
      custom_text: {
        submit: {
          message: monthFree
            ? "Nothing is charged today. Your first month is free, starting now. Then it's £55 a month instead of £111, for as long as you stay. Stop before your first month is up and you pay nothing."
            : coll
            ? "Nothing is charged today. Your 7 free days start now. Then it's £55 a month instead of £111, for as long as you stay, because you're one of my Scrumptious Collective women. Stop before day 8 and you pay nothing."
            : lhl
            ? "Nothing is charged today. Your 7 free days start now. Then it's £55 a month instead of £111, for as long as you stay. Stop before day 8 and you pay nothing."
            : coupon
            ? "Nothing is charged today. Your 7 free days come first, then your first month is free too. Your first £111 comes about five weeks from today. Stop before then and you pay nothing."
            : now < FIRST_CHARGE - 7 * 24 * 60 * 60
            ? "Nothing is charged today. Doors open Monday 23 November and your 7 free days start then, with Juliette's first confession. Your first £111 is on Monday 30 November. Stop before then and you pay nothing."
            : "Nothing is charged today. Your 7 free days start now. Stop before your first payment and you pay nothing.",
        },
      },
      success_url: `${APP}?joined=1`,
      cancel_url: SALES,
    });
    return NextResponse.redirect(session.url!, 303);
  } catch (e) {
    console.error("confessions checkout:", (e as Error).message);
    // Never strand her buyer: fall back to the payment link itself.
    return NextResponse.redirect("https://buy.stripe.com/cNi8wOfSzfpucm11Yx0co2z", 303);
  }
}
