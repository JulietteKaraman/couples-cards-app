import { NextResponse } from "next/server";
import { telegramSecret } from "@/lib/telegram/secret";
import { tellOwner } from "@/lib/telegram/owner";
import { CONFESSION_STORIES } from "@/lib/content/scrumptious-confessions";

// Monday 07:00 UTC (netlify/functions/confessions-monday.mts): tell Juliette on Telegram which confession went
// live this week, and what's next (30 Nov 2026: "why wasn't I informed?").
export async function POST(req: Request) {
  const secret = telegramSecret();
  if (!secret || req.headers.get("x-sweep-secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  const sorted = [...CONFESSION_STORIES].sort((a, b) => a.publish_on.localeCompare(b.publish_on));
  const now = sorted.find((s) => s.publish_on === today);
  const next = sorted.find((s) => s.publish_on > today);
  const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const lines = [
    now
      ? `This week's confession is live: "${now.title}". ${now.line}`
      : "No new confession went live this Monday. Members carry on with the ones already open.",
    "Members get the Monday email from Kit this morning.",
    "",
    next ? `Next one: "${next.title}", ${fmt(next.publish_on)}. Recorded and ready.` : "Nothing is recorded for next Monday yet. Time to record the next confession.",
    "",
    "Hear it in the app: https://app.feelfullyyou.com/practice/scrumptious-confessions",
  ];
  const sent = await tellOwner(lines.join("\n"));
  return NextResponse.json({ ok: sent.ok, live: now?.id ?? null, next: next?.id ?? null, note: sent.description });
}
