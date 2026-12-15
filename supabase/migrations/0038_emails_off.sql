-- Personne qui a répondu « stop » aux mails de relance : plus aucun mail de relance automatique.
alter table public.users add column if not exists emails_off boolean not null default false;
