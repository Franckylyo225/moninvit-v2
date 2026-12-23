-- Pages d'ouverture des maquettes (2026-12) : identifiants « o01 » à « o99 »,
-- à côté des anciens modèles que gardent les pages déjà publiées.
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_opening_page_model_check;
ALTER TABLE public.events
  ADD CONSTRAINT events_opening_page_model_check
  CHECK (
    opening_page_model = ANY (ARRAY['classique','presse','olive','arche_floral','romantique','breaking_news','editorial_date','prenoms_xxl','chiffres_geants','save_the_date','monogramme']::text[])
    OR opening_page_model ~ '^o[0-9]{2}$'
  );
