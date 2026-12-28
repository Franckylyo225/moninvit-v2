import { createServerFn } from "@tanstack/react-start";

/** Un témoignage tel que l'accueil l'affiche. */
export interface HomeTestimonial {
  id: string;
  quote: string;
  authorName: string;
  authorDetail: string | null;
  photoUrl: string | null;
  rating: number;
}

/** Repli si la base ne répond pas : les trois témoignages d'origine. */
export const FALLBACK_TESTIMONIALS: HomeTestimonial[] = [
  {
    id: "f1",
    quote:
      "Toute la famille a confirmé depuis le groupe WhatsApp. Pour la première fois, on savait exactement combien de plats commander.",
    authorName: "Mariam & Ibrahim",
    authorDetail: "Mariage · Yopougon",
    photoUrl: "/media/evt-mariage.webp",
    rating: 5,
  },
  {
    id: "f2",
    quote: "Ma mère de 70 ans a répondu toute seule. C'était plus simple qu'un SMS.",
    authorName: "Kady",
    authorDetail: "35 ans · Marcory",
    photoUrl: "/media/106745a71e12dcbf46bb10cc46c8b2e4.jpg",
    rating: 5,
  },
  {
    id: "f3",
    quote:
      "On a changé de salle trois jours avant. Une modification, et tous les invités avaient la nouvelle adresse.",
    authorName: "Équipe RH, Kora Logistics",
    authorDetail: "Séminaire · Plateau",
    photoUrl: "/media/6f9ed300f04f331c726fca1ff03fee10.jpg",
    rating: 5,
  },
];

/**
 * Témoignages publiés depuis le back-office. Liste vide : la section ne
 * s'affiche pas. Base injoignable : les témoignages d'origine.
 */
export const fetchHomeTestimonials = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeTestimonial[]> => {
    try {
      const { readPublishedTestimonials } = await import("@/lib/testimonials.server");
      const rows = await readPublishedTestimonials();
      return rows.map(({ id, quote, authorName, authorDetail, photoUrl, rating }) => ({
        id,
        quote,
        authorName,
        authorDetail,
        photoUrl,
        rating,
      }));
    } catch {
      return FALLBACK_TESTIMONIALS;
    }
  },
);
