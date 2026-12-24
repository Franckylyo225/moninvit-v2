-- Dress code (2026-12) : deux affichages sur les thèmes V2, « palette » (texte
-- et pastilles de couleur) et « moodboard » (avec les photos d'inspiration).
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS dress_code_display text NOT NULL DEFAULT 'palette';
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_dress_code_display_check;
ALTER TABLE public.events
  ADD CONSTRAINT events_dress_code_display_check
  CHECK (dress_code_display = ANY (ARRAY['palette','moodboard']::text[]));
