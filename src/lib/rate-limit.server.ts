// Server-only. Limites de fréquence pour les fonctions publiques.
//
// Un compteur par (règle, adresse IP, cible éventuelle) dans la table
// `rate_limits`, en fenêtre fixe : simple, sans service externe, et partagé
// entre toutes les instances serverless. Si la base ne répond pas, on laisse
// passer : une limite ne doit jamais bloquer un vrai invité.

import { sql } from "drizzle-orm";
import { db } from "@/db/index.server";
import { clientIp } from "@/lib/request-ip.server";

export const RATE_LIMITED = "Trop de tentatives. Patientez une minute puis réessayez.";

export type RateRule = { name: string; limit: number; windowSec: number };

/** Règles partagées : nombre d'appels autorisés par adresse IP et par fenêtre. */
// Limites larges exprès : en Côte d'Ivoire, beaucoup de mobiles sortent par la
// même adresse IP de l'opérateur, et le jour J toute une salle partage le
// même wifi. Le but est d'arrêter les envois en masse, pas les invités.
export const RULES = {
  rsvp: { name: "rsvp", limit: 60, windowSec: 600 },
  guestbook: { name: "guestbook", limit: 60, windowSec: 600 },
  like: { name: "like", limit: 400, windowSec: 600 },
  tableSearch: { name: "table-search", limit: 300, windowSec: 60 },
  arrival: { name: "arrival", limit: 300, windowSec: 60 },
  slugCheck: { name: "slug-check", limit: 60, windowSec: 60 },
  emailCheck: { name: "email-check", limit: 20, windowSec: 600 },
  inviteToken: { name: "invite-token", limit: 120, windowSec: 60 },
  pageView: { name: "page-view", limit: 300, windowSec: 60 },
  articleView: { name: "article-view", limit: 1, windowSec: 21600 },
  creationDraft: { name: "creation-draft", limit: 60, windowSec: 600 },
  creationStep: { name: "creation-step", limit: 400, windowSec: 600 },
  adminNotify: { name: "admin-notify", limit: 3, windowSec: 3600 },
} satisfies Record<string, RateRule>;

/** Compte un appel ; lève RATE_LIMITED au-delà de la limite. */
export async function rateLimit(rule: RateRule, scope = ""): Promise<void> {
  const target = scope.trim().toLowerCase();
  const key = `${rule.name}:${clientIp()}${target ? `:${target}` : ""}`.slice(0, 200);
  let hits = 0;
  try {
    const rows = (await db.execute(sql`
      insert into rate_limits (key, window_start, hits) values (${key}, now(), 1)
      on conflict (key) do update set
        hits = case when rate_limits.window_start < now() - make_interval(secs => ${rule.windowSec})
                    then 1 else rate_limits.hits + 1 end,
        window_start = case when rate_limits.window_start < now() - make_interval(secs => ${rule.windowSec})
                    then now() else rate_limits.window_start end
      returning hits`)) as unknown as { hits: number }[];
    hits = Number(rows[0]?.hits ?? 0);
  } catch (error) {
    console.error("[rate-limit] compteur indisponible", error);
    return;
  }
  // Ménage occasionnel des vieux compteurs, sans effet sur la décision.
  if (Math.random() < 0.01) {
    void db
      .execute(sql`delete from rate_limits where window_start < now() - interval '1 day'`)
      .catch(() => undefined);
  }
  if (hits > rule.limit) throw new Error(RATE_LIMITED);
}
