import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { themes, priceHistory } = schema;

/** Les thèmes du catalogue, avec leur usage réel. */
export async function readThemesAdmin() {
  const rows = await db.execute(sql`
    select t.id, t.name, t.families::text[] as families, t.tier::text as tier, t.status, t.position,
           (select count(*)::int from events e where e.theme = t.id) as chosen,
           (select count(*)::int from events e where e.theme = t.id and e.is_published) as published,
           (select count(*)::int from events e where e.theme = t.id and e.created_at >= now() - interval '30 days') as chosen30,
           (select count(*)::int from events e where e.theme = t.id and e.tier = 'premium') as premium_pages
      from themes t
     order by t.position nulls last, t.name`);
  const orphans = await db.execute(sql`
    select e.theme as id, count(*)::int as chosen
      from events e
     where e.theme is not null and not exists (select 1 from themes t where t.id = e.theme)
     group by e.theme
     order by 2 desc`);
  return {
    themes: rows as unknown as {
      id: string;
      name: string;
      families: string[];
      tier: "standard" | "premium";
      status: "draft" | "published" | "archived";
      position: number | null;
      chosen: number;
      published: number;
      chosen30: number;
      premium_pages: number;
    }[],
    orphans: orphans as unknown as { id: string; chosen: number }[],
  };
}

export async function updateThemeAdmin(
  userId: string,
  id: string,
  patch: { tier?: "standard" | "premium"; status?: "published" | "archived" },
) {
  const [before] = await db.select().from(themes).where(eq(themes.id, id));
  if (!before) throw new Error("Thème introuvable.");
  const parts: string[] = [];
  if (patch.tier && patch.tier !== before.tier) parts.push(`offre ${before.tier} → ${patch.tier}`);
  if (patch.status && patch.status !== before.status) parts.push(patch.status === "archived" ? "retiré du catalogue" : "remis au catalogue");
  if (!parts.length) return { ok: true };
  await db
    .update(themes)
    .set({ ...(patch.tier ? { tier: patch.tier } : {}), ...(patch.status ? { status: patch.status } : {}), updatedAt: sql`now()` })
    .where(eq(themes.id, id));
  if (patch.tier && patch.tier !== before.tier) {
    await db.insert(priceHistory).values({ changedBy: userId, summary: `Thème « ${before.name} » : ${parts.join(", ")}` });
  }
  return { ok: true };
}
