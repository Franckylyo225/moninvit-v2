import { V2GuestbookForm } from "@/components/invitation-templates/v2/guestbook-form";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import { loadTemplate } from "@/components/invitation-templates";
import { useTemplate } from "@/components/invitation-templates/use-template";
import { THEMES, resolveTheme } from "@/lib/wedding-theme";
import { ThemeRoot } from "@/components/theme/ThemeRoot";
import type { Ceremony, Couple, ThemeId } from "@/lib/wedding-store";
import { V2_THEME_DEFS, type V2ThemeId } from "@/lib/themes-v2";
import { eventThemeDemo } from "@/lib/theme-demo-events";
import { couplePhotoForTheme, DEMO_BRIDE, DEMO_GROOM } from "@/lib/couple-photos";

/**
 * Internal route used ONLY to generate PNG thumbnails of themes via a
 * screenshot tool. Renders a template with fixture data and no chrome.
 * Not intended to be linked from the app.
 */
export const Route = createFileRoute("/theme-thumb/$slug")({
  head: () => ({ meta: [{ title: "Theme thumbnail" }] }),
  // ?photo=… : photo de démonstration propre à la famille (baptême, hommage…),
  // utilisée par le script de capture des vignettes.
  validateSearch: (s: Record<string, unknown>) => ({
    photo: typeof s.photo === "string" ? s.photo : undefined,
  }),
  loader: async ({ params }) => {
    if (!THEMES[params.slug as ThemeId]) throw notFound();
    const templateTheme = params.slug as ThemeId;
    await loadTemplate(templateTheme);
    return { templateTheme };
  },
  component: ThemeThumbRoute,
});

function ThemeThumbRoute() {
  const { slug } = Route.useParams();
  const { photo } = Route.useSearch();
  const demo = useMemo(() => eventThemeDemo(slug, photo), [slug, photo]);
  return demo ? <EventThumb {...demo} /> : <WeddingThumb />;
}

/** Thèmes hors mariage : un événement d'exemple de leur type. */
function EventThumb({ couple, ceremonies }: { couple: Couple; ceremonies: Ceremony[] }) {
  const { Template } = useTemplate(couple.theme);
  if (!Template) return null;
  return (
    <ThemeRoot couple={couple}>
      <Template
        couple={{ ...couple, accent: resolveTheme(couple).accent }}
        ceremonies={ceremonies}
        rsvpSlot={null}
        guestbookSlot={null}
      />
    </ThemeRoot>
  );
}

