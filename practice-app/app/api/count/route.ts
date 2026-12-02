import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Anonymous counting (28 Oct 2026). Juliette: what people write stays on
// their phone; we only count what they DO. Stores the event, a day number
// and a feeling colour. Never a user id, email, IP address or any text they
// typed. Fire-and-forget: a failure here never affects the page.
const EVENTS = new Set(["sj_open", "sj_begin", "sj_answer", "sj_copy", "sj_join_click", "lhl_open", "lhl_sacred_click", "lhl_confessions_click", "lhl_part_done", "lhl_day", "lhl_landed_yes", "lhl_landed_maybe", "lhl_landed_no", "lhl_tb_done", "taster_open", "taster_done", "taster_feel", "taster_buy_click", "taster_trace_click", "taster_steer_click", "day_done", "day_feel", "htflaw_solo", "htflaw_lab", "tm_taster_open", "tm_taster_done", "tm_taster_buy_click", "tm_day_done", "tm_vip_click", "wssr_open", "wssr_done", "wssr_solo", "fs_open", "fs_day", "trace_open", "steer_open", "steer_done", "trace_done", "fifteen_open", "fifteen_done", "ritual_open", "ritual_done", "answers_open", "answers_done", "closer_open", "closer_done", "repair_open", "repair_done"]);
const FEELS = new Set(["laughed", "close", "awkward", "flat", "little", "bit", "range"]);

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const event = String(b?.e ?? "");
    if (!EVENTS.has(event)) return NextResponse.json({ ok: false }, { status: 400 });
    const day = Number.isInteger(b?.day) && b.day >= 0 && b.day <= 31 ? b.day : null;
    const feel = FEELS.has(b?.feel) ? b.feel : null;
    await supabaseAdmin.from("anon_counts").insert({ event, day, feel });
  } catch {
    // never surface
  }
  return NextResponse.json({ ok: true });
}
