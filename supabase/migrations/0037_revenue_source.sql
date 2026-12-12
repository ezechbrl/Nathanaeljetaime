-- D'où vient chaque événement d'argent : paiement par Shopify (app App Store) ou par Stripe (vigenia.com).
alter table public.revenue_events add column if not exists source text check (source in ('shopify','stripe'));
update public.revenue_events set source = case when external_id ilike '%shopify%' then 'shopify' else 'stripe' end where source is null and external_id is not null;
