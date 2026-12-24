#!/usr/bin/env node
// Yes, Maybe, Not Today: the monthly report for Juliette (spec R22, 24 Dec 2026).
//
// Reads the anonymous counts (table ymnt_counts, migration 20261224_ymnt_counts.sql) and writes a
// markdown report. No names, no emails: the table holds none.
//
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
//     node scripts/ymnt-report.mjs --month 2026-12 --out "/path/to/Motherboard/ymnt-2026-12.md"
//
// The URL and key come from the environment only (the same two variable names the app uses; the
// NEXT_PUBLIC_ spellings are also read). The key is never written anywhere.
// For a dry run without the database: --input rows.json (an array of rows shaped like the table).
//
// A changed answer is stored as an "ymnt_answer_undo" for the old colour then an "ymnt_answer" for the
// new one, so each touch counts once, at its latest colour, per phone. This script nets them off.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const touches = JSON.parse(readFileSync(resolve(here, "../lib/content/yes-maybe-not-today-touches.json"), "utf8"));
const TEXT = Object.fromEntries(touches.sections.flatMap((s) => s.touches.map((t) => [t.id, t.text])));

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}
const month = arg("month");
const out = arg("out");
const input = arg("input");
if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !out) {
  console.error("Usage: node scripts/ymnt-report.mjs --month YYYY-MM --out <report.md> [--input rows.json]");
  process.exit(2);
}
const [y, m] = month.split("-").map(Number);
const from = new Date(Date.UTC(y, m - 1, 1)).toISOString();
const to = new Date(Date.UTC(y, m, 1)).toISOString();

async function fetchRows() {
  if (input) {
    return JSON.parse(readFileSync(input, "utf8")).filter((r) => r.created_at >= from && r.created_at < to);
  }
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment (or pass --input rows.json).");
    process.exit(2);
  }
  const rows = [];
  for (let start = 0; ; start += 1000) {
    const res = await fetch(
      `${url}/rest/v1/ymnt_counts?select=event,touch,side,colour,iam,created_at&created_at=gte.${from}&created_at=lt.${to}&order=id.asc`,
      { headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${start}-${start + 999}`, "Range-Unit": "items" } },
    );
    if (!res.ok) {
      console.error(`The counts could not be read (HTTP ${res.status}).`);
      process.exit(1);
    }
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows;
}

const rows = await fetchRows();
const n = (event) => rows.filter((r) => r.event === event).length;

// Net answers: an answer adds one, an undo takes one away, per touch, side, colour and "I am".
function tally(filter) {
  const t = new Map();
  for (const r of rows) {
    if ((r.event !== "ymnt_answer" && r.event !== "ymnt_answer_undo") || !filter(r)) continue;
    const k = `${r.side}|${r.colour}|${r.touch}`;
    t.set(k, (t.get(k) ?? 0) + (r.event === "ymnt_answer" ? 1 : -1));
  }
  return t;
}
function top(t, side, colour) {
  return [...t.entries()]
    .map(([k, v]) => ({ k: k.split("|"), v }))
    .filter((e) => e.k[0] === side && e.k[1] === colour && e.v > 0)
    .sort((a, b) => b.v - a.v || (TEXT[a.k[2]] ?? "").localeCompare(TEXT[b.k[2]] ?? ""))
    .slice(0, 10)
    .map((e) => ({ text: TEXT[e.k[2]] ?? e.k[2], n: e.v }));
}
const list = (items) => (items.length ? items.map((e, i) => `${i + 1}. ${e.text} (${e.n})`).join("\n") : "_Nothing yet._");

const SPLITS = [
  ["Everyone", () => true],
  ["Women", (r) => r.iam === "woman"],
  ["Men", (r) => r.iam === "man"],
];
const iamCounts = ["woman", "man", "non-binary"].map((w) => `${w}: ${rows.filter((r) => r.event === "ymnt_open" || r.event === "ymnt_done").filter((r) => r.iam === w).length}`);

let md = `# You May, You May Not: ${month}\n\n`;
md += `Anonymous counts only. No names, no emails.\n\n`;
md += `## The month\n\n| | |\n|---|---|\n`;
md += `| Opened | ${n("ymnt_open")} |\n| Finished | ${n("ymnt_done")} |\n| Shared with a partner | ${n("ymnt_shared")} |\n| Comparisons seen | ${n("ymnt_compare_done")} |\n| 31 Touch Points clicks (couples) | ${n("ymnt_buy_click")} |\n| One Touch clicks (on their own) | ${n("ymnt_buy_one_touch")} |\n\n`;
md += `Where an "I am" answer was given (opens and finishes): ${iamCounts.join(", ")}.\n\n`;
for (const [label, f] of SPLITS) {
  const t = tally(f);
  md += `## ${label}\n\n`;
  for (const [colour, name] of [["blue", "I'd like to try"], ["black", "You may not"]]) {
    for (const side of ["giving", "receiving"]) {
      md += `### ${name}, ${side}: top ten\n\n${list(top(t, side, colour))}\n\n`;
    }
  }
}
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(resolve(out), md);
console.log(`Wrote ${resolve(out)} from ${rows.length} rows.`);
