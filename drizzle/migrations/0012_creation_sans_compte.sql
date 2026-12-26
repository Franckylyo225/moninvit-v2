-- Création d'invitation avant l'inscription (2026-12).
-- Deux tables nouvelles, aucune table existante n'est modifiée. Lues côté
-- serveur uniquement : RLS activée et aucun droit pour anon et authenticated.

-- Interrupteurs de l'application. « creation_sans_compte » : off, test ou on.
CREATE TABLE IF NOT EXISTS public.app_flags (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.app_flags ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.app_flags FROM anon, authenticated;
INSERT INTO public.app_flags (key, value) VALUES ('creation_sans_compte', 'off')
ON CONFLICT (key) DO NOTHING;

-- Brouillons en attente de leur compte. Le jeton secret n'est jamais enregistré,
-- seulement son empreinte. Une fois rattaché, le contenu est effacé : la ligne
-- ne sert plus qu'à rendre le même événement si la demande arrive deux fois.
CREATE TABLE IF NOT EXISTS public.creation_drafts (
  id uuid PRIMARY KEY,
  token_hash text NOT NULL,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  claimed_by uuid,
  claimed_event_id uuid,
  claimed_at timestamptz,
  -- Empreinte de ce qui a été enregistré : reconnaît une demande répétée d'une
  -- invitation retouchée depuis.
  claimed_hash text,
  CONSTRAINT creation_drafts_payload_size CHECK (payload IS NULL OR pg_column_size(payload) < 4096)
);
CREATE INDEX IF NOT EXISTS idx_creation_drafts_expires ON public.creation_drafts (expires_at);
ALTER TABLE public.creation_drafts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.creation_drafts FROM anon, authenticated;
