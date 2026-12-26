import { eventName } from "@/lib/event-family";
import { useEffect, useState } from "react";
import { ChevronDown, Plus, RotateCcw } from "lucide-react";
import { resolveTheme, THEMES } from "@/lib/wedding-theme";
import { PALETTE_LIST, adjustForContrast, isHex } from "@/lib/wedding-palette";
import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";
import { readableOn } from "@/lib/v2-style";
import { BODY_FONTS, TITLE_FONTS, findBodyFont, findTitleFont } from "@/lib/fonts";
import { PremiumPill } from "@/components/organisation/ui";
import { HexEditor } from "../HexEditor";
import { cn } from "@/lib/utils";
import { Card, Chip, GroupLabel, Note, Rail, Swatch } from "./ui";
import type { EditorApi } from "./types";

const ACCENTS = [
  { name: "Framboise", hex: "#E82050" },
  { name: "Champagne", hex: "#C6A15B" },
  { name: "Émeraude", hex: "#1A7A5C" },
  { name: "Bleu", hex: "#2563EB" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Ambre", hex: "#D97706" },
];

type Advanced = "secondaryColor" | "ornamentColor" | "backgroundBase";

const ADVANCED: Array<{ key: Advanced; label: string; helper: string }> = [
  {
    key: "secondaryColor",
    label: "Couleur profonde",
    helper: "Bandeaux, voiles sur les photos, pied de page.",
  },
  { key: "ornamentColor", label: "Ornement", helper: "Filets, cadres et motifs. Jamais du texte." },
  { key: "backgroundBase", label: "Fond", helper: "La couleur de toute la page." },
];

const CLEAR_OVERRIDES = {
  accentColor: "",
  backgroundBase: "",
  secondaryColor: "",
  ornamentColor: "",
  textColor: "",
};

/** Charge une fois les polices des vignettes « Aa ». */
function useFontSamples() {
  useEffect(() => {
    const id = "editor-font-samples";
    if (document.getElementById(id)) return;
    const params = [...TITLE_FONTS, ...BODY_FONTS]
      .map((f) => f.googleFont)
      .filter(Boolean)
      .map((f) => `family=${f}`)
      .join("&");
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
    document.head.appendChild(link);
    void import("@fontsource/marcellus/400.css");
    void import("@fontsource/amiri/400.css");
  }, []);
}

export function ColorsTab({ api }: { api: EditorApi }) {
  const { couple, persist, isPremium } = api;
  const resolved = resolveTheme(couple);
  const theme = THEMES[couple.theme] ?? THEMES["rose-elegance"];
  const [open, setOpen] = useState<"accent" | Advanced | "body" | null>(null);
  useFontSamples();

  // Thèmes V2 : fond et teintes dessinés par le thème. Seuls l'accent et les
  // polices s'y appliquent (voir lib/v2-style.ts).
  const v2 = isV2Theme(couple.theme) ? V2_THEME_DEFS[couple.theme] : null;
  const pageBg = v2?.defaultBgHex ?? resolved.bg;
  const pageText = v2?.defaultText ?? resolved.textPrimary;
  const themeAccent = v2?.defaultAccent ?? theme.defaultAccent;
  const accentNow = couple.accentColor || (v2 ? themeAccent : resolved.accent);
  const accentFor = (hex: string) => adjustForContrast(hex, pageBg);
  const accentActive = (hex: string) =>
    !!couple.accentColor &&
    [hex.toLowerCase(), accentFor(hex).toLowerCase()].includes(couple.accentColor.toLowerCase());
  const customAccent =
    isHex(couple.accentColor) && !ACCENTS.some((a) => accentActive(a.hex))
      ? couple.accentColor
      : null;

  const titleFont = findTitleFont(couple.customFontTitle);
  const bodyFont = findBodyFont(couple.customFontBody);
  const themeTitleLabel = theme.fontHeading.split(",")[0].replaceAll('"', "");
  const themeBodyLabel = theme.fontBody.split(",")[0].replaceAll('"', "");

  return (
    <div className="space-y-6">
      {/* Aperçu en direct */}
      <div className="px-4">
        <div
          className="overflow-hidden rounded-[20px] border border-v3-border-soft px-5 py-4"
          style={{ background: pageBg, color: pageText }}
          aria-label="Aperçu des couleurs et des polices"
        >
          <p
            className="text-[10.5px] font-bold uppercase tracking-[0.18em]"
            style={{ color: accentNow, fontFamily: bodyFont?.family ?? theme.fontBody }}
          >
            Aperçu
          </p>
          <p
            className="mt-1 truncate text-[26px] leading-tight"
            style={{ fontFamily: titleFont?.family ?? theme.fontHeading }}
          >
            {eventName(api.family, couple.partner1Name, couple.partner2Name) || "Votre titre"}
          </p>
          <p
            className="mt-1 text-[13px] leading-snug opacity-80"
            style={{ fontFamily: bodyFont?.family ?? theme.fontBody }}
          >
            Le texte de votre page s'affiche dans cette police.
          </p>
          <span
            className="mt-3 inline-flex h-9 items-center rounded-pilule px-4 text-[13px] font-bold"
            style={{ background: accentNow, color: readableOn(accentNow) }}
          >
            Je confirme ma présence
          </span>
        </div>
      </div>

      {/* Accent — Standard */}
      <section>
        <GroupLabel
          aside={
            <span className="text-[12px] font-semibold text-v3-muted">Modifiable en Standard</span>
          }
        >
          Accent
        </GroupLabel>
        <div className="flex flex-wrap gap-2.5 px-4">
          <Swatch
            color={themeAccent}
            label="Couleur du thème"
            active={!couple.accentColor}
            onClick={() => {
              setOpen(null);
              persist({ accentColor: "" });
            }}
          />
          {ACCENTS.map((a) => (
            <Swatch
              key={a.hex}
              color={a.hex}
              label={a.name}
              active={accentActive(a.hex)}
              onClick={() => {
                setOpen(null);
                persist({ accentColor: accentFor(a.hex) });
              }}
            />
          ))}
          {customAccent && (
            <Swatch
              color={customAccent}
              label="Couleur personnalisée"
              active
              onClick={() => setOpen("accent")}
            />
          )}
          <button
            type="button"
            onClick={() => setOpen(open === "accent" ? null : "accent")}
            aria-label="Choisir une autre couleur"
            aria-expanded={open === "accent"}
            className="grid size-11 shrink-0 place-items-center rounded-pilule border-[1.5px] border-dashed border-v3-hover text-v3-muted transition active:scale-95"
          >
            <Plus size={18} strokeWidth={2} />
          </button>
        </div>
        {open === "accent" && (
          <div className="mx-4 mt-3 animate-panel-in rounded-[20px] border border-v3-border p-3">
            <HexEditor
              value={couple.accentColor || resolved.accent}
              label="Votre couleur d'accent"
              helper="Elle colore les boutons, liens et petits titres."
              onChange={(v) => isHex(v) && persist({ accentColor: accentFor(v) })}
              onClose={() => setOpen(null)}
              onRemove={couple.accentColor ? () => persist({ accentColor: "" }) : undefined}
              removeLabel="Couleur du thème"
            />
          </div>
        )}
        <Note className="mt-3">
          {couple.accentColor
            ? "Le premier rond rend la couleur d'origine du thème. Le texte posé sur l'accent passe en blanc ou en foncé pour rester lisible."
            : "Vous utilisez la couleur du thème. Le texte posé sur l'accent passe en blanc ou en foncé pour rester lisible."}
        </Note>
      </section>

      {v2 && (
        <Note>
          Le fond et les teintes de ce thème sont dessinés avec lui : vous changez ici l'accent et
          les polices.
        </Note>
      )}

      {/* Palettes */}
      {!v2 && (
        <section>
          <GroupLabel>Palettes · {PALETTE_LIST.length}</GroupLabel>
          <Rail>
            {PALETTE_LIST.map((p) => {
              const active = couple.palette === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setOpen(null);
                    persist({ palette: p.slug, ...CLEAR_OVERRIDES });
                  }}
                  className={cn(
                    "flex h-[72px] w-[132px] shrink-0 flex-col justify-between rounded-[18px] border-[1.5px] p-2.5 text-left transition active:scale-[0.97]",
                    active ? "border-v3-ink" : "border-v3-border-soft",
                  )}
                  style={{ background: p.bg }}
                >
                  <span className="flex -space-x-1.5">
                    {[p.accent, p.deep, p.ornament].map((c) => (
                      <span
                        key={c}
                        className="size-5 rounded-pilule border-2 border-white"
                        style={{ background: c }}
                      />
                    ))}
                  </span>
                  <span className="truncate text-[12.5px] font-bold" style={{ color: p.deep }}>
                    {p.name}
                  </span>
                </button>
              );
            })}
          </Rail>
        </section>
      )}

      {/* Couleurs avancées — Premium */}
      {!v2 && (
        <section>
          <GroupLabel aside={!isPremium ? <PremiumPill /> : undefined}>
            Couleurs avancées
          </GroupLabel>
          <Card>
            {ADVANCED.map((item) => {
              const raw = couple[item.key];
              const current =
                item.key === "secondaryColor"
                  ? resolved.deep
                  : item.key === "ornamentColor"
                    ? resolved.ornament
                    : resolved.bg;
              const custom = isHex(raw);
              return (
                <div key={item.key}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === item.key ? null : item.key)}
                    aria-expanded={open === item.key}
                    className="flex min-h-[60px] w-full items-center gap-3 px-4 py-2.5 text-left"
                  >
                    <span
                      className="size-9 shrink-0 rounded-pilule border-[3px] border-white"
                      style={{ background: current, boxShadow: "0 0 0 1px #E6DFDA" }}
                    />
                    <span className="min-w-0 flex-1">
                      <b className="block text-[15px] leading-tight">{item.label}</b>
                      <span className="block text-[13px] font-semibold text-v3-muted">
                        {custom ? current.toUpperCase() : "Celle de la palette"}
                      </span>
                    </span>
                    <ChevronDown
                      size={18}
                      className={cn(
                        "shrink-0 text-v3-muted-light transition-transform",
                        open === item.key && "rotate-180",
                      )}
                    />
                  </button>
                  {open === item.key && (
                    <div className="animate-panel-in px-4 pb-4">
                      <HexEditor
                        value={current}
                        label={item.label}
                        helper={item.helper}
                        onChange={(v) => isHex(v) && persist({ [item.key]: v })}
                        onClose={() => setOpen(null)}
                        onRemove={custom ? () => persist({ [item.key]: "" }) : undefined}
                        removeLabel="Couleur de la palette"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        </section>
      )}

      {/* Typographie */}
      <section>
        <GroupLabel aside={!isPremium ? <PremiumPill /> : undefined}>
          Typographie des titres
        </GroupLabel>
        <Rail className="in-data-panel:grid in-data-panel:grid-cols-3">
          <FontCard
            sample="Aa"
            family={theme.fontHeading}
            label={`Du thème · ${themeTitleLabel}`}
            active={!titleFont}
            onClick={() => persist({ customFontTitle: null })}
          />
          {TITLE_FONTS.map((f) => (
            <FontCard
              key={f.id}
              sample="Aa"
              family={f.family}
              label={f.label}
              active={titleFont?.id === f.id}
              onClick={() => persist({ customFontTitle: f.id })}
            />
          ))}
        </Rail>

        <div className="mt-3 px-4">
          <button
            type="button"
            onClick={() => setOpen(open === "body" ? null : "body")}
            aria-expanded={open === "body"}
            className="flex h-12 w-full items-center gap-2 rounded-[16px] bg-v3-bg px-4 text-left text-[14px] font-bold"
          >
            <span className="flex-1">
              Texte :{" "}
              <span style={{ fontFamily: bodyFont?.family ?? theme.fontBody }}>
                {bodyFont?.label ?? themeBodyLabel}
              </span>
            </span>
            <ChevronDown
              size={18}
              className={cn("text-v3-muted transition-transform", open === "body" && "rotate-180")}
            />
          </button>
          {open === "body" && (
            <div className="mt-2.5 flex animate-panel-in flex-wrap gap-2">
              <Chip active={!bodyFont} onClick={() => persist({ customFontBody: null })}>
                Du thème
              </Chip>
              {BODY_FONTS.map((f) => (
                <Chip
                  key={f.id}
                  active={bodyFont?.id === f.id}
                  onClick={() => persist({ customFontBody: f.id })}
                >
                  <span style={{ fontFamily: f.family }}>{f.label}</span>
                </Chip>
              ))}
            </div>
          )}
        </div>
      </section>

      {(couple.accentColor ||
        couple.secondaryColor ||
        couple.ornamentColor ||
        couple.backgroundBase ||
        couple.textColor ||
        titleFont ||
        bodyFont) && (
        <div className="px-4">
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              persist({ ...CLEAR_OVERRIDES, customFontTitle: null, customFontBody: null });
            }}
            className="inline-flex h-11 items-center gap-1.5 text-[14px] font-bold text-v3-muted"
          >
            <RotateCcw size={15} strokeWidth={2.2} />
            Revenir aux couleurs et polices du thème
          </button>
        </div>
      )}
    </div>
  );
}

function FontCard({
  sample,
  family,
  label,
  active,
  onClick,
}: {
  sample: string;
  family: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-[88px] w-[104px] in-data-panel:w-full shrink-0 flex-col items-start justify-between rounded-[18px] border-[1.5px] bg-white p-3 text-left transition active:scale-[0.97]",
        active ? "border-v3-ink" : "border-v3-border-soft",
      )}
    >
      <span className="text-[28px] leading-none" style={{ fontFamily: family }}>
        {sample}
      </span>
      <span className="w-full truncate text-[12px] font-bold text-[#4A423E]">{label}</span>
    </button>
  );
}
