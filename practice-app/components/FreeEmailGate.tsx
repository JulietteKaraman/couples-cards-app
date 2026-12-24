"use client";

// The details step on the free practices (Juliette, 1 Nov 2026: "it shows
// those 2 without asking for their details"). First name and email, no
// password, then the practice opens on the spot.
//
// - Signed-in people never see it: the app already has their email.
// - Someone who filled it in once on this phone is not asked again, even for
//   the other free practice. They still get that practice's tag and emails.
// - It never blocks anyone. The details go to Kit in the background, so a Kit
//   hiccup cannot stop a woman reaching her practice.

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";

export type Freebie = "between-touches" | "touch-base" | "let-her-land" | "quiet-isnt-yes" | "the-fruit" | "reclaim-you" | "yes-maybe-not-today" | `gift-${string}`;

const KEY = "ffy.freebie.contact.v1";
type Contact = { email: string; firstName: string; freebies: Freebie[] };

function readContact(): Contact | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v.email === "string" && Array.isArray(v.freebies) ? v : null;
  } catch {
    return null;
  }
}

function saveContact(c: Contact) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {}
}

function sendToKit(c: { email: string; firstName: string }, freebie: Freebie, website = "") {
  fetch("/api/kit-signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: c.email, firstName: c.firstName, freebie, website }),
    keepalive: true,
  }).catch(() => {});
}

export function FreeEmailGate({
  freebie,
  fullPage = false,
  skipFrom,
  children, kicker, heading, sub, highlight,
}: {
  freebie: Freebie;
  fullPage?: boolean;
  /** 26 Nov 2026 (Juliette): people who already gave their email elsewhere (the ManyChat TOUCH DM links with
   *  ?from=dm) are not asked twice. Remembered on the phone so a refresh doesn't ask either. */
  skipFrom?: string;
  /** 1 Dec 2026 (Juliette: "is tell me where to find you the right way to say it, should that section pop a bit more"):
   *  a page can give the box its own words and make it stand out. Other pages keep the defaults. */
  kicker?: string;
  heading?: string;
  sub?: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState<boolean | null>(null);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (user) {
      setOpen(true);
      return;
    }
    if (skipFrom) {
      const SK = `ffy.freebie.skip.${freebie}`;
      try {
        if (new URLSearchParams(window.location.search).get("from") === skipFrom) localStorage.setItem(SK, "1");
        if (localStorage.getItem(SK) === "1") { setOpen(true); return; }
      } catch { /* no storage: fall through to the usual step */ }
    }
    const known = readContact();
    if (!known) {
      setOpen(false);
      return;
    }
    if (!known.freebies.includes(freebie)) {
      sendToKit(known, freebie);
      saveContact({ ...known, freebies: [...known.freebies, freebie] });
    }
    setOpen(true);
  }, [loading, user, freebie, skipFrom]);

  if (open === true) return <>{children}</>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = firstName.trim();
    const address = email.trim().toLowerCase();
    if (!name) {
      setError("Tell me your first name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("That email doesn't look right. Have another look?");
      return;
    }
    sendToKit({ email: address, firstName: name }, freebie, website);
    saveContact({ email: address, firstName: name, freebies: [freebie] });
    setOpen(true);
  };

  const field =
    "w-full rounded-full border border-[#DDC98E]/40 bg-[#1a1814] px-5 py-3.5 text-base text-[#f1ece2] placeholder:text-[#a79f90] focus:border-[#DDC98E] focus:outline-none";

  const form =
    open === null ? (
      <div className="min-h-[320px]" aria-busy="true" />
    ) : (
      <form onSubmit={submit} noValidate data-testid="signup-box" className={highlight ? "mt-8 rounded-[22px] border-2 border-[#DDC98E] bg-[rgba(13,53,53,0.55)] p-6 shadow-[0_0_50px_-10px_rgba(221,201,142,0.75)]" : "mt-8 rounded-[22px] border border-[#DDC98E]/25 bg-[#211e19] p-6"}>
        {kicker ? <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#DDC98E]">{kicker}</p> : null}
        <h2 className={`${kicker ? "mt-2 " : ""}font-display text-[28px] font-light leading-tight text-[#f1ece2]`}>{heading ?? "Tell me where to find you"}</h2>
        <p className="mt-2 leading-relaxed text-[#a79f90]">{sub ?? "It opens straight away. No password."}</p>
        <div className="mt-5 grid gap-3">
          <input
            type="text"
            name="firstName"
            autoComplete="given-name"
            aria-label="Your first name"
            placeholder="Your first name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={field}
          />
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            aria-label="Your email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
          {/* Hidden from people, filled in by bots. Same trap as the website forms. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />
        </div>
        {error ? <p role="alert" className="mt-3 text-sm text-[#EEDE80]">{error}</p> : null}
        <button type="submit" className="mt-5 w-full rounded-full bg-[#DDC98E] px-7 py-4 font-display text-lg font-medium text-[#1a1814]">
          Open it →
        </button>
        <p className="mt-4 text-center text-[13px] leading-relaxed text-[#a79f90]">
          I&rsquo;ll email you about this and my other work. Unsubscribe any time.
        </p>
      </form>
    );

  if (!fullPage) return form;

  return (
    <main className="min-h-screen bg-[#1a1814] px-6 pb-16 pt-4 text-[#f1ece2]">
      <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-[#DDC98E]/40 px-4 py-2 text-sm font-medium text-[#DDC98E]">
        ← FFY app
      </Link>
      <div className="mx-auto mt-10 max-w-xl">{form}</div>
    </main>
  );
}
