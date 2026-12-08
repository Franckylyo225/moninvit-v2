import { getActiveBanner } from "@/lib/public-content.functions";

/** Habillage du bandeau. Le ton porte le message autant que le texte. */
export type SiteBannerVariant = "promo" | "info" | "alerte";

/**
 * Qui voit le bandeau. Le même bandeau sert la vitrine et l'espace connecté, et
 * toutes les annonces ne s'adressent pas aux deux : une promotion sur la
 * publication parle surtout à qui a déjà un compte.
 */
export type SiteBannerAudience = "tous" | "visiteurs" | "connectes";

export interface SiteBanner {
  id: string;
  message: string;
  linkLabel: string | null;
  linkHref: string | null;
  variant: SiteBannerVariant;
  audience: SiteBannerAudience;
  isDismissible: boolean;
  /** Sert de version : un message réécrit se réaffiche à qui l'avait fermé. */
  updatedAt: string;
}

const VARIANTS: SiteBannerVariant[] = ["promo", "info", "alerte"];
const AUDIENCES: SiteBannerAudience[] = ["tous", "visiteurs", "connectes"];

/**
 * La colonne est un `text` contraint côté base. Une valeur inconnue ici
 * voudrait dire que la base a pris de l'avance sur le code : on retombe sur le
 * ton neutre plutôt que de ne rien afficher.
 */
function asVariant(value: string): SiteBannerVariant {
  return (VARIANTS as string[]).includes(value) ? (value as SiteBannerVariant) : "info";
}

function asAudience(value: string): SiteBannerAudience {
  return (AUDIENCES as string[]).includes(value) ? (value as SiteBannerAudience) : "tous";
}

/**
 * Le bandeau à afficher, ou `null` s'il n'y en a aucun. Quand plusieurs sont
 * actifs, le plus récemment modifié gagne.
 *
 * La fenêtre de diffusion est filtrée côté serveur : un bandeau programmé pour
 * plus tard ne s'affiche pas, même à l'administrateur qui vient de le créer.
 *
 * Un échec ne remonte pas : pas de bandeau plutôt qu'une erreur en travers de
 * toutes les pages, car un bandeau n'est jamais une raison de casser la page
 * qui le porte.
 */
export async function fetchActiveBanner(): Promise<SiteBanner | null> {
  try {
    const { banner } = await getActiveBanner();
    if (!banner) return null;
    return {
      id: banner.id,
      message: banner.message,
      linkLabel: banner.link_label,
      linkHref: banner.link_href,
      variant: asVariant(banner.variant),
      audience: asAudience(banner.audience),
      isDismissible: banner.is_dismissible,
      updatedAt: banner.updated_at,
    };
  } catch {
    return null;
  }
}

/**
 * Équivalent connecté des chemins réservés aux visiteurs déconnectés.
 *
 * Un bandeau n'a qu'une adresse, et elle est écrite pour la vitrine : une
 * promotion sur les publications renvoie à l'inscription. Servie telle quelle
 * dans le tableau de bord, elle éjecterait de son espace quelqu'un qui a déjà
 * un compte — alors que c'est précisément la personne qui va payer. Chaque
 * chemin d'entrée est donc traduit en l'action qui lui correspond une fois
 * connecté.
 */
const SIGNED_IN_EQUIVALENT: Record<string, string> = {
  "/signup": "/publish",
  "/login": "/dashboard",
  "/verify-email": "/dashboard",
  "/forgot-password": "/dashboard",
  "/reset-password": "/dashboard",
};

/**
 * L'adresse à suivre depuis la surface qui affiche le bandeau. Les liens
 * externes et les chemins qui valent pour les deux surfaces passent intacts.
 */
export function resolveBannerHref(
  banner: SiteBanner,
  surface: Exclude<SiteBannerAudience, "tous">,
): string | null {
  const href = banner.linkHref;
  if (!href || surface === "visiteurs") return href;
  // Seuls les chemins internes sont traduits ; une URL absolue reste la cible
  // voulue, où qu'on clique.
  if (!href.startsWith("/")) return href;
  const pathname = href.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  return SIGNED_IN_EQUIVALENT[pathname] ?? href;
}

/** Vrai si ce bandeau s'adresse à la surface qui l'affiche. */
export function bannerTargets(
  banner: SiteBanner,
  surface: Exclude<SiteBannerAudience, "tous">,
): boolean {
  return banner.audience === "tous" || banner.audience === surface;
}

/**
 * Clé de fermeture, portée par l'identifiant *et* la date de modification :
 * corriger le texte d'un bandeau le remet devant les yeux de tout le monde,
 * alors que le refermer reste définitif tant qu'il ne change pas.
 */
export function bannerDismissKey(banner: SiteBanner): string {
  return `moninvit.banner.${banner.id}.${banner.updatedAt}`;
}
