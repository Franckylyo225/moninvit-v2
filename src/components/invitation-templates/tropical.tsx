import { captionFor } from "@/lib/family-copy";
import { formatFrenchDate } from "@/lib/wedding-store";
import { eventTypeMeta } from "@/lib/ceremony-meta";
import type { TemplateProps } from "./types";
import { CeremonyProgramTabs } from "./program-tabs";
import { Countdown, GallerySection, OurStorySection, ThemeBlockSection, TemplateBottomSections } from "./sections";
import { ScrollIndicator } from "./scroll-indicator";
import { ThemeIcon } from "./theme-icon";
import cityHallIcon from "@/assets/icons/city-hall.png.asset.json";

export function TropicalTemplate({ couple, ceremonies, rsvpSlot }: TemplateProps) {
  const published = ceremonies.filter((c) => c.status === "publiée");


  return (
    <main className="min-h-screen bg-[#0d3b2e] text-[#f4e4c1]">
      <article className="mx-auto max-w-lg px-5 pb-24 pt-6 sm:px-8">
        <header className="relative overflow-hidden rounded-[2rem]">
          {couple.heroImageUrl ? (
            <img
              src={couple.heroImageUrl}
              alt=""
              className="aspect-[3/4] w-full object-cover"
            />
          ) : (
            <div className="aspect-[3/4] w-full bg-gradient-to-br from-[#1a6b52] via-[#0d3b2e] to-[#e88b62]/50" />
          )}
          {/* Palm leaf svg overlay */}
          <svg
            aria-hidden
            viewBox="0 0 200 200"
            className="absolute -left-6 -top-6 size-52 text-[#e88b62]/40"
            fill="currentColor"
          >
            <path d="M100 20 C 60 60, 40 100, 30 180 L 40 180 C 55 110, 80 70, 105 40 Z" />
            <path d="M100 20 C 140 60, 160 100, 170 180 L 160 180 C 145 110, 120 70, 95 40 Z" />
          </svg>
          <svg
            aria-hidden
            viewBox="0 0 200 200"
            className="absolute -bottom-6 -right-8 size-56 rotate-180 text-[#e88b62]/40"
            fill="currentColor"
          >
            <path d="M100 20 C 60 60, 40 100, 30 180 L 40 180 C 55 110, 80 70, 105 40 Z" />
            <path d="M100 20 C 140 60, 160 100, 170 180 L 160 180 C 145 110, 120 70, 95 40 Z" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d3b2e] via-[#0d3b2e]/40 to-transparent" />
          <div className="absolute bottom-8 left-0 right-0 px-6 text-center">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-[#e88b62]">
              {captionFor(couple, "Un mariage sous les tropiques")}
            </p>
            <h1 className="font-serif text-5xl italic leading-none">
              <span className="block">{couple.partner1Name}</span>
              <span className="my-1 block text-[#e88b62]">&</span>
              <span className="block">{couple.partner2Name}</span>
            </h1>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] opacity-80">
              <span style={{ color: "var(--wedding-accent)" }}>{formatFrenchDate(couple.eventDate)}</span> · {couple.city}
            </p>
          </div>
        </header>

        <ScrollIndicator accent="#e88b62" />

        {(couple.countdownEnabled ?? true) && (
          <div className="mt-10 rounded-3xl bg-[#e88b62] p-4 text-[#0d3b2e]">
            <p className="mb-2 text-center font-mono text-[10px] uppercase tracking-[0.3em] opacity-70">
              Plus que
            </p>
            <Countdown eventType={couple.eventType}
              targetDate={couple.eventDate}
            style={couple.countdownStyle}
              units={couple.countdownUnits}
              tone={{
                cellBg: "bg-[#0d3b2e]/10",
                cellBorder: "border border-[#0d3b2e]/20",
                numberClass: "text-3xl font-serif italic text-[#0d3b2e]",
                labelClass:
                  "font-mono text-[9px] uppercase tracking-[0.25em] text-[#0d3b2e]/70",
              }}
            />
          </div>
        )}

        <OurStorySection couple={couple} accent="#e88b62" />
        <ThemeBlockSection couple={couple} accent="#e88b62" />

        <p className="mt-10 text-center font-serif italic leading-relaxed text-[#f4e4c1]/90">
          {couple.introMessage}
        </p>

        <section className="mt-14">
          <div className="text-center">
            <ThemeIcon src={cityHallIcon.url} color={couple.accent ?? "#c9a84c"} className="mx-auto mb-3 size-8" />
          </div>
          <div className="mb-8 flex items-center gap-3">
            <span className="text-2xl text-[#e88b62]">🌴</span>
            <h2 className="font-serif text-2xl italic">{eventTypeMeta[couple.eventType ?? "mariage"].programTitle}</h2>
            <span className="ml-auto h-px flex-1 bg-[#e88b62]/40" />
          </div>
          <CeremonyProgramTabs ceremonies={published} variant="tropical" />
        </section>

        {rsvpSlot}

        <GallerySection couple={couple} accent="#e88b62" layout="frames" />

        <TemplateBottomSections couple={couple} ceremonies={published} accent="#e88b62" />

        <footer className="pt-16 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-[#e88b62]/70">
          {couple.hashtag ?? `${couple.partner1Name} & ${couple.partner2Name}`}
        </footer>

      </article>
    </main>
  );
}