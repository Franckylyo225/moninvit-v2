import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useWedding, type Couple } from "@/lib/wedding-store";
import { useAutosaveContext } from "@/lib/autosave-context";
import { EventCtx } from "@/lib/event-editor-context";
import { getOfferPrices } from "@/lib/offer.functions";
import { SaveIndicator } from "./SaveIndicator";
import { HeroPhotoSheet } from "./HeroPhotoSheet";
import { PhotoGridSheet } from "./PhotoGridSheet";
import { ThemeBlockSheet } from "./ThemeBlockSheet";
import { StorySheet } from "@/components/editor/StorySheet";
import { EntrepriseSheet } from "@/components/editor/EntrepriseSheet";
import { ColorPicker } from "./ColorPicker";
import { ParticleSheet } from "./ParticleSheet";
import { MusicSheet } from "./MusicSheet";
import { SplashSheet } from "./SplashSheet";
import { MainDateSheet } from "./MainDateSheet";
import { mainDate } from "@/lib/page-model";
import { useResolvedTheme } from "@/components/theme/ThemeRoot";
import { EditorDock } from "./v3/EditorDock";
import { ThemeTab, type ThemeSnapshot } from "./v3/ThemeTab";
import { ColorsTab } from "./v3/ColorsTab";
import { PhotosTab } from "./v3/PhotosTab";
import { SectionsTab } from "./v3/SectionsTab";
import { TextsTab } from "./v3/TextsTab";
import { EffectsTab } from "./v3/EffectsTab";
import { PremiumSheet } from "./v3/PremiumSheet";
import type { EditorApi, EditorTab, SheetKey } from "./v3/types";
import { Lock, X, Timer, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Toggle } from "./v3/ui";
import { Segmented } from "@/components/app/v3-form";
import { familyCopy } from "@/lib/family-copy";
import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";
import { readableOn } from "@/lib/v2-style";
import { DisplayChooser, DISPLAY_PREVIEW_CSS } from "./DisplayChooser";
import {
  DressBoardPreview,
  DressPalettePreview,
  ThemeBandPreview,
  ThemeCardPreview,
} from "./block-previews";

type CountdownUnit = "days" | "hours" | "minutes" | "seconds";
type Sheet = null | SheetKey;

const SHEETS: SheetKey[] = [
  "caption",
  "names",
  "date",
  "hero",
  "hero-crop",
  "countdown",
  "practical",
  "dress",
  "registry",
  "story",
  "themeblock",
  "gallery",
  "particles",
  "music",
  "splash",
  "speakers",
  "perks",
  "partners",
  "premium",
];
const TABS: EditorTab[] = ["theme", "colors", "photos", "sections", "texts", "effects"];

/** Feuilles qui modifient une section précise de la page. */
const SHEET_ANCHOR: Partial<Record<SheetKey, string>> = {
  countdown: "countdown",
  practical: "practical",
  dress: "dress",
  registry: "registry",
  story: "story",
  themeblock: "themeblock",
  gallery: "gallery",
  speakers: "speakers",
  perks: "perks",
  partners: "partners",
};

/** Demande venue de la page : l'utilisateur a touché un élément de l'aperçu. */
export interface EditorRequest {
  target: string;
  /** Change à chaque demande, pour pouvoir toucher deux fois le même élément. */
  n: number;
}

interface EditorProps {
  mode: "preview" | "edit";
  /** Kept for API compatibility; the toggle now lives in the sticky action bar. */
  onToggle?: () => void;
  /** Optional sheet or tab to open automatically on mount (deep-link from other pages). */
  initialSheet?: string;
  /** Set when the host already shows the save status. */
  hideSaveIndicator?: boolean;
  request?: EditorRequest | null;
}

