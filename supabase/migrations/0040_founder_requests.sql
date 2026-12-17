-- « Parler au créateur » : demandes de message, d'appel (10 à 15 min) ou d'e-mail avec le fondateur.
-- Lues seulement côté serveur (RLS sans politique, comme contact_messages).
create table if not exists public.founder_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text,
  email text,
  channel text not null default 'message' check (channel in ('message', 'appel', 'email')),
  preferred_at timestamptz,
  message text,
  source text,
  status text not null default 'new' check (status in ('new', 'done')),
  created_at timestamptz not null default now()
);
create index if not exists founder_requests_created_idx on public.founder_requests (created_at desc);
alter table public.founder_requests enable row level security;
