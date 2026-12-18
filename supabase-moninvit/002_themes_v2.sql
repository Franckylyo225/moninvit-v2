-- Catalogue de thèmes 2026-12 : 16 thèmes Mariage et 6 Entreprise (maquettes
-- « Nouveau visage »), et catégorie « Classic » pour les anciens thèmes encore
-- utilisés. Ré-exécutable. À appliquer après la copie des données (neon-to-supabase.sh).

begin;

insert into public.themes (id, name, families, tier, moods, status, position) values
  ('hibiscus', 'Hibiscus', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 1),
  ('vague', 'Vague', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 2),
  ('lagune', 'Lagune', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 3),
  ('rose-cinema', 'Rose Cinéma', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 4),
  ('grace', 'Grâce', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 5),
  ('rose-elegance-remix', 'Rose Élégance Remix', '{mariage}'::event_family[], 'premium', array['Romantique'], 'published', 6),
  ('wax-royal', 'Wax Royal', '{mariage}'::event_family[], 'premium', array['Héritage africain'], 'published', 7),
  ('wax-bogolan', 'Wax Bogolan', '{mariage}'::event_family[], 'premium', array['Héritage africain'], 'published', 8),
  ('wax-soleils', 'Wax Soleils', '{mariage}'::event_family[], 'premium', array['Héritage africain'], 'published', 9),
  ('wax-korhogo', 'Wax Korhogo', '{mariage}'::event_family[], 'premium', array['Héritage africain'], 'published', 10),
  ('fil-des-annees', 'Au fil des années', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 11),
  ('hublot', 'Voyage', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 12),
  ('monochrome-edito', 'Monochrome Édito', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 13),
  ('monogramme', 'Monogramme', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 14),
  ('foret', 'Forêt', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 15),
  ('bordeaux', 'Bordeaux', '{mariage}'::event_family[], 'premium', array['Moderne'], 'published', 16),
  ('lumiere', 'Lumière', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 17),
  ('organique', 'Organique', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 18),
  ('orange-vif', 'Orange Vif', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 19),
  ('citron-vert', 'Citron Vert', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 20),
  ('summit-bleu', 'Summit Bleu', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 21),
  ('prune-velours', 'Prune Velours', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 22)
on conflict (id) do update set name = excluded.name, families = excluded.families, moods = excluded.moods,
  status = 'published', position = excluded.position, updated_at = now();
-- Le niveau (Standard / Premium) n'est pas écrasé en cas de relance : l'admin a pu le changer.

-- Anciens thèmes encore utilisés : rangés dans « Classic », après les nouveaux.
update public.themes set moods = array['Classic'], position = 100, updated_at = now() where id = 'rose-elegance';
update public.themes set moods = array['Classic'], position = 101, updated_at = now() where id = 'ivoire-epure';
update public.themes set moods = array['Classic'], position = 102, updated_at = now() where id = 'or-antique';
update public.themes set moods = array['Classic'], position = 103, updated_at = now() where id = 'vert-sauge';
update public.themes set moods = array['Classic'], position = 104, updated_at = now() where id = 'jardin-sauvage';
update public.themes set moods = array['Classic'], position = 105, updated_at = now() where id = 'terracotta-boheme';
update public.themes set moods = array['Classic'], position = 106, updated_at = now() where id = 'wax-dore';
update public.themes set moods = array['Classic'], position = 107, updated_at = now() where id = 'kente-royal';
update public.themes set moods = array['Classic'], position = 108, updated_at = now() where id = 'sahel-dore';
update public.themes set moods = array['Classic'], position = 109, updated_at = now() where id = 'bleu-nuit';
update public.themes set moods = array['Classic'], position = 110, updated_at = now() where id = 'manuscrit';
update public.themes set moods = array['Classic'], position = 111, updated_at = now() where id = 'monochrome';
update public.themes set moods = array['Classic'], position = 112, updated_at = now() where id = 'aquarelle';
update public.themes set moods = array['Classic'], position = 113, updated_at = now() where id = 'confetti';
update public.themes set moods = array['Classic'], position = 114, updated_at = now() where id = 'indigo-adinkra';
update public.themes set moods = array['Classic'], position = 115, updated_at = now() where id = 'kente-souverain';
update public.themes set moods = array['Classic'], position = 116, updated_at = now() where id = 'bogolan-bordeaux';
update public.themes set moods = array['Classic'], position = 117, updated_at = now() where id = 'wax-ivoire';
update public.themes set moods = array['Classic'], position = 118, updated_at = now() where id = 'nuit-ebene';
update public.themes set moods = array['Classic'], position = 119, updated_at = now() where id = 'zellige-emeraude';
update public.themes set moods = array['Classic'], position = 120, updated_at = now() where id = 'mashrabiya-sable';
update public.themes set moods = array['Classic'], position = 121, updated_at = now() where id = 'arabesque-bordeaux';
update public.themes set moods = array['Classic'], position = 122, updated_at = now() where id = 'nacre-girih';
update public.themes set moods = array['Classic'], position = 123, updated_at = now() where id = 'calligraphie-nuit';

-- Anciens thèmes qu'aucun événement n'utilise : retirés du catalogue (rien n'est supprimé).
update public.themes set status = 'archived', updated_at = now()
 where id not in ('rose-elegance', 'ivoire-epure', 'or-antique', 'vert-sauge', 'jardin-sauvage', 'terracotta-boheme', 'wax-dore', 'kente-royal', 'sahel-dore', 'bleu-nuit', 'manuscrit', 'monochrome', 'aquarelle', 'confetti', 'indigo-adinkra', 'kente-souverain', 'bogolan-bordeaux', 'wax-ivoire', 'nuit-ebene', 'zellige-emeraude', 'mashrabiya-sable', 'arabesque-bordeaux', 'nacre-girih', 'calligraphie-nuit', 'hibiscus', 'vague', 'lagune', 'rose-cinema', 'grace', 'rose-elegance-remix', 'wax-royal', 'wax-bogolan', 'wax-soleils', 'wax-korhogo', 'fil-des-annees', 'hublot', 'monochrome-edito', 'monogramme', 'foret', 'bordeaux', 'lumiere', 'organique', 'orange-vif', 'citron-vert', 'summit-bleu', 'prune-velours')
   and not exists (select 1 from public.events e where e.theme = themes.id);

commit;
