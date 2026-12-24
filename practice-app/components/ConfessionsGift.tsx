"use client";

// ONE GIFT PAGE for summits, talks and friends (10 Dec 2026, Juliette: "can we set this up as a summit or
// special page for summits etc", "I have another one in February and in March I am doing my talk").
// Each gift is one entry in lib/content/gifts.ts (its line, its Kit tag). Same offer for all:
// first month free, then £55 a month for life (code SCRUMPTIOUS55); ?from=<slug> tags the Stripe checkout.
// Started as the RECLAIM YOU summit gift (10 Dec 2026, Juliette: "give them the sign-in page... with a coupon",
// "how we did it for the Let Her Land bundle"). A copy of the free Touch Base page with its own
// email gate (Kit tag 27196945) and, at the end, the Scrumptious Confessions door at the summit
// price: first month free, then £55 a month for life (code SCRUMPTIOUS55, see
// app/api/confessions/checkout). Touch Base words are hers, unchanged, from /practice/touch-base.
//
// Every word of the practice, the "why it works" and the closing line is
// Juliette's, unchanged. What is new is the doing: the 1 to 10 rating she
// already asks for (before, two minute timer, after), and a 7 day
// morning/evening tracker. Saved on this phone only.
// No guided audio here (4 Nov, Juliette): "it is free - they dont get this
// version". The video stays. The music version lives in the paid apps.
//
// Photos: press shoot portraits used on no other page (27 Oct).

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import PracticeTimer from "@/components/PracticeTimer";
import { TellMe } from "@/components/TellMe";
import { FreeEmailGate } from "@/components/FreeEmailGate";

const GOLD = "#DDC98E";
const LOG_KEY = "ffy.touchbase.log.v1";

type Entry = { d: string; slot: "am" | "pm"; b: number; a: number };

