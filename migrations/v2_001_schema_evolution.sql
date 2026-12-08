-- ============================================================================
-- MonInvit V2 — Migration majeure : weddings → events, nouvelles tables
-- À exécuter sur DATABASE_URL_UNPOOLED dans une transaction
-- ============================================================================

BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. Nouvelles énumérations
-- ────────────────────────────────────────────────────────────
CREATE TYPE event_family AS ENUM (
  'mariage','entreprise','anniversaire','bapteme','inauguration','hommage','autres'
);
CREATE TYPE offer_tier AS ENUM ('standard','premium');

-- ────────────────────────────────────────────────────────────
-- 2. Renommer la table weddings → events
-- ────────────────────────────────────────────────────────────
-- PostgreSQL suit automatiquement les FK quand on renomme la table référencée.

ALTER TABLE weddings RENAME TO events;

-- Renommer les colonnes spécifiques « wedding » sur events
ALTER TABLE events RENAME COLUMN wedding_date TO event_date;
ALTER TABLE events RENAME COLUMN bride_name TO partner1_name;
ALTER TABLE events RENAME COLUMN groom_name TO partner2_name;

-- Renommer les contraintes et index de events
ALTER INDEX weddings_pkey RENAME TO events_pkey;
ALTER INDEX weddings_slug_key RENAME TO events_slug_key;

-- Renommer les CHECK constraints qui commencent par weddings_
ALTER TABLE events RENAME CONSTRAINT weddings_accent_color_check TO events_accent_color_check;
ALTER TABLE events RENAME CONSTRAINT weddings_background_base_check TO events_background_base_check;
ALTER TABLE events RENAME CONSTRAINT weddings_custom_font_body_allowed TO events_custom_font_body_allowed;
ALTER TABLE events RENAME CONSTRAINT weddings_custom_font_title_allowed TO events_custom_font_title_allowed;
ALTER TABLE events RENAME CONSTRAINT weddings_opening_effect_slug_check TO events_opening_effect_slug_check;
ALTER TABLE events RENAME CONSTRAINT weddings_opening_page_effect_check TO events_opening_page_effect_check;
ALTER TABLE events RENAME CONSTRAINT weddings_opening_page_model_check TO events_opening_page_model_check;
ALTER TABLE events RENAME CONSTRAINT weddings_ornament_color_check TO events_ornament_color_check;
ALTER TABLE events RENAME CONSTRAINT weddings_palette_check TO events_palette_check;
ALTER TABLE events RENAME CONSTRAINT weddings_particle_color_mode_check TO events_particle_color_mode_check;
ALTER TABLE events RENAME CONSTRAINT weddings_particle_effect_slug_check TO events_particle_effect_slug_check;
ALTER TABLE events RENAME CONSTRAINT weddings_particle_intensity_check TO events_particle_intensity_check;
ALTER TABLE events RENAME CONSTRAINT weddings_particle_size_check TO events_particle_size_check;
ALTER TABLE events RENAME CONSTRAINT weddings_rsvp_quota_behavior_check TO events_rsvp_quota_behavior_check;
ALTER TABLE events RENAME CONSTRAINT weddings_secondary_color_check TO events_secondary_color_check;
ALTER TABLE events RENAME CONSTRAINT weddings_story_layout_check TO events_story_layout_check;
ALTER TABLE events RENAME CONSTRAINT weddings_story_photo_shape_check TO events_story_photo_shape_check;
ALTER TABLE events RENAME CONSTRAINT weddings_theme_check TO events_theme_check;
ALTER TABLE events RENAME CONSTRAINT weddings_whatsapp_invite_template_length TO events_whatsapp_invite_template_length;

-- ────────────────────────────────────────────────────────────
-- 3. Renommer wedding_id → event_id sur toutes les tables filles
-- ────────────────────────────────────────────────────────────

-- ceremonies
ALTER TABLE ceremonies RENAME COLUMN wedding_id TO event_id;
ALTER TABLE ceremonies RENAME CONSTRAINT ceremonies_wedding_id_fkey TO ceremonies_event_id_fkey;
ALTER INDEX ceremonies_wedding_idx RENAME TO ceremonies_event_idx;

