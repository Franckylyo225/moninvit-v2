-- Résumé du soir des événements Premium (2026-12). Ajouts seulement.

-- Le réglage « Résumé du soir ». Qui a déjà coupé les e-mails d'alerte ne reçoit
-- pas celui-ci sans l'avoir demandé.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'daily_summary'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN daily_summary boolean NOT NULL DEFAULT true;
    UPDATE public.profiles SET daily_summary = false WHERE NOT email_notifications;
  END IF;
END $$;

-- La date de la dernière réponse par le lien personnel. Un refus par ce lien
-- n'écrit que la fiche de l'invité : sans date, il manquerait au résumé.
ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS responded_at timestamptz;

-- Un résumé au plus par événement et par jour. `until_at` est la fin de la
-- période couverte : le suivant reprend là. Lue côté serveur uniquement.
CREATE TABLE IF NOT EXISTS public.daily_summaries (
  event_id uuid NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  day date NOT NULL,
  status text NOT NULL DEFAULT 'sending',
  until_at timestamptz NOT NULL,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, day),
  CONSTRAINT daily_summaries_status_check CHECK (status IN ('sending', 'sent', 'failed'))
);
ALTER TABLE public.daily_summaries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.daily_summaries FROM anon, authenticated;
