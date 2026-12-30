create table public.notes (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid(),
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.notes enable row level security;
create policy notes_select_own on public.notes for select to authenticated using (auth.uid() = owner_id);
create policy notes_insert_own on public.notes for insert to authenticated with check (auth.uid() = owner_id);
grant select, insert on public.notes to authenticated;
