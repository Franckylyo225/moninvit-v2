// Server-only. Journal des actions d'administration.
//
// Chaque appel d'une fonction d'administration qui modifie quelque chose
// (POST) y est noté : qui, quoi, avec quelles données (sans secrets), succès
// ou refus, et depuis quelle adresse IP. Le journal ne doit jamais faire
// échouer l'action : une erreur d'écriture est seulement signalée en console.

import { desc } from "drizzle-orm";
import { db, schema } from "@/db/index.server";
import { clientIp } from "@/lib/request-ip.server";

const SECRET_KEY = /pass|secret|token|key|code|otp/i;
const MAX_STRING = 200;
const MAX_JSON = 4000;

/** Copie des données d'entrée, sans secrets et sans textes trop longs. */
function sanitize(value: unknown, depth = 0): unknown {
  if (value == null || typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "string") {
    return value.length > MAX_STRING
      ? `${value.slice(0, MAX_STRING)}… (${value.length} car.)`
      : value;
  }
  if (depth > 3) return "…";
  if (Array.isArray(value)) {
    const items = value.slice(0, 20).map((v) => sanitize(v, depth + 1));
    return value.length > 20 ? [...items, `… ${value.length - 20} de plus`] : items;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEY.test(k) ? "[masqué]" : sanitize(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

/**
 * Message d'erreur sans les données de la requête : les erreurs SQL de Drizzle
 * recopient la requête et ses paramètres, qui peuvent contenir des données
 * personnelles. On garde seulement le début, lisible.
 */
function safeError(message: string): string {
  if (/failed query|params:/i.test(message)) return "Erreur de base de données";
  return message.split("\n")[0].slice(0, 160);
}

export async function recordAdminAction(entry: {
  actorId: string;
  actorEmail?: string | null;
  action: string;
  ok: boolean;
  data?: unknown;
  error?: string;
}): Promise<void> {
  try {
    let details: unknown = { input: sanitize(entry.data) };
    if (entry.error) (details as Record<string, unknown>).error = safeError(entry.error);
    if (JSON.stringify(details).length > MAX_JSON) details = { note: "données trop volumineuses" };
    await db.insert(schema.adminAuditLog).values({
      actorId: entry.actorId,
      actorEmail: entry.actorEmail ?? null,
      action: entry.action,
      ok: entry.ok,
      details,
      ip: clientIp(),
    });
  } catch (error) {
    console.error("[admin-audit] écriture impossible", error);
  }
}

export async function listAdminAudit(limit = 200) {
  return db
    .select()
    .from(schema.adminAuditLog)
    .orderBy(desc(schema.adminAuditLog.createdAt))
    .limit(Math.min(Math.max(limit, 1), 500));
}
