import { familyCopy } from "@/lib/family-copy";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { pageContact } from "@/lib/page-model";
import { isPreviewPaused } from "@/lib/preview-pause";
import {
  MapPin,
  Phone,
  Mail,
  User,
  Sparkles,
  Car,
  BedDouble,
  LifeBuoy,
  X,
  ChevronLeft,
  ChevronRight,
  Gift,
} from "lucide-react";
import type { Ceremony, Couple, ThemeId } from "@/lib/wedding-store";
import { ceremonyMapsHref, ceremonyVenue, programItemMapsHref } from "@/lib/wedding-store";
import { THEMES, type ThemeFamilyId } from "@/lib/wedding-theme";
import { eventTypeMeta } from "@/lib/ceremony-meta";
import { StoryHeader, StoryTimeline } from "@/components/public/StoryTimeline";
import { readableOn } from "@/lib/v2-style";
import { isHex } from "@/lib/wedding-palette";
import { V2_GUESTBOOK_CSS } from "./v2/guestbook-form";
import {
  BLOCKS_CSS,
  CLASSIC_KIT_CSS,
  V2DressBoard,
  V2Gallery,
  V2StoryStories,
  V2StoryTabs,
  V2ThemeBlock,
} from "./blocks";
import { ThemeIcon } from "./theme-icon";
import dressCodeIcon from "@/assets/icons/dress-code.png.asset.json";
import cityHallIcon from "@/assets/icons/city-hall.png.asset.json";

/**
 * Info-card shape (Locations/Dress code/Registry/Practical/Contact) by theme
 * family, so the bottom third of the invitation doesn't render the exact same
 * card across all 25 themes — see TemplateBottomSections.
 */
interface InfoCardStyle {
  /** Outer card: replaces "rounded-2xl border border-current/10". */
  card: string;
  /** Icon badge: replaces "rounded-full". */
  badge: string;
}

const CLASSIQUE_CARD: InfoCardStyle = {
  card: "rounded-2xl border border-current/10",
  badge: "rounded-full",
};

const INFO_CARD_STYLE: Record<ThemeFamilyId, InfoCardStyle> = {
  // Catégories du catalogue 2026-12 : leurs thèmes ont leur propre rendu (v2),
  // ces entrées ne servent que de repli.
  romantique: CLASSIQUE_CARD,
  heritage: CLASSIQUE_CARD,
  entreprise: CLASSIQUE_CARD,
  oriental: CLASSIQUE_CARD,
  anniversaire: CLASSIQUE_CARD,
  bapteme: CLASSIQUE_CARD,
  hommage: CLASSIQUE_CARD,
  classic: CLASSIQUE_CARD,
  // Rose Élégance, Ivoire Épuré, Or Antique, Zellige Émeraude, Arabesque Bordeaux, Nacre & Girih —
  // soft and formal, unchanged from the original look.
  classique: { card: "rounded-2xl border border-current/10", badge: "rounded-full" },
  // Wax Doré, Kenté Royal, Indigo Adinkra, Kenté Souverain, Bogolan Bordeaux, Wax Ivoire —
  // bold geometric, hexagon badge evoking a woven/wax motif.
  traditionnel: {
    card: "rounded-2xl border-2 border-current/25",
    badge: "rounded-none [clip-path:polygon(25%_0%,75%_0%,100%_50%,75%_100%,25%_100%,0%_50%)]",
  },
  // Bleu Nuit, Monochrome, Billet d'Envol, Nuit d'Ébène, Sahel Doré, Calligraphie Nuit —
  // editorial: sharp corners, a pull-quote accent bar.
  moderne: { card: "rounded-none border border-current/20 border-l-[3px]", badge: "rounded-none" },
  // Vert Sauge, Jardin Sauvage, Terracotta Bohème + 3 nouveaux — organic, slightly irregular corners.
  botanique: {
    card: "rounded-[1.75rem_0.75rem_1.75rem_0.75rem] border border-current/15",
    badge: "rounded-full",
  },
  // Aquarelle, Confetti, Papier Kraft, Mashrabiya Sable + 2 nouveaux — hand-painted/postal, dashed border.
  illustre: { card: "rounded-2xl border border-dashed border-current/30", badge: "rounded-full" },
};

/**
 * Pose une section commune (voir blocks.tsx) dans un thème classique : la
 * couleur d'accent du thème, et un texte lisible par-dessus.
 */
function ClassicBlock({ accent, children }: { accent?: string; children: React.ReactNode }) {
  const vars = {
    "--acc": accent ?? "var(--wedding-accent)",
    "--on": isHex(accent) ? readableOn(accent as string) : "#fff",
  } as React.CSSProperties;
  return (
    <div className="mi-v2 mi-cl" style={vars}>
      {/* Une seule fois par page, quel que soit le nombre de sections. */}
      <style href="mi-blocs-classiques" precedence="default">
        {BLOCKS_CSS + V2_GUESTBOOK_CSS + CLASSIC_KIT_CSS}
      </style>
      {children}
    </div>
  );
}

/** Livre d'or de la page : posé par la page, affiché avec les dernières sections. */
export const GuestbookSlotContext = createContext<React.ReactNode>(null);