-- guests
ALTER TABLE guests RENAME COLUMN wedding_id TO event_id;
ALTER TABLE guests RENAME CONSTRAINT guests_wedding_id_fkey TO guests_event_id_fkey;
ALTER INDEX guests_wedding_idx RENAME TO guests_event_idx;

-- rsvps
ALTER TABLE rsvps RENAME COLUMN wedding_id TO event_id;
ALTER TABLE rsvps RENAME CONSTRAINT rsvps_wedding_id_fkey TO rsvps_event_id_fkey;
ALTER INDEX rsvps_wedding_idx RENAME TO rsvps_event_idx;

-- guestbook_messages
ALTER TABLE guestbook_messages RENAME COLUMN wedding_id TO event_id;
ALTER TABLE guestbook_messages RENAME CONSTRAINT guestbook_messages_wedding_id_fkey TO guestbook_messages_event_id_fkey;
ALTER INDEX idx_guestbook_wedding RENAME TO idx_guestbook_event;

-- notifications
ALTER TABLE notifications RENAME COLUMN wedding_id TO event_id;
ALTER TABLE notifications RENAME CONSTRAINT notifications_wedding_id_fkey TO notifications_event_id_fkey;
ALTER INDEX notifications_wedding_id_idx RENAME TO notifications_event_id_idx;

-- payments
ALTER TABLE payments RENAME COLUMN wedding_id TO event_id;
ALTER TABLE payments RENAME CONSTRAINT payments_wedding_id_fkey TO payments_event_id_fkey;
ALTER INDEX idx_payments_wedding RENAME TO idx_payments_event;

-- page_views
ALTER TABLE page_views RENAME COLUMN wedding_id TO event_id;
ALTER TABLE page_views RENAME CONSTRAINT page_views_wedding_id_fkey TO page_views_event_id_fkey;
ALTER INDEX page_views_wedding_id_idx RENAME TO page_views_event_id_idx;

