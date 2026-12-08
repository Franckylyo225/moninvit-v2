export interface PromoRow {
  id: string;
  code: string;
  discount_percent: number;
  max_uses: number | null;
  uses: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
}

export function normalizePromoCode(code: string): string {
  return (code || "").trim().toUpperCase();
}

// `loadUsablePromo` a été retiré : la vérification d'un code vit désormais dans
// `admin-content.server.ts`, au plus près de la requête, et la consommation se
// fait dans la même transaction que la publication — ce qui n'était pas le cas
// quand la lecture et l'incrément étaient deux appels séparés.
