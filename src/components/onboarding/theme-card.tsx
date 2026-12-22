import { Sparkles } from "lucide-react";
import type { Couple, ThemeId } from "@/lib/wedding-store";
import { resolveTheme, THEMES } from "@/lib/wedding-theme";
import { couplePhotoForTheme } from "@/lib/couple-photos";
import { inkFor } from "@/lib/wedding-palette";
import { THEME_THUMBNAIL_URL, thumbnailFocus } from "@/lib/theme-thumbnails";
import type { WizardFamily } from "./wizard-ui";

const KICKER: Record<WizardFamily, string> = {
  mariage: "Nous nous marions",
  anniversaire: "Joyeux anniversaire",
  bapteme: "Jour de baptême",
  entreprise: "Invitation",
  autres: "Vous êtes invités",
  hommage: "En souvenir de",
};

const SAMPLE: Record<WizardFamily, [string, string]> = {
  mariage: ["Aya", "Konan"],
  anniversaire: ["Mariam", "Ses 40 ans"],
  bapteme: ["Yanis", "8 mois"],
  entreprise: ["Atlantis Partners", "La Nuit des Partenaires"],
  autres: ["Soirée Ivoire", "Gala de fin d'année"],
  hommage: ["Kouassi Yao", "1948 – 2026"],
};

/** Une carte d'invitation miniature aux couleurs et à la typographie du thème. */
export function ThemeCard({
  id,
  family,
  couple,
  premium,
  height,
  compact,
}: {
  id: ThemeId;
  family: WizardFamily;
  couple: Couple;
  premium: boolean;
  /** Hauteur fixe, pour la miniature de l'écran final. */
  height?: number;
  /** Carrousel plus court quand la rangée de catégories est affichée. */
  compact?: boolean;
}) {
  const t = resolveTheme({ theme: id } as Couple);
  // Dans le carrousel, la vraie vignette du thème quand elle existe.
  const thumb = height ? undefined : THEME_THUMBNAIL_URL[id];
  const railHeight = compact
    ? "h-[clamp(340px,calc(100dvh-472px),480px)]"
    : "h-[clamp(380px,calc(100dvh-410px),480px)]";
  if (thumb) {
    return (
      <div
        className={`relative ${railHeight} overflow-hidden rounded-[32px] shadow-[0_24px_50px_rgba(22,17,15,.18)]`}
        style={{ background: t.bg }}
      >
        <img
          src={thumb}
          alt={`Aperçu du thème ${THEMES[id]?.name ?? ""}`}
          decoding="async"
          loading="lazy"
          draggable={false}
          className={
            "absolute inset-0 h-full w-full object-cover " +
            (thumbnailFocus(id) === "top" ? "object-top" : "object-center")
          }
        />
        {premium ? (
          <span className="absolute top-3.5 right-3.5 inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-v3-ink px-2.5 text-[12px] font-bold text-v3-gold">
            <Sparkles size={12} aria-hidden="true" />
            Premium
          </span>
        ) : null}
      </div>
    );
  }
  const a = couple.partner1Name?.trim() || SAMPLE[family][0];
  const b = couple.partner2Name?.trim() || (family === "mariage" ? SAMPLE.mariage[1] : "");
  const d = couple.eventDate ? new Date(`${couple.eventDate}T12:00:00`) : null;
  const date = d
    ? d.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date à venir";
  const photo = family === "mariage" ? couple.heroImageUrl || couplePhotoForTheme(id) : null;
  const long = (a + b).length > 16;

  return (
    <div
      className={`relative flex ${railHeight} flex-col items-center justify-center overflow-hidden rounded-[32px] p-6 text-center shadow-[0_24px_50px_rgba(22,17,15,.18)]`}
      style={{ background: t.bg, color: t.textPrimary, ...(height ? { height } : {}) }}
    >
      {premium ? (
        <span className="absolute top-3.5 right-3.5 inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-v3-ink px-2.5 text-[12px] font-bold text-v3-gold">
          <Sparkles size={12} aria-hidden="true" />
          Premium
        </span>
      ) : null}
      <span className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-85">
        {KICKER[family]}
      </span>
      {photo ? (
        <span
          className="mt-2.5 mb-1 block h-[clamp(110px,calc(100dvh-700px),170px)] w-[150px] rounded-t-[80px] rounded-b-[14px] bg-cover bg-center shadow-[0_10px_24px_rgba(0,0,0,.15)]"
          style={{ backgroundImage: `url(${photo})` }}
          aria-hidden="true"
        />
      ) : null}
      {family === "mariage" ? (
        <span
          className="leading-[0.95] font-semibold break-words"
          style={{ fontFamily: t.fontHeading, fontSize: long ? 40 : 52 }}
        >
          {a}
          <br />
          <span style={{ color: t.accent }}>&amp;</span> {b}
        </span>
      ) : (
        <>
          <span
            className="mt-2 leading-[1] font-semibold break-words"
            style={{ fontFamily: t.fontHeading, fontSize: a.length > 14 ? 36 : 50 }}
          >
            {a}
          </span>
          {b ? <span className="mt-2 text-[15px] font-semibold opacity-85">{b}</span> : null}
        </>
      )}
      <span className="mt-2.5 text-[11px] font-bold tracking-[0.14em] uppercase opacity-90">
        {date}
      </span>
      <span
        className="mt-3.5 inline-flex h-9 items-center rounded-pilule px-[18px] text-[12px] font-bold"
        style={{ background: t.accent, color: inkFor(t.accent) }}
      >
        Je confirme ma présence
      </span>
    </div>
  );
}
