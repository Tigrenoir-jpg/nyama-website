-- ═══════════════════════════════════════════════════════════
--  NYAMA — Droits d'accès de l'API (à exécuter après 01, 02, 03)
--  Supabase Dashboard → SQL Editor → New query → coller → Run
--  (Script ré-exécutable sans risque.)
--
--  Les projets Supabase récents n'ouvrent plus automatiquement les
--  nouvelles tables à l'API. On donne ici le STRICT MINIMUM ; les
--  règles RLS (policies) restent le second verrou, ligne par ligne.
--
--  anon          = visiteur non connecté
--  authenticated = membre connecté
--  service_role  = fonctions serveur (webhook Stripe), jamais le navigateur
-- ═══════════════════════════════════════════════════════════

grant usage on schema public to anon, authenticated, service_role;

-- Rangs : un membre lit et ajoute SES connexions (RLS : auth.uid() = user_id)
grant select, insert on public.daily_logins to authenticated;

-- Commandes : un membre lit SES commandes ; seul le webhook écrit
grant select on public.orders to authenticated;
grant select, insert, update on public.orders to service_role;

-- Présences aux événements : un membre lit les siennes ; l'admin écrit via le Dashboard
grant select on public.event_attendances to authenticated;

-- Contact et newsletter : tout visiteur peut écrire, personne ne peut lire depuis le site
grant insert on public.contact_messages       to anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
