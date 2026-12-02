"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Cormorant_Garamond } from "next/font/google";
import { FEELS } from "@/components/Interactive";
import { count } from "@/lib/count";
import VoicePlayer from "@/components/VoicePlayer";
import { FreeEmailGate } from "@/components/FreeEmailGate";
import { Blocks } from "@/components/Blocks";
import type { ContentBlock } from "@/lib/content/blocks";

// THE TASTE (28 Oct 2026). A free, open page: no sign-in. One practice that
// is NOT one of the 31 days, in Juliette's voice, laid out exactly like a day
// in the app so people feel what the month is like before they pay.
// Juliette: "make them have an experience of what it's like in the app, so
// that some of the bits are written... what did you feel, they can write it in".
// Her recording: Drive "Tp taster fruit.m4a" (28 Oct), transcribed in Descript.
// The written parts deepen the recording, they never repeat it word for word.

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["italic", "normal"] });
const BUY = "https://feelfullyyou.com/31-touch-points";
// 2 Dec 2026, Juliette: catch them at the end of the strawberry with the Trace first, 31 days second.
const TRACE = "https://feelfullyyou.com/the-trace";
const STEER = "https://feelfullyyou.com/steer";

const before: ContentBlock[] = [
  {
    kind: "tapCheck",
    key: "taste-fruit-ready",
    label: "Before you press play",
    items: [
      "One strawberry, raspberry or grape. Soft and juicy, nothing crunchy.",
      "You've decided who gives and who receives.",
      "Phone volume up, somewhere you won't be interrupted for three minutes.",
    ],
    done: "Ready. Press play.",
  },
];

const afterA: ContentBlock[] = [
  {
    kind: "pickOne",
    key: "taste-fruit-role",
    label: "Which were you today?",
    items: ["I gave", "I received"],
    chosenLabel: "Next time, swap.",
  },
];

const afterB: ContentBlock[] = [
  {
    kind: "notice",
    lines: [
      { text: "There's no right reaction.", emphasis: "bold" },
      { text: "A laugh. A blush. A \"not my thing\". Each one tells you something about what lights you up, and what doesn't." },
    ],
  },
];

// The example day's own "how did it feel" and "I did it", the same look as
// the 31 real days, kept on this phone only (not the buyer's month).
const DONE_KEY = "ffy.31tp.taste.done.v1";
const FEEL_KEY = "ffy.31tp.taste.feel.v1";
const GIVER_KEY = "ffy.31tp.taste.giver.v1";
const RECEIVER_KEY = "ffy.31tp.taste.receiver.v1";
// Two voices, two colours: giver in her gold, receiver in her soft blue #D8DFE1.
const NOTES = [
  { key: GIVER_KEY, who: "Giver", color: "#DDC98E", placeholder: "Leading felt..." },
  { key: RECEIVER_KEY, who: "Receiver", color: "#D8DFE1", placeholder: "Being told what to do felt..." },
] as const;
const lsGet = (k: string) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const lsSet = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