-- email_automation_log
ALTER TABLE email_automation_log RENAME COLUMN wedding_id TO event_id;
ALTER TABLE email_automation_log RENAME CONSTRAINT email_automation_log_wedding_id_fkey TO email_automation_log_event_id_fkey;
ALTER INDEX email_automation_log_wedding_id_idx RENAME TO email_automation_log_event_id_idx;
-- L'index unique utilise COALESCE(wedding_id, ...) — il faut le recréer
DROP INDEX idx_email_automation_log_unique;
CREATE UNIQUE INDEX idx_email_automation_log_unique 
  ON email_automation_log (user_id, trigger_key, COALESCE(event_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- rsvp_milestones_sent
ALTER TABLE rsvp_milestones_sent RENAME COLUMN wedding_id TO event_id;
ALTER TABLE rsvp_milestones_sent RENAME CONSTRAINT rsvp_milestones_sent_wedding_id_fkey TO rsvp_milestones_sent_event_id_fkey;
-- La PK composite aussi
ALTER TABLE rsvp_milestones_sent DROP CONSTRAINT rsvp_milestones_sent_pkey;
ALTER TABLE rsvp_milestones_sent ADD PRIMARY KEY (milestone, event_id);

-- profiles.active_wedding_id → active_event_id
ALTER TABLE profiles RENAME COLUMN active_wedding_id TO active_event_id;
ALTER TABLE profiles RENAME CONSTRAINT profiles_active_wedding_id_fkey TO profiles_active_event_id_fkey;
ALTER INDEX profiles_active_wedding_id_idx RENAME TO profiles_active_event_id_idx;

-- wedding_story_steps → story_steps
ALTER TABLE wedding_story_steps RENAME TO story_steps;
ALTER TABLE story_steps RENAME COLUMN wedding_id TO event_id;
ALTER TABLE story_steps RENAME CONSTRAINT wedding_story_steps_wedding_id_fkey TO story_steps_event_id_fkey;
ALTER INDEX wedding_story_steps_pkey RENAME TO story_steps_pkey;
ALTER INDEX wedding_story_steps_wedding_idx RENAME TO story_steps_event_idx;

-- ────────────────────────────────────────────────────────────
-- 4. Nouvelles colonnes V2 sur events
-- ────────────────────────────────────────────────────────────

-- family : convertir event_type (text) → family (enum)
ALTER TABLE events ADD COLUMN family event_family;
UPDATE events SET family = 
  CASE event_type
    WHEN 'mariage' THEN 'mariage'::event_family
    WHEN 'entreprise' THEN 'entreprise'::event_family
    WHEN 'anniversaire' THEN 'anniversaire'::event_family
    WHEN 'bapteme' THEN 'bapteme'::event_family
    WHEN 'inauguration' THEN 'inauguration'::event_family
    WHEN 'hommage' THEN 'hommage'::event_family
    ELSE 'autres'::event_family
  END;
ALTER TABLE events ALTER COLUMN family SET NOT NULL;
ALTER TABLE events ALTER COLUMN family SET DEFAULT 'mariage'::event_family;
-- Supprimer l'ancienne colonne event_type
ALTER TABLE events DROP COLUMN event_type;

-- tier, price_paid, etc.
ALTER TABLE events ADD COLUMN tier offer_tier;
ALTER TABLE events ADD COLUMN price_paid integer;
ALTER TABLE events ADD COLUMN price_grid_snapshot jsonb;
ALTER TABLE events ADD COLUMN online_until timestamptz;
ALTER TABLE events ADD COLUMN rsvp_max_persons integer NOT NULL DEFAULT 4;
ALTER TABLE events ADD COLUMN settings jsonb NOT NULL DEFAULT '{}';

-- Migrer les événements V1 publiés → premium, 24 900 F, 12 mois
UPDATE events SET 
  tier = 'premium'::offer_tier,
  price_paid = 24900,
  online_until = published_at + INTERVAL '12 months'
WHERE is_published = true AND published_at IS NOT NULL;

-- ────────────────────────────────────────────────────────────
-- 5. Nouvelles colonnes sur payments (V2)
-- ────────────────────────────────────────────────────────────
ALTER TABLE payments ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'publication'
  CHECK (kind IN ('publication','upgrade'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS tier offer_tier;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS discount integer DEFAULT 0;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS promo_code text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_kind text NOT NULL DEFAULT 'owner'
  CHECK (payer_kind IN ('owner','proche'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_name text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_contact text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_number text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS confirmed_at timestamptz;

-- Migrer payment_type → kind
UPDATE payments SET kind = 
  CASE payment_type
    WHEN 'addon_guestbook' THEN 'publication'  -- on garde comme publication
    ELSE payment_type
  END;

-- Mettre confirmed_at pour les paiements réussis
UPDATE payments SET confirmed_at = updated_at WHERE status = 'success' AND confirmed_at IS NULL;

-- Ajouter unique sur receipt_number
CREATE UNIQUE INDEX IF NOT EXISTS payments_receipt_number_key ON payments (receipt_number) WHERE receipt_number IS NOT NULL;

-- ────────────────────────────────────────────────────────────
-- 6. Étendre promo_codes pour V2
-- ────────────────────────────────────────────────────────────
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'percent'
  CHECK (kind IN ('percent','amount'));
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS value integer;
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS campaign_id uuid;

-- Migrer les valeurs existantes
UPDATE promo_codes SET value = discount_percent WHERE value IS NULL;

-- ────────────────────────────────────────────────────────────
-- 7. Nouvelles tables V2
-- ────────────────────────────────────────────────────────────

CREATE TABLE price_grids (
  id text PRIMARY KEY,
  name text NOT NULL,
  standard_price integer NOT NULL,
  premium_price integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE family_settings (
  family event_family PRIMARY KEY,
  price_grid_id text NOT NULL REFERENCES price_grids(id),
  standard_guest_cap integer NOT NULL DEFAULT 100,
  standard_days_after_event integer NOT NULL DEFAULT 21,
  premium_months_online integer NOT NULL DEFAULT 12
);

CREATE TABLE promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family event_family NOT NULL,
  tier offer_tier NOT NULL,
  kind text NOT NULL CHECK (kind IN ('percent','amount')),
  value integer NOT NULL,
  label text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE price_history (
  id bigserial PRIMARY KEY,
  changed_by uuid,
  summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE themes (
  id text PRIMARY KEY,
  name text NOT NULL,
  families event_family[] NOT NULL,
  tier offer_tier NOT NULL DEFAULT 'standard',
  moods text[] DEFAULT '{}',
  tokens jsonb NOT NULL DEFAULT '{}',
  audio_track text,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
  position integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────────────────
-- 8. Seed : grilles tarifaires et rattachements
-- ────────────────────────────────────────────────────────────

INSERT INTO price_grids (id, name, standard_price, premium_price) VALUES
  ('A', 'Mariage et entreprise', 9900, 14900),
  ('B', 'Autres événements', 3900, 6900);

INSERT INTO family_settings (family, price_grid_id, standard_guest_cap, standard_days_after_event, premium_months_online) VALUES
  ('mariage',       'A', 100, 21, 12),
  ('entreprise',    'A', 100, 21, 12),
  ('anniversaire',  'B', 100, 21, 12),
  ('bapteme',       'B', 100, 21, 12),
  ('inauguration',  'B', 100, 21, 12),
  ('hommage',       'B', 100, 21, 12),
  ('autres',        'B', 100, 21, 12);

-- ────────────────────────────────────────────────────────────
-- 9. Seed : thèmes existants dans la nouvelle table themes
--    (repris du check constraint events_theme_check)
-- ────────────────────────────────────────────────────────────

INSERT INTO themes (id, name, families, tier, tokens) VALUES
  ('rose-elegance',      'Rose Élégance',      '{mariage}',       'standard', '{}'),
  ('ivoire-epure',       'Ivoire Épuré',       '{mariage}',       'standard', '{}'),
  ('or-antique',         'Or Antique',         '{mariage}',       'standard', '{}'),
  ('vert-sauge',         'Vert Sauge',         '{mariage}',       'standard', '{}'),
  ('jardin-sauvage',     'Jardin Sauvage',     '{mariage}',       'standard', '{}'),
  ('terracotta-boheme',  'Terracotta Bohème',  '{mariage}',       'standard', '{}'),
  ('wax-dore',           'Wax Doré',           '{mariage}',       'premium',  '{}'),
  ('kente-royal',        'Kenté Royal',        '{mariage}',       'premium',  '{}'),
  ('sahel-dore',         'Sahel Doré',         '{mariage}',       'premium',  '{}'),
  ('bleu-nuit',          'Bleu Nuit',          '{mariage}',       'premium',  '{}'),
  ('manuscrit',          'Manuscrit',          '{mariage}',       'standard', '{}'),
  ('monochrome',         'Monochrome',         '{mariage}',       'standard', '{}'),
  ('aquarelle',          'Aquarelle',          '{mariage}',       'premium',  '{}'),
  ('confetti',           'Confetti',           '{mariage}',       'premium',  '{}'),
  ('papier-kraft',       'Papier Kraft',       '{mariage}',       'standard', '{}'),
  ('indigo-adinkra',     'Indigo Adinkra',     '{mariage}',       'premium',  '{}'),
  ('kente-souverain',    'Kenté Souverain',    '{mariage}',       'premium',  '{}'),
  ('bogolan-bordeaux',   'Bogolan Bordeaux',   '{mariage}',       'premium',  '{}'),
  ('wax-ivoire',         'Wax Ivoire',         '{mariage}',       'premium',  '{}'),
  ('nuit-ebene',         'Nuit Ébène',         '{mariage}',       'premium',  '{}'),
  ('zellige-emeraude',   'Zellige Émeraude',   '{mariage}',       'premium',  '{}'),
  ('mashrabiya-sable',   'Mashrabiya Sable',   '{mariage}',       'premium',  '{}'),
  ('arabesque-bordeaux', 'Arabesque Bordeaux', '{mariage}',       'premium',  '{}'),
  ('nacre-girih',        'Nacre Girih',        '{mariage}',       'premium',  '{}'),
  ('calligraphie-nuit',  'Calligraphie Nuit',  '{mariage}',       'premium',  '{}');

-- Historiser cette migration
INSERT INTO price_history (summary) VALUES ('Migration V2 : grilles A/B initialisées, thèmes importés depuis la V1');

COMMIT;
