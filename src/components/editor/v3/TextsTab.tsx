import { useEffect, useRef } from "react";
import {
  BookOpen,
  Calendar,
  Gift,
  Info,
  Lock,
  MessageSquareText,
  Timer,
  Users,
} from "lucide-react";
import { formatFrenchDate, useWedding } from "@/lib/wedding-store";
import { mainDate, mainTimeAndVenue } from "@/lib/page-model";
import { Card, Chip, RowButton } from "./ui";
import type { EditorApi } from "./types";
import { familyCopy } from "@/lib/family-copy";
import { themeCapabilities } from "@/lib/theme-capabilities";

const UNIT_SHORT = {
  days: "Jours",
  hours: "Heures",
  minutes: "Minutes",
  seconds: "Secondes",
} as const;

export function TextsTab({ api, focusCaption }: { api: EditorApi; focusCaption?: number }) {
  const { couple, persist, openSheet, reveal } = api;
  const { ceremonies } = useWedding();
  const day = mainDate(couple, ceremonies);
  const main = mainTimeAndVenue(couple, ceremonies);
  const inputRef = useRef<HTMLInputElement>(null);
  const caption = couple.caption ?? "";
  const caps = themeCapabilities(couple.theme);
  const words = familyCopy(api.family);

  // Toucher la petite phrase dans l'aperçu place directement le curseur ici.
  useEffect(() => {
    if (!focusCaption) return;
    const t = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.select();
    }, 320);
    return () => clearTimeout(t);
  }, [focusCaption]);

  const weddingPast = (() => {
    if (!day) return false;
    const ms = new Date(day + "T00:00:00").getTime();
    return Number.isFinite(ms) && Date.now() >= ms;
  })();
  const units = couple.countdownUnits?.length
    ? couple.countdownUnits
    : (["days", "hours", "minutes", "seconds"] as const);
  const countdownValue = weddingPast
    ? "Masqué : la date est passée"
    : couple.countdownEnabled === false
      ? "Masqué"
      : units.map((u) => UNIT_SHORT[u]).join(" · ");

  const filled = (...v: Array<string | undefined | null>) => v.filter((x) => x && x.trim()).length;
  const practicalCount =
    filled(
      couple.practicalParking,
      couple.practicalAccommodation,
      couple.practicalContactName || couple.practicalContactPhone,
    ) +
    (couple.practicalCustomFields ?? []).filter((f) => f.label?.trim() && f.value?.trim()).length;
  const stores = (couple.registryStores ?? []).filter((s) => s.name?.trim()).length;

  return (
    <div className="space-y-5">
      {caps.caption && (
        <section className="mx-4 rounded-[20px] border border-v3-border bg-white p-4">
          <label htmlFor="editor-caption" className="block text-[13px] font-bold text-[#4A423E]">
            Petit texte au-dessus des noms
          </label>
          <div className="relative mt-2">
            <input
              ref={inputRef}
              id="editor-caption"
              type="text"
              value={caption}
              maxLength={40}
              placeholder={words.captions[0]}
              enterKeyHint="done"
              onFocus={() => reveal("top")}
              onChange={(e) => persist({ caption: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="h-[58px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pr-14 pl-4 text-[17px] font-semibold text-v3-ink outline-none transition placeholder:text-v3-muted-light focus:border-v3-ink"
            />
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[12px] font-semibold text-v3-muted-light tabular-nums">
              {caption.length}/40
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {words.captions.map((s) => (
              <Chip
                key={s}
                active={caption === s}
                onClick={() => persist({ caption: s })}
                className="h-10 px-3.5"
              >
                {s}
              </Chip>
            ))}
          </div>
        </section>
      )}

      <Card>
        <RowButton
          icon={<Users size={18} strokeWidth={1.9} />}
          title={words.namesTitle}
          value={
            couple.isLocked ? (
              <span className="inline-flex items-center gap-1">
                <Lock size={12} /> Fixés à la publication
              </span>
            ) : (
              [couple.partner1Name, couple.partner2Name]
                .filter(Boolean)
                .join(api.family === "mariage" ? " & " : " · ") || "À compléter"
            )
          }
          onClick={() => openSheet("names")}
        />
        <RowButton
          icon={<MessageSquareText size={18} strokeWidth={1.9} />}
          title={api.family === "hommage" ? "Annonce et hommage" : words.messageTitle}
          value={couple.introMessage?.trim() || couple.storyBody?.trim() || "À compléter"}
          onClick={() => openSheet("message")}
        />
        <RowButton
          icon={<Calendar size={18} strokeWidth={1.9} />}
          title="Date, heure et lieu"
          value={[
            day ? formatFrenchDate(day) : "Date à définir",
            main.time ? main.time.replace(":", " h ").replace(/ h 00$/, " h") : "",
            main.venue || couple.city,
          ]
            .filter(Boolean)
            .join(" · ")}
          onClick={() => openSheet("date")}
        />
        {caps.countdown && (
          <RowButton
            icon={<Timer size={18} strokeWidth={1.9} />}
            title="Compte à rebours"
            value={countdownValue}
            onClick={() => openSheet("countdown")}
          />
        )}
        <RowButton
          icon={<Info size={18} strokeWidth={1.9} />}
          title="Infos pratiques"
          value={
            !couple.practicalInfoEnabled
              ? "Masquées"
              : practicalCount === 0
                ? "À compléter"
                : `${practicalCount} information${practicalCount > 1 ? "s" : ""}`
          }
          onClick={() => openSheet("practical")}
        />
        {caps.registry && (
          <RowButton
            icon={<Gift size={18} strokeWidth={1.9} />}
            title={words.registryTitle}
            value={
              !couple.registryEnabled
                ? "Masquée"
                : api.family === "hommage"
                  ? couple.registryNote?.trim() || stores > 0
                    ? "Visible"
                    : "À compléter"
                  : stores === 0
                    ? "À compléter"
                    : `${stores} boutique${stores > 1 ? "s" : ""}`
            }
            onClick={() => openSheet("registry")}
          />
        )}
        {api.family === "mariage" && caps.themeBlock && (
          <RowButton
            icon={<BookOpen size={18} strokeWidth={1.9} />}
            title={words.themeBlockTitle}
            value={
              !couple.themeBlockEnabled
                ? "Masqué"
                : couple.themeBlockTitle || couple.themeBlockBody
                  ? couple.themeBlockReference || couple.themeBlockTitle || "Personnalisé"
                  : "À compléter"
            }
            onClick={() => openSheet("themeblock")}
          />
        )}
      </Card>
    </div>
  );
}
