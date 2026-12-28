/**
 * De l'événement à l'image du lien : lecture, contrôle des photos, dessin.
 * Server-only.
 */
import { cardContent, cardToday, cardVersion, type CardContent, type CardKind } from "./model";
import type { CardEvent, CardStep } from "./model";

const MAX_PHOTO = 15 * 1024 * 1024;
const FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif", "gif", "tiff"]);

/**
 * L'adresse d'une photo que le serveur accepte d'aller chercher : notre stockage
 * ou les images du site. Une adresse saisie ailleurs est ignorée, pour que
 * personne ne fasse appeler un autre serveur par le nôtre.
 */
export function allowedPhoto(url: string, origin: string): URL | null {
  try {
    const u = new URL(url, origin);
    const site = new URL(origin);
    if (u.username || u.password) return null;
    if (u.origin === site.origin) return /^\/(media|images)\//.test(u.pathname) ? u : null;
    const storage = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : null;
    return u.origin === storage && u.pathname.startsWith("/storage/v1/object/") ? u : null;
  } catch {
    return null;
  }
}

async function readPhoto(url: string, origin: string): Promise<Buffer | null> {
  const target = allowedPhoto(url, origin);
  if (!target) return null;
  try {
    const res = await fetch(target, { signal: AbortSignal.timeout(6000), redirect: "error" });
    if (!res.ok || !res.body) return null;
    if (Number(res.headers.get("content-length") ?? 0) > MAX_PHOTO) return null;
    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.byteLength;
      if (size > MAX_PHOTO) return null;
      chunks.push(chunk);
    }
    const file = Buffer.concat(chunks);
    const { default: sharp } = await import("sharp");
    const { format } = await sharp(file).metadata();
    return format && FORMATS.has(format) ? file : null;
  } catch {
    return null;
  }
}

/** Dessine la carte. `complete` est faux si une photo attendue manque : ne pas la garder longtemps. */
export async function drawCard(
  content: CardContent,
  origin: string,
): Promise<{ jpeg: Buffer; complete: boolean }> {
  const { renderCard } = await import("./render.server");
  const photos = await Promise.all(content.photos.map((p) => readPhoto(p, origin)));
  const found = photos.filter((p): p is Buffer => !!p);
  const complete = found.length === photos.length;
  try {
    return { jpeg: await renderCard(content, found), complete };
  } catch (error) {
    // Une photo illisible ne prive pas l'invité de la carte.
    if (!found.length) throw error;
    console.error("[apercu] photo illisible", error);
    return { jpeg: await renderCard(content, []), complete: false };
  }
}

/** Ce que la page publique annonce pour ce lien, et son empreinte. */
export async function publicCard(slug: string, token: string | null) {
  const { readGuestByInviteToken, readPublicWedding } = await import("@/lib/public-wedding.server");
  const { wedding, ceremonies } = await readPublicWedding(slug);
  if (!wedding) return null;
  const event = wedding as unknown as CardEvent;
  const steps = ceremonies as CardStep[];
  const today = cardToday();
  const general = cardContent(event, steps, { today });
  const version = cardVersion(general);
  if (!token || general.kind === "merci") return { content: general, version, personal: false };
  const guest = await readGuestByInviteToken(slug, token);
  if (!guest?.name?.trim()) return { content: general, version, personal: false };
  return {
    content: cardContent(event, steps, { today, guest: guest.name }),
    version,
    personal: true,
  };
}

/** L'aperçu montré à l'organisateur, même avant la publication. */
export async function ownerCard(eventId: string, ownerId: string, kind: CardKind, origin: string) {
  const { db, schema } = await import("@/db/index.server");
  const { and, eq } = await import("drizzle-orm");
  const { events, ceremonies } = schema;
  const [event] = await db
    .select({
      slug: events.slug,
      is_published: events.isPublished,
      partner1_name: events.partner1Name,
      partner2_name: events.partner2Name,
      event_date: events.eventDate,
      city: events.city,
      event_type: events.family,
      theme: events.theme,
      accent_color: events.accentColor,
      hero_image_url: events.heroImageUrl,
      gallery_enabled: events.galleryEnabled,
      gallery_images: events.galleryImages,
      has_guestbook: events.hasGuestbook,
      guestbook_public: events.guestbookPublic,
    })
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
    .limit(1);
  if (!event) return null;

  let source: CardEvent = event as CardEvent;
  let steps: CardStep[] = [];
  if (event.is_published && event.slug) {
    // En ligne : exactement ce que reçoivent les invités.
    const { readPublicWedding } = await import("@/lib/public-wedding.server");
    const live = await readPublicWedding(event.slug);
    if (live.wedding) source = live.wedding as unknown as CardEvent;
    steps = live.ceremonies as CardStep[];
  } else {
    steps = await db
      .select({ date: ceremonies.date })
      .from(ceremonies)
      .where(eq(ceremonies.eventId, eventId));
  }
  const content = cardContent(source, steps, {
    today: cardToday(),
    kind,
    guest: kind === "enveloppe" ? "Awa Koné" : null,
  });
  return (await drawCard(content, origin)).jpeg;
}
