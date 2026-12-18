-- "Last edit wins" enforced on the server: an upsert carrying an OLDER updated_at than the row
-- already online keeps the online row (and bumps synced_at via the touch trigger, so the device
-- that sent the stale copy pulls the newer one back). Fires before "touch" (trigger name order).
-- Added 4 Dec 2026 after a fresh web preview pushed its old seed over newer routine edits.
create or replace function public.keep_newer_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated_at is not null and old.updated_at is not null and new.updated_at < old.updated_at then
    return old;
  end if;
  return new;
end $$;
revoke execute on function public.keep_newer_row() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['exercises','routines','routine_items','blocks','workouts','sets','exercise_notes',
                           'measurements','coach_messages','meals','back_checks','block_proposals'] loop
    execute format('drop trigger if exists a_keep_newer on public.%I', t);
    execute format('create trigger a_keep_newer before update on public.%I for each row execute function public.keep_newer_row()', t);
  end loop;
end $$;