function WeddingThumb() {
  const { slug } = Route.useParams();
  const { photo } = Route.useSearch();
  const themeSlug = slug as ThemeId;

  const couple = useMemo<Couple>(
    () => ({
      partner1Name: DEMO_BRIDE,
      partner2Name: DEMO_GROOM,
      heroImageUrl: photo || couplePhotoForTheme(themeSlug),
      eventDate: "2027-02-14",
      rsvpDeadline: undefined,
      city: "Abidjan",
      introMessage:
        "Sous le soleil, nous scellons notre promesse. Nous vous invitons à célébrer cette union.",
      templateId: "terracotta",
      theme: themeSlug,
      caption: "Nous vous invitons à célébrer",
      isPublished: false,
      isLocked: false,
      countdownEnabled: true,
      countdownUnits: ["days", "hours", "minutes", "seconds"],
    }),
    [themeSlug, photo],
  );

  // Thèmes V2 : un événement complet, pour juger toutes les sections.
  const isV2 = themeSlug in V2_THEME_DEFS;
  const fam = isV2
    ? (V2_THEME_DEFS[themeSlug as V2ThemeId].eventFamilies?.[0] ?? "mariage")
    : "mariage";
  const isEnt = fam === "entreprise";
  // Exemples par famille : ce que l'organisateur saisit dans le wizard (prénom, puis 2e ligne).
  const famFixture: Partial<Couple> =
    fam === "anniversaire"
      ? {
          partner1Name: "Mariam",
          partner2Name: "Ses 40 ans",
          introMessage: "Quarante ans, ça se fête avec les gens que j'aime. Venez comme vous êtes.",
        }
      : fam === "bapteme"
        ? {
            partner1Name: "Yanis",
            partner2Name: "8 mois",
            introMessage: "Nous avons la joie de vous inviter au baptême de notre fils.",
          }
        : fam === "hommage"
          ? {
              partner1Name: "Kouassi Yao",
              partner2Name: "3 avril 1939 – 28 novembre 2026",
              introMessage:
                "Ses enfants, ses petits-enfants et toute la famille Yao ont la douleur de vous annoncer son décès.",
              storyTitle: "Un homme de paix",
              storyBody:
                "Instituteur pendant quarante ans, il a appris à lire à des générations d'enfants.",
              contactName: "La famille Yao",
              contactPhone: "07 07 00 00 00",
            }
          : {};
  const fullCouple = useMemo<Couple>(() => {
    if (!isV2) return couple;
    return {
      ...couple,
      ...(isEnt
        ? {
            partner1Name: "Atlantis Partners",
            partner2Name: "La Nuit des Partenaires",
            introMessage:
              "Une soirée pour vous dire merci, et pour regarder l'année qui vient ensemble.",
            contactName: "Aminata Koné",
            contactPhone: "07 08 22 41 90",
          }
        : {}),
      ...famFixture,
      rsvpDeadline: "2027-01-15",
      storyEnabled: fam === "mariage",
      storySteps: [
        {
          id: "1",
          year: "2021",
          title: "La rencontre",
          text: "Un mariage d'amis à Grand-Bassam. Une danse, puis une autre.",
        },
        {
          id: "2",
          year: "2024",
          title: "Le premier voyage",
          text: "Dakar, la corniche, et l'envie de ne plus se quitter.",
        },
      ],
      dressCodeEnabled: true,
      dressCodeTitle: "Tenue de soirée",
      dressCodeNote: "Couleurs vives, tissus légers.",
      dressCodeColors: ["#E0407A", "#F7C948", "#3E7A4E"],
      registryEnabled: true,
      registryNote: "Votre présence est notre plus beau cadeau.",
      practicalInfoEnabled: true,
      practicalParking: "Parking gratuit sur place",
      ...(isEnt
        ? {
            speakers: [
              {
                id: "s1",
                nom: "Maïmouna Diallo",
                role: "Directrice générale, Atlantis Partners",
                quand: "9 h 30",
              },
              { id: "s2", nom: "Kouadio Yao", role: "Économiste, BAD", quand: "11 h 00" },
              { id: "s3", nom: "Sarah Mensah", role: "Fondatrice, Nova Capital", quand: "14 h 30" },
            ],
            perks: [
              { id: "p1", v: "-20 %", t: "sur les prestations de l'année" },
              { id: "p2", v: "Offert", t: "un audit de votre organisation" },
              { id: "p3", v: "VIP", t: "accès au salon des partenaires" },
            ],
            partners: [
              "Atlantis",
              "Nova Capital",
              "BAD",
              "Orange",
              "Ivoire Tech",
              "Sahel Group",
            ].map((nom, i) => ({ id: `n${i}`, nom })),
          }
        : {}),
    };
  }, [couple, isV2, isEnt]);
  const v2Ceremonies = useMemo<Ceremony[]>(
    () =>
      isV2
        ? ([
            {
              id: "c1",
              type: "civile",
              label: isEnt ? "Accueil et cocktail" : "Mairie",
              name: "",
              date: "2027-02-14",
              timeStart: "15:00",
              venue: isEnt ? "Hôtel Ivoire" : "Mairie de Cocody",
              color: "",
              status: "publiée",
              publicSlug: "",
            },
            {
              id: "c2",
              type: "reception",
              label: isEnt ? "Dîner de gala" : "Réception",
              name: "",
              date: "2027-02-14",
              timeStart: "19:00",
              venue: isEnt ? "Salle des congrès" : "Espace Les Rôniers",
              program: isEnt
                ? []
                : [
                    { id: "p1", time: "19:30", title: "Cocktail et photos", location: "Jardin" },
                    { id: "p2", time: "20:30", title: "Dîner", location: "Grande salle" },
                    { id: "p3", time: "22:00", title: "Première danse", location: "" },
                  ],
              color: "",
              status: "publiée",
              publicSlug: "",
            },
          ] as unknown as Ceremony[])
        : [],
    [isV2, isEnt],
  );

  const resolved = useMemo(() => resolveTheme(couple), [couple]);
  const themedCouple = { ...fullCouple, accent: resolved.accent };
  const { Template } = useTemplate(themeSlug);
  if (!Template) return null;
  const ceremonies: Ceremony[] = v2Ceremonies;

  return (
    <ThemeRoot couple={couple}>
      <Template
        couple={themedCouple}
        ceremonies={ceremonies}
        rsvpSlot={null}
        guestbookSlot={
          isV2 && !isEnt ? (
            <V2GuestbookForm eventId="" owners="Aya & Konan" theme={slug} preview />
          ) : null
        }
      />
    </ThemeRoot>
  );
}
