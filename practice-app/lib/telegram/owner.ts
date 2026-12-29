import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { tg } from "@/lib/telegram/bot";

// Juliette's own Telegram messages (26 Nov 2026: "Telegram message"): new questions, Monday and Thursday.
// She taps a private link once (t.me/<bot>?start=<code>); the bot then knows her chat. The code comes from the
// webhook secret, so only someone who can open /admin/confessions can get it.
// 29 Dec 2026: her chat id lives in confession_messages (kind "system", item_id "owner-telegram"). It used to go in
// telegram_group row 2, which that table's CHECK (id = 1) refuses, so it was never saved. No database change needed.
const OWNER_ITEM = "owner-telegram";

export function ownerCode(): string | null {
  const raw = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!raw) return null;
  return createHash("sha256").update(`${raw}:owner`).digest("hex").slice(0, 24);
}

export async function ownerChatId(): Promise<number | null> {
  const { data } = await supabaseAdmin.from("confession_messages").select("body").eq("kind", "system").eq("item_id", OWNER_ITEM)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  return Number(data?.body) || null;
}

/** True only when the chat is really saved, so the bot never says "Done" when it isn't. */
export async function saveOwner(chatId: number): Promise<boolean> {
  const { error } = await supabaseAdmin.from("confession_messages")
    .insert({ item_id: OWNER_ITEM, item_title: "Juliette's Telegram", body: String(chatId), member_email: null, kind: "system", source: "app", answered: true });
  if (error) {
    console.error("telegram owner not saved:", error.message);
    return false;
  }
  return (await ownerChatId()) === chatId;
}

export async function tellOwner(text: string) {
  const chat = await ownerChatId();
  if (!chat) return { ok: false, description: "Telegram reminder not connected yet" };
  return tg("sendMessage", { chat_id: chat, text, disable_web_page_preview: true });
}

/** A question just came in. Never the words, and never holds up or fails the member who sent it. */
export async function tellOwnerNewQuestion() {
  const text = "A new question has just come in to Scrumptious Confessions. Read it and answer it here: https://app.feelfullyyou.com/admin/confessions";
  await Promise.race([tellOwner(text).catch(() => null), new Promise((r) => setTimeout(r, 4000))]);
}
