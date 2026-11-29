-- Nouvelles offres (30 nov. 2026) : « À vie » (paiement unique), visuels pub, prolongation des retouches.
alter table public.users add column if not exists lifetime_since timestamptz; -- achat « À vie » (150 €)
create table if not exists public.ad_visuals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  url text not null,
  hook text,
  created_at timestamptz not null default now()
);
create index if not exists ad_visuals_store on public.ad_visuals(store_id);
alter table public.ad_visuals enable row level security;
alter table public.stores add column if not exists ad_pack_paid_at timestamptz; -- option « 5 visuels pub » payée
-- Captures de la kill list du fondateur : stockage privé (liens signés seulement).
insert into storage.buckets (id, name, public, file_size_limit) values ('owner-private', 'owner-private', false, 10485760) on conflict (id) do nothing;
