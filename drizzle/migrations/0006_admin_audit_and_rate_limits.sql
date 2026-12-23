-- ===========================================================================
-- MonInvit — sécurité : journal des actions admin et limites de fréquence.
-- Rejouable sans risque : relancer ce script ne détruit ni ne duplique rien.
-- ===========================================================================

-- 1. Journal des actions d'administration --------------------------------
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  actor_id uuid NOT NULL,
  actor_email text,
  action text NOT NULL,
  ok boolean NOT NULL DEFAULT true,
  details jsonb,
  ip text
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at
  ON public.admin_audit_log (created_at DESC);

-- 2. Compteurs des limites de fréquence (formulaires publics) -------------
CREATE TABLE IF NOT EXISTS public.rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  hits integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start
  ON public.rate_limits (window_start);

-- 3. Fermées à l'API Supabase : seul le serveur y accède ------------------
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_audit_log FROM anon, authenticated;
REVOKE ALL ON public.rate_limits FROM anon, authenticated;
