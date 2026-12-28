-- Douze thèmes par type d'événement hors mariage (2026-12) : six Standard et six
-- Premium pour anniversaire, baptême, entreprise et inauguration, gala et soirée
-- (« autres »), hommage. À appliquer une fois le code en ligne.
--
-- Les 44 anciens thèmes sont archivés, pas supprimés : ils ne sont plus proposés,
-- et une page qui en utilise un garde son aspect. Pour revenir en arrière,
-- remettre leur statut à « published » (administration, page Thèmes).
BEGIN;

INSERT INTO public.themes (id, name, families, tier, status, position) VALUES
  ('anniv-affiche', 'L''Affiche', '{anniversaire}', 'standard', 'published', 200),
  ('anniv-verticale', 'À la Verticale', '{anniversaire}', 'standard', 'published', 201),
  ('anniv-studio', 'Studio', '{anniversaire}', 'standard', 'published', 202),
  ('anniv-rose', 'Rose Rouge', '{anniversaire}', 'standard', 'published', 203),
  ('anniv-citron', 'Citron', '{anniversaire}', 'standard', 'published', 204),
  ('anniv-cobalt', 'Cobalt', '{anniversaire}', 'standard', 'published', 205),
  ('anniv-chiffre', 'Dans le Chiffre', '{anniversaire}', 'premium', 'published', 206),
  ('anniv-couverture', 'La Couverture', '{anniversaire}', 'premium', 'published', 207),
  ('anniv-triptyque', 'Triptyque', '{anniversaire}', 'premium', 'published', 208),
  ('anniv-duotone', 'Bichrome', '{anniversaire}', 'premium', 'published', 209),
  ('anniv-grand-soir', 'Grand Soir', '{anniversaire}', 'premium', 'published', 210),
  ('anniv-contour', 'Le Contour', '{anniversaire}', 'premium', 'published', 211),
  ('bapteme-plein-ciel', 'Plein Ciel', '{bapteme}', 'standard', 'published', 212),
  ('bapteme-voile', 'Voile Blanc', '{bapteme}', 'standard', 'published', 213),
  ('bapteme-prenom', 'Le Prénom', '{bapteme}', 'standard', 'published', 214),
  ('bapteme-faire-part', 'Le Faire-part', '{bapteme}', 'standard', 'published', 215),
  ('bapteme-miel', 'Miel', '{bapteme}', 'standard', 'published', 216),
  ('bapteme-argile', 'Argile Rose', '{bapteme}', 'standard', 'published', 217),
  ('bapteme-clair-obscur', 'Clair-obscur', '{bapteme}', 'premium', 'published', 218),
  ('bapteme-voute', 'Sous la Voûte', '{bapteme}', 'premium', 'published', 219),
  ('bapteme-nuit-douce', 'Nuit Douce', '{bapteme}', 'premium', 'published', 220),
  ('bapteme-a-la-une', 'À la Une', '{bapteme}', 'premium', 'published', 221),
  ('bapteme-organza', 'Organza', '{bapteme}', 'premium', 'published', 222),
  ('bapteme-sauge', 'Sauge', '{bapteme}', 'premium', 'published', 223),
  ('entreprise-signature', 'Signature', '{entreprise,inauguration}', 'standard', 'published', 224),
  ('entreprise-editorial', 'Éditorial', '{entreprise,inauguration}', 'standard', 'published', 225),
  ('entreprise-minuit', 'Bleu Minuit', '{entreprise,inauguration}', 'standard', 'published', 226),
  ('entreprise-grille', 'La Grille', '{entreprise,inauguration}', 'standard', 'published', 227),
  ('entreprise-sable', 'Sable', '{entreprise,inauguration}', 'standard', 'published', 228),
  ('entreprise-ardoise', 'Ardoise', '{entreprise,inauguration}', 'standard', 'published', 229),
  ('entreprise-grand-format', 'Grand Format', '{entreprise,inauguration}', 'premium', 'published', 230),
  ('entreprise-maison', 'Maison', '{entreprise,inauguration}', 'premium', 'published', 231),
  ('entreprise-protocole', 'Protocole', '{entreprise,inauguration}', 'premium', 'published', 232),
  ('entreprise-sommet', 'Sommet', '{entreprise,inauguration}', 'premium', 'published', 233),
  ('entreprise-rapport', 'Rapport Annuel', '{entreprise,inauguration}', 'premium', 'published', 234),
  ('entreprise-atrium', 'Atrium', '{entreprise,inauguration}', 'premium', 'published', 235),
  ('gala-smoking', 'Smoking', '{autres}', 'standard', 'published', 236),
  ('gala-ivoire', 'Ivoire Gravé', '{autres}', 'standard', 'published', 237),
  ('gala-grenat', 'Grenat', '{autres}', 'standard', 'published', 238),
  ('gala-titre', 'Grand Titre', '{autres}', 'standard', 'published', 239),
  ('gala-heure-bleue', 'Heure Bleue', '{autres}', 'standard', 'published', 240),
  ('gala-champagne', 'Champagne', '{autres}', 'standard', 'published', 241),
  ('gala-plein-feu', 'Plein Feu', '{autres}', 'premium', 'published', 242),
  ('gala-cinema', 'Cinéma', '{autres}', 'premium', 'published', 243),
  ('gala-reflet', 'Reflet', '{autres}', 'premium', 'published', 244),
  ('gala-velours', 'Velours', '{autres}', 'premium', 'published', 245),
  ('gala-lignes-or', 'Lignes d''Or', '{autres}', 'premium', 'published', 246),
  ('gala-decale', 'Décalé', '{autres}', 'premium', 'published', 247),
  ('hommage-ivoire', 'Ivoire', '{hommage}', 'standard', 'published', 248),
  ('hommage-ardoise', 'Ardoise', '{hommage}', 'standard', 'published', 249),
  ('hommage-brume', 'Brume', '{hommage}', 'standard', 'published', 250),
  ('hommage-encre', 'À l''Encre', '{hommage}', 'standard', 'published', 251),
  ('hommage-sepia', 'Sépia', '{hommage}', 'standard', 'published', 252),
  ('hommage-olive', 'Olive', '{hommage}', 'standard', 'published', 253),
  ('hommage-pleine-lumiere', 'Pleine Lumière', '{hommage}', 'premium', 'published', 254),
  ('hommage-grand-portrait', 'Grand Portrait', '{hommage}', 'premium', 'published', 255),
  ('hommage-deux-dates', 'Deux Dates', '{hommage}', 'premium', 'published', 256),
  ('hommage-medaillon', 'Le Médaillon', '{hommage}', 'premium', 'published', 257),
  ('hommage-aube', 'Aube', '{hommage}', 'premium', 'published', 258),
  ('hommage-recueil', 'Le Recueil', '{hommage}', 'premium', 'published', 259)
