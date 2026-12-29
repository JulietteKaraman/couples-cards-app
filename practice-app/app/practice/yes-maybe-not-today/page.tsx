"use client";

// YES, MAYBE, NOT TODAY. specs/yes-maybe-not-today.md (24 Dec 2026). Juliette's own colour key,
// her words, her touches. A first name and email first (FreeEmailGate), then a list she marks for
// giving and for receiving, her own map, and a link her partner can fill in and compare against.
//
// Privacy, as built: every answer stays on the phone (localStorage). Only first name and email go to
// Kit (through the gate). The only answer data that leaves the phone is the anonymous counts in
// lib/count-ymnt.ts, and a share link the person sends themselves, which carries the answers after
// the # so they never reach a server. All her words and the comparison rules live in
// lib/content/yes-maybe-not-today.ts.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FreeEmailGate } from "@/components/FreeEmailGate";
import { useAuth } from "@/components/providers/AuthProvider";
import { countYmnt } from "@/lib/count-ymnt";
import {
  type Answers, type Colour, type Iam, type Side, type With,
  ALL_TOUCHES, BLACK_NOTE, COLOURS, COLOUR_BY_ID, COPY, IAM, KINKY_ID, KINKY_IDS, MAP_HEADING, MAP_ORDER,
  ONE_TOUCH_DECK, ONE_TOUCH_PRICE, ONE_TOUCH_URL, WITH,
  RED_VS_BLACK, SECTIONS, THIRTY_ONE_DECK, THIRTY_ONE_PRICE, THIRTY_ONE_URL, TOUCH_MAP_URL, VERDICT_ORDER, YMNT_FREEBIE, YMNT_PATH,
  answeredCount, buildMap, compare, makeHash, parseHash,
} from "@/lib/content/yes-maybe-not-today";

// ---- On the phone -----------------------------------------------------------------------
type View = "intro" | "list" | "map" | "compare";
type Store = {
  a: Answers; // her answers: touch id -> giving / receiving -> colour
  sec: number; // the section she is on
  skipK: boolean; // she skipped the Kinky section
  view: View;
  sent: Record<string, string>; // what was already counted anonymously, per "touch|side": "colour|iam" (so an undo matches its answer)
  doneSent: boolean; // "finished" is counted once per phone
};
const EMPTY: Store = { a: {}, sec: 0, skipK: false, view: "intro", sent: {}, doneSent: false };
const OWN_KEY = "ffy.ymnt.v1";
// A partner who opens a share link gets a fresh list of their own, kept apart from any list of theirs already on the phone.
const PARTNER_KEY = "ffy.ymnt.partner.v1";
const IAM_KEY = "ffy.ymnt.iam.v1";
// On my own or with a partner (Juliette, 24 Dec 2026): couples are offered 31 Touch Points, people on their own One Touch.
// Kept on the phone only, never counted or sent.
const WITH_KEY = "ffy.ymnt.with.v1";

function load(key: string, sig?: string): Store {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (!v || typeof v !== "object") return EMPTY;
    if (sig !== undefined && v.sig !== sig) return EMPTY;
    return { ...EMPTY, ...v, a: v.a ?? {}, sent: v.sent ?? {} };
  } catch {
    return EMPTY;
  }
}

const serifCls = "font-display font-light";
const card = "rounded-[24px] border border-[#DDC98E]/20 bg-[linear-gradient(160deg,#1f1c17_0%,#171512_100%)] p-5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)]";
const eyebrow = "text-[11px] font-medium uppercase tracking-[0.22em] text-[#DDC98E]";
const SHORT: Record<Colour, string> = { green: "You may", orange: "Ask first", red: "Not today", blue: "Try", black: "May not" };
const gold = "text-[#DDC98E]";
const btnPrimary = "inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#DDC98E] px-6 text-[16px] font-semibold text-[#070707] transition hover:bg-[#EEDE80]";
const btnQuiet = "inline-flex min-h-[48px] w-full items-center justify-center rounded-full border-[1.5px] border-[#DDC98E]/60 px-6 text-[15px] text-[#DDC98E] transition hover:border-[#DDC98E]";

// ---- Small pieces -----------------------------------------------------------------------
function TodayLine() {
  return <p className={`${serifCls} mt-4 text-[20px] leading-snug text-[#f1ece2]`}>{COPY.today}</p>;
}

