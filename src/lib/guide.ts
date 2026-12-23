/**
 * Le Guide de l'organisatrice : ses thèmes et ses parcours.
 *
 * Partagé entre le site, l'administration et le serveur : rien ici ne doit
 * importer de code serveur. Les listes doivent rester alignées sur les
 * contraintes `blog_posts_guide_topic_check` et `blog_posts_guide_path_check`
 * (migration 0008).
 */

export const GUIDE_TOPICS = [
  "budget",
  "invites",
  "jour-j",
  "mariage",
  "anniversaire",
  "bapteme",
  "entreprise",
  "hommage",
  "conseils",
] as const;
export type GuideTopic = (typeof GUIDE_TOPICS)[number];

export const GUIDE_TOPIC_LABELS: Record<GuideTopic, string> = {
  budget: "Budget",
  invites: "Invités",
  "jour-j": "Jour J",
  mariage: "Mariage",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  entreprise: "Entreprise",
  hommage: "Hommage",
  conseils: "Conseils",
};

export const GUIDE_PATHS = ["mariage", "anniversaire", "entreprise"] as const;
export type GuidePath = (typeof GUIDE_PATHS)[number];

export const GUIDE_PATH_INFO: Record<GuidePath, { title: string; ph: string }> = {
  mariage: { title: "Organiser son mariage", ph: "ph-mariage" },
  anniversaire: { title: "Réussir un anniversaire", ph: "ph-anniv" },
  entreprise: { title: "Un événement d'entreprise", ph: "ph-gala" },
};

export function isGuideTopic(v: unknown): v is GuideTopic {
  return typeof v === "string" && (GUIDE_TOPICS as readonly string[]).includes(v);
}
export function isGuidePath(v: unknown): v is GuidePath {
  return typeof v === "string" && (GUIDE_PATHS as readonly string[]).includes(v);
}

/** Article tel que le Guide le lit : sans le contenu, inutile pour les listes. */
export type GuidePost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image_url: string | null;
  reading_time_minutes: number;
  published_at: string | null;
  guide_topic: GuideTopic | null;
  guide_path: GuidePath | null;
  guide_path_order: number | null;
  view_count: number;
};

/** Les articles d'un parcours, dans l'ordre choisi dans l'administration. */
export function pathPosts(posts: GuidePost[], path: GuidePath): GuidePost[] {
  return posts
    .filter((p) => p.guide_path === path)
    .sort(
      (a, b) =>
        (a.guide_path_order ?? 999) - (b.guide_path_order ?? 999) ||
        (a.published_at ?? "").localeCompare(b.published_at ?? ""),
    );
}

/** Minuscules sans accents, pour une recherche qui pardonne. */
export function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
