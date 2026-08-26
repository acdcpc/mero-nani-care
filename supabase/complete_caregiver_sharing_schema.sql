-- Mero Nani Care complete Supabase setup
-- Run once in a new or disposable Supabase project after enabling Email OTP / magic links.
-- This script intentionally stores structured measurements in care_events.payload.measurements.
-- It never calculates clinical growth status or an immunization schedule.

create extension if not exists pgcrypto with schema extensions;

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
  recorded_by uuid references auth.users(id) on delete set null,
  event_type text not null,
  occurred_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.care_events add column if not exists recorded_by uuid references auth.users(id) on delete set null;
update public.care_events set recorded_by = owner_id where recorded_by is null;
alter table public.care_events drop constraint if exists care_events_event_type_check;
alter table public.care_events add constraint care_events_event_type_check check (event_type in ('feed', 'sleep', 'diaper', 'temperature', 'medicine', 'vaccine', 'appointment', 'growth', 'note'));

create table if not exists public.child_caregiver_memberships (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('viewer', 'editor')),
  accepted_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (child_id, user_id)
);

create table if not exists public.child_caregiver_invitations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  role text not null check (role in ('viewer', 'editor')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.clinic_attachments (
  id uuid primary key,
  child_id uuid not null references public.children(id) on delete cascade,
  recorded_by uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('vaccine_card', 'prescription')),
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz not null default now()
);

create index if not exists care_events_child_occurred_at_idx on public.care_events(child_id, occurred_at desc);
create index if not exists care_events_owner_occurred_at_idx on public.care_events(owner_id, occurred_at desc);
create index if not exists child_caregiver_memberships_active_idx on public.child_caregiver_memberships(child_id, user_id) where revoked_at is null;
create index if not exists child_caregiver_invitations_active_idx on public.child_caregiver_invitations(token_hash) where redeemed_at is null and revoked_at is null;
create index if not exists clinic_attachments_child_created_idx on public.clinic_attachments(child_id, created_at desc);

alter table public.children enable row level security;
alter table public.care_events enable row level security;
alter table public.child_caregiver_memberships enable row level security;
alter table public.child_caregiver_invitations enable row level security;
alter table public.clinic_attachments enable row level security;

create or replace function public.can_access_mero_nani_child(p_child_id uuid, p_min_role text default 'viewer')
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.children c where c.id = p_child_id and c.owner_id = auth.uid())
  or exists (
    select 1 from public.child_caregiver_memberships m
    where m.child_id = p_child_id and m.user_id = auth.uid() and m.revoked_at is null
    and case p_min_role when 'editor' then m.role = 'editor' else m.role in ('viewer', 'editor') end
  );
$$;

drop policy if exists "owners manage their children" on public.children;
drop policy if exists "caregivers can view child" on public.children;
create policy "owners manage own children" on public.children for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "caregivers can view shared children" on public.children for select to authenticated using (public.can_access_mero_nani_child(id, 'viewer'));

drop policy if exists "owners manage their care events" on public.care_events;
drop policy if exists "caregivers can view care events" on public.care_events;
drop policy if exists "editors can add care events" on public.care_events;
drop policy if exists "recorders can update shared care events" on public.care_events;
drop policy if exists "recorders can delete shared care events" on public.care_events;
create policy "caregivers can view shared care events" on public.care_events for select to authenticated using (public.can_access_mero_nani_child(child_id, 'viewer'));
create policy "editors insert attributable care events" on public.care_events for insert to authenticated with check (recorded_by = auth.uid() and owner_id = (select c.owner_id from public.children c where c.id = child_id) and public.can_access_mero_nani_child(child_id, 'editor'));
create policy "recorders update their care events" on public.care_events for update to authenticated using (recorded_by = auth.uid() and public.can_access_mero_nani_child(child_id, 'editor')) with check (recorded_by = auth.uid() and owner_id = (select c.owner_id from public.children c where c.id = child_id) and public.can_access_mero_nani_child(child_id, 'editor'));
create policy "recorders delete their care events" on public.care_events for delete to authenticated using (recorded_by = auth.uid() and public.can_access_mero_nani_child(child_id, 'editor'));

drop policy if exists "members can view caregiver memberships" on public.child_caregiver_memberships;
create policy "members can view caregiver memberships" on public.child_caregiver_memberships for select to authenticated using (public.can_access_mero_nani_child(child_id, 'viewer'));
drop policy if exists "owners can view caregiver invitations" on public.child_caregiver_invitations;
create policy "owners can view caregiver invitations" on public.child_caregiver_invitations for select to authenticated using (exists (select 1 from public.children c where c.id = child_id and c.owner_id = auth.uid()));

