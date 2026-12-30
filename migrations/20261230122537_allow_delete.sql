create policy notes_delete_own on public.notes for delete to authenticated using (auth.uid() = owner_id);
grant delete on public.notes to authenticated;
