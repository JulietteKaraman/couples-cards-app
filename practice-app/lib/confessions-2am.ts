import { supabaseAdmin } from "@/lib/supabase/admin";

// Questions from Juliette's 2am bank: real questions people typed online, wording shortened. One or two go on the
// wall each week until members ask more (Juliette 29 Dec 2026). On the wall they carry no label, and one line at
// the top says where the questions come from (WALL_LINE). In the database they keep source "2am", so they are
// never counted as members' own. Me too starts at zero and only ever counts real taps.
// To add more: a new line with a new id and the Monday it goes up. An id is never reused or changed.
export const WALL_SOURCES = ["app", "2am"];

export const TWO_AM_QUEUE: { id: string; monday: string; body: string }[] = [
  { id: "2a000000-0000-4000-8000-000000000001", monday: "2027-01-04", body: "Why do I feel disgusted whenever my husband touches me?" },
  { id: "2a000000-0000-4000-8000-000000000002", monday: "2027-01-04", body: "My wife doesn't kiss, hug or touch me anymore. Is she cheating?" },
  { id: "2a000000-0000-4000-8000-000000000003", monday: "2027-01-11", body: "How can I get my husband to start touching me again?" },
  { id: "2a000000-0000-4000-8000-000000000004", monday: "2027-01-11", body: "My husband never touches, kisses, or holds my hand other than during sex. Is this normal?" },
];

const ukToday = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now);

export const dueTwoAm = (now = new Date()) => TWO_AM_QUEUE.filter((q) => q.monday <= ukToday(now));

/** Run nightly: puts every question whose Monday has come on the wall. One already there is left exactly as it is,
 *  so her edits, answers and hides are never undone. */
export async function placeTwoAm(now = new Date()) {
  const rows = dueTwoAm(now).map((q) => ({
    id: q.id, item_id: "question", item_title: "Question", body: q.body, member_email: null,
    kind: "question", source: "2am", answered: false, created_at: `${q.monday}T00:00:00Z`,
  }));
  if (!rows.length) return { placed: 0 };
  const { data, error } = await supabaseAdmin.from("confession_messages").upsert(rows, { onConflict: "id", ignoreDuplicates: true }).select("id");
  if (error) throw new Error(error.message);
  return { placed: data?.length ?? 0 };
}
