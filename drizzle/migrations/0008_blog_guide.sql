-- Articles du Guide de l'organisatrice (2026-12) : un même article peut
-- paraître dans le Blog, dans le Guide, ou dans les deux. Le Guide a ses
-- propres thèmes et des parcours ordonnés ; view_count classe « Les plus lus ».
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS show_in_blog boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_in_guide boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS guide_topic text,
  ADD COLUMN IF NOT EXISTS guide_path text,
  ADD COLUMN IF NOT EXISTS guide_path_order integer,
  ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_guide_topic_check;
ALTER TABLE public.blog_posts
  ADD CONSTRAINT blog_posts_guide_topic_check CHECK (
    guide_topic IS NULL OR guide_topic = ANY (ARRAY['budget','invites','jour-j','mariage','anniversaire','bapteme','entreprise','hommage','conseils']::text[])
  );
ALTER TABLE public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_guide_path_check;
ALTER TABLE public.blog_posts
  ADD CONSTRAINT blog_posts_guide_path_check CHECK (
    guide_path IS NULL OR guide_path = ANY (ARRAY['mariage','anniversaire','entreprise']::text[])
  );
ALTER TABLE public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_rubrique_check;
ALTER TABLE public.blog_posts
  ADD CONSTRAINT blog_posts_rubrique_check CHECK (show_in_blog OR show_in_guide);
CREATE INDEX IF NOT EXISTS idx_blog_guide ON public.blog_posts (show_in_guide, guide_path, guide_path_order);
