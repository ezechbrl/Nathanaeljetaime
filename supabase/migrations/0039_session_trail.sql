-- Ventes · En direct : les dernières pages vues pendant la visite ({ p: adresse, t: heure }), 20 au plus.
alter table public.site_sessions add column if not exists trail jsonb not null default '[]'::jsonb;
