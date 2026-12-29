import { supabaseAdmin } from "@/lib/supabase/admin";

// Juliette's answers that open by themselves on their day, like the cards and confessions (29 Dec 2026: "yes both
// voice & written on thurs"). Same rows as "Publish answer" on /admin/confessions, so she can edit them there after.
// The voice note goes in public/scrumptious-confessions/answers/ with its line in answer-audio.json.
type DueAnswer = { question_id: string; publish_on: string; answer: string };

const DUE_ANSWERS: DueAnswer[] = [
  {
    question_id: "1e18198c-2852-4d8a-b86d-8744f8bb4820",
    publish_on: "2026-12-31",
    answer: "Take a breath here, because a lot of us know this one, and it's really common.\n\nWhen Touch only ever turns up as the start of something, your body learns that. He starts to caress your back or your neck and your shoulders are already up. You're working out in your mind, do I want sex tonight? Most of the women I work with move away. He sees that as rejection, and you lose the cuddle as well.\n\nHe may have no idea that this is what it feels like for you. So tell him, at a moment when he's not doing it: \"I love it when you Touch me, and I'd love more of it. Little Touch Points during the day that don't lead to sex, but to closeness. Can we try three minutes tonight, and then we stop?\"\n\nSet a timer for three minutes. Put his hand on the small of your back. Both of you breathe. Notice where your body feels tight and where it expands. Notice if your mind goes, oh my god, this is sex. Breathe in through your nose and out of your mouth. This is a pattern you're both in.\n\nIf it feels good, tell him: \"Yes, you may. Please stay and breathe with me.\" Your body gets to find out that his hand can just be his hand.\n\nWhen I'm cooking, Alex will often stand behind me and hold the small of my back. My shoulders come down, I take a breath and I melt into him for a little moment.\n\nWhere would you want his hand tonight, if you knew it was only for three minutes?",
  },
];

/** Puts in every answer whose day has come (UK date). An answer she has already published is never touched. */
export async function publishDueAnswers(): Promise<{ published: number }> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  let published = 0;
  for (const d of DUE_ANSWERS.filter((x) => x.publish_on <= today)) {
    const { data: q, error: e1 } = await supabaseAdmin.from("confession_messages").select("body, answered").eq("id", d.question_id).eq("kind", "question").maybeSingle();
    if (e1) throw new Error(e1.message);
    if (!q || q.answered) continue;
    const { data: had, error: e2 } = await supabaseAdmin.from("confession_messages").select("id").eq("kind", "answer").eq("item_id", d.question_id).limit(1);
    if (e2) throw new Error(e2.message);
    if (!had?.length) {
      const { error } = await supabaseAdmin.from("confession_messages").insert({ item_id: d.question_id, item_title: q.body, body: d.answer, member_email: null, kind: "answer", source: "app", answered: true });
      if (error) throw new Error(error.message);
      published++;
    }
    const { error: e3 } = await supabaseAdmin.from("confession_messages").update({ answered: true }).eq("id", d.question_id);
    if (e3) throw new Error(e3.message);
  }
  return { published };
}
