// Members App spec R1/E7/E8: reads a member's real Touch Reset Quiz result
// straight from Kit so the membership can open with their result instead of
// a re-ask or a blank menu.
//
// 20 Dec 2026: the website quiz was rebuilt (The Touch Reset Quiz, "Where
// Did the Touch Go?"). It now gives ONE reading (Brace / Fade / Reach /
// Melt) and saves touch_reading, touch_self, touch_partner, touch_kettle,
// touch_yesterday, touch_1am, touch_surprise and touch_meter. The old
// touch_pattern / touch_pleasure / touch_language "stack" fields are still
// read, but only as a fallback for members who took the old quiz. This is a READ only;
// the quiz keeps writing to Kit exactly as it does today (see
// reference_touch_reset_quiz.md), this file never creates or updates a
// Kit subscriber.
//
// Uses Kit's v4 API directly (X-Kit-Api-Key header) since the app's own
// server has no other reason to depend on an MCP connection at runtime —
// same "call the real API directly" pattern as this app's Stripe calls.

export type TouchReading = "Brace" | "Fade" | "Reach" | "Melt";

export const TOUCH_READINGS: Record<TouchReading, { name: string; headline: string; chapter: number }> = {
  Brace: { name: "The Brace", headline: "You're being touched. Your body is bracing against it.", chapter: 2 },
  Fade: { name: "The Fade", headline: "You're being touched. You're not feeling it.", chapter: 3 },
  Reach: { name: "The Reach", headline: "You're feeling it. You can't ask for it.", chapter: 4 },
  Melt: { name: "The Melt", headline: "You're feeling it, and you want more.", chapter: 5 },
};

export const BOOK_URL = "https://feelfullyyou.com/where-did-the-touch-go";

// Accepts "Brace", "brace", "The Brace" and so on.
function toReading(value: unknown): TouchReading | null {
  if (typeof value !== "string") return null;
  const v = value.trim().toLowerCase().replace(/^the\s+/, "");
  const match = (Object.keys(TOUCH_READINGS) as TouchReading[]).find((k) => k.toLowerCase() === v);
  return match ?? null;
}

export type MemberStack = {
  // New quiz (20 Dec 2026)
  reading: TouchReading | null;
  self: string | null; // woman / man / nb
  partner: string | null; // he / she / they / single
  // Old quiz, fallback only
  pattern: string | null; // e.g. "Flame"
  pleasureLanguage: string | null; // e.g. "Sensual"
  touchLanguage: string | null; // e.g. "Erotic"
};

const KIT_CUSTOM_FIELD_KEYS = {
  reading: "touch_reading",
  self: "touch_self",
  partner: "touch_partner",
  pattern: "touch_pattern",
  pleasureLanguage: "touch_pleasure",
  touchLanguage: "touch_language",
} as const;

export async function getMemberStack(email: string): Promise<MemberStack | null> {
  const apiKey = process.env.KIT_API_SECRET;
  if (!apiKey) {
    console.error("getMemberStack: KIT_API_SECRET is not configured");
    return null;
  }

  const url = new URL("https://api.kit.com/v4/subscribers");
  url.searchParams.set("email_address", email.toLowerCase().trim());

  const res = await fetch(url, {
    headers: { "X-Kit-Api-Key": apiKey },
    // Real quiz results change rarely; a short cache keeps repeat visits
    // to the membership home from hitting Kit on every load.
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    console.error("getMemberStack: Kit API error", res.status, await res.text().catch(() => ""));
    return null;
  }

  const data = await res.json();
  const subscriber = data?.subscribers?.[0];
  if (!subscriber) return null; // E7: no Kit record at all for this email

  const fields: Record<string, unknown> = subscriber.fields ?? {};

  const str = (key: string) => (typeof fields[key] === "string" && (fields[key] as string).trim() ? (fields[key] as string).trim() : null);

  // E8: any field can be missing on an older/partial quiz completion,
  // so return whatever is actually on file rather than requiring all.
  return {
    reading: toReading(fields[KIT_CUSTOM_FIELD_KEYS.reading]),
    self: str(KIT_CUSTOM_FIELD_KEYS.self),
    partner: str(KIT_CUSTOM_FIELD_KEYS.partner),
    pattern: typeof fields[KIT_CUSTOM_FIELD_KEYS.pattern] === "string" ? (fields[KIT_CUSTOM_FIELD_KEYS.pattern] as string) : null,
    pleasureLanguage: typeof fields[KIT_CUSTOM_FIELD_KEYS.pleasureLanguage] === "string" ? (fields[KIT_CUSTOM_FIELD_KEYS.pleasureLanguage] as string) : null,
    touchLanguage: typeof fields[KIT_CUSTOM_FIELD_KEYS.touchLanguage] === "string" ? (fields[KIT_CUSTOM_FIELD_KEYS.touchLanguage] as string) : null,
  };
}

export function hasAnyStackData(stack: MemberStack | null): boolean {
  return !!stack && (stack.reading !== null || stack.pattern !== null || stack.pleasureLanguage !== null || stack.touchLanguage !== null);
}
