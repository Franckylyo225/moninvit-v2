-- Invitations déjà partagées avant la V2, gardées avec leur design d'origine
-- (2026-12). Ajout seulement.
--
-- Une ligne par événement concerné. `snapshot` est la copie de la page telle
-- qu'elle était sur la V1 ; `design` dit ce que voient les invités aujourd'hui.
-- Tant que `decided_at` est vide, l'organisateur n'a pas encore choisi : la
-- page garde son ancien design. Lue côté serveur uniquement.
CREATE TABLE IF NOT EXISTS public.legacy_pages (
  event_id uuid PRIMARY KEY REFERENCES public.events(id) ON DELETE CASCADE,
  snapshot jsonb NOT NULL,
  design text NOT NULL DEFAULT 'v1',
  decided_at timestamptz,
  seen_at timestamptz,
  emailed_at timestamptz,
  captured_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT legacy_pages_design_check CHECK (design IN ('v1', 'v2'))
);
ALTER TABLE public.legacy_pages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.legacy_pages FROM anon, authenticated;