drop policy if exists "caregivers can view clinic attachments" on public.clinic_attachments;
drop policy if exists "editors insert attributable clinic attachments" on public.clinic_attachments;
drop policy if exists "recorders delete clinic attachments" on public.clinic_attachments;
create policy "caregivers can view clinic attachments" on public.clinic_attachments for select to authenticated using (public.can_access_mero_nani_child(child_id, 'viewer'));
create policy "editors insert attributable clinic attachments" on public.clinic_attachments for insert to authenticated with check (recorded_by = auth.uid() and public.can_access_mero_nani_child(child_id, 'editor'));
create policy "recorders delete clinic attachments" on public.clinic_attachments for delete to authenticated using (recorded_by = auth.uid() and public.can_access_mero_nani_child(child_id, 'editor'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('clinic-documents', 'clinic-documents', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "authorized caregivers read clinic documents" on storage.objects;
drop policy if exists "authorized editors upload clinic documents" on storage.objects;
drop policy if exists "recorders remove clinic documents" on storage.objects;
create policy "authorized caregivers read clinic documents" on storage.objects for select to authenticated using (bucket_id = 'clinic-documents' and public.can_access_mero_nani_child(split_part(name, '/', 1)::uuid, 'viewer'));
create policy "authorized editors upload clinic documents" on storage.objects for insert to authenticated with check (bucket_id = 'clinic-documents' and split_part(name, '/', 2) = auth.uid()::text and public.can_access_mero_nani_child(split_part(name, '/', 1)::uuid, 'editor'));
create policy "recorders remove clinic documents" on storage.objects for delete to authenticated using (bucket_id = 'clinic-documents' and split_part(name, '/', 2) = auth.uid()::text and public.can_access_mero_nani_child(split_part(name, '/', 1)::uuid, 'editor'));

create or replace function public.create_child_caregiver_invitation(p_child_id uuid, p_role text default 'viewer')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text := replace(upper(gen_random_uuid()::text), '-', ''); v_expiry timestamptz := now() + interval '7 days'; v_invitation_id uuid;
begin
  if auth.uid() is null or not exists (select 1 from public.children c where c.id = p_child_id and c.owner_id = auth.uid()) then raise exception 'Only the child owner can create a caregiver code'; end if;
  if p_role not in ('viewer', 'editor') then raise exception 'Invalid caregiver role'; end if;
  insert into public.child_caregiver_invitations (child_id, role, token_hash, expires_at, created_by) values (p_child_id, p_role, encode(extensions.digest(v_code, 'sha256'), 'hex'), v_expiry, auth.uid()) returning id into v_invitation_id;
  return jsonb_build_object('invitation_id', v_invitation_id, 'code', v_code, 'expires_at', v_expiry, 'role', p_role);
end;
$$;

create or replace function public.redeem_child_caregiver_invitation(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_invitation public.child_caregiver_invitations%rowtype; v_hash text;
begin
  if auth.uid() is null then raise exception 'Sign in is required'; end if;
  v_hash := encode(extensions.digest(upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), 'sha256'), 'hex');
  select * into v_invitation from public.child_caregiver_invitations where token_hash = v_hash and redeemed_at is null and revoked_at is null and expires_at > now() for update;
  if not found then raise exception 'This caregiver code is invalid, expired, or already used'; end if;
  if exists (select 1 from public.children c where c.id = v_invitation.child_id and c.owner_id = auth.uid()) then raise exception 'The child owner does not need a caregiver code'; end if;
  insert into public.child_caregiver_memberships (child_id, user_id, role) values (v_invitation.child_id, auth.uid(), v_invitation.role) on conflict (child_id, user_id) do update set role = excluded.role, revoked_at = null, accepted_at = now();
  update public.child_caregiver_invitations set redeemed_at = now() where id = v_invitation.id;
  return jsonb_build_object('child_id', v_invitation.child_id, 'role', v_invitation.role);
end;
$$;

create or replace function public.revoke_child_caregiver(p_child_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.children c where c.id = p_child_id and c.owner_id = auth.uid()) then raise exception 'Only the child owner can revoke caregiver access'; end if;
  update public.child_caregiver_memberships set revoked_at = now() where child_id = p_child_id and user_id = p_user_id;
end;
$$;

revoke all on function public.can_access_mero_nani_child(uuid, text) from public;
revoke all on function public.create_child_caregiver_invitation(uuid, text) from public;
revoke all on function public.redeem_child_caregiver_invitation(text) from public;
revoke all on function public.revoke_child_caregiver(uuid, uuid) from public;
grant execute on function public.can_access_mero_nani_child(uuid, text) to authenticated;
grant execute on function public.create_child_caregiver_invitation(uuid, text) to authenticated;
grant execute on function public.redeem_child_caregiver_invitation(text) to authenticated;
grant execute on function public.revoke_child_caregiver(uuid, uuid) to authenticated;
