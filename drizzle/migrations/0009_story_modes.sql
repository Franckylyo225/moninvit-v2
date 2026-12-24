-- « Notre histoire » (2026-12) : deux affichages pour les thèmes V2, « tabs »
-- (onglets d'années) et « stories ». Les anciennes dispositions restent
-- acceptées pour les pages des thèmes classiques qui les utilisent.
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_story_layout_check;
ALTER TABLE public.events
  ADD CONSTRAINT events_story_layout_check
  CHECK (story_layout = ANY (ARRAY['left','center','cards','tabs','stories']::text[]));
