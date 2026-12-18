-- Daily back check (inflammatory back pain): one row per morning. Same shape as the other synced tables.
-- pain 0–10 (lower back right now), stiffness_min = how long morning stiffness lasted (0, 15, 30, 60, 120 = "over 1 h"),
-- night_pain = back pain woke the user up last night (a red flag for the doctor).

create table public.back_checks (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null,
  pain smallint check (pain between 0 and 10),
  stiffness_min smallint check (stiffness_min >= 0),
  night_pain boolean not null default false,
  note text not null default '',
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

alter table public.back_checks enable row level security;
revoke all on public.back_checks from anon;
grant select, insert, update, delete on public.back_checks to authenticated;
create policy "own rows" on public.back_checks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger touch before insert or update on public.back_checks for each row execute function public.touch_synced_at();
create index back_checks_sync on public.back_checks (user_id, synced_at);
create index back_checks_date on public.back_checks (user_id, date);