function GuestbookSection({ accent, cardStyle }: { accent?: string; cardStyle: InfoCardStyle }) {
  const slot = useContext(GuestbookSlotContext);
  if (!slot) return null;
  return (
    <section className="mt-14" data-editable="guestbook">
      <SectionTitle eyebrow="Livre d'or" title="Un mot pour nous" accent={accent} />
      <div className={`mt-6 ${cardStyle.card} bg-white/5 p-5`}>
        <ClassicBlock accent={accent}>
          <div className="k-book">{slot}</div>
        </ClassicBlock>
      </div>
    </section>
  );
}

function infoCardStyle(theme: ThemeId): InfoCardStyle {
  return INFO_CARD_STYLE[THEMES[theme]?.family] ?? INFO_CARD_STYLE.classique;
}

function ImageLightbox({
  images,
  index,
  onClose,
  onChange,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onChange: (i: number) => void;
}) {
  const prev = useCallback(
    () => onChange((index - 1 + images.length) % images.length),
    [index, images.length, onChange],
  );
  const next = useCallback(
    () => onChange((index + 1) % images.length),
    [index, images.length, onChange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, prev, next]);

  const multiple = images.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 animate-fade-in"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Fermer"
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
      >
        <X className="size-5" />
      </button>

      {multiple && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Précédente"
            className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Suivante"
            className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronRight className="size-5" />
          </button>
        </>
      )}

      <img
        src={images[index]}
        alt=""
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] max-w-[94vw] select-none object-contain"
      />

      {multiple && (
        <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80 backdrop-blur">
          {index + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

// ---------- Countdown (D / H / M / S) ----------

function computeDelta(target: number) {
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds };
}

export interface CountdownTone {
  cellBg: string;
  cellBorder: string;
  numberClass: string;
  labelClass: string;
  separatorClass: string;
}

const defaultTone: CountdownTone = {
  cellBg: "bg-white/60",
  cellBorder: "border border-black/10",
  numberClass: "text-3xl font-serif tracking-tight",
  labelClass: "font-mono text-[9px] uppercase tracking-[0.25em] opacity-60",
  separatorClass: "opacity-30",
};

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

const UNIT_LABELS: Record<CountdownUnit, string> = {
  days: "jours",
  hours: "heures",
  minutes: "min",
  seconds: "sec",
};

const DEFAULT_UNITS: CountdownUnit[] = ["days", "hours", "minutes", "seconds"];

export type CountdownStyle = NonNullable<Couple["countdownStyle"]>;

// Full-tone overrides applied when the user picks a color scheme.
// null means "keep the template-provided tone".
function colorPresetTone(preset: CountdownStyle["color"]): CountdownTone | null {
  switch (preset) {
    case "ivoire":
      return {
        cellBg: "bg-white",
        cellBorder: "border border-black/10",
        numberClass: "text-3xl font-serif tracking-tight text-[#1a1a1a]",
        labelClass: "font-mono text-[9px] uppercase tracking-[0.25em] text-black/50",
        separatorClass: "opacity-30",
      };
    case "noir":
      return {
        cellBg: "bg-[#0d0d0d]",
        cellBorder: "border border-white/10",
        numberClass: "text-3xl font-serif tracking-tight text-white",
        labelClass: "font-mono text-[9px] uppercase tracking-[0.25em] text-white/50",
        separatorClass: "opacity-30",
      };
    default:
      return null;
  }
}

const SIZE_CLASSES: Record<
  NonNullable<CountdownStyle["size"]>,
  { number: string; label: string; pad: string }
> = {
  sm: { number: "text-xl", label: "text-[8px]", pad: "px-2 py-2.5" },
  md: { number: "text-3xl", label: "text-[9px]", pad: "px-2 py-4" },
  lg: { number: "text-5xl", label: "text-[10px]", pad: "px-2 py-5" },
};

const FONT_CLASSES: Record<NonNullable<CountdownStyle["font"]>, string> = {
  serif: "font-serif italic",
  sans: "font-sans font-medium tracking-tight",
  mono: "font-mono tracking-tight",
};

function tickAnimationClass(animation?: CountdownStyle["animation"]): string {
  if (animation === "pulse") return "animate-scale-in";
  if (animation === "flip") return "animate-fade-in";
  return "";
}

export function Countdown({
  targetDate,
  units,
  tone = defaultTone,
  style,
  accent,
  eventType,
}: {
  targetDate: string;
  units?: CountdownUnit[];
  tone?: Partial<CountdownTone>;
  style?: CountdownStyle;
  accent?: string;
  /** Type d'événement : il fixe les mots du jour même. */
  eventType?: string;
}) {
  void accent;
  const words = familyCopy(eventType ?? "mariage");
  const preset = colorPresetTone(style?.color);
  const t = preset ? { ...defaultTone, ...preset } : { ...defaultTone, ...tone };

  const size = SIZE_CLASSES[style?.size ?? "md"];
  const fontClass = style?.font ? FONT_CLASSES[style.font] : "";
  const anim = tickAnimationClass(style?.animation);

  const targetMs = targetDate ? new Date(targetDate + "T00:00:00").getTime() : 0;
  const [delta, setDelta] = useState(() => computeDelta(targetMs));
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!targetMs) return;
    const id = window.setInterval(() => {
      if (isPreviewPaused()) return;
      setDelta(computeDelta(targetMs));
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  if (!targetDate) return null;

  const endOfDayMs = targetMs ? targetMs + 86_400_000 : 0;
  // The big day: replace the countdown with a festive welcome card.
  if (targetMs && now >= targetMs && now < endOfDayMs) {
    return (
      <section
        aria-label="C'est aujourd'hui"
        className={`${t.cellBg} ${t.cellBorder} rounded-2xl px-5 py-7 text-center`}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-current/20 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.28em] opacity-70">
          <span
            className="inline-block size-1.5 animate-pulse rounded-full"
            style={{ background: "var(--wedding-accent, currentColor)" }}
          />
          En direct · Aujourd'hui
        </span>
        <p
          className="mt-4 animate-fade-in text-3xl"
          style={{ fontFamily: "var(--wedding-font-heading)" }}
        >
          {words.todayTitle}
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed opacity-70">
          {words.todayText}
        </p>
      </section>
    );
  }
  // Auto-hide once the wedding day is over.
  if (targetMs && now >= endOfDayMs) return null;

  const activeUnits = (units && units.length > 0 ? units : DEFAULT_UNITS).filter(
    (u): u is CountdownUnit => u in UNIT_LABELS,
  );
  if (activeUnits.length === 0) return null;

  const valueMap: Record<CountdownUnit, number> = {
    days: delta.days,
    hours: delta.hours,
    minutes: delta.minutes,
    seconds: delta.seconds,
  };

  const gridColsClass =
    activeUnits.length === 1
      ? "grid-cols-1"
      : activeUnits.length === 2
        ? "grid-cols-2"
        : activeUnits.length === 3
          ? "grid-cols-3"
          : "grid-cols-4";

  // Replace font family classes in the template-provided numberClass when a
  // font override is chosen, to avoid two competing font utilities.
  const numberClass = fontClass
    ? `${t.numberClass.replace(/font-(serif|sans|mono)/g, "").replace(/italic/g, "")} ${fontClass}`
    : t.numberClass;

  return (
    <section
      aria-label="Compte à rebours"
      data-editable="countdown"
      className={`grid ${gridColsClass} gap-2 sm:gap-3`}
    >
      {activeUnits.map((u, i) => {
        const v = valueMap[u];
        return (
          <div
            key={u}
            className={`${t.cellBg} ${t.cellBorder} rounded-2xl ${size.pad} text-center`}
          >
            <p
              key={anim ? v : undefined}
              className={`${numberClass.replace(/text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl)/g, "")} ${size.number} ${anim}`}
            >
              {String(v).padStart(2, "0")}
            </p>
            <p className={`${t.labelClass.replace(/text-\[\d+px\]/g, "")} ${size.label}`}>
              {UNIT_LABELS[u]}
            </p>
            {i < activeUnits.length - 1 ? (
              <span className={`sr-only ${t.separatorClass}`}>:</span>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}

// ---------- Section wrapper ----------

export function SectionTitle({
  eyebrow,
  title,
  accent,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={`text-center ${className}`}>
      {eyebrow ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.4em]" style={{ color: accent }}>
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-2 font-serif text-2xl italic">{title}</h2>
    </div>
  );
}

// ---------- Locations / Map ----------

export function LocationsSection({
  ceremonies,
  accent,
  cardStyle,
}: {
  ceremonies: Ceremony[];
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  const withVenue = ceremonies.filter(
    (c) => ceremonyVenue(c) || (c.program ?? []).some((it) => programItemMapsHref(it)),
  );
  if (withVenue.length === 0) return null;

  return (
    <section className="mt-14" data-editable="date">
      <SectionTitle eyebrow="Se rendre" title="Lieux & itinéraires" accent={accent} />
      <ul className="mt-6 space-y-3">
        {withVenue.map((c) => {
          const mapsUrl = ceremonyMapsHref(c) ?? "#";
          return (
            <li key={c.id} className={`flex items-start gap-3 ${style.card} bg-white/5 p-4`}>
              <span
                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
                style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
              >
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-base italic">{c.label}</p>
                {ceremonyVenue(c) ? (
                  <p className="mt-0.5 text-sm opacity-80">{ceremonyVenue(c)}</p>
                ) : null}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.25em] underline underline-offset-4"
                  style={{ color: accent }}
                >
                  Ouvrir dans Maps →
                </a>
                {(() => {
                  const subLocations = (c.program ?? []).filter((it) => programItemMapsHref(it));
                  if (subLocations.length === 0) return null;
                  return (
                    <ul className="mt-3 space-y-2 border-t border-current/10 pt-3">
                      {subLocations.map((it) => (
                        <li key={it.id} className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-3 shrink-0 opacity-50" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs opacity-80">
                              {it.time ? `${it.time} · ` : ""}
                              {it.title}
                              {it.location ? ` — ${it.location}` : ""}
                            </p>
                            <a
                              href={programItemMapsHref(it)!}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-0.5 inline-block font-mono text-[9px] uppercase tracking-[0.2em] underline underline-offset-4"
                              style={{ color: accent }}
                            >
                              Itinéraire →
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  );
                })()}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------- Contact ----------

export function ContactSection({
  couple,
  accent,
  cardStyle,
}: {
  couple: Couple;
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  // Nom et téléphone déjà affichés dans les infos pratiques : pas deux fois.
  const shownAbove = pageContact(couple).fromPractical;
  const contactName = shownAbove ? undefined : couple.contactName;
  const contactPhone = shownAbove ? undefined : couple.contactPhone;
  const { contactEmail } = couple;
  if (!contactName && !contactPhone && !contactEmail) return null;

  return (
    <section className="mt-14" data-editable="practical">
      <SectionTitle eyebrow="Besoin d'aide ?" title="Pour plus d'informations" accent={accent} />
      <div className={`mt-6 ${style.card} bg-white/5 p-5 text-center`}>
        {contactName ? (
          <p className="flex items-center justify-center gap-2 font-serif text-lg italic">
            <User className="size-4 opacity-60" />
            {contactName}
          </p>
        ) : null}
        <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-4">
          {contactPhone ? (
            <a
              href={`tel:${contactPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 text-sm underline underline-offset-4"
              style={{ color: accent }}
            >
              <Phone className="size-4" />
              {contactPhone}
            </a>
          ) : null}
          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-2 text-sm underline underline-offset-4"
              style={{ color: accent }}
            >
              <Mail className="size-4" />
              {contactEmail}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

// ---------- Dress code ----------

export function DressCodeSection({
  enabled,
  title,
  note,
  colors,
  images,
  display,
  accent,
  cardStyle,
}: {
  enabled?: boolean;
  title?: string;
  note?: string;
  colors?: string[];
  images?: string[];
  /** « moodboard » : les photos en planche, comme sur les thèmes récents. */
  display?: Couple["dressCodeDisplay"];
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  if (enabled === false) return null;
  const swatches = (colors ?? []).filter((c) => c && c.trim().length > 0).slice(0, 6);
  const photos = (images ?? []).filter((u) => u && u.trim().length > 0).slice(0, 6);
  const cleanNote = note?.trim();
  if (!cleanNote && swatches.length === 0 && photos.length === 0) return null;
  const heading = title?.trim() || "Dress code";
  return (
    <section className="mt-14" data-editable="dress">
      <SectionTitle eyebrow="Tenue" title={heading} accent={accent} />
      <div className={`mt-6 space-y-4 ${style.card} bg-white/5 p-5`}>
        <div className="flex items-start gap-3">
          <ThemeIcon src={dressCodeIcon.url} color={accent} className="mt-0.5 size-5" />
          <div className="min-w-0 flex-1">
            {cleanNote ? (
              <p className="whitespace-pre-line text-sm italic leading-relaxed opacity-90">
                {cleanNote}
              </p>
            ) : null}
          </div>
        </div>
        {swatches.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {swatches.map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="size-8 rounded-full ring-2 ring-white shadow-sm"
                style={{ backgroundColor: c }}
                aria-label={`Couleur ${c}`}
              />
            ))}
          </div>
        ) : null}
        {photos.length > 0 && display === "moodboard" ? (
          <ClassicBlock accent={accent}>
            <V2DressBoard images={photos} />
          </ClassicBlock>
        ) : photos.length > 0 ? (
          <div className="grid grid-cols-5 gap-1.5">
            {photos.map((src, i) => (
              <div
                key={i}
                className="aspect-[3/4] overflow-hidden rounded-md ring-1 ring-current/10"
              >
                <img src={src} alt="" loading="lazy" className="size-full object-cover" />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

// ---------- Custom info ----------

export function CustomInfoSection({
  title,
  body,
  accent,
  cardStyle,
}: {
  title?: string;
  body?: string;
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  if (!body) return null;
  return (
    <section className="mt-14">
      <SectionTitle eyebrow="À noter" title={title || "Information"} accent={accent} />
      <div className={`mt-6 flex items-start gap-3 ${style.card} bg-white/5 p-5`}>
        <Sparkles className="mt-0.5 size-5 shrink-0" style={{ color: accent }} />
        <p className="whitespace-pre-line text-sm leading-relaxed opacity-90">{body}</p>
      </div>
    </section>
  );
}

// ---------- Practical info (opt-in) ----------

export function PracticalInfoSection({
  couple,
  accent,
  cardStyle,
}: {
  couple: Couple;
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  if (!couple.practicalInfoEnabled) return null;
  const parking = couple.practicalParking?.trim();
  const accommodation = couple.practicalAccommodation?.trim();
  const contactName = couple.practicalContactName?.trim();
  const contactPhone = couple.practicalContactPhone?.trim();
  const hasContact = !!(contactName || contactPhone);
  const extras = (couple.practicalCustomFields ?? [])
    .map((f) => ({ label: (f?.label ?? "").trim(), value: (f?.value ?? "").trim() }))
    .filter((f) => f.label && f.value);
  if (!parking && !accommodation && !hasContact && extras.length === 0) return null;

  return (
    <section className="mt-14" data-editable="practical">
      <SectionTitle eyebrow="Bon à savoir" title="Infos pratiques" accent={accent} />
      <ul className="mt-6 space-y-3">
        {parking ? (
          <li className={`flex items-start gap-3 ${style.card} bg-white/5 p-4`}>
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
              style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
            >
              <Car className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
                Parking
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed opacity-90">
                {parking}
              </p>
            </div>
          </li>
        ) : null}
        {accommodation ? (
          <li className={`flex items-start gap-3 ${style.card} bg-white/5 p-4`}>
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
              style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
            >
              <BedDouble className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
                Hébergement
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed opacity-90">
                {accommodation}
              </p>
            </div>
          </li>
        ) : null}
        {hasContact ? (
          <li className={`flex items-start gap-3 ${style.card} bg-white/5 p-4`}>
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
              style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
            >
              <LifeBuoy className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
                Contact référent
              </p>
              {contactName ? (
                <p className="mt-1 font-serif text-base italic">{contactName}</p>
              ) : null}
              {contactPhone ? (
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                  className="mt-1 inline-flex items-center gap-2 text-sm underline underline-offset-4"
                  style={{ color: accent }}
                >
                  <Phone className="size-4" />
                  {contactPhone}
                </a>
              ) : null}
            </div>
          </li>
        ) : null}
        {extras.map((f, i) => (
          <li
            key={`${f.label}-${i}`}
            className={`flex items-start gap-3 ${style.card} bg-white/5 p-4`}
          >
            <span
              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
              style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
            >
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60">
                {f.label}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed opacity-90">
                {f.value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- Combined bottom block ----------

export function RegistrySection({
  couple,
  accent,
  cardStyle,
}: {
  couple: Couple;
  accent?: string;
  cardStyle?: InfoCardStyle;
}) {
  const style = cardStyle ?? INFO_CARD_STYLE.classique;
  if (!couple.registryEnabled) return null;
  const stores = (couple.registryStores ?? []).filter(
    (s) => s && s.name && s.name.trim().length > 0,
  );
  const note = couple.registryNote?.trim();
  if (stores.length === 0 && !note) return null;
  const words = familyCopy(couple.eventType ?? "mariage");
  const title = couple.registryTitle?.trim() || words.registryTitle;

  return (
    <section className="mt-14" data-editable="registry">
      <SectionTitle eyebrow={words.registryEyebrow} title={title} accent={accent} />
      <div className={`mt-6 ${style.card} bg-white/5 p-5`}>
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex size-9 shrink-0 items-center justify-center ${style.badge}`}
            style={{ backgroundColor: (accent ?? "#999") + "22", color: accent }}
          >
            <Gift className="size-4" />
          </span>
          <div className="min-w-0 flex-1 space-y-3">
            {note ? (
              <p className="whitespace-pre-line text-sm italic leading-relaxed opacity-90">
                {note}
              </p>
            ) : null}
            {stores.length > 0 ? (
              <ul className="space-y-2">
                {stores.map((s, i) => {
                  const url = s.url?.trim();
                  return (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-xl border border-current/10 bg-white/5 px-3 py-2"
                    >
                      <span className="min-w-0 flex-1 truncate font-serif text-base italic">
                        {s.name}
                      </span>
                      {url ? (
                        <a
                          href={/^https?:\/\//i.test(url) ? url : `https://${url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 font-mono text-[10px] uppercase tracking-[0.25em] underline underline-offset-4"
                          style={{ color: accent }}
                        >
                          Visiter →
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TemplateBottomSections({
  couple,
  ceremonies,
  accent,
}: {
  couple: Couple;
  ceremonies: Ceremony[];
  accent?: string;
}) {
  const cardStyle = infoCardStyle(couple.theme);
  return (
    <>
      <LocationsSection ceremonies={ceremonies} accent={accent} cardStyle={cardStyle} />
      <DressCodeSection
        enabled={couple.dressCodeEnabled}
        title={couple.dressCodeTitle}
        note={couple.dressCodeNote}
        colors={couple.dressCodeColors}
        images={couple.dressCodeImages}
        display={couple.dressCodeDisplay}
        accent={accent}
        cardStyle={cardStyle}
      />
      <RegistrySection couple={couple} accent={accent} cardStyle={cardStyle} />
      <PracticalInfoSection couple={couple} accent={accent} cardStyle={cardStyle} />
      <ContactSection couple={couple} accent={accent} cardStyle={cardStyle} />
      <GuestbookSection accent={accent} cardStyle={cardStyle} />
      <CustomInfoSection
        title={couple.customInfoTitle}
        body={couple.customInfoBody}
        accent={accent}
        cardStyle={cardStyle}
      />
    </>
  );
}

export function OurStorySection({ couple, accent }: { couple: Couple; accent?: string }) {
  if (couple.storyEnabled === false) return null;
  const title = couple.storyTitle?.trim() || familyCopy(couple.eventType ?? "mariage").storyTitle;
  const steps = (couple.storySteps ?? []).filter(
    (s) => (s.title ?? "").trim() || (s.text ?? "").trim() || s.photoUrl,
  );

  if (steps.length === 0) return null;

  const blockSteps = steps.map((s) => ({
    annee: (s.year ?? "").trim(),
    titre: (s.title ?? "").trim(),
    texte: (s.text ?? "").trim(),
    photo: s.photoUrl ?? "",
  }));
  const theme = {
    accent: accent ?? "#C6A15B",
    text: "inherit",
    textSoft: "inherit",
    gold: accent ?? "#C6A15B",
  };
  return (
    <section className="mt-14 opacity-95" data-editable="story">
      <StoryHeader title={title} theme={{ ...theme, text: "currentColor" }} />
      <div style={{ opacity: 0.95 }}>
        {couple.storyLayout === "tabs" || couple.storyLayout === "stories" ? (
          <ClassicBlock accent={accent}>
            {couple.storyLayout === "stories" ? (
              <V2StoryStories steps={blockSteps} />
            ) : (
              <V2StoryTabs steps={blockSteps} />
            )}
          </ClassicBlock>
        ) : (
          <StoryTimeline
            steps={steps}
            theme={{ ...theme, text: "currentColor", textSoft: "currentColor" }}
            layout={couple.storyLayout ?? "left"}
            photoShape={couple.storyPhotoShape ?? "rounded"}
          />
        )}
      </div>
    </section>
  );
}

// ---------- Thème du mariage (bloc « featured ») ----------

/**
 * Brin botanique, même famille que les ornements des thèmes botaniques
 * (jardin-sauvage, vert-sauge) : tracé fin + feuilles pleines, entièrement
 * recolorable via `currentColor`.
 *
 * La moitié basse du viewBox est volontairement vide : la base du brin tombe
 * au centre vertical (y = 16), ce qui permet de le poser exactement à cheval
 * sur la bordure d'une carte avec un simple `-translate-y-1/2`. `flip`
 * retourne le brin pour la bordure basse, et garde ce même point d'ancrage.
 */
function BotanicalSprig({
  color,
  width = 58,
  flip = false,
}: {
  color: string;
  width?: number;
  flip?: boolean;
}) {
  const leaves: [number, number, number][] = [
    [24.5, 14, -26],
    [18, 11.6, -33],
    [11.8, 8.4, -41],
  ];
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 32"
      width={width}
      style={{ color, transform: flip ? "scaleY(-1)" : undefined }}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinecap="round"
    >
      {[1, -1].map((dir) => (
        <g key={dir} transform={dir === 1 ? undefined : "translate(64 0) scale(-1 1)"}>
          <path d="M31 16 C 24 15.4 17.5 12.8 10.5 7.4" />
          <path d="M31 16.8 C 28.6 18.3 27 19.2 25.2 19.8" />
          {leaves.map(([cx, cy, rot], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx="3.6"
              ry="1.45"
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill="currentColor"
              stroke="none"
              opacity="0.85"
            />
          ))}
          <ellipse
            cx="23.4"
            cy="20.4"
            rx="2.9"
            ry="1.2"
            transform="rotate(24 23.4 20.4)"
            fill="currentColor"
            stroke="none"
            opacity="0.7"
          />
        </g>
      ))}
      <circle cx="32" cy="16" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Séparateur « feuille » : deux filets et une paire de feuilles centrale, même
 * construction que le FloralDivider de rose-elegance, pour que le bloc parle
 * la même langue que les séparateurs de section.
 */
function LeafRule({ color, width = 104 }: { color: string; width?: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 104 12"
      width={width}
      style={{ color }}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinecap="round"
    >
      <path d="M2 6 H41" opacity="0.45" />
      <path d="M63 6 H102" opacity="0.45" />
      <path d="M44 6 C 47.5 2.7 50.8 2 52 2 C 53.2 2 56.5 2.7 60 6" />
      <path d="M44 6 C 47.5 9.3 50.8 10 52 10 C 53.2 10 56.5 9.3 60 6" />
      <circle cx="52" cy="6" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ThemeBlockSection({ couple, accent }: { couple: Couple; accent?: string }) {
  if (!couple.themeBlockEnabled) return null;

  const title = couple.themeBlockTitle?.trim();
  const body = couple.themeBlockBody?.trim();
  const reference = couple.themeBlockReference?.trim();
  if (!title && !body) return null;

  /** Titre de section : suit le vocabulaire du type d'événement (mariage, dot, …). */
  const label = eventTypeMeta[couple.eventType ?? "mariage"].themeTitle;

  if (couple.themeBlockStyle?.display === "band") {
    return (
      <section className="mt-14" data-editable="themeblock">
        <ClassicBlock accent={accent}>
          <V2ThemeBlock
            eyebrow={label}
            titre={title ?? ""}
            texte={body ?? ""}
            reference={reference ?? ""}
            display="band"
          />
        </ClassicBlock>
      </section>
    );
  }

  // Un template sombre passe un accent clair (cf. noir-minimal), donc on part
  // de la prop et de `--wedding-accent` sinon. Panneau, cadre, filets et ombre
  // se déduisent de cette seule couleur, en transparence pour se poser sur
  // n'importe quel fond de thème. L'encre du titre et du corps reste héritée
  // du template, pour que `[data-text-override]` (couleur de texte
  // personnalisée) continue de s'appliquer.
  const ink = accent ?? "var(--wedding-accent)";
  const panel = `color-mix(in oklab, ${ink} 7%, transparent)`;
  const panelBorder = `color-mix(in oklab, ${ink} 34%, transparent)`;
  const innerBorder = `color-mix(in oklab, ${ink} 16%, transparent)`;
  const rule = `color-mix(in oklab, ${ink} 55%, transparent)`;

  // Variantes historiques du bloc : plus imposées par défaut (le corps reprend
  // la police courante de l'invitation), mais un choix explicite est respecté.
  const style = couple.themeBlockStyle ?? {};
  const bodyFontClass = style.font
    ? {
        serif: "font-serif italic",
        sans: "font-sans",
        script: "font-serif italic tracking-wide",
        mono: "font-mono uppercase tracking-[0.2em]",
        display: "font-serif tracking-tight",
      }[style.font]
    : "";
  const bodySizeClass = style.size
    ? { sm: "text-[13px]", md: "text-[15px]", lg: "text-lg" }[style.size]
    : "text-[15px]";
  const bodyAlignClass = style.align === "left" ? "text-left" : "text-center";

  return (
    <section className="mt-14" data-editable="themeblock">
      {/* En-tête identique aux autres sections (histoire, galerie, programme) :
          filet de 10px puis titre serif italique. */}
      <div className="mb-6 text-center">
        <span
          className="mx-auto mb-3 block h-px w-10"
          style={{ backgroundColor: rule }}
          aria-hidden
        />
        <h2 className="font-serif text-2xl italic">{label}</h2>
      </div>

      <div
        className="relative mx-auto max-w-[22rem] rounded-[22px] border px-7 pb-11 pt-11 text-center"
        style={{
          backgroundColor: panel,
          backgroundImage: `radial-gradient(120% 80% at 50% -12%, color-mix(in oklab, ${ink} 11%, transparent), transparent 72%)`,
          borderColor: panelBorder,
          boxShadow: `0 22px 48px -34px color-mix(in oklab, ${ink} 65%, transparent)`,
        }}
      >
        {/* Double filet gravé : un second cadre en retrait du premier. */}
        <span
          className="pointer-events-none absolute inset-[7px] rounded-[15px] border"
          style={{ borderColor: innerBorder }}
          aria-hidden
        />

        {/* Brins à cheval sur les bordures haute et basse : l'ornement encadre
            le bloc au lieu de flotter autour. */}
        <span
          className="pointer-events-none absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2"
          aria-hidden
        >
          <BotanicalSprig color={ink} />
        </span>
        <span
          className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2"
          aria-hidden
        >
          <BotanicalSprig color={ink} width={42} flip />
        </span>

        {/* Le nom du thème n'est pas un titre de section (le h2 est au-dessus) :
            `data-wedding-title` lui donne la police de titre sans ajouter un
            niveau de titre, et le romain évite de répéter l'italique du h2. */}
        {title && (
          <p
            data-wedding-title
            className="relative text-pretty text-[26px] leading-[1.15] sm:text-[28px]"
          >
            {title}
          </p>
        )}

        {title && body && (
          <span className="relative mt-5 flex justify-center" aria-hidden>
            <LeafRule color={ink} />
          </span>
        )}

        {body && (
          <p
            className={
              "relative mx-auto max-w-[280px] whitespace-pre-line text-pretty leading-[1.7] opacity-80 " +
              (title ? "mt-5 " : "") +
              bodyFontClass +
              " " +
              bodySizeClass +
              " " +
              bodyAlignClass
            }
          >
            {body}
          </p>
        )}

        {reference && (
          <p
            className="relative mt-6 flex items-center justify-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.24em]"
            style={{ color: ink }}
          >
            <span className="h-px w-3.5 shrink-0" style={{ background: rule }} aria-hidden />
            {reference}
            <span className="h-px w-3.5 shrink-0" style={{ background: rule }} aria-hidden />
          </p>
        )}
      </div>
    </section>
  );
}

export type GalleryLayout = "grid" | "masonry" | "mosaic" | "polaroid" | "frames";

export function GallerySection({
  couple,
  accent,
  layout = "grid",
}: {
  couple: Couple;
  accent?: string;
  layout?: GalleryLayout;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (!couple.galleryEnabled) return null;
  const images = (couple.galleryImages ?? []).filter((u) => u && u.trim().length > 0);
  if (images.length === 0) return null;
  const title = couple.galleryTitle?.trim() || "Galerie";

  const open = (i: number) => setLightbox(i);
  const accentSoft = (accent ?? "#999") + "80";

  return (
    <section className="mt-14" data-editable="gallery">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-3 block h-px w-10" style={{ backgroundColor: accentSoft }} />
        <h2 className="font-serif text-2xl italic">{title}</h2>
      </div>

      {couple.galleryDisplay === "fade" || couple.galleryDisplay === "portrait" ? (
        <ClassicBlock accent={accent}>
          <V2Gallery images={images} display={couple.galleryDisplay} />
        </ClassicBlock>
      ) : couple.galleryDisplay === "marquee" ? (
        <MarqueeLayout images={images} onOpen={open} />
      ) : layout === "masonry" ? (
        <MasonryLayout images={images} onOpen={open} />
      ) : layout === "mosaic" ? (
        <MosaicLayout images={images} onOpen={open} accent={accent} />
      ) : layout === "polaroid" ? (
        <PolaroidLayout images={images} onOpen={open} accent={accent} />
      ) : layout === "frames" ? (
        <FramesLayout images={images} onOpen={open} accent={accent} />
      ) : (
        <GridLayout images={images} onOpen={open} />
      )}

      {lightbox !== null && (
        <ImageLightbox
          images={images}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onChange={setLightbox}
        />
      )}
    </section>
  );
}

function galleryButton(extra = "") {
  return (
    "group relative block w-full overflow-hidden transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-current/40 " +
    extra
  );
}

function GridLayout({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {images.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={`Agrandir l'image ${i + 1}`}
          className={galleryButton("rounded-xl shadow-sm ring-1 ring-black/5")}
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            className="aspect-square w-full object-cover transition group-hover:brightness-95"
          />
        </button>
      ))}
    </div>
  );
}

function MarqueeLayout({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  // Split into two rows. The second row scrolls in the opposite direction.
  // Each row is duplicated so translateX(-50%) loops seamlessly.
  const mid = Math.ceil(images.length / 2);
  const rowA = images.slice(0, mid);
  const rowB = images.slice(mid).length > 0 ? images.slice(mid) : images;

  return (
    <div className="-mx-4 space-y-3 overflow-hidden sm:-mx-6">
      <MarqueeRow images={rowA} direction="left" onOpen={(i) => onOpen(i)} />
      <MarqueeRow images={rowB} direction="right" onOpen={(i) => onOpen(i + mid)} />
    </div>
  );
}

function MarqueeRow({
  images,
  direction,
  onOpen,
}: {
  images: string[];
  direction: "left" | "right";
  onOpen: (i: number) => void;
}) {
  if (images.length === 0) return null;
  // Duplicate the row so translateX(-50%) creates a seamless loop.
  const track = [...images, ...images];
  const animClass = direction === "left" ? "animate-marquee-left" : "animate-marquee-right";
  return (
    <div className="group relative">
      <div className={"flex w-max shrink-0 gap-3 will-change-transform " + animClass}>
        {track.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onOpen(i % images.length)}
            aria-label={`Agrandir l'image ${(i % images.length) + 1}`}
            className="relative block shrink-0 overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5 transition active:scale-[0.98]"
          >
            <img
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              className="h-40 w-40 object-cover sm:h-48 sm:w-48"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function MasonryLayout({ images, onOpen }: { images: string[]; onOpen: (i: number) => void }) {
  // Varied heights via a repeating pattern for a natural, hand-composed feel.
  const spans = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/5]"];
  return (
    <div className="columns-2 gap-2 sm:columns-3 [column-fill:_balance]">
      {images.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={`Agrandir l'image ${i + 1}`}
          className={galleryButton(
            "mb-2 break-inside-avoid rounded-2xl shadow-sm ring-1 ring-black/5",
          )}
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            className={
              "w-full object-cover transition group-hover:brightness-95 " + spans[i % spans.length]
            }
          />
        </button>
      ))}
    </div>
  );
}

function MosaicLayout({
  images,
  onOpen,
  accent,
}: {
  images: string[];
  onOpen: (i: number) => void;
  accent?: string;
}) {
  const [hero, ...rest] = images;
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => onOpen(0)}
        aria-label="Agrandir l'image 1"
        className={galleryButton("rounded-2xl shadow-md ring-1 ring-black/10")}
        style={{ boxShadow: `0 10px 30px -18px ${(accent ?? "#000") + "55"}` }}
      >
        <img
          src={hero}
          alt=""
          loading="lazy"
          className="aspect-[16/10] w-full object-cover transition group-hover:brightness-95"
        />
      </button>
      {rest.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {rest.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onOpen(i + 1)}
              aria-label={`Agrandir l'image ${i + 2}`}
              className={galleryButton("rounded-xl shadow-sm ring-1 ring-black/5")}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover transition group-hover:brightness-95"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PolaroidLayout({
  images,
  onOpen,
  accent,
}: {
  images: string[];
  onOpen: (i: number) => void;
  accent?: string;
}) {
  // Slight alternating tilt for a scrapbook / polaroid vibe. Kept modest to
  // stay inside the mobile viewport width and never overflow.
  const tilts = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={`Agrandir l'image ${i + 1}`}
          className={galleryButton(
            "origin-center rounded-sm bg-white p-2 pb-6 shadow-md transition hover:rotate-0 " +
              tilts[i % tilts.length],
          )}
          style={{ boxShadow: `0 10px 24px -14px ${(accent ?? "#000") + "66"}` }}
        >
          <img src={src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
        </button>
      ))}
    </div>
  );
}

function FramesLayout({
  images,
  onOpen,
  accent,
}: {
  images: string[];
  onOpen: (i: number) => void;
  accent?: string;
}) {
  // Ornate double-frame effect using accent color rings.
  const frameStyle = {
    boxShadow: `0 0 0 2px ${accent ?? "#c9a84c"}, 0 0 0 4px rgba(255,255,255,0.7), 0 0 0 6px ${(accent ?? "#c9a84c") + "88"}`,
  } as const;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {images.map((src, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={`Agrandir l'image ${i + 1}`}
          className={galleryButton("rounded-sm")}
          style={frameStyle}
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition group-hover:brightness-95"
          />
        </button>
      ))}
    </div>
  );
}
