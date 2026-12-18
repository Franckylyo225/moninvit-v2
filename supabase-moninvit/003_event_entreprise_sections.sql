-- Sections propres aux événements d'entreprise : intervenants, avantages,
-- partenaires. Trois listes en JSON sur l'événement, vides par défaut.
-- À rejouer après chaque `neon-to-supabase.sh --replace`, puisque Neon ne les
-- connaît pas. Sans danger si elles existent déjà.
alter table public.events
  add column if not exists speakers jsonb not null default '[]'::jsonb,
  add column if not exists perks    jsonb not null default '[]'::jsonb,
  add column if not exists partners jsonb not null default '[]'::jsonb;

-- Les thèmes V2 ne figuraient pas dans la liste fermée des 25 anciens thèmes :
-- la base refusait d'enregistrer un thème V2 sur un événement. Le catalogue
-- vit dans la table `themes` ; la liste fermée n'a plus lieu d'être.
alter table public.events drop constraint if exists events_theme_check;
