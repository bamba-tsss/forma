-- What is at home, filled from supermarket receipts (coach action "receipt").
-- One row per product bought: values per 100 g (or 100 ml), estimated by the coach from the product name,
-- and roughly how much is left (left_pct, lowered when a meal uses it or by hand in the app; 0 = finished).
-- Same shape as the other synced tables (phone ids, updated_at, deleted, synced_at).
create table public.pantry_items (
  id text primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, receipt_text text not null default '', amount text not null default '',
  kcal_100 numeric, protein_100 numeric, carbs_100 numeric, fat_100 numeric,
  left_pct smallint not null default 100 check (left_pct between 0 and 100),
  bought_on date not null, created_at text not null,
  updated_at text not null, deleted boolean not null default false, synced_at timestamptz not null default now()
);

alter table public.pantry_items enable row level security;
revoke all on public.pantry_items from anon;
grant select, insert, update, delete on public.pantry_items to authenticated;
create policy "own rows" on public.pantry_items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger a_keep_newer before update on public.pantry_items for each row execute function public.keep_newer_row();
create trigger touch before insert or update on public.pantry_items for each row execute function public.touch_synced_at();
create index pantry_items_sync on public.pantry_items (user_id, synced_at);
