-- Réponse invité et livre d'or V3 (maquettes V3.31 à V3.35).
-- Ré-exécutable. À rejouer après neon-to-supabase.sh, comme 002 et 004.

begin;

-- Livre d'or : réglages de l'organisateur.
alter table public.events
  add column if not exists guestbook_public boolean not null default true,       -- messages visibles des invités
  add column if not exists guestbook_moderation boolean not null default false,  -- valider avant publication
  add column if not exists guestbook_notify_email boolean not null default true; -- e-mail à chaque nouveau mot

-- Livre d'or : message réservé aux hôtes, et cœurs des invités.
alter table public.guestbook_messages
  add column if not exists is_private boolean not null default false,
  add column if not exists likes integer not null default 0;

-- Réponse : prénom et nom des accompagnants, pour le plan de table.
alter table public.guests
  add column if not exists companion_names text;

commit;
