-- Forward-only clinic document attachment migration for existing Mero Nani Care projects.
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
create index if not exists clinic_attachments_child_created_idx on public.clinic_attachments(child_id, created_at desc);
alter table public.clinic_attachments enable row level security;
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
