-- ═══════════════════════════════════════════════════════════
--  NYAMA — Système de rangs
--  Supabase Dashboard → SQL Editor → New query → Run
-- ═══════════════════════════════════════════════════════════

-- 1. Connexions journalières (min 24h entre chaque)
create table if not exists public.daily_logins (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  logged_at  timestamptz default now() not null
);
alter table public.daily_logins enable row level security;

create policy "user lit ses propres connexions" on public.daily_logins
  for select using (auth.uid() = user_id);
create policy "user insère sa propre connexion" on public.daily_logins
  for insert with check (auth.uid() = user_id);

-- 2. Commandes
create table if not exists public.orders (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users(id) on delete cascade not null,
  total       numeric(10,2) not null,
  items       jsonb not null default '[]',
  status      text not null default 'completed',
  created_at  timestamptz default now() not null
);
alter table public.orders enable row level security;

create policy "user lit ses propres commandes" on public.orders
  for select using (auth.uid() = user_id);
-- Pas de policy INSERT : seules les fonctions serveur (clé service_role,
-- ex. webhook Stripe) peuvent créer une commande. Un visiteur ne peut pas
-- en inventer une depuis le navigateur.

-- 3. Présences aux événements (gérées par l'admin via Studio)
create table if not exists public.event_attendances (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references auth.users(id) on delete cascade not null,
  event_name   text not null,
  attended_at  timestamptz default now() not null
);
alter table public.event_attendances enable row level security;

create policy "user lit ses propres présences" on public.event_attendances
  for select using (auth.uid() = user_id);
