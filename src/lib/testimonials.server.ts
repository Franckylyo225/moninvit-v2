// Témoignages de la page d'accueil : lectures et écritures, côté serveur.
//
// Les écritures ne vérifient pas les droits : les fonctions serveur qui les
// appellent passent par `requireAdminMiddleware` (voir admin.functions.ts),
// comme le reste du back-office. La lecture publique ne rend que les
// témoignages publiés.

import { asc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db/index.server";

const { siteTestimonials } = schema;

export interface Testimonial {
  id: string;
  quote: string;
  authorName: string;
  authorDetail: string | null;
  photoUrl: string | null;
  rating: number;
  sortOrder: number;
  isPublished: boolean;
}

export interface TestimonialInput {
  id?: string;
  quote: string;
  authorName: string;
  authorDetail: string | null;
  photoUrl: string | null;
  rating: number;
  isPublished: boolean;
}

const COLS = {
  id: siteTestimonials.id,
  quote: siteTestimonials.quote,
  authorName: siteTestimonials.authorName,
  authorDetail: siteTestimonials.authorDetail,
  photoUrl: siteTestimonials.photoUrl,
  rating: siteTestimonials.rating,
  sortOrder: siteTestimonials.sortOrder,
  isPublished: siteTestimonials.isPublished,
};

export async function listTestimonialsAdmin(): Promise<Testimonial[]> {
  return db
    .select(COLS)
    .from(siteTestimonials)
    .orderBy(asc(siteTestimonials.sortOrder), asc(siteTestimonials.createdAt));
}

/** Les témoignages publiés, dans l'ordre choisi. Au plus six sur l'accueil. */
export async function readPublishedTestimonials(): Promise<Testimonial[]> {
  return db
    .select(COLS)
    .from(siteTestimonials)
    .where(eq(siteTestimonials.isPublished, true))
    .orderBy(asc(siteTestimonials.sortOrder), asc(siteTestimonials.createdAt))
    .limit(6);
}

/** Crée ou modifie un témoignage. Un nouveau témoignage se place en dernier. */
export async function saveTestimonialAdmin(input: TestimonialInput) {
  const values = {
    quote: input.quote,
    authorName: input.authorName,
    authorDetail: input.authorDetail,
    photoUrl: input.photoUrl,
    rating: input.rating,
    isPublished: input.isPublished,
  };
  if (input.id) {
    const rows = await db
      .update(siteTestimonials)
      .set({ ...values, updatedAt: sql`now()` })
      .where(eq(siteTestimonials.id, input.id))
      .returning({ id: siteTestimonials.id });
    if (!rows.length) throw new Error("Ce témoignage n'existe plus.");
    return { id: rows[0].id };
  }
  const [{ next }] = await db
    .select({ next: sql<number>`coalesce(max(${siteTestimonials.sortOrder}), 0) + 1` })
    .from(siteTestimonials);
  const rows = await db
    .insert(siteTestimonials)
    .values({ ...values, sortOrder: Number(next) })
    .returning({ id: siteTestimonials.id });
  return { id: rows[0].id };
}

export async function setTestimonialPublishedAdmin(id: string, isPublished: boolean) {
  const rows = await db
    .update(siteTestimonials)
    .set({ isPublished, updatedAt: sql`now()` })
    .where(eq(siteTestimonials.id, id))
    .returning({ id: siteTestimonials.id });
  return { ok: rows.length > 0 };
}

export async function deleteTestimonialAdmin(id: string) {
  const rows = await db
    .delete(siteTestimonials)
    .where(eq(siteTestimonials.id, id))
    .returning({ id: siteTestimonials.id });
  return { ok: rows.length > 0 };
}

/** Réécrit l'ordre d'affichage d'après la liste d'identifiants reçue. */
export async function reorderTestimonialsAdmin(ids: string[]) {
  await db.transaction(async (tx) => {
    for (let i = 0; i < ids.length; i++) {
      await tx
        .update(siteTestimonials)
        .set({ sortOrder: i + 1, updatedAt: sql`now()` })
        .where(eq(siteTestimonials.id, ids[i]));
    }
  });
  return { ok: true };
}
