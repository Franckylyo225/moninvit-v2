import { captionFor } from "@/lib/family-copy";
import { formatFrenchDate } from "@/lib/wedding-store";
import { eventTypeMeta } from "@/lib/ceremony-meta";
import type { TemplateProps } from "./types";
import { CeremonyProgramTabs } from "./program-tabs";
import {
  Countdown,
  GallerySection,
  OurStorySection,
  ThemeBlockSection,
  TemplateBottomSections,
} from "./sections";
import { ScrollIndicator } from "./scroll-indicator";
import { ThemeIcon } from "./theme-icon";
import cityHallIcon from "@/assets/icons/city-hall.png.asset.json";

/**
 * Bleu Nuit — éditorial soirée.
 * Fond bleu profond, hero pleine largeur en désaturation légère,
 * typographie Playfair, filets or crème, feel gala/soirée.
 */
export function BleuNuitTemplate({ couple, ceremonies, rsvpSlot }: TemplateProps) {
  const published = ceremonies.filter((c) => c.status === "publiée");
  const accent = couple.accent ?? "#c9b57b";

  return (
    <main
      className="min-h-screen"
      style={{
        background: "#0f1b2d",
        color: "#eae3d0",
        fontFamily: 'var(--wedding-font-body, "Inter", sans-serif)',
      }}
    >
      <article className="mx-auto max-w-lg px-5 pb-24 pt-10 sm:px-8 animate-fade-in">
        {couple.heroImageUrl ? (
          <figure
            className="mx-auto overflow-hidden"
            style={{
              width: "min(100%, 22rem)",
              aspectRatio: "3 / 4",
              borderRadius: "9999px 9999px 1.5rem 1.5rem",
              border: `1.5px solid ${accent}99`,
              boxShadow: `0 0 0 6px #0f1b2d, 0 0 0 7px ${accent}40`,
            }}
          >
            <img
              src={couple.heroImageUrl}
              alt=""
              className="h-full w-full object-cover"
              style={{ filter: "saturate(0.9) brightness(0.92)" }}
            />
          </figure>
        ) : (
          <div
            className="mx-auto"
            style={{
              width: "min(100%, 22rem)",
              aspectRatio: "3 / 4",
              borderRadius: "9999px 9999px 1.5rem 1.5rem",
              border: `1.5px solid ${accent}99`,
              boxShadow: `0 0 0 6px #0f1b2d, 0 0 0 7px ${accent}40`,
              background: `linear-gradient(180deg, #1c2f4b, ${accent}22)`,
            }}
          />
        )}

        <p
          className="mt-10 text-center text-[10px] uppercase tracking-[0.5em]"
          style={{ color: accent }}
        >
          {captionFor(couple, "Une soirée inoubliable")}
        </p>

        <h1
          className="mt-6 text-center leading-[0.95]"
          style={{ fontFamily: 'var(--wedding-font-heading, "Playfair Display", serif)' }}
        >
          <span className="block text-[3.25rem] italic">{couple.partner1Name}</span>
          <span className="my-2 block text-2xl italic" style={{ color: accent }}>
            &amp;
          </span>
          <span className="block text-[3.25rem] italic">{couple.partner2Name}</span>
        </h1>

        <div className="mx-auto mt-6 flex items-center justify-center gap-3">
          <span className="h-px w-16" style={{ background: accent + "cc" }} />
          <span className="text-xs" style={{ color: accent }}>
            ◆
          </span>
          <span className="h-px w-16" style={{ background: accent + "cc" }} />
        </div>

        <p
          className="mt-4 text-center italic"
          style={{
            fontFamily: 'var(--wedding-font-heading, "Playfair Display", serif)',
            color: "#eae3d0",
          }}
        >
          <span style={{ color: "var(--wedding-accent)" }}>
            {formatFrenchDate(couple.eventDate)}
          </span>
        </p>
        <p
          className="mt-1 text-center text-[10px] uppercase tracking-[0.4em]"
          style={{ color: accent + "cc" }}
        >
          {couple.city}
        </p>

        <ScrollIndicator accent={accent} />

        {(couple.countdownEnabled ?? true) && (
          <div className="mt-10">
            <Countdown
              eventType={couple.eventType}
              targetDate={couple.eventDate}
              style={couple.countdownStyle}
              units={couple.countdownUnits}
              tone={{
                cellBg: "bg-white/5",
                cellBorder: "border border-white/15",
                numberClass: "text-3xl italic",
                labelClass: "text-[9px] uppercase tracking-[0.3em] text-[#eae3d0]/60",
              }}
            />
          </div>
        )}

        <OurStorySection couple={couple} accent={accent} />
        <ThemeBlockSection couple={couple} accent={accent} />

        {couple.introMessage ? (
          <p
            className="mt-12 text-center text-lg italic leading-relaxed"
            style={{
              fontFamily: 'var(--wedding-font-heading, "Playfair Display", serif)',
              color: "#eae3d0cc",
            }}
          >
            {couple.introMessage}
          </p>
        ) : null}

        <section className="mt-16">
          <div className="text-center">
            <ThemeIcon
              src={cityHallIcon.url}
              color={couple.accent ?? "#c9a84c"}
              className="mx-auto mb-3 size-8"
            />
          </div>
          <div className="mb-6 flex items-center justify-center gap-3">
            <span className="h-px w-10" style={{ background: accent + "80" }} />
            <p className="text-[10px] uppercase tracking-[0.5em]" style={{ color: accent }}>
              {eventTypeMeta[couple.eventType ?? "mariage"].programTitle}
            </p>
            <span className="h-px w-10" style={{ background: accent + "80" }} />
          </div>
          <CeremonyProgramTabs ceremonies={published} variant="bleu-nuit" />
        </section>

        {rsvpSlot}

        <GallerySection couple={couple} accent={accent} layout="mosaic" />

        <TemplateBottomSections couple={couple} ceremonies={published} accent={accent} />

        <footer className="mt-16 border-t border-white/10 pt-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.5em]" style={{ color: accent + "cc" }}>
            {couple.hashtag ?? `${couple.partner1Name} & ${couple.partner2Name}`}
          </p>
        </footer>
      </article>
    </main>
  );
}
