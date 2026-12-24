-- Témoignages de la page d'accueil (2026-12), gérés depuis le back-office.
-- Lus côté serveur uniquement : RLS activée et aucun droit pour anon et
-- authenticated, comme les autres tables du back-office.
CREATE TABLE IF NOT EXISTS public.site_testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote text NOT NULL,
  author_name text NOT NULL,
  author_detail text,
  photo_url text,
  rating smallint NOT NULL DEFAULT 5,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_testimonials_quote_check CHECK (char_length(quote) BETWEEN 10 AND 400),
  CONSTRAINT site_testimonials_author_check CHECK (char_length(author_name) BETWEEN 1 AND 80),
  CONSTRAINT site_testimonials_detail_check CHECK (author_detail IS NULL OR char_length(author_detail) <= 80),
  CONSTRAINT site_testimonials_rating_check CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT site_testimonials_photo_check CHECK (photo_url IS NULL OR photo_url ~ '^(/|https://)')
);
CREATE INDEX IF NOT EXISTS idx_site_testimonials_order
  ON public.site_testimonials (is_published, sort_order);
ALTER TABLE public.site_testimonials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_testimonials FROM anon, authenticated;

-- Les trois témoignages déjà affichés sur l'accueil.
INSERT INTO public.site_testimonials (quote, author_name, author_detail, photo_url, sort_order)
SELECT * FROM (VALUES
  ('Toute la famille a confirmé depuis le groupe WhatsApp. Pour la première fois, on savait exactement combien de plats commander.', 'Mariam & Ibrahim', 'Mariage · Yopougon', '/media/evt-mariage.jpg', 1),
  ('Ma mère de 70 ans a répondu toute seule. C''était plus simple qu''un SMS.', 'Kady', '35 ans · Marcory', '/media/106745a71e12dcbf46bb10cc46c8b2e4.jpg', 2),
  ('On a changé de salle trois jours avant. Une modification, et tous les invités avaient la nouvelle adresse.', 'Équipe RH, Kora Logistics', 'Séminaire · Plateau', '/media/6f9ed300f04f331c726fca1ff03fee10.jpg', 3)
) AS v(quote, author_name, author_detail, photo_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.site_testimonials);
