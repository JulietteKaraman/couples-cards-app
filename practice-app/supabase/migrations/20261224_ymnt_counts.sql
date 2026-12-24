-- Anonymous counts for Yes, Maybe, Not Today (24 Dec 2026, spec R20).
-- Same promise as anon_counts (20261028_anon_counts.sql): what people mark stays on their phone as
-- their own list; this table only counts. No user id, no email, no IP address, no share link, no
-- free text. A row is the event, the touch, giving or receiving, the colour, the person's own
-- "I am" answer if they gave one, and a timestamp. Nothing else.
--
-- A changed answer counts its latest colour per touch per phone: the page sends ymnt_answer_undo
-- for the colour it counted before, then ymnt_answer for the new one. The report subtracts the undos.
--
-- NOT RUN against the live database. Juliette's yes first.
create table if not exists public.ymnt_counts (
  id bigserial primary key,
  event text not null check (event in ('ymnt_open','ymnt_done','ymnt_shared','ymnt_compare_done','ymnt_buy_click','ymnt_buy_one_touch','ymnt_answer','ymnt_answer_undo')),
  touch text,
  side text check (side in ('giving','receiving')),
  colour text check (colour in ('green','orange','red','blue','black')),
  iam text check (iam in ('woman','man','non-binary')),
  created_at timestamptz not null default now()
);
create index if not exists ymnt_counts_created_at_idx on public.ymnt_counts (created_at);
-- Only the server (service role) writes or reads. Nobody else can: row level security on, no policies,
-- and the public roles lose every privilege.
alter table public.ymnt_counts enable row level security;
revoke all on public.ymnt_counts from anon, authenticated;
