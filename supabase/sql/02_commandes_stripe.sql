-- ═══════════════════════════════════════════════════════════
--  NYAMA — Commandes Stripe
--  À exécuter UNE FOIS, après supabase_setup.sql
--  Supabase Dashboard → SQL Editor → New query → coller → Run
--  (Script ré-exécutable sans risque.)
-- ═══════════════════════════════════════════════════════════

-- 1. Fermer l'ancienne faille : personne ne doit pouvoir créer une commande
--    depuis le navigateur. Seul le webhook (clé service_role) écrit dans orders.
drop policy if exists "insert commande (service)" on public.orders;

-- 2. Achat possible sans compte → user_id facultatif.
alter table public.orders alter column user_id drop not null;

-- 3. Si un membre supprime son compte, la commande est conservée
--    (comptabilité) au lieu d'être effacée.
alter table public.orders drop constraint if exists orders_user_id_fkey;
alter table public.orders
  add constraint orders_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

-- 4. Informations venant de Stripe.
alter table public.orders add column if not exists stripe_session_id text;
alter table public.orders add column if not exists email          text;
alter table public.orders add column if not exists customer_name  text;
alter table public.orders add column if not exists phone          text;
alter table public.orders add column if not exists currency       text not null default 'eur';
alter table public.orders add column if not exists shipping       jsonb;
alter table public.orders alter column status set default 'paid';

-- Une seule commande par session Stripe (Stripe peut renvoyer le même événement).
create unique index if not exists orders_stripe_session_id_key
  on public.orders (stripe_session_id);
