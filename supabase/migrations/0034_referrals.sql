-- Parrainage client : chaque client a un lien perso ; l'ami parrainé a −15 % sur son abonnement,
-- le parrain gagne un mois offert quand l'ami paie pour la première fois.
create table if not exists referral_codes (
  user_id uuid primary key references users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists referral_rewards (
  id bigserial primary key,
  referrer_id uuid not null references users(id) on delete cascade,
  referred_id uuid not null unique references users(id) on delete cascade,
  code text not null,
  status text not null, -- applied = mois offert appliqué sur Stripe ; manual = à offrir à la main
  amount_cents integer,
  created_at timestamptz not null default now()
);
alter table referral_codes enable row level security;
alter table referral_rewards enable row level security;
-- Remise à zéro des statistiques du quiz dans Ventes (on garde les données, on compte à partir de cette date).
create table if not exists owner_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);
alter table owner_settings enable row level security;