ON CONFLICT (id) DO NOTHING;

UPDATE public.themes SET status = 'archived', updated_at = now()
WHERE status = 'published' AND id IN (
  'lumiere', 'organique', 'orange-vif', 'citron-vert', 'summit-bleu', 'prune-velours',
  'brunch-terracotta', 'cocktail-mangue', 'cocktails-olive', 'cuvee-sable', 'table-emeraude',
  'anniv-cadre-verre', 'anniv-chiffres-photo', 'anniv-diner-marine', 'anniv-emeraude-or',
  'anniv-etoile-doree', 'anniv-fete-carmin', 'anniv-fleur-cobalt', 'anniv-lys-bordeaux',
  'anniv-noeud-citron', 'anniv-nuit-saphir', 'anniv-polaroid-menthe', 'anniv-rouge-edito',
  'anniv-sceau-dore', 'anniv-soie-rose', 'bapteme-menthe-douce', 'bapteme-petite-etoile',
  'bapteme-ivoire-dore', 'bapteme-rose-poudre', 'bapteme-sakina', 'bapteme-initiale',
  'bapteme-etoile-doree', 'bapteme-dejeuner-marine', 'bapteme-cadre-verre', 'hommage-ange-dore',
  'hommage-arche-gravee', 'hommage-lin-eucalyptus', 'hommage-couronne-verte',
  'hommage-roses-ivoire', 'hommage-arche-bleue', 'hommage-colombe-lumiere',
  'hommage-lys-bougie', 'hommage-medaillon-kente', 'hommage-diptyque-souvenir'
);

COMMIT;
