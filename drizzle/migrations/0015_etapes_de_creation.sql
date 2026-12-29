-- Étapes de la création sans compte (2026-12). Ajout seulement.
--
-- Un nombre par jour, par étape, par type d'événement et par provenance. Aucun
-- identifiant, aucune adresse IP, aucun texte saisi : une ligne ne désigne
-- jamais une personne. Lue côté serveur uniquement (Admin > Acquisition).
CREATE TABLE IF NOT EXISTS public.creation_steps_daily (
  day date NOT NULL DEFAULT current_date,
  step text NOT NULL,
  family text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT '',
  n integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, step, family, source),
  CONSTRAINT creation_steps_daily_step_check
    CHECK (step IN ('started', 'type', 'details', 'theme', 'preview', 'account', 'saved'))
);
ALTER TABLE public.creation_steps_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.creation_steps_daily FROM anon, authenticated;