const today = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};
const readLog = (): Entry[] => {
  try { const v = JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
};
const dayIndex = (start: string, d: string) =>
  Math.round((new Date(d + "T12:00").getTime() - new Date(start + "T12:00").getTime()) / 86400000);

const STEPS: [string, string][] = [
  ["Press thumb to forefinger:", "begin with this simple, grounding gesture."],
  ["Move slowly, like honey:", "feel every ridge of your skin. Slower than you think slow is. Then slower still."],
  ["Notice and release:", "notice where you want to speed up, notice the thoughts that rise, and let them pass."],
  ["Remind yourself:", "there is no tiger in the room. I am safe."],
  ["Two minutes, twice a day:", "morning and evening. Before you begin, rate how you feel one to ten. After two minutes, rate again."],
];

import type { Freebie } from "@/components/FreeEmailGate";
import { giftFor } from "@/lib/content/gifts";

export default function ConfessionsGift({ slug, freebie }: { slug: string; freebie: Freebie }) {
  const gift = giftFor(slug);
  const [log, setLog] = useState<Entry[]>([]);
  useEffect(() => setLog(readLog()), []);

  const save = (e: Entry) => {
    const next = [...log, e];
    setLog(next);
    try { localStorage.setItem(LOG_KEY, JSON.stringify(next)); } catch {}
  };

  return (
    <main className="min-h-screen bg-[#1a1814] text-[#f1ece2]">
      <div className="relative h-[58vh] min-h-[380px] w-full overflow-hidden">
        <Image src="/let-her-land/photos/confessions.jpg" alt="Scrumptious Confessions cover art" fill priority sizes="100vw" className="object-cover object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1814]/50 via-transparent to-[#1a1814]" />
        <div className="absolute left-0 top-0 p-4">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-[#DDC98E]/40 bg-black/20 px-4 py-2 text-sm font-medium text-[#DDC98E] backdrop-blur-sm">
            ← FFY app
          </Link>
        </div>
      </div>

      <div className="relative mx-auto mt-2 max-w-xl px-6 pb-16">
        {/* 10 Dec (Juliette): "it needs to show as Scrumptious Confessions, and Touch Base is a part of this". */}
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#DDC98E]">{gift.kicker}</p>
        <h1 className="mt-3 font-display text-[42px] font-light leading-[1.05]">Scrumptious Confessions</h1>
        <p className="mt-4 text-lg text-[#a79f90]">Your first month free. Then £55 a month instead of £111, for as long as you stay.</p>

        <Confessions slug={slug} because={gift.because} />

        {/* Touch Base, part of Confessions: its OWN logo, never the cards emblem (Juliette, 10 Dec). */}
        <div className="mt-14 flex items-center gap-4">
          <Image src="/reclaim-you/touch-base-logo.png" alt="The Touch Base® logo: thumb pressed to forefinger" width={72} height={72} className="h-[72px] w-[72px] rounded-full shadow-[0_0_40px_-6px_rgba(221,201,142,0.7)]" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#DDC98E]">Inside Confessions, every day</p>
            <h2 className="mt-1 font-display text-[30px] font-light leading-[1.1]">Touch Base®, the Anchor</h2>
          </div>
        </div>
        <p className="mt-4 text-lg text-[#a79f90]">A tiny gesture. A massive shift. Two minutes, no equipment.</p>

        <FreeEmailGate freebie={freebie}>
        <a href="#try" className="mt-8 inline-flex items-center rounded-full bg-[#DDC98E] px-7 py-4 font-display text-lg font-medium text-[#1a1814]">
          Do it now →
        </a>

        <Section eyebrow="Watch">
          <div className="overflow-hidden rounded-2xl bg-black" style={{ position: "relative", paddingBottom: "56.25%" }}>
            <iframe
              src="https://player.vimeo.com/video/1223329859?speed=1&title=0&byline=0&portrait=0&dnt=1"
              title="Touch Base®, the video"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
            />
          </div>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-[#f1ece2]/90">
            This is the tool Juliette teaches every single client. It&rsquo;s discreet enough that no one around you will
            notice, but your body will.
          </p>
        </Section>

        <Section eyebrow="The Practice">
          <div className="grid gap-3">
            {STEPS.map(([h, t], i) => (
              <div key={h} className="flex gap-3.5 rounded-[18px] border border-[#DDC98E]/20 bg-[#211e19] p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDC98E]/60 font-display text-[#DDC98E]">{i + 1}</span>
                <p className="leading-relaxed"><span className="font-display font-medium text-[#DDC98E]">{h}</span> {t}</p>
              </div>
            ))}
          </div>
        </Section>

        <div id="try" className="scroll-mt-6">
          <TryIt onSave={save} />
        </div>

        <Month log={log} />

        {/* Why it works, 27 Oct: her ask, "this needs to pop", each line on its own */}
        <div className="mt-10 rounded-[22px] bg-gradient-to-b from-[#0D3535] to-[#0D3535]/60 px-5 py-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: GOLD }}>Why it works</p>
          <p className="mt-3 text-[15px] leading-relaxed text-[#f1ece2]/70">
            Paired with slowness, breath and attention, this gesture downregulates the stress response.
          </p>
          <p className="mt-5 font-display text-[27px] font-light leading-[1.2] text-[#EEDE80]">
            You are gently teaching your system to associate this moment with safety.
          </p>
          <div className="mt-7 grid gap-3">
            {[
              ["31", "Thirty-one days,", "it becomes automatic."],
              ["90", "Ninety days,", "it is muscle memory, you will reach for it instinctively."],
            ].map(([num, lead, rest]) => (
              <div key={num} className="flex items-center gap-4 rounded-[18px] border border-[#DDC98E]/40 bg-[#1a1814]/40 px-4 py-4">
                <span className="w-[64px] shrink-0 text-center font-display text-[44px] font-light leading-none text-[#DDC98E]">{num}</span>
                <p className="leading-snug">
                  <span className="block text-[13px] uppercase tracking-[0.14em] text-[#DDC98E]">{lead}</span>
                  <span className="mt-1 block font-display text-[19px] text-[#f1ece2]">{rest}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-10 text-center font-display text-[24px] font-light leading-snug">
          The body follows the focus. Give it something worth finding.
        </p>

        <TellMe line="I just did Touch Base. What came up for me: " />
        </FreeEmailGate>
      </div>
    </main>
  );
}

// 24 Dec 2026: the button goes to the waitlist while new sign-ups are paused (it was checkout?code=SCRUMPTIOUS55).
const INSIDE = [
  "Monday: a confession in my voice",
  "Wednesday: a poem",
  "Thursday: my answers to your questions, never your name",
  "Friday: a meditation, with music",
  "Every day: Touch Base, 5 minutes with my voice",
  "Every month you stay, a new programme opens that's yours to keep",
];

function Confessions({ slug, because }: { slug: string; because: string }) {
  return (
    <section className="mt-8 overflow-hidden rounded-[22px] border border-[#DDC98E] bg-[#211e19]">
      <div className="px-5 py-6">
        <p className="text-[1.05rem] leading-relaxed text-[#f1ece2]/90">
          People tell me they could listen to my voice for hours. So I built an app where you can.
        </p>
        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: GOLD }}>What&rsquo;s inside, a little every day</p>
        <ul className="mt-3 grid gap-2">
          {INSIDE.map((l) => (
            <li key={l} className="flex gap-2.5 leading-snug"><span className="text-[#DDC98E]">✦</span><span>{l}</span></li>
          ))}
        </ul>
        <div className="mt-6 rounded-[18px] bg-[#0D3535] px-4 py-4">
          <p className="font-display text-[20px] leading-snug text-[#EEDE80]">Your first month free.</p>
          <p className="mt-1.5 leading-relaxed text-[#f1ece2]/90">
            Then £55 a month instead of £111, for as long as you stay, {because}.
            Stop before your month is up and you pay nothing.
          </p>
        </div>
        <a href="https://feelfullyyou.com/confessions-waitlist" className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#DDC98E] font-display text-[17px] font-medium text-[#1a1814]">
          Join the Confessions waitlist →
        </a>
      </div>
    </section>
  );
}

function Section({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: GOLD }}>{eyebrow}</p>
      {children}
    </section>
  );
}

function Rate({ label, value, onPick }: { label: string; value: number | null; onPick: (n: number) => void }) {
  return (
    <div>
      <p className="font-display text-lg">{label}</p>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            className={`h-11 rounded-full border font-display text-[17px] ${value === n ? "border-[#DDC98E] bg-[#DDC98E] text-[#1a1814]" : "border-[#DDC98E]/30 text-[#f1ece2]/85"}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function TryIt({ onSave }: { onSave: (e: Entry) => void }) {
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const [saved, setSaved] = useState<Entry | null>(null);

  const finish = () => {
    if (before === null || after === null) return;
    const e: Entry = { d: today(), slot: new Date().getHours() < 14 ? "am" : "pm", b: before, a: after };
    onSave(e);
    setSaved(e);
  };

  return (
    <section className="mt-12 rounded-[22px] border border-[#DDC98E] bg-gradient-to-b from-[#0D3535]/60 to-[#211e19] px-5 py-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: GOLD }}>Do it now</p>
      <h2 className="mt-2 font-display text-[28px] font-light leading-tight">Two minutes. Right where you are.</h2>

      {saved ? (
        <div className="mt-6 text-center">
          <p className="font-display text-[22px]">{saved.slot === "am" ? "Morning" : "Evening"} done ✓</p>
          <p className="mt-4 flex items-center justify-center gap-4 font-display text-[40px] font-light text-[#DDC98E]">
            <span>{saved.b}</span><span className="text-2xl text-[#a79f90]">→</span><span>{saved.a}</span>
          </p>
          <p className="mt-1 text-sm text-[#a79f90]">Before, then after. It&rsquo;s on your month below.</p>
          <button type="button" onClick={() => { setSaved(null); setBefore(null); setAfter(null); }} className="mt-5 text-sm text-[#DDC98E] underline underline-offset-4">
            Do another one
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-7">
          <Rate label="1. Before you begin, how do you feel?" value={before} onPick={setBefore} />
          <div className={before === null ? "pointer-events-none opacity-40" : ""}>
            <p className="mb-3 flex items-center gap-3 font-display text-lg">
              <Image src="/reclaim-you/touch-base-logo.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
              2. Thumb to forefinger. Slowly, like honey.
            </p>
            <PracticeTimer minutes={[2]} label="Your two minutes" dark solo />
          </div>
          <div className={before === null ? "pointer-events-none opacity-40" : ""}>
            <Rate label="3. Now, how do you feel?" value={after} onPick={setAfter} />
          </div>
          <button
            type="button"
            onClick={finish}
            disabled={before === null || after === null}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#DDC98E] font-display text-[16px] font-medium text-[#1a1814] disabled:opacity-40"
          >
            I did it ✓
          </button>
        </div>
      )}
    </section>
  );
}

function Month({ log }: { log: Entry[] }) {
  if (!log.length) {
    return (
      <section className="mt-10 rounded-[22px] border border-[#DDC98E]/20 bg-[#211e19] px-5 py-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: GOLD }}>Your first 7 days</p>
        <p className="mt-2 text-[#a79f90]">Your first one starts your week. Morning and evening each get a dot.</p>
      </section>
    );
  }
  const start = log.map((e) => e.d).sort()[0];
  const n = Math.min(DAYS, dayIndex(start, today()) + 1);
  const get = (i: number, slot: "am" | "pm") =>
    [...log].reverse().find((e) => dayIndex(start, e.d) === i && e.slot === slot);
  return (
    <section className="mt-10 rounded-[22px] bg-[#F6EFE0] px-4 py-5 text-[#1a1814] shadow-[0_0_40px_-12px_rgba(238,222,128,0.5)]">
      <div className="flex items-baseline justify-between px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0D3535]">Your first 7 days</p>
        <p className="text-sm text-[#6b6559]">Day {n} of {DAYS} · <b className="text-[#0D3535]">{log.length} done</b></p>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {Array.from({ length: DAYS }, (_, i) => {
          const am = get(i, "am");
          const pm = get(i, "pm");
          const star = MILESTONES.includes(i + 1);
          const reached = star && n >= i + 1 && (am || pm);
          return (
            <div
              key={i}
              className={`flex flex-col items-center gap-1 rounded-xl py-1.5 ${am || pm ? "bg-white" : "bg-white/45"} ${i === n - 1 ? "ring-2 ring-[#0D3535]" : ""}`}
            >
              <span className={`text-[11px] font-medium ${reached ? "text-[#b8902f]" : "text-[#6b6559]"}`}>
                {star ? (reached ? "★" : "☆") : i + 1}
              </span>
              <span className="flex gap-1">
                <Dot e={am} />
                <Dot e={pm} />
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 px-1 text-[13px] text-[#4a443b]">
        {MOODS.map((m) => (
          <span key={m.label} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full ring-1 ring-[#C29A4E]/60" style={{ background: m.color }} />
            {m.label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">Left dot morning, right dot evening</span>
        <span className="inline-flex items-center gap-1.5">★ your first week</span>
      </div>
    </section>
  );
}

// How they felt AFTER the two minutes picks the colour (27 Oct, Juliette:
// "a bit more fun and playful, maybe different colour dots").
const MOODS = [
  { min: 8, label: "Glowing", color: "#EEDE80" },
  { min: 5, label: "Warm", color: "#C29A4E" },
  { min: 1, label: "Settling", color: "#0D3535" },
];
const MILESTONES = [7];
// A taster, not the whole month (27 Oct, Juliette: "31 days is way too
// fucking much... This is just a freebie").
const DAYS = 7;

function Dot({ e }: { e?: Entry }) {
  if (!e) return <span className="h-3.5 w-3.5 rounded-full border-[1.5px] border-dashed border-[#c9bfa9]" />;
  const m = MOODS.find((x) => e.a >= x.min) ?? MOODS[2];
  return <span className="h-3.5 w-3.5 rounded-full ring-1 ring-[#C29A4E]/60" style={{ background: m.color }} title={`${e.b} → ${e.a}`} />;
}
