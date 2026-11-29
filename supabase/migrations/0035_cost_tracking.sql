-- Coût de chaque appel d'IA (Anthropic exact, fal.ai estimé) et recharges du fondateur, affichés dans Ventes.
create table if not exists ai_costs (
  id bigserial primary key,
  at timestamptz not null default now(),
  provider text not null,
  model text,
  usd_micros bigint not null default 0,
  estimated boolean not null default false
);
create index if not exists ai_costs_at on ai_costs(at);
alter table ai_costs enable row level security;
create table if not exists owner_cost_events (
  id bigserial primary key,
  cost_name text not null,
  amount_cents integer not null,
  currency text not null default 'USD',
  at timestamptz not null,
  note text,
  unique (cost_name, at)
);
alter table owner_cost_events enable row level security;
