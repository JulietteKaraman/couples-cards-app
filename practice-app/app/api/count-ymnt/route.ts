import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import touchData from "@/lib/content/yes-maybe-not-today-touches.json";

// Anonymous counting for Yes, Maybe, Not Today (spec R20, 24 Dec 2026).
// Stores the event, a touch id, giving or receiving, a colour and the person's own "I am" answer,
// plus the time. Never a user id, email, IP address, share link or any text they typed.
// The request is read for those five fields only: no headers, no cookies, nothing else is looked at.
// Fire-and-forget: a failure here never affects the page.
const EVENTS = new Set(["ymnt_open", "ymnt_done", "ymnt_shared", "ymnt_compare_done", "ymnt_buy_click", "ymnt_buy_one_touch", "ymnt_answer", "ymnt_answer_undo"]);
const ANSWER_EVENTS = new Set(["ymnt_answer", "ymnt_answer_undo"]);
const TOUCHES = new Set(touchData.sections.flatMap((s) => s.touches.map((t) => t.id)));
const SIDES = new Set(["giving", "receiving"]);
const COLOURS = new Set(["green", "orange", "red", "blue", "black"]);
const IAM = new Set(["woman", "man", "non-binary"]);

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const event = String(b?.e ?? "");
    if (!EVENTS.has(event)) return NextResponse.json({ ok: false }, { status: 400 });
    const row: { event: string; touch: string | null; side: string | null; colour: string | null; iam: string | null } = {
      event, touch: null, side: null, colour: null, iam: IAM.has(b?.iam) ? b.iam : null,
    };
    if (ANSWER_EVENTS.has(event)) {
      // An answer row is only worth keeping with all three fields, each from the fixed lists.
      if (!TOUCHES.has(b?.touch) || !SIDES.has(b?.side) || !COLOURS.has(b?.colour)) {
        return NextResponse.json({ ok: false }, { status: 400 });
      }
      row.touch = b.touch;
      row.side = b.side;
      row.colour = b.colour;
    }
    await supabaseAdmin.from("ymnt_counts").insert(row);
  } catch {
    // never surface
  }
  return NextResponse.json({ ok: true });
}
