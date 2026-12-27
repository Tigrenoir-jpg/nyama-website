-- ═══════════════════════════════════════════════════════════
--  NYAMA — Formulaire de contact + newsletter
--  Supabase Dashboard → SQL Editor → New query → coller → Run
--  (Script ré-exécutable sans risque.)
--
--  Les visiteurs peuvent ÉCRIRE dans ces tables, jamais les LIRE :
--  seul toi (Dashboard → Table editor) vois les messages et les emails.
-- ═══════════════════════════════════════════════════════════

-- 1. Messages du formulaire de contact
create table if not exists public.contact_messages (
  id          uuid default gen_random_uuid() primary key,
  objet       text not null check (char_length(objet) between 1 and 100),
  prenom      text not null check (char_length(prenom) between 1 and 100),
  nom         text          check (char_length(nom) <= 100),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message     text not null check (char_length(message) between 1 and 5000),
  traite      boolean not null default false,   -- à cocher dans le Table editor une fois répondu
  created_at  timestamptz default now() not null
);
alter table public.contact_messages enable row level security;

drop policy if exists "visiteur envoie un message" on public.contact_messages;
create policy "visiteur envoie un message" on public.contact_messages
  for insert to anon, authenticated
  with check (traite = false);
-- Pas de policy SELECT / UPDATE / DELETE : invisible depuis le site.

-- 2. Inscrits à la newsletter
create table if not exists public.newsletter_subscribers (
  id          uuid default gen_random_uuid() primary key,
  email       text not null unique
              check (char_length(email) <= 254 and email = lower(email) and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source      text check (char_length(source) <= 100),
  created_at  timestamptz default now() not null
);
alter table public.newsletter_subscribers enable row level security;

drop policy if exists "visiteur s'inscrit" on public.newsletter_subscribers;
create policy "visiteur s'inscrit" on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (true);
-- Pas de policy SELECT : la liste des emails n'est pas lisible depuis le site.
-- Désinscription : supprimer la ligne dans le Table editor.
