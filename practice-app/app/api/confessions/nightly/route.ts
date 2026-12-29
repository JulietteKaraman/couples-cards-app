import { NextResponse } from "next/server";
import { telegramSecret } from "@/lib/telegram/secret";
import { nightlyCheck } from "@/lib/confessions-access";
import { giftEndingNudges } from "@/lib/confessions-gift-ending";
import { placeTwoAm } from "@/lib/confessions-2am";
import { publishDueAnswers } from "@/lib/confessions-answers";
import { waitingCount } from "@/lib/confessions-wall";
import { CONFESSION_STORIES } from "@/lib/content/scrumptious-confessions";

// Once a night (netlify/functions/confessions-nightly.mts): every live Scrumptious Confessions subscription in
// Stripe is checked against the app and put right. The summary shows at the top of /admin/confessions.
export async function POST(req: Request) {
  const secret = telegramSecret();
  if (!secret || req.headers.get("x-sweep-secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });
  // First, and on their own, so a Stripe problem never keeps a question off the wall.
  const twoAm = await placeTwoAm().catch((e) => ({ error: (e as Error).message }));
  const answersIn = await publishDueAnswers().catch((e) => ({ error: (e as Error).message }));
  const questions = await waitingCount().catch((e) => ({ error: (e as Error).message }));
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  const nextConfession = CONFESSION_STORIES.map((s) => s.publish_on).filter((d) => d >= today).sort()[0] ?? null;
  try {
    const check = await nightlyCheck();
    const giftEnding = await giftEndingNudges().catch((e) => ({ error: (e as Error).message }));
    return NextResponse.json({ ...check, giftEnding, twoAm, answersIn, questions, nextConfession });
  } catch (e) {
    console.error("confessions nightly:", (e as Error).message);
    return NextResponse.json({ ok: false, error: (e as Error).message, twoAm, answersIn, questions, nextConfession }, { status: 500 });
  }
}
