-- Stage 2: coach chat + food log. Same shape as the other synced tables (phone ids, updated_at, deleted, synced_at).

create table public.coach_messages (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  role text not null check (role in ('user', 'coach')),
  kind text not null default 'chat', -- chat | workout | meal
  text text not null default '', ref_id text, created_at text not null,
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

create table public.meals (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null, eaten_at text not null, text text not null default '', photo_path text,
  kcal numeric, protein_g numeric, carbs_g numeric, fat_g numeric,
  coach_note text not null default '', status text not null default 'new', -- new | estimated | edited
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['coach_messages','meals'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('create trigger touch before insert or update on public.%I for each row execute function public.touch_synced_at()', t);
    execute format('create index %I on public.%I (user_id, synced_at)', t || '_sync', t);
  end loop;
end $$;

create index meals_date on public.meals (user_id, date);

-- Meal photos: private bucket, one folder per user (<user id>/<meal id>.jpg).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meal-photos', 'meal-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

create policy "own meal photos" on storage.objects for all to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
