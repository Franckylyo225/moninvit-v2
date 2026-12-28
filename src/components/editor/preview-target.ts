import { formatFrenchDate, type Couple } from "@/lib/wedding-store";

const norm = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim().toLowerCase();

const MONTHS = /janv|févr|fév|mars|avr|mai|juin|juil|août|sept|oct|nov|déc|\b(0[1-9]|1[0-2])\b/i;

/** « 15 mai 2027 », « SAM. 15 MAI », « 15.05.27 »… : la date, comme chaque thème l'écrit. */
function isDateText(text: string, iso: string | undefined) {
  if (!iso || text.length > 60) return false;
  if (text.includes(norm(formatFrenchDate(iso)))) return true;
  const [y, , d] = iso.split("-");
  const day = Number(d);
  return new RegExp(`(^|\\D)0?${day}(\\D|$)`).test(text) && (MONTHS.test(text) || text.includes(y));
}

// Certains thèmes posent la photo en fond d'un SVG : pas seulement des HTMLElement.
const bearsImage = (el: Element, url: string) =>
  (el instanceof HTMLImageElement && el.src === url) ||
  !!(el as unknown as ElementCSSInlineStyle).style?.backgroundImage?.includes(url);

/** Le titre de la page : les prénoms, ou le nom de l'événement. */
export const TITLE_SELECTOR = 'h1, [role="heading"][aria-level="1"]';

/** L'élément qui porte la photo principale, image ou fond. */
export function findHeroPhoto(root: HTMLElement, url: string | null | undefined) {
  if (!url) return null;
  return (
    Array.from(root.querySelectorAll<HTMLElement>('img, [style*="background-image"]')).find(
      (el) => bearsImage(el, url) && el.getBoundingClientRect().width > 80,
    ) ?? null
  );
}

/**
 * Ce que l'utilisateur a touché dans l'aperçu. Les sections portent un
 * `data-editable` ; l'en-tête, que chaque thème dessine à sa façon, se
 * reconnaît à son contenu. Rien de reconnu : `null`, et l'éditeur montre ses
 * réglages au lieu d'ouvrir une feuille au hasard.
 */
export function inferTarget(
  target: HTMLElement,
  root: HTMLElement,
  couple: Couple,
  opts: { venue?: string; captionEditable: boolean; point?: { x: number; y: number } },
): { target: string; el: HTMLElement } | null {
  const editable = target.closest<HTMLElement>("[data-editable]");
  if (editable && root.contains(editable)) {
    return { target: editable.dataset.editable ?? "", el: editable };
  }

  const hero = couple.heroImageUrl;
  if (hero && bearsImage(target, hero)) return { target: "hero", el: target };

  const text = norm(target.textContent);
  const message = norm(couple.introMessage);
  if (message && text.includes(message) && text.length <= message.length + 6) {
    return { target: "message", el: target };
  }
  const title = target.closest<HTMLElement>(TITLE_SELECTOR);
  if (title && root.contains(title)) return { target: "names", el: title };
  if (text && text.length <= 140) {
    const caption = norm(couple.caption);
    if (opts.captionEditable && caption && text === caption) {
      return { target: "caption", el: target };
    }
    if (isDateText(text, couple.eventDate)) return { target: "date", el: target };
    const city = norm(couple.city);
    const venue = norm(opts.venue);
    // La ville, seule ou décorée (« ~ Bouaké ~ », « Bouaké · Côte d'Ivoire »).
    const hasCity = city.length > 2 && text.includes(city) && text.length <= city.length + 24;
    if (hasCity || (venue && text.includes(venue))) {
      return { target: "date", el: target };
    }
    const p1 = norm(couple.partner1Name);
    const p2 = norm(couple.partner2Name);
    if ((p1 && text.includes(p1)) || (p2 && text.includes(p2)) || text === "&") {
      return { target: "names", el: target };
    }
  }

  // Une phrase courte au-dessus des prénoms : la petite phrase, si elle se modifie.
  const h1 = root.querySelector(TITLE_SELECTOR);
  const above = h1 && !!(target.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (opts.captionEditable && above && text && text.length <= 40 && !target.children.length) {
    return { target: "caption", el: target };
  }

  // La photo, même sous un voile ou un cadre décoratif.
  if (hero) {
    const under = opts.point
      ? document.elementsFromPoint(opts.point.x, opts.point.y).filter((el) => root.contains(el))
      : [];
    const photo = [target, ...under].find((el) => bearsImage(el, hero));
    if (photo) return { target: "hero", el: photo as HTMLElement };
  }

  const firstSection = root.querySelector("[data-editable]:not(a):not(button)");
  const inHeader =
    !firstSection ||
    !!(target.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (!inHeader) return null;

  // Pas encore de photo : son emplacement, un cadre marqué « Photo » ou vide et grand.
  if (!hero) {
    const frame = target.closest<HTMLElement>('[role="img"]');
    if (
      frame &&
      root.contains(frame) &&
      /photo|portrait/i.test(frame.getAttribute("aria-label") ?? "")
    ) {
      return { target: "hero", el: frame };
    }
    const box = target.getBoundingClientRect();
    if (/^votre photo$/.test(text) || (!text && box.height > 160 && box.width > 120)) {
      return { target: "hero", el: target };
    }
  }
  return null;
}