/** Fait défiler l'aperçu jusqu'à une section, en attendant qu'elle apparaisse. */
function revealInPreview(key: string) {
  if (typeof window === "undefined") return;
  if (key === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  let tries = 0;
  const attempt = () => {
    const el = document.querySelector<HTMLElement>(`[data-editable="${key}"]`);
    if (!el) {
      if (++tries < 12) setTimeout(attempt, 60);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    el.classList.remove("editor-flash");
    void el.offsetWidth;
    el.classList.add("editor-flash");
    setTimeout(() => el.classList.remove("editor-flash"), 900);
  };
  attempt();
}

export function PreviewEditor({ mode, initialSheet, hideSaveIndicator, request }: EditorProps) {
  const { couple, ceremonies, eventId } = useWedding();
  const editorCtx = useContext(EventCtx);
  const navigate = useNavigate();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [tab, setTab] = useState<EditorTab>("theme");
  const [collapsed, setCollapsed] = useState(true);
  const [focusCaption, setFocusCaption] = useState(0);
  const [themeUndo, setThemeUndo] = useState<ThemeSnapshot | null>(null);
  const { status, persistCouple: persist, flush, lastFailure } = useAutosaveContext();
  const resolvedTheme = useResolvedTheme(couple);

  const family = editorCtx?.event.family ?? "mariage";
  const v2Theme = isV2Theme(couple.theme);
  const pageAccent =
    couple.accentColor ||
    (isV2Theme(couple.theme) ? V2_THEME_DEFS[couple.theme].defaultAccent : "#E82050");
  const isPremium = editorCtx?.event.tier === "premium";
  const [prices, setPrices] = useState<{ standard: number | null; premium: number | null }>({
    standard: null,
    premium: null,
  });
  useEffect(() => {
    let alive = true;
    getOfferPrices({ data: { family } })
      .then((p) => {
        if (!alive || !p) return;
        setPrices({ standard: p.standard ?? null, premium: p.premium ?? null });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [family]);

  const reveal = useCallback((key: string) => revealInPreview(key), []);

  const openSheet = useCallback((s: SheetKey) => {
    setSheet(s);
    const anchor = SHEET_ANCHOR[s];
    if (anchor) revealInPreview(anchor);
  }, []);

  const goTo = useCallback(
    (page: "programme" | "livre-or") => {
      if (!eventId) return;
      // La sortie de l'éditeur enregistre d'abord ce qui attend (voir la page).
      void navigate({
        to: `/app/e/$id/${page}` as "/app/e/$id/programme",
        params: { id: eventId },
      });
    },
    [eventId, navigate],
  );

  /** Ouvre ce que l'utilisateur a demandé : une feuille, un onglet ou une page. */
  const handleTarget = useCallback(
    (target: string) => {
      if (target === "caption") {
        setTab("texts");
        setCollapsed(false);
        setFocusCaption((n) => n + 1);
        return;
      }
      if (target === "program") {
        goTo("programme");
        return;
      }
      if (target === "theme-sheet") {
        setTab("theme");
        setCollapsed(false);
        return;
      }
      if ((TABS as string[]).includes(target)) {
        setTab(target as EditorTab);
        setCollapsed(false);
        return;
      }
      if ((SHEETS as string[]).includes(target)) {
        openSheet(target as SheetKey);
        return;
      }
      // Rien de précis sous le doigt : on montre les réglages.
      setCollapsed(false);
    },
    [goTo, openSheet],
  );

  // Lien profond depuis une autre page (?sheet=…), une fois au montage.
  const initialHandled = useRef<string | null>(null);
  useEffect(() => {
    if (!initialSheet || initialHandled.current === initialSheet) return;
    initialHandled.current = initialSheet;
    handleTarget(initialSheet);
  }, [initialSheet, handleTarget]);

  // Élément touché dans l'aperçu.
  useEffect(() => {
    if (request) handleTarget(request.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n]);

  const api: EditorApi = {
    couple,
    persist,
    openSheet,
    reveal,
    goTo,
    isPremium,
    family,
    eventId,
    prices,
  };

  // Practical info drafts
  const [practicalParking, setPracticalParking] = useState(couple.practicalParking ?? "");
  const [practicalAccommodation, setPracticalAccommodation] = useState(
    couple.practicalAccommodation ?? "",
  );
  // Un seul contact : celui des infos pratiques. Une ancienne page qui n'a que
  // l'ancien contact le retrouve ici, et le garde en le modifiant.
  const legacyContact = !(couple.practicalContactName || couple.practicalContactPhone);
  const [practicalContactName, setPracticalContactName] = useState(
    (legacyContact ? couple.contactName : couple.practicalContactName) ?? "",
  );
  const [practicalContactPhone, setPracticalContactPhone] = useState(
    (legacyContact ? couple.contactPhone : couple.practicalContactPhone) ?? "",
  );
  const [practicalCustomFields, setPracticalCustomFields] = useState<
    Array<{ label: string; value: string }>
  >(couple.practicalCustomFields ?? []);
  const persistCustomFields = (next: Array<{ label: string; value: string }>) => {
    const cleaned = next
      .map((f) => ({ label: (f.label ?? "").trim(), value: (f.value ?? "").trim() }))
      .filter((f) => f.label.length > 0 && f.value.length > 0);
    persist({ practicalCustomFields: cleaned });
  };
  const updateCustomField = (i: number, patch: Partial<{ label: string; value: string }>) => {
    const next = practicalCustomFields.map((f, idx) => (idx === i ? { ...f, ...patch } : f));
    setPracticalCustomFields(next);
    persistCustomFields(next);
  };
  const addCustomField = () => {
    if (practicalCustomFields.length >= 8) return;
    setPracticalCustomFields([...practicalCustomFields, { label: "", value: "" }]);
  };
  const removeCustomField = (i: number) => {
    const next = practicalCustomFields.filter((_, idx) => idx !== i);
    setPracticalCustomFields(next);
    persistCustomFields(next);
  };
  const [dressCodeNote, setDressCodeNote] = useState(couple.dressCodeNote ?? "");
  const dressColors = couple.dressCodeColors ?? [];

  // Registry (liste de mariage) drafts
  const registryEnabled = couple.registryEnabled ?? false;
  const [registryTitle, setRegistryTitle] = useState(couple.registryTitle ?? "");
  const [registryNote, setRegistryNote] = useState(couple.registryNote ?? "");
  const [registryStores, setRegistryStores] = useState<Array<{ name: string; url?: string }>>(
    couple.registryStores ?? [],
  );
  const updateStore = (i: number, patch: Partial<{ name: string; url: string }>) => {
    const next = registryStores.map((s, idx) => (idx === i ? { ...s, ...patch } : s));
    setRegistryStores(next);
    const cleaned = next
      .map((s) => ({ name: (s.name ?? "").trim(), url: (s.url ?? "").trim() }))
      .filter((s) => s.name.length > 0);
    persist({ registryStores: cleaned });
  };
  const addStore = () => {
    if (registryStores.length >= 6) return;
    const next = [...registryStores, { name: "", url: "" }];
    setRegistryStores(next);
  };
  const removeStore = (i: number) => {
    const next = registryStores.filter((_, idx) => idx !== i);
    setRegistryStores(next);
    const cleaned = next
      .map((s) => ({ name: (s.name ?? "").trim(), url: (s.url ?? "").trim() }))
      .filter((s) => s.name.length > 0);
    persist({ registryStores: cleaned });
  };
  const practicalEnabled = couple.practicalInfoEnabled ?? false;
  const dressCodeEnabled = couple.dressCodeEnabled ?? false;
  const countdownEnabled = couple.countdownEnabled ?? true;
  const countdownUnits: CountdownUnit[] =
    couple.countdownUnits && couple.countdownUnits.length > 0
      ? couple.countdownUnits
      : ["days", "hours", "minutes", "seconds"];
  const countdownStyle = couple.countdownStyle ?? {};
  const styleColor = countdownStyle.color ?? "auto";
  const styleSize = countdownStyle.size ?? "md";
  const styleFont = countdownStyle.font ?? "serif";
  const styleAnimation = countdownStyle.animation ?? "none";

  const updateCountdownStyle = (patch: Partial<NonNullable<typeof couple.countdownStyle>>) => {
    persist({ countdownStyle: { ...countdownStyle, ...patch } });
  };

  // Detect if the wedding date is in the past (for auto-hide messaging)
  const weddingPast = (() => {
    const day = mainDate(couple, ceremonies);
    if (!day) return false;
    const ms = new Date(day + "T00:00:00").getTime();
    return Number.isFinite(ms) && ms > 0 && Date.now() >= ms;
  })();

  const toggleUnit = (u: CountdownUnit) => {
    const next = countdownUnits.includes(u)
      ? countdownUnits.filter((x) => x !== u)
      : [...countdownUnits, u];
    // Keep canonical order
    const order: CountdownUnit[] = ["days", "hours", "minutes", "seconds"];
    const ordered = order.filter((o) => next.includes(o));
    persist({ countdownUnits: ordered });
  };

  const closeSheet = (o: boolean) => !o && setSheet(null);

  return (
    <>
      {mode === "edit" && (
        <EditorDock
          tab={tab}
          collapsed={collapsed}
          onTabChange={setTab}
          onCollapsedChange={setCollapsed}
        >
          {tab === "theme" && (
            <ThemeTab
              api={api}
              dbThemes={editorCtx?.themes ?? null}
              undo={themeUndo}
              onUndoChange={setThemeUndo}
              eventFamily={family}
            />
          )}
          {tab === "colors" && <ColorsTab api={api} />}
          {tab === "photos" && <PhotosTab api={api} />}
          {tab === "sections" && <SectionsTab api={api} onSeePremium={() => setSheet("premium")} />}
          {tab === "texts" && <TextsTab api={api} focusCaption={focusCaption} />}
          {tab === "effects" && <EffectsTab api={api} />}
        </EditorDock>
      )}

      {!hideSaveIndicator && <SaveIndicator status={status} />}

      <PremiumSheet
        open={sheet === "premium"}
        onOpenChange={closeSheet}
        photoUrl={couple.heroImageUrl}
        prices={prices}
        eventId={editorCtx?.event.id ?? null}
      />

      {/* Names sheet */}
      <BottomSheet
        open={sheet === "names"}
        onOpenChange={(o) => !o && setSheet(null)}
        title={familyCopy(family).namesTitle}
      >
        {couple.isLocked ? (
          <div className="rounded-[16px] border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
            <Lock className="mb-2 size-4" />
            Les prénoms ne peuvent plus être modifiés après publication.
          </div>
        ) : (
          <div className="space-y-4">
            <Field
              label={familyCopy(family).first}
              value={couple.partner1Name}
              onChange={(v) => persist({ partner1Name: v })}
            />
            <Field
              label={familyCopy(family).second}
              value={couple.partner2Name}
              onChange={(v) => persist({ partner2Name: v })}
            />
          </div>
        )}
      </BottomSheet>

      {/* Date, heure et lieu : la date principale et l'étape principale du programme. */}
      <MainDateSheet
        open={sheet === "date"}
        onOpenChange={(o) => !o && setSheet(null)}
        family={family}
        onOpenProgramme={() => goTo("programme")}
      />

      {/* Countdown sheet : courte, pour garder le compte à rebours visible au-dessus. */}
      <BottomSheet
        open={sheet === "countdown"}
        onOpenChange={(o) => !o && setSheet(null)}
        title="Compte à rebours"
      >
        {weddingPast ? (
          <p className="flex items-start gap-2.5 rounded-[16px] bg-v3-bg px-4 py-3 text-[13.5px] leading-snug font-semibold text-v3-muted">
            <Timer className="mt-0.5 size-4 shrink-0" />
            La date est passée : le compte à rebours n'apparaît plus sur votre page.
          </p>
        ) : (
          <div className="space-y-4 pb-1">
            <div className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <b className="block text-[15px] leading-tight">Afficher sur la page</b>
                <span className="mt-0.5 block text-[12.5px] font-semibold text-v3-muted">
                  Il disparaît de lui-même le jour J.
                </span>
              </span>
              <Toggle
                checked={countdownEnabled}
                onChange={(v) => persist({ countdownEnabled: v })}
                label="Afficher le compte à rebours"
              />
            </div>

            {countdownEnabled && (
              <>
                <div>
                  <p className="mb-1.5 text-[13px] font-bold">Unités</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { u: "days", label: "Jours" },
                        { u: "hours", label: "Heures" },
                        { u: "minutes", label: "Min." },
                        { u: "seconds", label: "Sec." },
                      ] as { u: CountdownUnit; label: string }[]
                    ).map(({ u, label }) => {
                      const active = countdownUnits.includes(u);
                      const isLast = active && countdownUnits.length === 1;
                      return (
                        <button
                          key={u}
                          type="button"
                          aria-pressed={active}
                          disabled={isLast}
                          title={isLast ? "Au moins une unité reste affichée" : undefined}
                          onClick={() => toggleUnit(u)}
                          className={cn(
                            "h-11 rounded-pilule border-[1.5px] text-[13.5px] font-bold transition active:scale-[0.97]",
                            active
                              ? "border-v3-ink bg-v3-ink text-white"
                              : "border-v3-border-soft bg-white text-v3-muted",
                            isLast && "cursor-not-allowed",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
                  <div>
                    <p className="mb-1.5 text-[13px] font-bold">Couleur</p>
                    <Segmented
                      label="Couleur"
                      value={styleColor}
                      onChange={(v) => updateCountdownStyle({ color: v })}
                      options={[
                        { value: "auto", label: "Auto" },
                        { value: "ivoire", label: "Ivoire" },
                        { value: "noir", label: "Noir" },
                      ]}
                    />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[13px] font-bold">Taille</p>
                    <Segmented
                      label="Taille"
                      value={styleSize}
                      onChange={(v) => updateCountdownStyle({ size: v })}
                      options={[
                        { value: "sm", label: "S" },
                        { value: "md", label: "M" },
                        { value: "lg", label: "L" },
                      ]}
                    />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[13px] font-bold">Police</p>
                    <Segmented
                      label="Police"
                      value={styleFont}
                      onChange={(v) => updateCountdownStyle({ font: v })}
                      options={[
                        { value: "serif", label: "Serif", className: "font-serif italic" },
                        { value: "sans", label: "Sans", className: "font-sans" },
                        { value: "mono", label: "Mono", className: "font-mono" },
                      ]}
                    />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[13px] font-bold">Animation</p>
                    <Segmented
                      label="Animation"
                      value={styleAnimation}
                      onChange={(v) => updateCountdownStyle({ animation: v })}
                      options={[
                        { value: "none", label: "Aucune" },
                        { value: "pulse", label: "Pulse" },
                        { value: "flip", label: "Flip" },
                      ]}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </BottomSheet>

      {/* Practical info sheet */}
      <BottomSheet
        open={sheet === "practical"}
        onOpenChange={(o) => !o && setSheet(null)}
        title="Infos pratiques"
      >
        <div className="space-y-5">
          <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium">Afficher cette section</p>
              <p className="text-[11px] opacity-60">
                Parking, hébergement et contact référent apparaissent en bas de votre page.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={practicalEnabled}
              onClick={() =>
                persist({
                  practicalInfoEnabled: !practicalEnabled,
                  // L'ancien contact devient celui de cette section : il se
                  // masque et se montre avec elle.
                  ...(legacyContact && (couple.contactName || couple.contactPhone)
                    ? {
                        practicalContactName: couple.contactName ?? "",
                        practicalContactPhone: couple.contactPhone ?? "",
                        contactName: "",
                        contactPhone: "",
                      }
                    : {}),
                })
              }
              className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
            >
              <span
                className={
                  "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                  (practicalEnabled ? "bg-v3-ink" : "bg-[#E0D8D2]")
                }
              >
                <span
                  className={
                    "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                    (practicalEnabled ? "translate-x-5" : "")
                  }
                />
              </span>
            </button>
          </label>

          <div
            className={cn(
              "space-y-4 transition-opacity",
              !practicalEnabled && "pointer-events-none opacity-40",
            )}
          >
            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">Parking</label>
              <textarea
                value={practicalParking}
                rows={2}
                maxLength={280}
                placeholder="Ex : parking gratuit à côté de l'hôtel, voiturier disponible dès 18h."
                onChange={(e) => {
                  setPracticalParking(e.target.value);
                  persist({ practicalParking: e.target.value });
                }}
                className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>

            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">Hébergement</label>
              <textarea
                value={practicalAccommodation}
                rows={2}
                maxLength={280}
                placeholder="Ex : hôtel partenaire à 5 min, tarif préférentiel avec le code MARIAGE2027."
                onChange={(e) => {
                  setPracticalAccommodation(e.target.value);
                  persist({ practicalAccommodation: e.target.value });
                }}
                className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>

            <div className="rounded-[16px] border border-dashed border-v3-border-soft p-3">
              <p className="mb-3 text-[13px] font-bold text-[#4A423E]">Contact référent</p>
              <div className="space-y-3">
                <Field
                  label="Nom"
                  value={practicalContactName}
                  onChange={(v) => {
                    setPracticalContactName(v);
                    persist({
                      practicalContactName: v,
                      practicalContactPhone: practicalContactPhone,
                      // Remplace l'ancien contact : une fois vidé, il ne revient pas.
                      contactName: "",
                      contactPhone: "",
                    });
                  }}
                />
                <Field
                  label="Téléphone"
                  value={practicalContactPhone}
                  onChange={(v) => {
                    setPracticalContactPhone(v);
                    persist({
                      practicalContactName: practicalContactName,
                      practicalContactPhone: v,
                      // Remplace l'ancien contact : une fois vidé, il ne revient pas.
                      contactName: "",
                      contactPhone: "",
                    });
                  }}
                />
              </div>
            </div>

            <div className="rounded-[16px] border border-dashed border-v3-border-soft p-3">
              <p className="mb-3 text-[13px] font-bold text-[#4A423E]">Autres informations</p>
              <div className="space-y-3">
                {practicalCustomFields.map((f, i) => (
                  <div key={i} className="rounded-lg border border-v3-border-soft p-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={f.label}
                        maxLength={40}
                        placeholder="Titre (ex : Navette, Garderie…)"
                        onChange={(e) => updateCustomField(i, { label: e.target.value })}
                        className="min-w-0 flex-1 rounded-lg border-[1.5px] border-v3-border-soft bg-white px-3 py-2 text-[16px] outline-none focus:border-v3-ink"
                      />
                      <button
                        type="button"
                        aria-label="Supprimer cette information"
                        onClick={() => removeCustomField(i)}
                        className="shrink-0 rounded-lg border border-v3-border-soft p-2 opacity-70"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <textarea
                      value={f.value}
                      rows={2}
                      maxLength={280}
                      placeholder="Détail de l'information"
                      onChange={(e) => updateCustomField(i, { value: e.target.value })}
                      className="mt-2 w-full resize-none rounded-lg border-[1.5px] border-v3-border-soft bg-white px-3 py-2 text-[16px] outline-none focus:border-v3-ink"
                    />
                  </div>
                ))}
                {practicalCustomFields.length < 8 ? (
                  <button
                    type="button"
                    onClick={addCustomField}
                    className="inline-flex items-center gap-2 rounded-lg border border-v3-border-soft px-3 py-2 text-sm"
                  >
                    <Plus className="size-4" />
                    Ajouter une information
                  </button>
                ) : null}
              </div>
            </div>

            <p className="text-[11px] opacity-60">
              Les champs vides ne s'affichent pas sur la page.
            </p>
          </div>
        </div>
      </BottomSheet>

      {/* Registry sheet */}
      <BottomSheet
        open={sheet === "registry"}
        onOpenChange={(o) => !o && setSheet(null)}
        title={familyCopy(family).registryTitle}
      >
        <div className="space-y-5">
          <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium">Afficher cette section</p>
              <p className="text-[11px] opacity-60">
                Indiquez le ou les magasins où vos invités peuvent consulter votre liste.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={registryEnabled}
              onClick={() => persist({ registryEnabled: !registryEnabled })}
              className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
            >
              <span
                className={
                  "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                  (registryEnabled ? "bg-v3-ink" : "bg-[#E0D8D2]")
                }
              >
                <span
                  className={
                    "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                    (registryEnabled ? "translate-x-5" : "")
                  }
                />
              </span>
            </button>
          </label>

          <div
            className={cn(
              "space-y-4 transition-opacity",
              !registryEnabled && "pointer-events-none opacity-40",
            )}
          >
            <Field
              label="Titre du bloc"
              value={registryTitle}
              onChange={(v) => {
                setRegistryTitle(v);
                persist({ registryTitle: v });
              }}
            />

            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                Message (facultatif)
              </label>
              <textarea
                value={registryNote}
                rows={2}
                maxLength={280}
                placeholder="Ex : votre présence est notre plus beau cadeau. Pour ceux qui souhaitent, notre liste est disponible chez :"
                onChange={(e) => {
                  setRegistryNote(e.target.value);
                  persist({ registryNote: e.target.value });
                }}
                className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>

            <div className="space-y-2">
              <p className="text-[13px] font-bold text-[#4A423E]">Magasins</p>
              {registryStores.length === 0 ? (
                <p className="text-[11px] opacity-60">Ajoutez un premier magasin ci-dessous.</p>
              ) : (
                registryStores.map((s, i) => (
                  <div
                    key={i}
                    className="space-y-2 rounded-[16px] border border-dashed border-v3-border-soft p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#4A423E]">Magasin {i + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeStore(i)}
                        className="rounded-full p-1 text-xs opacity-60 transition hover:bg-v3-border-soft hover:opacity-100"
                        aria-label="Supprimer ce magasin"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={s.name ?? ""}
                      placeholder="Nom (ex : Galeries Lafayette)"
                      maxLength={80}
                      onChange={(e) => updateStore(i, { name: e.target.value })}
                      className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
                    />
                    <input
                      type="url"
                      value={s.url ?? ""}
                      placeholder="Lien (facultatif) — https://…"
                      maxLength={300}
                      onChange={(e) => updateStore(i, { url: e.target.value })}
                      className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none font-semibold focus:border-v3-ink"
                    />
                  </div>
                ))
              )}

              <button
                type="button"
                onClick={addStore}
                disabled={registryStores.length >= 6}
                className={cn(
                  "w-full rounded-xl border border-dashed border-v3-border-soft bg-white px-4 py-3 text-sm transition",
                  registryStores.length >= 6
                    ? "cursor-not-allowed opacity-50"
                    : "hover:border-v3-ink/40 hover:bg-v3-border-soft",
                )}
              >
                + Ajouter un magasin
              </button>
              <p className="text-[11px] opacity-60">
                Jusqu'à 6 magasins. Les entrées sans nom ne sont pas affichées.
              </p>
            </div>
          </div>
        </div>
      </BottomSheet>

      <PhotoGridSheet
        open={sheet === "dress"}
        onOpenChange={(o) => !o && setSheet(null)}
        title="Dress code"
        intro="Donnez le ton à vos invités : quelques mots, les couleurs à porter et des photos d'inspiration."
        eventId={eventId}
        folder="dress-code"
        enabled={dressCodeEnabled}
        onEnabledChange={(v) => persist({ dressCodeEnabled: v })}
        titleField={{
          label: "Titre du bloc",
          value: couple.dressCodeTitle ?? "",
          placeholder: "Dress code",
          onChange: (v) => persist({ dressCodeTitle: v }),
        }}
        bodyField={{
          label: "Indications",
          value: dressCodeNote,
          placeholder: "Ex : Tenue de soirée. Pagne bienvenu, accents dorés et terracotta.",
          onChange: (v) => {
            setDressCodeNote(v);
            persist({ dressCodeNote: v });
          },
        }}
        images={couple.dressCodeImages ?? []}
        onImagesChange={(next) => persist({ dressCodeImages: next })}
        maxImages={6}
        extraControls={
          <>
            {v2Theme && (
              <>
                <style>{DISPLAY_PREVIEW_CSS}</style>
                <DisplayChooser
                  options={[
                    {
                      value: "palette",
                      title: "Palette",
                      short: "Le texte et les couleurs",
                      hint: "Vos indications et les couleurs à porter, en pastilles. Vos photos restent dans l'éditeur.",
                      preview: <DressPalettePreview colors={dressColors} />,
                    },
                    {
                      value: "moodboard",
                      title: "Inspirations",
                      short: "Avec vos photos",
                      hint: "Sous les couleurs, vos photos en planche d'inspiration. Vos invités touchent une photo pour la voir en grand.",
                      preview: (
                        <DressBoardPreview
                          colors={dressColors}
                          images={(couple.dressCodeImages as string[] | undefined) ?? []}
                        />
                      ),
                    },
                  ]}
                  value={couple.dressCodeDisplay === "moodboard" ? "moodboard" : "palette"}
                  onChange={(v) => persist({ dressCodeDisplay: v })}
                  extraHint={
                    couple.dressCodeDisplay === "moodboard" &&
                    !((couple.dressCodeImages as string[] | undefined) ?? []).length
                      ? "Ajoutez au moins une photo ci-dessous."
                      : undefined
                  }
                />
              </>
            )}
            <ColorPicker
              colors={dressColors}
              onChange={(next) => persist({ dressCodeColors: next })}
              max={6}
              label="Couleurs à porter"
              helper="Jusqu'à 6 teintes. Laissez vide pour ne pas afficher de couleurs."
            />
          </>
        }
      />

      {(["speakers", "perks", "partners"] as const).map((k) => (
        <EntrepriseSheet
          key={k}
          kind={k}
          open={sheet === k}
          onOpenChange={(o) => !o && setSheet(null)}
          couple={couple}
          persist={persist}
          eventId={eventId}
        />
      ))}

      <StorySheet
        open={sheet === "story"}
        onOpenChange={(o) => !o && setSheet(null)}
        eventId={eventId}
        couple={couple}
        persist={persist}
        family={family}
      />

      <ThemeBlockSheet
        open={sheet === "themeblock"}
        onOpenChange={(o) => !o && setSheet(null)}
        title={familyCopy(family).themeBlockTitle}
        intro={
          v2Theme
            ? "Le thème qui guide votre mariage : son nom, un verset ou une phrase forte, et sa référence."
            : "Un bloc pour un verset biblique ou une phrase forte."
        }
        enabled={couple.themeBlockEnabled ?? false}
        onEnabledChange={(v) => persist({ themeBlockEnabled: v })}
        titleField={{
          label: v2Theme ? "Le thème" : "Titre du bloc",
          value: couple.themeBlockTitle ?? "",
          placeholder: v2Theme ? "Une invitation à la grâce" : familyCopy(family).themeBlockTitle,
          onChange: (v) => persist({ themeBlockTitle: v }),
        }}
        bodyField={{
          label: v2Theme ? "Verset ou phrase" : "Texte",
          value: couple.themeBlockBody ?? "",
          placeholder: "« L'amour est patient, l'amour est bon… »",
          onChange: (v) => persist({ themeBlockBody: v }),
        }}
        referenceField={{
          label: v2Theme ? "Référence (facultatif)" : "Référence",
          value: couple.themeBlockReference ?? "",
          placeholder: "1 Corinthiens 13:4",
          onChange: (v) => persist({ themeBlockReference: v }),
        }}
        extraControls={
          v2Theme ? (
            <>
              <style>{DISPLAY_PREVIEW_CSS}</style>
              <DisplayChooser
                options={[
                  {
                    value: "card",
                    title: "Citation",
                    short: "Sur une carte, sobre",
                    hint: "Le thème et son texte sur une carte, aux couleurs de votre page.",
                    preview: <ThemeCardPreview accent={pageAccent} />,
                  },
                  {
                    value: "band",
                    title: "Bandeau",
                    short: "En grand, sur toute la largeur",
                    hint: "Un bandeau à la couleur d'accent, d'un bord à l'autre, avec le thème en grandes lettres.",
                    preview: <ThemeBandPreview accent={pageAccent} on={readableOn(pageAccent)} />,
                  },
                ]}
                value={couple.themeBlockStyle?.display === "band" ? "band" : "card"}
                onChange={(v) =>
                  persist({ themeBlockStyle: { ...(couple.themeBlockStyle ?? {}), display: v } })
                }
              />
            </>
          ) : (
            <StoryStyleControls
              style={couple.themeBlockStyle ?? {}}
              onChange={(patch) =>
                persist({ themeBlockStyle: { ...(couple.themeBlockStyle ?? {}), ...patch } })
              }
            />
          )
        }
      />

      <PhotoGridSheet
        open={sheet === "gallery"}
        onOpenChange={(o) => !o && setSheet(null)}
        title="Galerie photos"
        intro="Vos photos sur votre page : une grande photo en fondu, une mosaïque ou un défilement. Vos invités touchent une photo pour la voir en grand."
        eventId={eventId}
        folder="gallery"
        enabled={couple.galleryEnabled ?? false}
        onEnabledChange={(v) => persist({ galleryEnabled: v })}
        titleField={{
          label: "Titre du bloc",
          value: couple.galleryTitle ?? "",
          placeholder: "Galerie",
          onChange: (v) => persist({ galleryTitle: v }),
        }}
        images={couple.galleryImages ?? []}
        onImagesChange={(next) => persist({ galleryImages: next })}
        maxImages={20}
        displayField={{
          value: couple.galleryDisplay ?? "grid",
          onChange: (v) => persist({ galleryDisplay: v }),
        }}
      />

      <HeroPhotoSheet
        open={sheet === "hero" || sheet === "hero-crop"}
        startInCrop={sheet === "hero-crop"}
        onOpenChange={(o) => !o && setSheet(null)}
        eventId={eventId}
        currentUrl={couple.heroImageUrl}
        onUploaded={async (url) => {
          persist({ heroImageUrl: url });
          // Seuls les changements de la page comptent ici : une autre action
          // ratée reste signalée à la sortie de l'éditeur.
          if (!(await flush()) && lastFailure() !== "operation") {
            throw new Error("La photo est envoyée mais pas encore enregistrée sur votre page.");
          }
        }}
        onRemove={() => persist({ heroImageUrl: "" })}
      />

      <ParticleSheet
        open={sheet === "particles"}
        onOpenChange={(o) => !o && setSheet(null)}
        config={{
          slug: couple.particleEffectSlug ?? null,
          intensity: couple.particleIntensity ?? "normal",
          speed: couple.particleSpeed ?? 1,
          size: couple.particleSize ?? "normal",
          colorMode: couple.particleColorMode ?? "auto",
          accentColor: resolvedTheme.accent,
          ornamentColor: resolvedTheme.ornament,
        }}
        background={resolvedTheme.bg}
        triggers={{
          open: couple.particleTriggerOpen ?? true,
          loop: couple.particleTriggerLoop ?? false,
          rsvp: couple.particleTriggerRsvp ?? true,
        }}
        onPatch={(patch) => persist(patch)}
      />

      <MusicSheet
        open={sheet === "music"}
        onOpenChange={(o) => !o && setSheet(null)}
        currentSlug={couple.musicSlug ?? null}
        enabled={couple.musicEnabled ?? false}
        onPatch={(patch) => persist(patch)}
      />

      <SplashSheet
        open={sheet === "splash"}
        onOpenChange={(o) => !o && setSheet(null)}
        eventId={eventId}
        couple={couple}
        theme={resolvedTheme}
        onPatch={(patch) => persist(patch)}
        family={family}
      />
    </>
  );
}

type StoryStyle = NonNullable<Couple["storyStyle"]>;

function StoryStyleControls({
  style,
  onChange,
}: {
  style: StoryStyle;
  onChange: (patch: Partial<StoryStyle>) => void;
}) {
  const font = style.font ?? "serif";
  const size = style.size ?? "md";
  const align = style.align ?? "center";

  return (
    <div className="space-y-3 rounded-[16px] border border-v3-border-soft p-3">
      <p className="text-[13px] font-bold text-[#4A423E]">Style du texte</p>

      <StyleRow label="Police">
        {(
          [
            { v: "serif", label: "Serif", cls: "font-serif italic" },
            { v: "display", label: "Display", cls: "font-serif tracking-tight" },
            { v: "sans", label: "Sans", cls: "font-sans" },
            { v: "mono", label: "Mono", cls: "font-mono uppercase tracking-widest text-[10px]" },
            { v: "script", label: "Script", cls: "font-serif italic tracking-wide" },
          ] as const
        ).map((o) => (
          <StylePill
            key={o.v}
            active={font === o.v}
            onClick={() => onChange({ font: o.v })}
            className={o.cls}
          >
            {o.label}
          </StylePill>
        ))}
      </StyleRow>

      <StyleRow label="Taille">
        {(
          [
            { v: "sm", label: "S" },
            { v: "md", label: "M" },
            { v: "lg", label: "L" },
          ] as const
        ).map((o) => (
          <StylePill key={o.v} active={size === o.v} onClick={() => onChange({ size: o.v })}>
            {o.label}
          </StylePill>
        ))}
      </StyleRow>

      <StyleRow label="Alignement">
        {(
          [
            { v: "center", label: "Centré" },
            { v: "left", label: "Gauche" },
          ] as const
        ).map((o) => (
          <StylePill key={o.v} active={align === o.v} onClick={() => onChange({ align: o.v })}>
            {o.label}
          </StylePill>
        ))}
      </StyleRow>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
      />
    </div>
  );
}

function StyleRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] font-bold text-[#4A423E]">{label}</span>
      <div className="flex flex-wrap items-center justify-end gap-1.5">{children}</div>
    </div>
  );
}

function StylePill({
  active,
  onClick,
  className,
  children,
}: {
  active: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs transition",
        active
          ? "border-v3-ink bg-v3-ink text-white"
          : "border-v3-border-soft bg-white hover:border-v3-ink/40",
        className,
      )}
    >
      {children}
    </button>
  );
}
