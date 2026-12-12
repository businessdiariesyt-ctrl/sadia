-- Run this once in Supabase → SQL Editor → New query → Run.
-- It creates the table that /api/track writes every click into.

create table if not exists public.click_events (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event      text not null check (event in ('page_view', 'click', 'no_dodge')),
  label      text,   -- which button: birthday_gift, playlist, thanks_gift, yes, no, whatsapp, background
  step       text,   -- which page they were on: birthday, gift, question, done
  visit_id   text,   -- random id per browser tab (anonymous), to count separate visits
  path       text,
  device     text    -- mobile, tablet or desktop
);

create index if not exists click_events_created_at_idx on public.click_events (created_at desc);

-- Lock the table: with RLS on and no policies, the public (anon) key can't read or write it.
-- Only the service_role key, used by api/track.js on Vercel, can insert.
alter table public.click_events enable row level security;

-- A ready-made summary to open in the Table Editor or query in the SQL Editor.
create or replace view public.click_summary
with (security_invoker = true) as
select
  event,
  coalesce(label, '-')     as label,
  count(*)                 as total,
  count(distinct visit_id) as visits,
  max(created_at)          as last_at
from public.click_events
group by event, coalesce(label, '-')
order by total desc;

revoke all on public.click_summary from anon, authenticated;
