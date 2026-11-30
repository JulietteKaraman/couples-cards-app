import { createHash } from "crypto";

// Every Monday 07:00 UTC (07:00 in UK winter, 08:00 in summer): Juliette's Telegram note on which confession went
// live this week and what is next (30 Nov 2026).
export default async () => {
  const raw = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!raw) return new Response("no secret", { status: 500 });
  const secret = createHash("sha256").update(raw).digest("hex");
  const res = await fetch("https://app.feelfullyyou.com/api/confessions/monday", { method: "POST", headers: { "x-sweep-secret": secret } });
  const body = await res.text();
  console.log("confessions monday:", res.status, body);
  return new Response(body, { status: res.status });
};

export const config = { schedule: "0 7 * * 1" };