function KeyBlock({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-label="Colour key" className={`${card} mt-5`}>
      <p className={eyebrow}>The colour key</p>
      <ul className={`mt-4 grid gap-2.5 ${compact ? "grid-cols-5" : "grid-cols-1"}`}>
        {COLOURS.map((c) => (
          <li key={c.id} className={compact ? "flex flex-col items-center gap-1.5 text-center" : "flex items-center gap-3 rounded-2xl bg-[#0f0e0c]/60 px-3 py-2.5"}>
            <span
              className={`${compact ? "h-7 w-7" : "h-8 w-8"} shrink-0 rounded-full shadow-[inset_0_-3px_6px_rgba(0,0,0,0.25)]`}
              style={{ background: c.hex, border: c.id === "black" ? "1.5px solid #8f877a" : "none" }}
              aria-hidden="true"
            />
            {compact ? (
              <span className="text-[11px] leading-tight text-[#e6dfd1]">{c.label}</span>
            ) : (
              <span className="text-[15px] leading-snug text-[#f1ece2]">
                <span className="font-semibold">{c.label}</span>
                {c.id === "black" ? <span className="block text-[13px] text-[#a79f90]">{BLACK_NOTE}</span> : null}
              </span>
            )}
          </li>
        ))}
      </ul>
      {!compact ? (
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-[#D1432F]/40 px-3 py-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#e98a7b]">Not today</p>
            <p className="mt-1 text-[14px] leading-snug text-[#e6dfd1]">is about today.</p>
          </div>
          <div className="rounded-2xl border border-[#8f877a]/60 px-3 py-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#cfc8bb]">You may not</p>
            <p className="mt-1 text-[14px] leading-snug text-[#e6dfd1]">is always.</p>
          </div>
        </div>
      ) : null}
      <p className="sr-only">{RED_VS_BLACK}</p>
    </section>
  );
}

function Hero() {
  return (
    <div className="relative mt-5 overflow-hidden rounded-[28px]">
      <Image
        src="/31-touch-points/ja-hand-hovering.jpg"
        alt="Juliette, eyes closed, a hand resting on her neck"
        width={902}
        height={1600}
        priority
        className="aspect-[4/5] w-full object-cover object-[50%_0%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,7,7,0)_35%,rgba(7,7,7,0.92)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className={eyebrow}>Free · about 15 minutes</p>
        <h1 className="mt-2 font-display text-[40px] font-light leading-[1.05] text-[#fefcfa] [text-wrap:balance]">{COPY.title}</h1>
        <p className="mt-2 text-[15px] leading-snug text-[#f1ece2]/90">{COPY.tagline}</p>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {COLOURS.map((c) => (
            <span key={c.id} className="h-2 w-8 rounded-full" style={{ background: c.hex, border: c.id === "black" ? "1px solid #8f877a" : "none" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Pills<T extends string>({ label, options, value, onPick }: { label: string; options: readonly { id: T; label: string }[]; value: T | ""; onPick: (v: T | "") => void }) {
  return (
    <div className="mt-5">
      <p className="text-[13px] text-[#a79f90]">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onPick(value === o.id ? "" : o.id)}
            className={`min-h-[44px] rounded-full border px-4 text-[14px] transition ${value === o.id ? "border-[#DDC98E] bg-[rgba(221,201,142,0.16)] text-[#fefcfa]" : "border-[#DDC98E]/30 text-[#f1ece2]/80 hover:border-[#DDC98E]/60"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function IamPick({ value, onPick }: { value: Iam | ""; onPick: (v: Iam | "") => void }) {
  return <Pills label={COPY.iamLabel} options={IAM} value={value} onPick={onPick} />;
}

function Dyad() {
  return (
    <section className="mt-8 border-l-2 border-[#DDC98E] pl-4">
      <p className={`${serifCls} text-[20px] leading-snug text-[#f1ece2]`}>{COPY.dyad}</p>
      <p className="mt-2 text-[12px] uppercase tracking-[0.16em] text-[#a79f90]">{COPY.dyadFrom}</p>
    </section>
  );
}

// One offer (R16), split by Juliette 24 Dec 2026: with a partner, 31 Touch Points; on their own, One Touch.
// Someone who already owns the one for them sees the Touch Map step instead (R17).
function OfferCard({ img, alt, title, line, href, cta, guarantee, onClick, testid }: { img: string; alt: string; title: string; line: string; href: string; cta: string; guarantee: string; onClick: () => void; testid: string }) {
  return (
    <div data-testid={testid} className="overflow-hidden rounded-[28px] border border-[#DDC98E]/60 bg-[#0D3535]/60 shadow-[0_24px_60px_-30px_rgba(0,0,0,1)]">
      <Image src={img} alt={alt} width={1000} height={1000} className="h-[220px] w-full object-cover object-[50%_30%]" />
      <div className="p-6 text-center">
        <p className={eyebrow}>Your next step</p>
        <h2 className={`${serifCls} mt-2 text-[34px] leading-tight text-[#fefcfa]`}>{title}</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-[#e6dfd1]">{line}</p>
        <a href={href} onClick={onClick} className={`${btnPrimary} mt-5`}>{cta}</a>
        <p className="mt-4 text-[13px] leading-relaxed text-[#cfc8bb]">{guarantee}</p>
      </div>
    </div>
  );
}

function EndScreen({ iam, withWho, onWith }: { iam: Iam | ""; withWho: With | ""; onWith: (v: With | "") => void }) {
  const { user, entitledCollections, entitlementsReady } = useAuth();
  // Ownership can only be known when signed in; signed out, the offer shows.
  if (user && !entitlementsReady) return <div className="mt-10 min-h-[160px]" aria-busy="true" />;
  if (!withWho) {
    return (
      <section data-testid="end-ask" className={`${card} mt-10 text-center`}>
        <p className={eyebrow}>Your next step</p>
        <p className={`${serifCls} mt-3 text-[24px] leading-snug text-[#fefcfa]`}>{COPY.withAsk}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {WITH.map((o) => (
            <button key={o.id} type="button" onClick={() => onWith(o.id)} className={btnQuiet}>{o.label}</button>
          ))}
        </div>
      </section>
    );
  }
  const solo = withWho === "solo";
  const owns = !!user && entitledCollections.includes(solo ? ONE_TOUCH_DECK : THIRTY_ONE_DECK);
  if (owns) {
    return (
      <section data-testid="end-touch-map" className={`${card} mt-10 text-center`}>
        <p className={eyebrow}>{solo ? COPY.ownerLineSolo : COPY.ownerLine}</p>
        <p className={`${serifCls} mt-3 text-[24px] leading-snug text-[#fefcfa]`}>{COPY.touchMapQuiet}</p>
        <a href={TOUCH_MAP_URL} className={`${btnPrimary} mt-5`}>See The Touch Map</a>
      </section>
    );
  }
  return (
    <section data-testid="end-offer" className="mt-10">
      {solo ? (
        <OfferCard
          testid="offer-one-touch"
          img="/offers/sales/one-touch.jpg"
          alt="One Touch"
          title="One Touch"
          line={COPY.oneTouchLine}
          href={ONE_TOUCH_URL}
          cta={`Get One Touch · ${ONE_TOUCH_PRICE}`}
          guarantee={COPY.oneTouchGuarantee}
          onClick={() => countYmnt("ymnt_buy_one_touch", { iam: iam || undefined })}
        />
      ) : (
        <OfferCard
          testid="offer-31tp"
          img="/31-touch-points/ja-pool-foreheads.jpg"
          alt="Juliette and Alex holding each other"
          title="31 Touch Points"
          line={COPY.offerLine}
          href={THIRTY_ONE_URL}
          cta={`Get 31 Touch Points · ${THIRTY_ONE_PRICE}`}
          guarantee={COPY.guarantee}
          onClick={() => countYmnt("ymnt_buy_click", { iam: iam || undefined })}
        />
      )}
      <p className="mt-5 text-center text-[14px] leading-relaxed text-[#a79f90]">
        When you want your whole body mapped, that&apos;s{" "}
        <a href={TOUCH_MAP_URL} className="text-[#DDC98E] underline underline-offset-4">The Touch Map</a>.
      </p>
      <p className="mt-3 text-center">
        <button type="button" onClick={() => onWith(solo ? "couple" : "solo")} className="min-h-[44px] text-[13px] text-[#a79f90] underline underline-offset-4">
          {solo ? "Doing this with a partner?" : "Doing this on your own?"}
        </button>
      </p>
    </section>
  );
}

function ColourRow({ side, value, onPick, touchText }: { side: Side; value?: Colour; onPick: (c: Colour) => void; touchText: string }) {
  const sideLabel = side === "giving" ? "Giving" : "Receiving";
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#DDC98E]">{sideLabel}</span>
        <span className="text-right text-[13px] text-[#cfc8bb]">{value ? COLOUR_BY_ID[value].label : <span className="text-[#7d766a]">Tap a colour</span>}</span>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {COLOURS.map((c) => {
          const on = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              aria-label={`${touchText}, ${sideLabel.toLowerCase()}: ${c.name}, ${c.label}`}
              onClick={() => onPick(c.id)}
              className="group flex flex-col items-center gap-1"
            >
              <span
                className={`flex h-12 w-full items-center justify-center rounded-2xl text-[18px] font-bold transition duration-150 group-active:scale-95 ${on ? "scale-[1.04] ring-2 ring-[#FEFCFA] ring-offset-2 ring-offset-[#1b1915]" : ""}`}
                style={{
                  background: c.hex,
                  color: c.ink,
                  border: c.id === "black" ? "1.5px solid #8f877a" : "none",
                  opacity: value && !on ? 0.32 : 1,
                  boxShadow: on ? "0 8px 18px -8px " + c.hex : "inset 0 -4px 8px rgba(0,0,0,0.18)",
                }}
              >
                {on ? "✓" : ""}
              </span>
              <span className={`text-[10.5px] leading-none ${on ? "text-[#fefcfa]" : "text-[#8f877a]"}`} aria-hidden="true">{SHORT[c.id]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ShareBox({ url, onShareNative }: { url: string; onShareNative?: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={`${card} mt-4`}>
      <label className="block text-[13px] text-[#a79f90]" htmlFor="ymnt-link">Your link</label>
      <input
        id="ymnt-link"
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-2 w-full rounded-full border border-[#DDC98E]/40 bg-[#1a1814] px-4 py-3 text-[14px] text-[#f1ece2]"
      />
      <div className="mt-3 grid gap-2">
        <button type="button" onClick={copy} className={btnPrimary}>{copied ? "Copied" : "Copy the link"}</button>
        {onShareNative ? <button type="button" onClick={onShareNative} className={btnQuiet}>Send it from my phone</button> : null}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[#a79f90]">{COPY.shareExplain}</p>
    </div>
  );
}

// ---- The practice -----------------------------------------------------------------------
type Link = null | "bad" | { kind: "share" | "back"; theirs: Answers };

function Practice() {
  const [ready, setReady] = useState(false);
  const [link, setLink] = useState<Link>(null);
  const [store, setStore] = useState<Store>(EMPTY);
  const [storageOk, setStorageOk] = useState(true);
  const [iam, setIamState] = useState<Iam | "">("");
  const [withWho, setWithState] = useState<With | "">("");
  const [shareUrl, setShareUrl] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [backUrl, setBackUrl] = useState("");

  const storeRef = useRef<Store>(EMPTY);
  const keyRef = useRef(OWN_KEY);
  const sigRef = useRef("");
  const iamRef = useRef<Iam | "">("");
  const timers = useRef<Map<string, number>>(new Map());
  const sharedCounted = useRef(false);
  const compareCounted = useRef(false);

  const persist = useCallback((s: Store) => {
    try {
      const body = keyRef.current === PARTNER_KEY ? { ...s, sig: sigRef.current } : s;
      localStorage.setItem(keyRef.current, JSON.stringify(body));
    } catch {
      setStorageOk(false);
    }
  }, []);

  const update = useCallback((fn: (s: Store) => Store) => {
    const next = fn(storeRef.current);
    storeRef.current = next;
    setStore(next);
    persist(next);
  }, [persist]);

  // ---- Anonymous counts: the latest colour per touch per phone, not every tap (R20) ----
  const flushKey = useCallback((k: string) => {
    timers.current.delete(k);
    const s = storeRef.current;
    const [touch, side] = k.split("|");
    const cur = s.a[touch]?.[side as Side];
    const prev = s.sent[k];
    const [prevColour, prevIam] = prev ? prev.split("|") : ["", ""];
    if (cur === (prevColour || undefined)) return;
    if (prevColour) countYmnt("ymnt_answer_undo", { touch, side, colour: prevColour, iam: prevIam || undefined });
    if (cur) countYmnt("ymnt_answer", { touch, side, colour: cur, iam: iamRef.current || undefined });
    update((st) => {
      const sent = { ...st.sent };
      if (cur) sent[k] = `${cur}|${iamRef.current}`; else delete sent[k];
      return { ...st, sent };
    });
  }, [update]);

  const schedule = useCallback((touch: string, side: Side) => {
    const k = `${touch}|${side}`;
    const old = timers.current.get(k);
    if (old) window.clearTimeout(old);
    timers.current.set(k, window.setTimeout(() => flushKey(k), 2000));
  }, [flushKey]);

  const flushAll = useCallback(() => {
    for (const [k, t] of Array.from(timers.current.entries())) {
      window.clearTimeout(t);
      flushKey(k);
    }
  }, [flushKey]);

  // ---- Start: read the link, the phone's saved list, and say the page was opened ----
  useEffect(() => {
    const init = () => {
      const hash = window.location.hash;
      const parsed = parseHash(hash);
      const partner = parsed !== null && parsed !== "bad" && parsed.kind === "share";
      keyRef.current = partner ? PARTNER_KEY : OWN_KEY;
      sigRef.current = hash;
      try {
        localStorage.setItem("ffy.ymnt.t", "1");
        localStorage.removeItem("ffy.ymnt.t");
        setStorageOk(true);
      } catch {
        setStorageOk(false);
      }
      let saved = load(keyRef.current, partner ? hash : undefined);
      if (partner) saved = { ...saved, view: saved.view === "intro" ? "list" : saved.view };
      if (parsed !== null && parsed !== "bad" && parsed.kind === "back") {
        saved = { ...saved, view: answeredCount(saved.a) > 0 ? "compare" : "intro" };
      }
      storeRef.current = saved;
      setStore(saved);
      setLink(parsed);
      try {
        const v = JSON.parse(localStorage.getItem(IAM_KEY) || '""');
        const ok = IAM.some((o) => o.id === v) ? (v as Iam) : "";
        iamRef.current = ok;
        setIamState(ok);
      } catch { /* no storage */ }
      try {
        const w = JSON.parse(localStorage.getItem(WITH_KEY) || '""');
        setWithState(partner || (parsed !== null && parsed !== "bad") ? "couple" : WITH.some((o) => o.id === w) ? (w as With) : "");
      } catch { setWithState(partner ? "couple" : ""); }
      setReady(true);
    };
    init();
    window.addEventListener("hashchange", init);
    const leave = () => flushAll();
    const hide = () => { if (document.visibilityState === "hidden") flushAll(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hide);
    let opened = false;
    try { opened = sessionStorage.getItem("ffy.ymnt.open") === "1"; sessionStorage.setItem("ffy.ymnt.open", "1"); } catch { /* count it */ }
    if (!opened) countYmnt("ymnt_open", { iam: iamRef.current || undefined });
    return () => {
      window.removeEventListener("hashchange", init);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [flushAll]);

  const partner = link !== null && link !== "bad" && link.kind === "share";
  const theirs = link !== null && link !== "bad" ? link.theirs : null;
  const view = store.view;

  const setIam = (v: Iam | "") => {
    iamRef.current = v;
    setIamState(v);
    try { localStorage.setItem(IAM_KEY, JSON.stringify(v)); } catch { /* this visit only */ }
  };

  const setWith = (v: With | "") => {
    setWithState(v);
    try { localStorage.setItem(WITH_KEY, JSON.stringify(v)); } catch { /* this visit only */ }
  };

  const setAnswer = (touch: string, side: Side, colour: Colour) => {
    update((s) => {
      const cur = s.a[touch]?.[side];
      const row = { ...(s.a[touch] ?? {}) };
      if (cur === colour) delete row[side]; else row[side] = colour; // a second tap on the same colour clears it (R6)
      const a = { ...s.a };
      if (Object.keys(row).length) a[touch] = row; else delete a[touch];
      return { ...s, a };
    });
    schedule(touch, side);
  };

  const go = (view: View, sec?: number) => {
    update((s) => ({ ...s, view, sec: sec ?? s.sec }));
    try { window.scrollTo({ top: 0 }); } catch { /* ok */ }
  };

  const finishCount = () => {
    flushAll();
    if (!storeRef.current.doneSent) {
      countYmnt("ymnt_done", { iam: iamRef.current || undefined });
      update((s) => ({ ...s, doneSent: true }));
    }
  };

  const seeMap = () => { finishCount(); go("map"); };
  const seeCompare = () => { finishCount(); go("compare"); };

  const skipKinky = () => {
    update((s) => {
      const a = { ...s.a };
      for (const id of KINKY_IDS) delete a[id]; // skipping leaves those touches unanswered (R9)
      return { ...s, a, skipK: true };
    });
    for (const id of KINKY_IDS) { schedule(id, "giving"); schedule(id, "receiving"); }
    if (partner) seeCompare(); else seeMap();
  };

  const openKinky = () => update((s) => ({ ...s, skipK: false }));

  // ---- Sharing (R13). The link is built on this phone and never goes to a server. ----
  const makeUrl = (kind: "share" | "back") => `${window.location.origin}${window.location.pathname}${makeHash(storeRef.current.a, kind)}`;
  const shareNative = async (url: string) => {
    try {
      await navigator.share({ title: COPY.title, text: "My list. Fill in yours, and we will see where we meet.", url });
    } catch { /* closed */ }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const openShare = () => {
    flushAll();
    setShareUrl(makeUrl("share"));
    setShareOpen(true);
    setWith("couple");
    if (!sharedCounted.current) {
      sharedCounted.current = true;
      countYmnt("ymnt_shared", { iam: iamRef.current || undefined });
    }
  };

  // The comparison is counted once, when it is first shown.
  useEffect(() => {
    if (ready && view === "compare" && !compareCounted.current) {
      compareCounted.current = true;
      countYmnt("ymnt_compare_done", { iam: iamRef.current || undefined });
    }
  }, [ready, view]);

  if (!ready) return <div className="mt-8 min-h-[320px]" aria-busy="true" />;

  const sec = Math.min(Math.max(store.sec, 0), SECTIONS.length - 1);
  const section = SECTIONS[sec];
  const lastSection = sec === SECTIONS.length - 1;
  const answered = answeredCount(store.a);

  const notes = (
    <>
      {!storageOk ? <p role="status" className="mt-4 rounded-2xl border border-[#EEDE80]/50 px-4 py-3 text-[14px] text-[#EEDE80]">{COPY.noStorage}</p> : null}
      {link === "bad" ? <p role="alert" className="mt-4 rounded-2xl border border-[#EEDE80]/50 px-4 py-3 text-[14px] text-[#EEDE80]">{COPY.badLink}</p> : null}
    </>
  );

  // ---- First screen (R4, R21) ----
  if (view === "intro" && !partner) {
    return (
      <div>
        {notes}
        <section className="mt-6 rounded-[24px] border border-[#DDC98E]/40 bg-[#0D3535]/50 p-5">
          <p className={eyebrow}>{COPY.youMayTitle}</p>
          <div className="mt-3 space-y-3">
            {COPY.youMay.map((line, i) => (
              <p key={i} className={i === 0 ? `${serifCls} text-[21px] leading-snug text-[#fefcfa]` : "text-[16px] leading-relaxed text-[#e6dfd1]"}>{line}</p>
            ))}
          </div>
        </section>
        <p className="mt-6 text-[17px] leading-relaxed text-[#cfc8bb]">{COPY.what}</p>
        <p className={`${serifCls} mt-5 border-l-2 border-[#DDC98E] pl-4 text-[23px] leading-snug text-[#fefcfa]`}>{COPY.today}</p>
        <p className="mt-4 text-[16px] leading-relaxed text-[#e6dfd1]">
          {COPY.glimpseBefore}
          <a href={TOUCH_MAP_URL} className="text-[#DDC98E] underline underline-offset-4">{COPY.glimpseLink}</a>
          {COPY.glimpseAfter}
        </p>
        <KeyBlock />
        <Pills label={COPY.withLabel} options={WITH} value={withWho} onPick={setWith} />
        <IamPick value={iam} onPick={setIam} />
        <p className="mt-5 text-[13px] leading-relaxed text-[#a79f90]">{COPY.counted}</p>
        <button type="button" onClick={() => go("list", answered > 0 ? sec : 0)} className={`${btnPrimary} mt-6`}>
          {answered > 0 ? "Carry on where you left off" : "Start"}
        </button>
      </div>
    );
  }

  // ---- The list (R6, R7, R9) ----
  if (view === "list" || (view === "intro" && partner)) {
    const kinkyHidden = section.id === KINKY_ID && store.skipK;
    return (
      <div>
        {notes}
        {partner ? (
          <div className={`${card} mt-5`}>
            <p className="text-[15px] leading-relaxed text-[#e6dfd1]">{COPY.partnerBanner}</p>
            <IamPick value={iam} onPick={setIam} />
          </div>
        ) : null}
        <TodayLine />
        <KeyBlock compact />

        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[#2a2620]" aria-hidden="true">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#3F9B63,#E58A2B,#D1432F,#D8DFE1)] transition-all duration-500" style={{ width: `${((sec + 1) / SECTIONS.length) * 100}%` }} />
        </div>
        <nav aria-label="Sections" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {SECTIONS.map((s, i) => {
            const has = s.touches.some((t) => store.a[t.id]);
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`Section ${i + 1}: ${s.name}`}
                aria-current={i === sec}
                onClick={() => go("list", i)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[13px] transition ${i === sec ? "border-[#DDC98E] bg-[rgba(221,201,142,0.18)] text-[#fefcfa]" : "border-[#DDC98E]/25 text-[#a79f90]"}`}
              >
                {s.name}{has ? <span className="ml-1 text-[#DDC98E]">●</span> : null}
              </button>
            );
          })}
        </nav>

        <p className={`${eyebrow} mt-6`}>Section {sec + 1} of {SECTIONS.length}</p>
        <h2 className={`${serifCls} mt-1 text-[32px] leading-tight text-[#fefcfa]`}>{section.name}</h2>

        {section.id === KINKY_ID && !store.skipK ? (
          <button type="button" onClick={skipKinky} className={`${btnQuiet} mt-4`}>{COPY.skipKinky}</button>
        ) : null}

        {kinkyHidden ? (
          <div className={`${card} mt-4`}>
            <p className="text-[15px] text-[#e6dfd1]">{COPY.skippedKinky}</p>
            <button type="button" onClick={openKinky} className={`${btnQuiet} mt-3`}>{COPY.openKinky}</button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {section.touches.map((t, i) => (
              <div key={t.id} className={card}>
                <div className="flex items-start gap-3">
                  <span className="mt-1 text-[12px] tabular-nums text-[#7d766a]">{String(i + 1).padStart(2, "0")}</span>
                  <p className={`${serifCls} text-[21px] leading-snug text-[#fefcfa]`}>{t.text}</p>
                </div>
                <ColourRow side="giving" touchText={t.text} value={store.a[t.id]?.giving} onPick={(c) => setAnswer(t.id, "giving", c)} />
                <ColourRow side="receiving" touchText={t.text} value={store.a[t.id]?.receiving} onPick={(c) => setAnswer(t.id, "receiving", c)} />
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-3">
          {lastSection ? (
            <button type="button" onClick={partner ? seeCompare : seeMap} className={btnPrimary}>
              {partner ? "I've finished. Show us" : "See my You May list"}
            </button>
          ) : (
            <button type="button" onClick={() => go("list", sec + 1)} className={btnPrimary}>Next: {SECTIONS[sec + 1].name}</button>
          )}
          {sec > 0 ? <button type="button" onClick={() => go("list", sec - 1)} className={btnQuiet}>Back</button> : null}
          {!lastSection ? (
            <button type="button" onClick={partner ? seeCompare : seeMap} className="min-h-[44px] text-[14px] text-[#DDC98E] underline underline-offset-4">
              {partner ? "I've finished. Show us" : "See my list now"}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  // ---- My map (R12) ----
  if (view === "map") {
    const groups = buildMap(store.a);
    const any = MAP_ORDER.some((c) => groups[c].length > 0);
    return (
      <div>
        {notes}
        <TodayLine />
        <KeyBlock />
        <h2 className={`${serifCls} mt-8 text-[36px] leading-tight text-[#fefcfa]`}>Your You May list</h2>
        {!any ? <p className="mt-3 text-[15px] text-[#a79f90]">Nothing marked yet. A touch you leave blank is not a no.</p> : null}
        {MAP_ORDER.map((c) =>
          groups[c].length ? (
            <section key={c} className="mt-5 overflow-hidden rounded-[24px] border border-[#DDC98E]/15 bg-[#171512]">
              <div className="flex items-center gap-3 px-4 py-3" style={{ background: c === "black" ? "#000" : COLOUR_BY_ID[c].hex, color: COLOUR_BY_ID[c].ink }}>
                <h3 className="text-[16px] font-semibold">{MAP_HEADING[c]}</h3>
                <span className="ml-auto text-[13px] tabular-nums opacity-80">{groups[c].length}</span>
              </div>
              <ul className="divide-y divide-[#DDC98E]/10">
                {groups[c].map((r) => (
                  <li key={r.touchId} className="px-4 py-3">
                    <span className="text-[16px] text-[#f1ece2]">{r.text}</span>
                    <span className="mt-0.5 block text-[12px] uppercase tracking-[0.14em] text-[#a79f90]">{r.sides}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}

        <div className="mt-8 grid gap-3">
          <button type="button" onClick={() => go("list", 0)} className={btnQuiet}>Change my answers</button>
          {link !== null && link !== "bad" && link.kind === "back" ? (
            <button type="button" onClick={() => go("compare")} className={btnPrimary}>See how we meet</button>
          ) : null}
          <button type="button" onClick={openShare} className={link !== null && link !== "bad" && link.kind === "back" ? btnQuiet : btnPrimary}>Share with my partner</button>
        </div>
        {shareOpen ? <ShareBox url={shareUrl} onShareNative={canShare ? () => shareNative(shareUrl) : undefined} /> : null}

        <Dyad />
        <EndScreen iam={iam} withWho={withWho} onWith={setWith} />
      </div>
    );
  }

  // ---- The comparison (R14) ----
  const mine = store.a;
  const result = theirs ? compare(mine, theirs) : null;
  const rowDirection = (d: string) => (d === "I give, they receive" ? "You give, they receive" : "They give, you receive");
  return (
    <div>
      {notes}
      <TodayLine />
      <KeyBlock />
      <h2 className={`${serifCls} mt-8 text-[36px] leading-tight text-[#fefcfa]`}>Where you meet</h2>
      {!result ? (
        <p className="mt-3 text-[15px] text-[#a79f90]">{COPY.noOwnYet}</p>
      ) : (
        <>
          {VERDICT_ORDER.map((v) =>
            result[v].length ? (
              <section key={v} className="mt-5" data-testid={`verdict-${v}`}>
                <h3 className="text-[16px] font-semibold text-[#f1ece2]">{v}</h3>
                <ul className="mt-2 space-y-2">
                  {result[v].map((r) => (
                    <li key={r.touchId + r.direction} className="rounded-2xl border border-[#DDC98E]/15 bg-[#171512] px-4 py-3">
                      <span className="text-[16px] text-[#f1ece2]">{r.text}</span>
                      <span className="mt-0.5 block text-[13px] uppercase tracking-[0.12em] text-[#a79f90]">{rowDirection(r.direction)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
          {VERDICT_ORDER.every((v) => result[v].length === 0) ? (
            <p className="mt-3 text-[15px] text-[#a79f90]">Nothing to set side by side yet. A blank shows nothing.</p>
          ) : null}
        </>
      )}

      <div className="mt-8 grid gap-3">
        {partner ? (
          <>
            <button type="button" onClick={() => setBackUrl(makeUrl("back"))} className={btnPrimary}>Send my answers back</button>
            <button type="button" onClick={() => go("list", 0)} className={btnQuiet}>Change my answers</button>
          </>
        ) : (
          <button type="button" onClick={() => go("map")} className={btnQuiet}>Back to my list</button>
        )}
      </div>
      {partner && backUrl ? (
        <>
          <p className="mt-4 text-[14px] leading-relaxed text-[#cfc8bb]">{COPY.backExplain}</p>
          <ShareBox url={backUrl} onShareNative={canShare ? () => shareNative(backUrl) : undefined} />
        </>
      ) : null}

      <Dyad />
      <EndScreen iam={iam} withWho={withWho} onWith={setWith} />
    </div>
  );
}

export default function YesMaybeNotToday() {
  return (
    <main className="min-h-screen bg-[#070707] text-[#f1ece2] [background-image:radial-gradient(110%_55%_at_50%_0%,rgba(13,53,53,0.9)_0%,rgba(7,7,7,0)_70%)]">
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-6">
        <a href="/" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-[1.5px] border-[rgba(221,201,142,0.55)] px-4 text-sm text-[#DDC98E] transition hover:border-[#DDC98E]">
          ← FFY app
        </a>
        <Hero />
        <FreeEmailGate freebie={YMNT_FREEBIE} skipFrom="form">
          <Practice />
        </FreeEmailGate>
      </div>
    </main>
  );
}
