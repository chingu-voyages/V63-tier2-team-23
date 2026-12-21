set local lock_timeout = '2s';

create type public.attendee_referral_source as enum (
  'email',
  'social_media',
  'referral',
  'website',
  'other'
);

create type public.attendee_age_range as enum ('18_24', '25_34', '35_44', '45_54', '55_plus');

create type public.attendee_industry as enum (
  'technology',
  'finance',
  'healthcare',
  'education',
  'media_marketing',
  'retail',
  'public_nonprofit',
  'other'
);

alter table public.attendees
  add column referral_source public.attendee_referral_source,
  add column age_range public.attendee_age_range,
  add column industry public.attendee_industry,
  add column location text check (location is null or char_length(btrim(location)) > 0),
  add column checked_in_at timestamptz,
  add constraint attendees_cancelled_not_checked_in check (not (
    status = 'cancelled' and checked_in_at is not null
  ));

create table public.promos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.events (id) on delete cascade,
  subject text not null check (char_length(btrim(subject)) > 0),
  body text not null check (char_length(btrim(body)) > 0),
  caption text not null check (char_length(btrim(caption)) > 0),
  request_message text not null check (char_length(btrim(request_message)) > 0),
  created_at timestamptz not null default now()
);

alter table public.promos
  enable row level security;

create policy "Users can read promos of their own events"
on public.promos
as permissive
for select
to authenticated
using (exists
(
  select 1 from public.events as e where e.id = promos.event_id and e.user_id = (select auth.uid())
));

create policy "Users can add promos to their own events"
on public.promos
as permissive
for insert
to authenticated
with check (exists
(
  select 1 from public.events as e where e.id = promos.event_id and e.user_id = (select auth.uid())
));

create policy "Users can update promos of their own events"
on public.promos
as permissive
for update
to authenticated
using (exists
(
  select 1 from public.events as e where e.id = promos.event_id and e.user_id = (select auth.uid())
))
with check (exists
(
  select 1 from public.events as e where e.id = promos.event_id and e.user_id = (select auth.uid())
));

create policy "Users can delete promos of their own events"
on public.promos
as permissive
for delete
to authenticated
using (exists
(
  select 1 from public.events as e where e.id = promos.event_id and e.user_id = (select auth.uid())
));

grant select, insert, update, delete on table public.promos to authenticated, service_role;

create table public.event_summaries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.events (id) on delete cascade,
  summary text not null check (char_length(btrim(summary)) > 0),
  metrics_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.event_summaries
  enable row level security;

create policy "Users can read summaries of their own events"
on public.event_summaries
as permissive
for select
to authenticated
using (exists
(
  select
    1
  from
    public.events as e
  where
    e.id = event_summaries.event_id and e.user_id = (select auth.uid())
));

create policy "Users can add summaries to their own events"
on public.event_summaries
as permissive
for insert
to authenticated
with check (exists
(
  select
    1
  from
    public.events as e
  where
    e.id = event_summaries.event_id and e.user_id = (select auth.uid())
));

create policy "Users can update summaries of their own events"
on public.event_summaries
as permissive
for update
to authenticated
using (exists
(
  select
    1
  from
    public.events as e
  where
    e.id = event_summaries.event_id and e.user_id = (select auth.uid())
))
with check (exists
(
  select
    1
  from
    public.events as e
  where
    e.id = event_summaries.event_id and e.user_id = (select auth.uid())
));

create policy "Users can delete summaries of their own events"
on public.event_summaries
as permissive
for delete
to authenticated
using (exists
(
  select
    1
  from
    public.events as e
  where
    e.id = event_summaries.event_id and e.user_id = (select auth.uid())
));

grant select, insert, update, delete on table public.event_summaries to authenticated, service_role;