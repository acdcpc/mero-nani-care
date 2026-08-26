-- Mero Nani Care: run this in the Supabase SQL editor after creating a free project.
-- Enable email magic-link sign-in before using cloud sync.
create table if not exists public.children (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  birth_date date,
  gestational_weeks integer,
  preferred_language text not null default 'ne' check (preferred_language in ('ne', 'en')),
  updated_at timestamptz not null default now()
);
create table if not exists public.care_events (
  id uuid primary key,
  child_id uuid not null references public.children(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('feed', 'sleep', 'diaper', 'temperature', 'medicine', 'vaccine', 'appointment', 'note')),
  occurred_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists care_events_owner_occurred_at_idx on public.care_events(owner_id, occurred_at desc);
alter table public.children enable row level security;
alter table public.care_events enable row level security;
create policy "owners manage their children" on public.children for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "owners manage their care events" on public.care_events for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
