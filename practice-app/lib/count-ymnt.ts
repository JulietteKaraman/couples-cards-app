// Anonymous, fire-and-forget counting for Yes, Maybe, Not Today (spec R20).
// Sends only: the event, a touch id, giving or receiving, a colour, and the person's own "I am" answer.
// Never a name, email, user id, IP address, free text or the share link. See app/api/count-ymnt/route.ts.
export type YmntEvent =
  | "ymnt_open" | "ymnt_done" | "ymnt_shared" | "ymnt_compare_done" | "ymnt_buy_click" | "ymnt_buy_one_touch"
  | "ymnt_answer" | "ymnt_answer_undo";

export function countYmnt(e: YmntEvent, f: { touch?: string; side?: string; colour?: string; iam?: string } = {}) {
  try {
    fetch("/api/count-ymnt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ e, touch: f.touch, side: f.side, colour: f.colour, iam: f.iam }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
