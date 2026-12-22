-- Catalogue de thèmes 2026-12, suite : 42 thèmes (page 2 des maquettes).
-- 4 Mariage (dont Nikah et oriental), 5 Entreprise, 14 Anniversaire, 9 Baptême, 10 Hommage.
-- Ré-exécutable. À appliquer après 002_themes_v2.sql (et donc après neon-to-supabase.sh).

begin;

insert into public.themes (id, name, families, tier, moods, status, position) values
  ('anniv-cadre-verre', 'Cadre Verre', '{anniversaire}'::event_family[], 'standard', array['Anniversaire'], 'published', 23),
  ('anniv-chiffres-photo', 'Chiffres-photo', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 24),
  ('anniv-diner-marine', 'Dîner Marine', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 25),
  ('anniv-emeraude-or', 'Émeraude Or', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 26),
  ('anniv-etoile-doree', 'Étoile Dorée', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 27),
  ('anniv-fete-carmin', 'Fête Carmin', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 28),
  ('anniv-fleur-cobalt', 'Fleur Cobalt', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 29),
  ('anniv-lys-bordeaux', 'Lys Bordeaux', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 30),
  ('anniv-noeud-citron', 'Nœud Citron', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 31),
  ('anniv-nuit-saphir', 'Nuit Saphir', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 32),
  ('anniv-polaroid-menthe', 'Polaroid Menthe', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 33),
  ('anniv-rouge-edito', 'Rouge Édito', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 34),
  ('anniv-sceau-dore', 'Sceau Doré', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 35),
  ('anniv-soie-rose', 'Soie Rose', '{anniversaire}'::event_family[], 'premium', array['Anniversaire'], 'published', 36),
  ('bapteme-menthe-douce', 'Menthe Douce', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 37),
  ('bapteme-petite-etoile', 'Petite Étoile', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 38),
  ('bapteme-ivoire-dore', 'Ivoire Doré', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 39),
  ('bapteme-rose-poudre', 'Rose Poudré', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 40),
  ('bapteme-sakina', 'Sakina', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 41),
  ('bapteme-initiale', 'Initiale', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 42),
  ('bapteme-etoile-doree', 'Étoile Dorée', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 43),
  ('bapteme-dejeuner-marine', 'Déjeuner Marine', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 44),
  ('bapteme-cadre-verre', 'Cadre Verre', '{bapteme}'::event_family[], 'premium', array['Baptême'], 'published', 45),
  ('hommage-ange-dore', 'Ange Doré', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 46),
  ('hommage-arche-gravee', 'Arche Gravée', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 47),
  ('hommage-lin-eucalyptus', 'Lin et Eucalyptus', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 48),
  ('hommage-couronne-verte', 'Couronne Verte', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 49),
  ('hommage-roses-ivoire', 'Roses Ivoire', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 50),
  ('hommage-arche-bleue', 'Arche Bleue', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 51),
  ('hommage-colombe-lumiere', 'Colombe et Lumière', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 52),
  ('hommage-lys-bougie', 'Lys et Bougie', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 53),
  ('hommage-medaillon-kente', 'Médaillon Kente', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 54),
  ('hommage-diptyque-souvenir', 'Diptyque Souvenir', '{hommage}'::event_family[], 'premium', array['Hommage'], 'published', 55),
  ('brunch-terracotta', 'Brunch Terracotta', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 56),
  ('cocktail-mangue', 'Cocktail Mangue', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 57),
  ('cocktails-olive', 'Cocktails Olive', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 58),
  ('cuvee-sable', 'Cuvée Sable', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 59),
  ('table-emeraude', 'Table Émeraude', '{entreprise}'::event_family[], 'premium', array['Entreprise'], 'published', 60),
  ('cadre-verre', 'Cadre Verre', '{mariage}'::event_family[], 'standard', array['Moderne'], 'published', 61),
  ('nikah', 'Nikah', '{mariage}'::event_family[], 'standard', array['Nikah et oriental'], 'published', 62),
  ('noor', 'Noor', '{mariage}'::event_family[], 'standard', array['Nikah et oriental'], 'published', 63),
  ('orientale', 'Orientale', '{mariage}'::event_family[], 'standard', array['Nikah et oriental'], 'published', 64)
on conflict (id) do update set name = excluded.name, families = excluded.families, moods = excluded.moods,
  status = 'published', position = excluded.position, updated_at = now();
-- Le niveau (Standard / Premium) n'est pas écrasé en cas de relance : l'admin a pu le changer.

commit;
