-- Real label values for pantry products (coach action "labels").
-- shop: printed on the receipt, needed to find the shop's own brand.
-- source: null = not looked up yet; 'fresh' = loose produce, typical values are right;
--         'none' = no label found, values are the coach's estimate; else the web page the label values come from.
-- Both nullable: older app versions don't send them.
alter table public.pantry_items add column shop text, add column source text;