export default function TasteThirtyOneTouchPoints() {
  const [done, setDone] = useState(false);
  const [feel, setFeel] = useState("");
  const [giverNote, setGiverNote] = useState("");
  const [receiverNote, setReceiverNote] = useState("");
  useEffect(() => { setDone(lsGet(DONE_KEY) === "1"); setFeel(lsGet(FEEL_KEY)); count("taster_open", 0); setGiverNote(lsGet(GIVER_KEY)); setReceiverNote(lsGet(RECEIVER_KEY)); }, []);
  const markDone = () => { lsSet(DONE_KEY, "1"); setDone(true); count("taster_done", 0); };
  const chooseFeel = (id: string) => { lsSet(FEEL_KEY, id); setFeel(id); count("taster_feel", 0, id); };
  return (
    <main className="min-h-screen bg-[#070707] text-ffy-cream [background-image:radial-gradient(110%_55%_at_50%_0%,rgba(13,53,53,0.9)_0%,rgba(7,7,7,0)_70%)]">
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-6">
        <a href="/" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-[1.5px] border-[rgba(221,201,142,0.55)] px-4 text-sm text-[#DDC98E] transition hover:border-[#DDC98E]">
          ← FFY app
        </a>
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[#DDC98E]">
          31 Touch Points · a taste
        </p>

        <p className={`${serif.className} mt-5 text-[22px] font-medium leading-snug text-[#f1ece2]`}>
          This is what happened when ITV came to film a <em className="text-[#DDC98E]">celebrity couple</em> at my house.
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-[#cfc8bb]">
          Watch how he feeds her first. Then watch what I change.
        </p>

        <div className="relative mt-4 flex justify-center">
          {/* 28 Oct: 15 seconds of the ITV moment, with sound, tap to play (Juliette's call) */}
          <video
            src="/31-touch-points/taster-itv-full.mp4"
            poster="/31-touch-points/taster-itv-feeding-poster.jpg"
            controls
            playsInline
            preload="metadata"
            aria-label="A couple on ITV, first he feeds her a raspberry, then Juliette takes her through it"
            className="block h-auto w-full max-w-full rounded-3xl border-[1.5px] border-[rgba(221,201,142,0.45)] bg-black"
          />
        </div>

        <p className="mt-7 text-[11px] uppercase tracking-[0.18em] text-[#DDC98E]">Free · about three minutes · for two</p>
        <h1 className="mt-2 font-display text-3xl font-light leading-tight sm:text-4xl">A free taste of 31 Touch Points</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-[#cfc8bb]">
          31 Touch Points is a month of small touch dates for two, on your phone. This is the first one, free. It&rsquo;s called The Fruit.
        </p>
        <p className="mt-3 text-[17px] font-medium leading-relaxed text-[#f1ece2]">
          He leads. She receives. I&rsquo;ll talk you both through it.
        </p>

        {/* 26 Nov 2026 (Juliette): free things ask for a first name and email first, so people land on the list. */}
        <FreeEmailGate freebie="the-fruit" skipFrom="form">
        <Blocks blocks={before} dark />

        <div className="mt-8">
          <VoicePlayer src="/31-touch-points/audio/taster-fruit.m4a" label="Listen: 3 minutes" dark />
        </div>

        <Blocks blocks={afterA} dark />

        {/* 2 Dec 2026, Juliette: "less dense", yellow line, two bold lines with dots. */}
        <div className="mt-6 rounded-2xl border border-[rgba(221,201,142,0.35)] bg-[#0d3535] px-5 py-6 text-left">
          <p className="font-display text-sm font-semibold uppercase tracking-wide text-[#DDC98E]">Why only one way</p>
          <p className="mt-3 text-[16px] leading-relaxed text-[#e6dfd1]">When you both give at the same time, nobody gets to receive.</p>
          <p className="mt-4 text-[18px] font-semibold leading-snug text-[#DDC98E]">Most couples do exactly that every day without noticing.</p>
          <ul className="mt-5 space-y-3 text-[19px] font-bold text-[#f1ece2]">
            {["He leads.", "She lets it happen."].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="h-3 w-3 shrink-0 rounded-full bg-[#DDC98E]" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[15px] leading-relaxed text-[#cfc8bb]">It sounds simple, and for a lot of couples it&rsquo;s the first time in years.</p>
        </div>

        <Blocks blocks={afterB} dark />

        {/* 2 Dec 2026, Juliette: explain why the tracking boxes are here. */}
        <p className="mt-10 border-l-2 border-[#DDC98E] pl-4 text-[15px] leading-relaxed text-[#e6dfd1]">
          This is how 31 Touch Points shows up on your phone every day, so you can track what&rsquo;s happening between you.
        </p>

        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-[#DDC98E]">What did you feel? A line each.</p>
        <div className="mt-3 space-y-3">
          {NOTES.map((n) => {
            const val = n.key === GIVER_KEY ? giverNote : receiverNote;
            const set = n.key === GIVER_KEY ? setGiverNote : setReceiverNote;
            return (
              <label key={n.key} className="block rounded-2xl border-[1.5px] p-4" style={{ borderColor: n.color, background: `${n.color}12` }}>
                <span className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.16em]" style={{ color: n.color }}>
                  <span className="h-3 w-3 rounded-full" style={{ background: n.color }} />{n.who}
                </span>
                <textarea
                  value={val}
                  onChange={(e) => { set(e.target.value); lsSet(n.key, e.target.value); }}
                  placeholder={n.placeholder}
                  rows={3}
                  className="mt-2 w-full resize-none bg-transparent text-[16px] leading-relaxed text-[#f1ece2] placeholder:text-[#f1ece2]/35 focus:outline-none"
                />
              </label>
            );
          })}
        </div>
        <p className="mt-2 text-[13px] text-[#8f877a]">Saved as you type, on this phone only. What you write stays on your phone. Not even I see it.</p>

        <div className="mt-10 rounded-3xl border border-[#DDC98E]/40 bg-[rgba(13,53,53,0.35)] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#DDC98E]">How did it feel?</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {FEELS.map((f) => (
              <button key={f.id} type="button" onClick={() => chooseFeel(f.id)}
                className={`flex items-center justify-center gap-2 whitespace-nowrap rounded-full border px-2 py-3 text-[14px] ${feel === f.id ? "border-[#DDC98E] bg-[rgba(221,201,142,0.15)] text-[#f1ece2]" : "border-[#DDC98E]/30 text-[#f1ece2]/80"}`}>
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: f.color }} />{f.label}
              </button>
            ))}
          </div>
          <p className="mt-5 text-[11px] uppercase tracking-[0.18em] text-[#a79f90]">Your month, one dot a day</p>
          <div className="mt-2 grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
            {Array.from({ length: 31 }, (_, i) => {
              const c = i === 0 ? FEELS.find((f) => f.id === feel)?.color : undefined;
              return (
                <span key={i} className="aspect-square rounded-full border border-[#DDC98E]/30"
                  style={c ? { background: c, borderColor: c } : undefined} />
              );
            })}
          </div>
          <p className="mt-3 text-sm text-[#a79f90]">
            {feel ? "That's your first dot. Every day you do colours the next one." : "Pick one, and watch your first dot colour in."}
          </p>
        </div>

        <div className="mt-8">
          {done ? (
            <div className="ffy-done rounded-3xl border-2 border-[#DDC98E] bg-[rgba(13,53,53,0.6)] p-6 text-center">
              <span className="block font-display text-4xl font-light leading-none text-[#DDC98E]">Done</span>
              <p className="mt-3 text-[15px] text-ffy-cream">That&rsquo;s what every day in the app feels like.</p>
              <button type="button" onClick={() => { lsSet(DONE_KEY, ""); setDone(false); }} className="mt-5 inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-[#DDC98E] px-6 text-[15px] text-[#DDC98E]">Do it again</button>
            </div>
          ) : (
            <button
              onClick={markDone}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#DDC98E] px-6 font-display text-[15px] font-medium text-[#070707] transition hover:bg-[#EEDE80] sm:w-auto"
            >
              I did it ✓
            </button>
          )}
        </div>

        {/* 2 Dec 2026, Juliette: "it should look more like Confessions... really beautiful". Photo cards, serif headline, gold ticks. */}
        {/* 2 Dec 2026, Juliette: "Yes, Steer first". The Facebook beard reel is about telling him what to do, so the first door matches it. */}
        <div className="relative mt-12 overflow-hidden rounded-3xl border border-[rgba(221,201,142,0.55)]">
          <Image src="/touch-map/taster-neck-kiss-poster.jpg" alt="Alex kissing Juliette's neck, his beard against her skin" fill sizes="(max-width: 640px) 100vw, 640px" className="object-cover" style={{ objectPosition: "50% 38%" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(7,7,7,0.2)] via-[rgba(7,7,7,0.62)] to-[rgba(7,7,7,0.94)]" />
          <div className="relative flex min-h-[520px] flex-col justify-end p-7 text-left">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#DDC98E]">Next, tell him what you like</p>
            <h2 className={`${serif.className} mt-3 text-[44px] font-medium leading-[1.02] text-[#f1ece2]`}>Say it in <em className="text-[#DDC98E]">tiny words.</em></h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#e6dfd1]">Further down. A tiny bit forward. Slower. Most of us were never taught to say it, so we lie there and hope. The Steer is two minutes, my voice, and the words.</p>
            <a
              href={STEER}
              onClick={() => count("taster_steer_click", 0)}
              className="mt-7 inline-flex min-h-[56px] w-full items-center justify-center rounded-full bg-[#DDC98E] px-7 text-[17px] font-semibold text-[#070707] transition hover:bg-[#EEDE80]"
            >
              Get The Steer · £7
            </a>
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-3xl border border-[rgba(221,201,142,0.55)]">
          <Image src="/31-touch-points/hand-along-jaw.jpg" alt="Alex's hand tracing Juliette's jaw, her eyes closed" fill sizes="(max-width: 640px) 100vw, 640px" className="origin-center scale-[1.08] object-cover" style={{ objectPosition: "50% 58%" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(7,7,7,0.25)] via-[rgba(7,7,7,0.6)] to-[rgba(7,7,7,0.94)]" />
          <div className="relative flex min-h-[560px] flex-col justify-end p-7 text-left">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#DDC98E]">Then, to feel more of that</p>
            <h2 className={`${serif.className} mt-3 text-[46px] font-medium leading-[1.02] text-[#f1ece2]`}>He leads.<br /><em className="text-[#DDC98E]">She receives.</em></h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#e6dfd1]">The strawberry was three minutes. The Trace is ten, and it&rsquo;s where the wanting wakes up. My voice tells him every step, so all she has to do is feel.</p>
            <ul className="mt-5 space-y-2.5 text-[15px] text-[#f1ece2]">
              {["Fully clothed. Ten minutes.", "My voice guides you both.", "Opens on your phone the minute you pay."].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#DDC98E" /><path d="M7 12.5l3.3 3.2L17 9" stroke="#070707" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {t}
                </li>
              ))}
            </ul>
            <a
              href={TRACE}
              onClick={() => count("taster_trace_click", 0)}
              className="mt-7 inline-flex min-h-[56px] w-full items-center justify-center rounded-full bg-[#DDC98E] px-7 text-[17px] font-semibold text-[#070707] transition hover:bg-[#EEDE80]"
            >
              Try The Trace · £17
            </a>
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-3xl border border-[rgba(221,201,142,0.35)]">
          <Image src="/31-touch-points/ja-cheek-kiss-laughing.jpg" alt="Juliette hugging Alex from behind, kissing his cheek, both laughing" fill sizes="(max-width: 640px) 100vw, 640px" className="object-cover" style={{ objectPosition: "50% 26%" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(7,7,7,0.2)] via-[rgba(7,7,7,0.62)] to-[rgba(7,7,7,0.94)]" />
          <div className="relative flex min-h-[560px] flex-col justify-end p-7 text-left">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#DDC98E]">Or all 31 days</p>
            <h2 className={`${serif.className} mt-3 text-[42px] font-medium leading-[1.04] text-[#f1ece2]`}>Thirty-one days.<br /><em className="text-[#DDC98E]">All different.</em></h2>
            <ul className="mt-5 space-y-2 text-[15px] text-[#f1ece2]">
              <li>🔒 The Kitchen Spin</li>
              <li>🔒 The Neck Kiss</li>
              <li>🔒 Telly Hands</li>
              <li>🔒 Greedy Hands</li>
              <li className="text-[#cfc8bb]">…and 27 more</li>
            </ul>
            <p className="mt-4 text-[15px] text-[#e6dfd1]">One a day, my voice in your ear, a few minutes each. Day one opens the minute you join.</p>
            <a
              href={BUY}
              onClick={() => count("taster_buy_click", 0)}
              className="mt-7 inline-flex min-h-[56px] w-full items-center justify-center rounded-full border-[1.5px] border-[#DDC98E] px-7 text-[17px] font-semibold text-[#DDC98E] transition hover:bg-[rgba(221,201,142,0.14)]"
            >
              Get all 31 · £27
            </a>
          </div>
        </div>
        </FreeEmailGate>
      </div>
      <style>{`
        @keyframes ffyDone { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
        .ffy-done { animation: ffyDone .6s cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .ffy-done { animation: none; } }
      `}</style>
    </main>
  );
}
