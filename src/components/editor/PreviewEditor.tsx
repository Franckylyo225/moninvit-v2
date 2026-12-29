import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useWedding, type Couple } from "@/lib/wedding-store";
import { useAutosaveContext } from "@/lib/autosave-context";
import { EventCtx } from "@/lib/event-editor-context";
import { getOfferPrices } from "@/lib/offer.functions";
import { SaveIndicator } from "./SaveIndicator";
import { ColorPicker } from "./ColorPicker";
import type { InvitationSettings } from "@/components/guests/InvitationSettingsSheet";
import { prefetchEditor, sheetOnDemand, tabOnDemand } from "./on-demand";
import { Segmented } from "@/components/app/v3-form";
import { mainDate, practicalVisibilityPatch } from "@/lib/page-model";
import { themeCapabilities } from "@/lib/theme-capabilities";
import { useResolvedTheme } from "@/components/theme/ThemeRoot";
import { EditorDock } from "./v3/EditorDock";
import { EditorPanel } from "./v3/EditorPanel";
import { SheetHostProvider } from "@/components/ui/sheet-host";
import { useIsDesktop } from "@/hooks/use-desktop";
import { toast } from "sonner";
import { ThemeTab, type ThemeSnapshot } from "./v3/ThemeTab";
import { PhotosTab } from "./v3/PhotosTab";
import { SectionsTab } from "./v3/SectionsTab";
import { InfosTab } from "./v3/InfosTab";
import type { EditorApi, EditorTab, SheetKey, StylePart } from "./v3/types";
import { BookOpen, ChevronRight, Lock, Timer, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { START_OPENING_RULES } from "@/lib/opening-rules";
import { importAgain } from "@/lib/import-again";
import { Chip, ShowRow, Toggle } from "./v3/ui";
import { hasMusic } from "@/lib/event-family";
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

// Chaque écran a son fichier, téléchargé à la première ouverture (voir `on-demand`).
const MainDateSheet = sheetOnDemand(() =>
  importAgain(() => import("./MainDateSheet")).then((m) => m.MainDateSheet),
);
const HeroPhotoSheet = sheetOnDemand(() =>
  importAgain(() => import("./HeroPhotoSheet")).then((m) => m.HeroPhotoSheet),
);
const ProgrammeSheet = sheetOnDemand(() =>
  importAgain(() => import("./ProgrammeSheet")).then((m) => m.ProgrammeSheet),
);
const ColorsTab = tabOnDemand(() =>
  importAgain(() => import("./v3/ColorsTab")).then((m) => m.ColorsTab),
);
const EffectsTab = tabOnDemand(() =>
  importAgain(() => import("./v3/EffectsTab")).then((m) => m.EffectsTab),
);
const PhotoGridSheet = sheetOnDemand(() =>
  importAgain(() => import("./PhotoGridSheet")).then((m) => m.PhotoGridSheet),
);
const StorySheet = sheetOnDemand(() =>
  importAgain(() => import("@/components/editor/StorySheet")).then((m) => m.StorySheet),
);
const SplashSheet = sheetOnDemand(() =>
  importAgain(() => import("./SplashSheet")).then((m) => m.SplashSheet),
);
const ThemeBlockSheet = sheetOnDemand(() =>
  importAgain(() => import("./ThemeBlockSheet")).then((m) => m.ThemeBlockSheet),
);
const ParticleSheet = sheetOnDemand(() =>
  importAgain(() => import("./ParticleSheet")).then((m) => m.ParticleSheet),
);
const MusicSheet = sheetOnDemand(() =>
  importAgain(() => import("./MusicSheet")).then((m) => m.MusicSheet),
);
const EntrepriseSheet = sheetOnDemand(() =>
  importAgain(() => import("@/components/editor/EntrepriseSheet")).then((m) => m.EntrepriseSheet),
);
const PremiumSheet = sheetOnDemand(() =>
  importAgain(() => import("./v3/PremiumSheet")).then((m) => m.PremiumSheet),
);
const InvitationSettingsSheet = sheetOnDemand(() =>
  importAgain(() => import("@/components/guests/InvitationSettingsSheet")).then(
    (m) => m.InvitationSettingsSheet,
  ),
);

type CountdownUnit = "days" | "hours" | "minutes" | "seconds";
type Sheet = null | SheetKey;

const SHEETS: SheetKey[] = [
  "names",
  "message",
  "date",
  "programme",
  "replies",
  "guestbook",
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
const TABS: EditorTab[] = ["infos", "photos", "style", "sections"];
const STYLE_PARTS: Array<{ value: StylePart; label: string; className?: string }> = [
  { value: "theme", label: "Modèle" },
  { value: "colors", label: "Couleurs et polices", className: "flex-[1.9]" },
  { value: "effects", label: "Effets" },
];

/** Ce qu'une section de l'aperçu, ou un ancien lien, ouvre dans l'éditeur. */
const TARGETS: Record<string, { sheet?: SheetKey; tab?: EditorTab; part?: StylePart }> = {
  program: { sheet: "programme" },
  rsvp: { sheet: "replies" },
  texts: { tab: "infos" },
  theme: { tab: "style", part: "theme" },
  "theme-sheet": { tab: "style", part: "theme" },
  colors: { tab: "style", part: "colors" },
  effects: { tab: "style", part: "effects" },
};

/** Feuilles qui modifient une section précise de la page. */
const SHEET_ANCHOR: Partial<Record<SheetKey, string>> = {
  message: "message",
  programme: "program",
  replies: "rsvp",
  guestbook: "guestbook",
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

/** Ce que l'éditeur retrouve après un aperçu plein écran. */
export interface EditorMemory {
  tab: EditorTab;
  part: StylePart;
  /** Dernière demande et lien profond déjà servis : ils ne se rejouent pas. */
  request: number;
  link: string | null;
}

export const newEditorMemory = (): EditorMemory => ({
  tab: "infos",
  part: "theme",
  request: 0,
  link: null,
});

/** Une fenêtre attend « Enregistrer » : on ne la quitte pas sans le dire. */
export function warnOpenDraft() {
  toast.info("Enregistrez ou fermez d'abord le réglage ouvert.", { id: "editor-draft" });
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
  memory?: { current: EditorMemory };
  /** Nombre de fenêtres ouvertes dont la saisie n'est pas encore enregistrée. */
  drafts?: { current: number };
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

export function PreviewEditor({
  mode,
  initialSheet,
  hideSaveIndicator,
  request,
  memory: hostMemory,
  drafts: hostDrafts,
}: EditorProps) {
  const ownMemory = useRef(newEditorMemory());
  const ownDrafts = useRef(0);
  const memory = hostMemory ?? ownMemory;
  const drafts = hostDrafts ?? ownDrafts;
  // Le panneau demande une page qui lui fait de la place (« Ma page »).
  const desktop = useIsDesktop() && !!hostDrafts;
  const [hostEl, setHostEl] = useState<HTMLElement | null>(null);
  const host = useMemo(() => (desktop ? { el: hostEl, drafts } : null), [desktop, hostEl, drafts]);
  const { couple, ceremonies, eventId, previewCouple } = useWedding();
  const editorCtx = useContext(EventCtx);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [tab, setTab] = useState<EditorTab>(memory.current.tab);
  const [stylePart, setStylePart] = useState<StylePart>(memory.current.part);
  memory.current.tab = tab;
  memory.current.part = stylePart;
  const [collapsed, setCollapsed] = useState(true);
  const [focusCaption, setFocusCaption] = useState(0);
  const [themeUndo, setThemeUndo] = useState<ThemeSnapshot | null>(null);
  const { status, persistCouple: persist, flush, lastFailure } = useAutosaveContext();
  const resolvedTheme = useResolvedTheme(couple);

  /** Le type dont la page prend les mots ; les prix suivent `priceFamily`. */
  const family = editorCtx?.event.kind ?? "mariage";
  const priceFamily = editorCtx?.event.family ?? "mariage";
  const words = familyCopy(family);
  const v2Theme = isV2Theme(couple.theme);
  const pageAccent =
    couple.accentColor ||
    (isV2Theme(couple.theme) ? V2_THEME_DEFS[couple.theme].defaultAccent : resolvedTheme.accent);
  const isPremium = editorCtx?.event.tier === "premium";
  const openings = {
    rules: editorCtx?.openings ?? START_OPENING_RULES,
    tier: editorCtx?.event.tier,
    standardTheme: editorCtx?.standardView.premiumThemes.includes(couple.theme ?? "")
      ? (editorCtx.standardView.fallbackTheme ?? undefined)
      : undefined,
  };
  const [prices, setPrices] = useState<{ standard: number | null; premium: number | null }>({
    standard: null,
    premium: null,
  });
  useEffect(() => {
    let alive = true;
    getOfferPrices({ data: { family: priceFamily } })
      .then((p) => {
        if (!alive || !p) return;
        setPrices({ standard: p.standard ?? null, premium: p.premium ?? null });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [priceFamily]);

  useEffect(() => (mode === "edit" ? prefetchEditor() : undefined), [mode]);

  const reveal = useCallback((key: string) => revealInPreview(key), []);

  const openSheet = useCallback((s: SheetKey) => {
    setSheet(s);
    const anchor = SHEET_ANCHOR[s];
    if (anchor) revealInPreview(anchor);
  }, []);

  /** Ouvre ce que l'utilisateur a demandé : une fenêtre ou un onglet. */
  const handleTarget = useCallback(
    (target: string) => {
      if (drafts.current > 0) {
        warnOpenDraft();
        return;
      }
      if (target === "caption") {
        setSheet("names");
        setFocusCaption((n) => n + 1);
        return;
      }
      // Un ancien lien vers la musique, là où elle n'est pas proposée : les effets.
      const to = TARGETS[target === "music" && !hasMusic(family) ? "effects" : target] ?? {
        tab: (TABS as string[]).includes(target) ? (target as EditorTab) : undefined,
        sheet: (SHEETS as string[]).includes(target) ? (target as SheetKey) : undefined,
      };
      if (to.sheet) {
        openSheet(to.sheet);
        return;
      }
      // Rien de précis sous le doigt : on montre les réglages.
      if (to.tab) {
        setSheet(null);
        setTab(to.tab);
      }
      if (to.part) setStylePart(to.part);
      setCollapsed(false);
    },
    [openSheet, drafts, family],
  );

  // Lien profond depuis une autre page (?sheet=…), une fois au montage.
  useEffect(() => {
    if (!initialSheet || memory.current.link === initialSheet) return;
    memory.current.link = initialSheet;
    handleTarget(initialSheet);
  }, [initialSheet, handleTarget, memory]);

  // Élément touché dans l'aperçu.
  useEffect(() => {
    if (!request || request.n === memory.current.request) return;
    memory.current.request = request.n;
    handleTarget(request.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n]);

  const api: EditorApi = {
    couple,
    persist,
    openSheet,
    reveal,
    isPremium,
    openings,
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
  // Réglages des réponses changés ici : l'événement en cache sera relu à la
  // sortie de l'éditeur, on garde d'ici là les nouvelles valeurs.
  const [replies, setReplies] = useState<InvitationSettings | null>(null);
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
  // Hommage : une seule personne à joindre, à la place des boutiques.
  const setSupportContact = (contact: { name: string; phone: string }) => {
    const next = [{ name: contact.name, url: `tel:${contact.phone.trim()}` }];
    setRegistryStores(next);
    persist({
      registryStores: contact.name.trim()
        ? [{ name: contact.name.trim(), url: contact.phone.trim() ? next[0].url : "" }]
        : [],
    });
  };
  const practicalEnabled = couple.practicalInfoEnabled ?? false;
  const dressCodeEnabled = couple.dressCodeEnabled ?? false;
  const countdownEnabled = couple.countdownEnabled ?? true;
  const countdownUnits: CountdownUnit[] =
    couple.countdownUnits && couple.countdownUnits.length > 0
      ? couple.countdownUnits
      : ["days", "hours", "minutes", "seconds"];
  // Anciennes pages : couleur, taille ou animation réglées à la main. Elles
  // restent affichées, et se retirent d'un geste ; le thème décide sinon.
  const customCountdown = !v2Theme && hasValues(couple.countdownStyle);
  const { display: _display, ...blockTextStyle } = couple.themeBlockStyle ?? {};
  const customThemeBlock = !v2Theme && hasValues(blockTextStyle);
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

  const contentKey = tab === "style" ? `style-${stylePart}` : tab;
  const styleParts =
    tab === "style" ? (
      <Segmented
        label="Style de la page"
        options={STYLE_PARTS}
        value={stylePart}
        onChange={setStylePart}
      />
    ) : undefined;
  const tabContent = (
    <>
      {tab === "infos" && <InfosTab api={api} />}
      {tab === "photos" && <PhotosTab api={api} />}
      {tab === "style" && stylePart === "theme" && (
        <ThemeTab
          api={api}
          dbThemes={editorCtx?.themes ?? null}
          undo={themeUndo}
          onUndoChange={setThemeUndo}
          eventFamily={family}
        />
      )}
      {tab === "style" && stylePart === "colors" && <ColorsTab api={api} />}
      {tab === "style" && stylePart === "effects" && <EffectsTab api={api} />}
      {tab === "sections" && <SectionsTab api={api} onSeePremium={() => setSheet("premium")} />}
    </>
  );

  return (
    <SheetHostProvider value={host}>
      {mode === "edit" &&
        (desktop ? (
          <EditorPanel
            tab={tab}
            onTabChange={(t) => {
              if (drafts.current > 0) {
                warnOpenDraft();
                return;
              }
              setSheet(null);
              setTab(t);
            }}
            contentKey={contentKey}
            header={styleParts}
            covered={sheet !== null}
            onHost={setHostEl}
          >
            {tabContent}
          </EditorPanel>
        ) : (
          <EditorDock
            tab={tab}
            collapsed={collapsed}
            onTabChange={setTab}
            onCollapsedChange={setCollapsed}
            contentKey={contentKey}
            header={styleParts}
          >
            {tabContent}
          </EditorDock>
        ))}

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
        onOpenChange={(o) => {
          if (o) return;
          setSheet(null);
          setFocusCaption(0);
        }}
        title={words.namesTitle}
      >
        <div className="space-y-5">
          {couple.isLocked ? (
            <p className="flex items-start gap-2.5 rounded-[16px] bg-v3-bg px-4 py-3 text-[13.5px] leading-snug font-semibold text-v3-muted">
              <Lock className="mt-0.5 size-4 shrink-0" />
              {[couple.partner1Name, couple.partner2Name].filter(Boolean).join(" · ")} : ces noms
              sont fixés depuis la publication.
            </p>
          ) : (
            <div className="space-y-4">
              <Field
                label={words.first}
                value={couple.partner1Name}
                onChange={(v) => persist({ partner1Name: v })}
              />
              <Field
                label={words.second}
                value={couple.partner2Name}
                onChange={(v) => persist({ partner2Name: v })}
              />
            </div>
          )}
          {themeCapabilities(couple.theme).caption && (
            <CaptionField
              value={couple.caption ?? ""}
              suggestions={words.captions}
              focus={focusCaption}
              onChange={(v) => persist({ caption: v })}
            />
          )}
        </div>
      </BottomSheet>

      {/* Mot d'accueil : l'avis de décès et l'hommage pour une page d'hommage. */}
      <BottomSheet
        open={sheet === "message"}
        onOpenChange={closeSheet}
        title={family === "hommage" ? "Annonce et hommage" : words.messageTitle}
      >
        <div className="space-y-4">
          <TextArea
            label={family === "hommage" ? "Avis de décès" : "Votre texte"}
            value={couple.introMessage ?? ""}
            placeholder={words.messagePlaceholder}
            onChange={(v) => persist({ introMessage: v })}
          />
          {family === "hommage" && v2Theme && (
            <TextArea
              label="Hommage"
              value={couple.storyBody ?? ""}
              placeholder="Ex : quelques mots sur sa vie, ce qu'elle nous laisse."
              onChange={(v) => persist({ storyBody: v })}
            />
          )}
          <p className="text-[12.5px] leading-snug font-semibold text-v3-muted">
            Laissé vide, ce texte n'apparaît pas sur votre page.
          </p>
        </div>
      </BottomSheet>

      {/* Date, heure et lieu : la date principale et l'étape principale du programme. */}
      <MainDateSheet
        open={sheet === "date"}
        onOpenChange={(o) => !o && setSheet(null)}
        family={family}
        onOpenProgramme={() => openSheet("programme")}
      />

      <ProgrammeSheet
        open={sheet === "programme"}
        onOpenChange={closeSheet}
        family={family}
        isPublished={couple.isPublished ?? false}
      />

      {/* Réponses des invités : les mêmes réglages que la page « Invités ». */}
      {editorCtx && (
        <InvitationSettingsSheet
          open={sheet === "replies"}
          onClose={() => setSheet(null)}
          event={{
            ...editorCtx.event,
            ...replies,
            // Elle a pu suivre un changement de date depuis l'ouverture de l'éditeur.
            rsvpDeadline: couple.rsvpDeadline || null,
          }}
          onSaved={(saved) => {
            setReplies(saved);
            previewCouple({
              rsvpEnabled: saved.rsvpEnabled,
              rsvpDeadline: saved.rsvpDeadline ?? "",
              rsvpQuota: saved.rsvpQuota,
              rsvpQuotaBehavior: saved.rsvpQuotaBehavior === "hide" ? "hide" : "message",
            });
          }}
        />
      )}

      {/* Livre d'or : l'afficher ou non ; les messages se lisent sur leur page. */}
      <BottomSheet
        open={sheet === "guestbook"}
        onOpenChange={closeSheet}
        title={words.guestbookTitle}
      >
        <div className="space-y-4">
          <ShowRow
            checked={couple.hasGuestbook ?? false}
            onChange={(v) => {
              persist({ hasGuestbook: v });
              if (v) reveal("guestbook");
            }}
            hint="Vos invités y laissent un message, vous choisissez ce qui s'affiche."
          />
          {eventId && (
            <Link
              to="/app/e/$id/livre-or"
              params={{ id: eventId }}
              className="flex min-h-[56px] items-center gap-3 rounded-[18px] border border-v3-border-soft bg-white px-4 text-[15px] font-bold"
            >
              <BookOpen size={18} strokeWidth={1.9} className="shrink-0" />
              <span className="flex-1">Lire et valider les messages</span>
              <ChevronRight size={18} className="shrink-0 text-v3-muted-light" />
            </Link>
          )}
        </div>
      </BottomSheet>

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

                {customCountdown && <ResetStyle onReset={() => persist({ countdownStyle: {} })} />}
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
          <ShowRow
            checked={practicalEnabled}
            onChange={(v) => persist(practicalVisibilityPatch(couple, v))}
            hint="Parking, hébergement et contact, en bas de votre page."
          />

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
                placeholder={words.accommodationPlaceholder}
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
                        className="h-11 min-w-0 flex-1 rounded-[14px] border-[1.5px] border-v3-border-soft bg-white px-3 text-[16px] outline-none focus:border-v3-ink"
                      />
                      <button
                        type="button"
                        aria-label="Supprimer cette information"
                        onClick={() => removeCustomField(i)}
                        className="grid size-11 shrink-0 place-items-center rounded-pilule text-v3-muted transition hover:text-[#B3261E]"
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
                    className="inline-flex h-11 items-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft px-4 text-[14px] font-bold"
                  >
                    <Plus className="size-4" />
                    Ajouter une information
                  </button>
                ) : null}
              </div>
            </div>

            <p className="text-[12.5px] font-semibold text-v3-muted">
              Les champs vides ne s'affichent pas sur la page.
            </p>
          </div>
        </div>
      </BottomSheet>

      {/* Registry sheet */}
      <BottomSheet
        open={sheet === "registry"}
        onOpenChange={(o) => !o && setSheet(null)}
        title={words.registryTitle}
      >
        <div className="space-y-5">
          <ShowRow
            checked={registryEnabled}
            onChange={(v) => persist({ registryEnabled: v })}
            hint={
              family === "hommage"
                ? "Un message de la famille et une personne à joindre."
                : "Les boutiques où vos invités trouvent votre liste."
            }
          />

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
                placeholder={words.registryNotePlaceholder}
                onChange={(e) => {
                  setRegistryNote(e.target.value);
                  persist({ registryNote: e.target.value });
                }}
                className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>

            {family === "hommage" ? (
              <SupportContact stores={registryStores} onChange={setSupportContact} />
            ) : (
              <div className="space-y-2">
                <p className="text-[13px] font-bold text-[#4A423E]">Magasins</p>
                {registryStores.length === 0 ? (
                  <p className="text-[12.5px] font-semibold text-v3-muted">
                    Ajoutez un premier magasin ci-dessous.
                  </p>
                ) : (
                  registryStores.map((s, i) => (
                    <div
                      key={i}
                      className="space-y-2 rounded-[16px] border border-dashed border-v3-border-soft p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-[#4A423E]">
                          Magasin {i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeStore(i)}
                          className="-my-2 -mr-1.5 grid size-11 place-items-center rounded-pilule text-v3-muted transition hover:text-[#B3261E]"
                          aria-label="Supprimer ce magasin"
                        >
                          <Trash2 className="size-4" />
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
                <p className="text-[12.5px] font-semibold text-v3-muted">
                  Jusqu'à 6 magasins. Les entrées sans nom ne sont pas affichées.
                </p>
              </div>
            )}
          </div>
        </div>
      </BottomSheet>

      <PhotoGridSheet
        open={sheet === "dress"}
        onOpenChange={(o) => !o && setSheet(null)}
        title={words.dressTitle}
        intro="Donnez le ton à vos invités : quelques mots, les couleurs à porter et des photos d'inspiration."
        eventId={eventId}
        folder="dress-code"
        enabled={dressCodeEnabled}
        onEnabledChange={(v) => persist({ dressCodeEnabled: v })}
        titleField={{
          label: "Titre du bloc",
          value: couple.dressCodeTitle ?? "",
          placeholder: words.dressTitle,
          onChange: (v) => persist({ dressCodeTitle: v }),
        }}
        bodyField={{
          label: "Indications",
          value: dressCodeNote,
          placeholder: words.dressPlaceholder,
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
            <style>{DISPLAY_PREVIEW_CSS}</style>
            <DisplayChooser
              options={[
                {
                  value: "palette",
                  title: "Palette",
                  short: "Le texte et les couleurs",
                  hint: v2Theme
                    ? "Vos indications et les couleurs à porter, en pastilles. Vos photos restent dans l'éditeur."
                    : "Vos indications et les couleurs à porter, en pastilles. Vos photos restent en petit.",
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
        title={words.themeBlockTitle}
        intro={
          "Le thème qui guide votre mariage : son nom, un verset ou une phrase forte, et sa référence."
        }
        enabled={couple.themeBlockEnabled ?? false}
        onEnabledChange={(v) => persist({ themeBlockEnabled: v })}
        titleField={{
          label: "Le thème",
          value: couple.themeBlockTitle ?? "",
          placeholder: "Une invitation à la grâce",
          onChange: (v) => persist({ themeBlockTitle: v }),
        }}
        bodyField={{
          label: "Verset ou phrase",
          value: couple.themeBlockBody ?? "",
          placeholder: "« L'amour est patient, l'amour est bon… »",
          onChange: (v) => persist({ themeBlockBody: v }),
        }}
        referenceField={{
          label: "Référence (facultatif)",
          value: couple.themeBlockReference ?? "",
          placeholder: "1 Corinthiens 13:4",
          onChange: (v) => persist({ themeBlockReference: v }),
        }}
        extraControls={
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
            {customThemeBlock && (
              <ResetStyle
                onReset={() => persist({ themeBlockStyle: _display ? { display: _display } : {} })}
              />
            )}
          </>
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
        openings={openings}
      />
    </SheetHostProvider>
  );
}

const hasValues = (o: object | null | undefined) => Object.values(o ?? {}).some(Boolean);

/** Un style réglé à la main avant l'unification : on peut revenir à celui du modèle. */
function ResetStyle({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[16px] bg-v3-bg py-2 pr-2 pl-4">
      <span className="text-[13px] leading-snug font-semibold text-v3-muted">
        Ce bloc garde un style personnalisé.
      </span>
      <button
        type="button"
        onClick={onReset}
        className="h-11 shrink-0 rounded-pilule border border-v3-border bg-white px-4 text-[13px] font-bold"
      >
        Style du modèle
      </button>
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

/** La petite phrase au-dessus des noms, pour les modèles qui la laissent changer. */
function CaptionField({
  value,
  suggestions,
  focus,
  onChange,
}: {
  value: string;
  suggestions: string[];
  /** Différent de 0 : l'utilisateur a touché cette phrase dans l'aperçu. */
  focus: number;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focus) return;
    const t = setTimeout(() => {
      ref.current?.focus({ preventScroll: true });
      ref.current?.select();
    }, 320);
    return () => clearTimeout(t);
  }, [focus]);
  return (
    <div>
      <label
        htmlFor="editor-caption"
        className="mb-2 flex justify-between text-[13px] font-bold text-[#4A423E]"
      >
        Petit texte au-dessus des noms
        <span className="font-semibold text-v3-muted tabular-nums">{value.length}/40</span>
      </label>
      <input
        ref={ref}
        id="editor-caption"
        type="text"
        value={value}
        maxLength={40}
        placeholder={suggestions[0]}
        enterKeyHint="done"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-[50px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[16px] outline-none focus:border-v3-ink"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <Chip key={s} active={value === s} onClick={() => onChange(s)} className="px-3.5">
            {s}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function TextArea({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-bold text-[#4A423E]">{label}</span>
      <textarea
        value={value}
        rows={5}
        maxLength={1200}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] leading-relaxed outline-none focus:border-v3-ink"
      />
    </label>
  );
}

/** Hommage : la personne à joindre pour soutenir la famille. */
function SupportContact({
  stores,
  onChange,
}: {
  stores: Array<{ name: string; url?: string }>;
  onChange: (contact: { name: string; phone: string }) => void;
}) {
  const name = stores[0]?.name ?? "";
  const url = stores[0]?.url ?? "";
  const phone = /^tel:/i.test(url) ? url.slice(4) : "";
  return (
    <div className="space-y-3">
      <Field
        label="Personne à joindre (facultatif)"
        value={name}
        onChange={(v) => onChange({ name: v, phone })}
      />
      <Field label="Son téléphone" value={phone} onChange={(v) => onChange({ name, phone: v })} />
      <p className="text-[12.5px] leading-snug font-semibold text-v3-muted">
        Vos proches verront un bouton pour l'appeler.
      </p>
    </div>
  );
}
