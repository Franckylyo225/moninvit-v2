import { familyCopy } from "@/lib/family-copy";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import imageCompression from "browser-image-compression";
import { supabase } from "@/integrations/supabase/client";
import { photoPath } from "@/lib/photo-path";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Camera, Check, Eye, ImageIcon, Info, Loader2, RotateCcw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoldDot } from "@/components/organisation/ui";
import { ensureAuthOrMessage, friendlyUploadError } from "@/lib/upload-errors";
import { HexEditor } from "./HexEditor";
import { OpeningPage } from "@/components/public/opening/OpeningPage";
import {
  OPENING_EFFECTS,
  modelFieldsLabel,
  modelSupports,
  openingModelMeta,
  type OpeningEffect,
  type OpeningField,
  type OpeningModel,
  type OpeningModelMeta,
} from "@/components/public/opening/types";
import {
  openingPatch,
  openingGallery,
  publishedOpening,
  triesPremiumOpening,
  resolveOpening,
  type OpeningChange,
  type OpeningOffer,
} from "@/components/public/opening/config";
import { useWedding, type Couple } from "@/lib/wedding-store";
import { buildPageModel } from "@/lib/page-model";
import { useAutosaveContext } from "@/lib/autosave-context";
import type { ResolvedTheme } from "@/lib/wedding-theme";
import { OpeningModelThumbnail, previewPhotoFor } from "./OpeningModelThumbnail";

const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10;

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  eventId: string | null;
  couple: Couple;
  theme: ResolvedTheme;
  onPatch: (patch: Partial<Couple>) => void;
  /** Type d'événement : il fixe les modèles proposés. */
  family: string;
  /** Pages d'ouverture proposées et offre de l'événement. */
  openings: OpeningOffer;
}

function safeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
}

export function SplashSheet({
  open,
  onOpenChange,
  eventId,
  couple,
  theme,
  onPatch,
  family,
  openings,
}: Props) {
  const { ceremonies } = useWedding();
  // Mêmes date et contenus que la page publique (voir `page-model`).
  const shown = useMemo(() => buildPageModel(couple, ceremonies), [couple, ceremonies]);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingColor, setEditingColor] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewModel, setPreviewModel] = useState<OpeningModel | null>(null);
  const [previewEffect, setPreviewEffect] = useState<OpeningEffect | null>(null);
  const [previewKey, setPreviewKey] = useState(0);
  const openPreview = (nextModel: OpeningModel = model, nextEffect: OpeningEffect = effect) => {
    setPreviewKey((k) => k + 1);
    setPreviewModel(nextModel);
    setPreviewEffect(nextEffect);
    setPreview(true);
  };
  // Never leave a stale preview overlay mounted when the sheet closes.
  useEffect(() => {
    if (!open) setPreview(false);
  }, [open]);

  const [editingModelColor, setEditingModelColor] = useState(false);
  const opening = resolveOpening(couple, family, openings);
  const gallery = openingGallery(couple, family, openings);
  // Ce que les invités verront si la page est publiée en Standard.
  const standardModel = publishedOpening(
    { ...couple, theme: openings.standardTheme ?? couple.theme },
    family,
    { ...openings, tier: "standard" },
  );
  const model = opening.model;
  const effect = opening.effect;
  const modelMeta = openingModelMeta(model);
  const has = (field: OpeningField) => modelSupports(modelMeta, field);
  const modelColor = opening.color || theme.accent;
  /** Every write goes through the shared patch builder (no stray side effects). */
  const patchOpening = (change: OpeningChange) => onPatch(openingPatch(couple, change));
  // Après un envoi de photo, la page a pu changer (texte, couleur) : le patch
  // part de son état le plus récent, pas de celui du début de l'envoi.
  const coupleRef = useRef(couple);
  coupleRef.current = couple;
  const { track, beginOp } = useAutosaveContext();
  // Choisir ou retirer la photo change sa version : un envoi plus ancien ne l'écrase pas.
  const photoRev = useRef(0);

  const enabled = opening.enabled;
  /** L'offre comprend-elle une ouverture à montrer, une fois l'écran activé ? */
  const canEnable = resolveOpening({ ...couple, splashEnabled: true }, family, openings).enabled;
  const bgMode = opening.bgMode;
  const bgColor = opening.bgColor ?? "#1f3a5f";
  const showDate = opening.showDate;

  const [kicker, setKicker] = useState(couple.splashKicker ?? "");
  const [tapLabel, setTapLabel] = useState(couple.splashTapLabel ?? "");

  useEffect(() => {
    if (open) {
      setKicker(couple.splashKicker ?? "");
      setTapLabel(couple.splashTapLabel ?? "");
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleFile = (file: File) => track(uploadOpeningPhoto(file));

  const uploadOpeningPhoto = async (file: File) => {
    const alive = beginOp();
    const rev = ++photoRev.current;
    if (!eventId) {
      setError("Terminez d'abord votre profil pour ajouter une image.");
      return;
    }
    setError(null);
    const authMsg = await ensureAuthOrMessage();
    if (authMsg) {
      setError(authMsg);
      // Échec signalé à l\'enregistrement : la sortie de l\'éditeur le dira.
      throw new Error(authMsg);
    }
    const nameLower = file.name.toLowerCase();
    if (
      /image\/hei[cf]/i.test(file.type) ||
      nameLower.endsWith(".heic") ||
      nameLower.endsWith(".heif")
    ) {
      setError(
        "Ce format (HEIC) n'est pas lisible par votre navigateur. Choisissez « JPEG » dans les réglages de votre appareil photo.",
      );
      throw new Error("Format HEIC");
    }
    setUploading(true);
    try {
      let payload: Blob = file;
      try {
        payload = await imageCompression(file, {
          maxSizeMB: 1.2,
          maxWidthOrHeight: 1800,
          useWebWorker: true,
          fileType: "image/jpeg",
        });
      } catch (compErr) {
        console.warn("[splash] compression failed, uploading original", compErr);
      }
      const path = await photoPath(eventId, "splash");
      if (!alive()) return;
      const { error: upErr } = await supabase.storage
        .from("wedding-photos")
        .upload(path, payload, { contentType: "image/jpeg", upsert: false });
      if (upErr) throw upErr;
      const { data: signed, error: sErr } = await supabase.storage
        .from("wedding-photos")
        .createSignedUrl(path, SIGNED_URL_EXPIRY);
      if (sErr || !signed?.signedUrl) throw sErr ?? new Error("URL introuvable");
      if (!alive() || photoRev.current !== rev) return;
      onPatch(openingPatch(coupleRef.current, { photoUrl: signed.signedUrl }));
    } catch (err) {
      console.error("[splash upload]", err);
      setError(friendlyUploadError(err));
      throw err;
    } finally {
      setUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const renderModel = (m: OpeningModelMeta & { premium?: boolean }) => {
    const active = model === m.id;
    return (
      <Button
        key={m.id}
        type="button"
        variant="outline"
        onClick={() => {
          patchOpening({ model: m.id });
          openPreview(m.id, m.defaultEffect);
        }}
        aria-pressed={active}
        aria-label={`${m.label}${m.premium ? ", Premium" : ""}${active ? ", sélectionné" : ""}`}
        className={
          "group relative h-auto min-w-0 flex-col gap-2 whitespace-normal rounded-lg border-2 bg-white p-1.5 pb-2 shadow-none transition " +
          (active
            ? "border-framboise-500 ring-2 ring-framboise-500/15"
            : "border-v3-border-soft hover:border-framboise-500/50")
        }
      >
        <OpeningModelThumbnail
          model={m.id}
          couple={shown.couple}
          theme={theme}
          family={family}
          ceremonies={ceremonies}
        />
        {m.premium ? (
          <span className="absolute left-3 top-3">
            <GoldDot size={20} />
          </span>
        ) : null}
        {active ? (
          <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-framboise-500 text-white shadow-sm">
            <Check className="size-3.5" />
          </span>
        ) : null}
        <span
          className={active ? "text-xs font-semibold text-framboise-500" : "text-xs font-medium"}
        >
          {m.label}
        </span>
      </Button>
    );
  };

  return (
    <>
      <BottomSheet open={open} onOpenChange={onOpenChange} title="Page d'ouverture">
        <div className="space-y-5">
          <p className="text-[12px] opacity-70">
            L'écran affiché avant votre invitation. Vos invités tapent pour l'ouvrir.
          </p>
          <p className="flex items-start gap-2 rounded-[16px] border border-v3-border-soft bg-v3-border-soft/50 px-3 py-2.5 text-[11px] leading-snug opacity-80">
            <Info className="mt-px size-3.5 shrink-0" />
            <span>
              Chaque invité la voit une fois par visite : en rechargeant la page, elle ne réapparaît
              pas. Utilisez « Voir l'aperçu » pour la revoir autant de fois que vous voulez.
            </span>
          </p>

          <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium">Afficher la page d'ouverture</p>
              <p className="text-[11px] opacity-60">Sinon, l'invitation s'affiche directement.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() =>
                // Page sans ouverture comprise dans l'offre : on montre la première proposée.
                patchOpening(
                  !enabled && !canEnable && gallery.designed[0]
                    ? { enabled: true, model: gallery.designed[0].id }
                    : { enabled: !enabled },
                )
              }
              className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
            >
              <span
                className={
                  "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                  (enabled ? "bg-v3-ink" : "bg-[#E0D8D2]")
                }
              >
                <span
                  className={
                    "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                    (enabled ? "translate-x-5" : "")
                  }
                />
              </span>
            </button>
          </label>

          <div
            className={
              "space-y-5 transition-opacity " + (!enabled ? "pointer-events-none opacity-40" : "")
            }
          >
            {/* Étape 1 — modèle */}
            <div>
              <p className="mb-2 text-[13px] font-bold text-[#4A423E]">Modèle</p>
              <div className="grid grid-cols-2 gap-3">{gallery.designed.map(renderModel)}</div>
              {openings.tier !== "premium" && gallery.designed.some((m) => m.premium) && (
                <p className="mt-2.5 flex items-start gap-2 text-[12.5px] leading-snug text-v3-muted">
                  <GoldDot size={16} />
                  <span>
                    {!triesPremiumOpening(couple, family, openings)
                      ? "La pastille dorée signale une ouverture Premium. Essayez-les librement dans l'aperçu."
                      : standardModel
                        ? `« ${modelMeta.label} » est une ouverture Premium. En Standard, vos invités verront « ${openingModelMeta(standardModel).label} ».`
                        : `« ${modelMeta.label} » est une ouverture Premium. En Standard, l'invitation s'affiche directement.`}
                  </span>
                </p>
              )}
              {gallery.legacy.length > 0 && (
                <>
                  <p className="mt-4 mb-2 text-[13px] font-bold text-[#4A423E]">Anciens modèles</p>
                  <p className="mb-2 text-[11px] leading-snug opacity-70">
                    Votre page publiée utilise encore l'un d'eux. En choisissant un nouveau modèle,
                    ils ne seront plus proposés.
                  </p>
                  <div className="grid grid-cols-2 gap-3">{gallery.legacy.map(renderModel)}</div>
                </>
              )}
              {(modelMeta.description || modelMeta.fields.length > 0) && (
                <p className="mt-2.5 text-[11px] leading-snug opacity-70">
                  {modelMeta.description}
                  {modelMeta.description && modelMeta.fields.length > 0 && <br />}
                  {modelMeta.fields.length > 0 && (
                    <span className="opacity-80">
                      Réglages de ce modèle : {modelFieldsLabel(modelMeta)}.
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Étape 2 — effet d'ouverture (les modèles des maquettes ont le leur) */}
            {!modelMeta.designed && (
              <div>
                <p className="mb-2 text-[13px] font-bold text-[#4A423E]">Effet d'ouverture</p>
                <div className="grid grid-cols-3 gap-2">
                  {OPENING_EFFECTS.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => patchOpening({ effect: e.id })}
                      className={
                        "rounded-xl border px-2 py-2 text-[11px] transition " +
                        (effect === e.id
                          ? "border-v3-ink bg-v3-ink text-white"
                          : "border-v3-border-soft bg-white hover:border-v3-ink/40")
                      }
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Couleur du modèle (modèles à fond coloré) */}
            {has("color") && (
              <div>
                <p className="mb-2 text-[13px] font-bold text-[#4A423E]">Couleur du modèle</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingModelColor((v) => !v)}
                    className="size-10 rounded-full shadow-sm ring-1 ring-black/10 transition active:scale-95"
                    style={{ backgroundColor: modelColor }}
                    aria-label="Choisir la couleur du modèle"
                  />
                  <span className="text-[13px] font-bold text-[#4A423E]">{modelColor}</span>
                </div>
                {editingModelColor && (
                  <HexEditor
                    value={modelColor}
                    onChange={(v) => patchOpening({ color: v })}
                    onClose={() => setEditingModelColor(false)}
                  />
                )}
              </div>
            )}

            {has("quote") || has("textTone") ? (
              <div className="space-y-4">
                {has("textTone") && (
                  <div>
                    <p className="mb-2 text-[13px] font-bold text-[#4A423E]">Lisibilité du texte</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "auto", label: "Auto" },
                          { id: "light", label: "Clair" },
                          { id: "dark", label: "Foncé" },
                        ] as const
                      ).map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => patchOpening({ textTone: tone.id })}
                          className={
                            "rounded-xl border px-3 py-2 text-[12px] transition " +
                            ((couple.openingPageConfig?.textTone ?? "auto") === tone.id
                              ? "border-v3-ink bg-v3-ink text-white"
                              : "border-v3-border-soft bg-white hover:border-v3-ink/40")
                          }
                        >
                          {tone.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {has("quote") && (
                  <div>
                    <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                      {modelMeta.designed ? "Phrase" : "Citation facultative"}
                    </label>
                    <textarea
                      value={couple.openingPageConfig?.quote ?? ""}
                      maxLength={140}
                      rows={3}
                      placeholder="Notre plus belle histoire commence ici…"
                      onChange={(event) => patchOpening({ quote: event.target.value })}
                      className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
                    />
                    <p className="mt-1 text-right text-[10px] opacity-50">
                      {(couple.openingPageConfig?.quote ?? "").length}/140
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {/* Background mode */}
            {has("backgroundMode") ? (
              <div>
                <p className="mb-2 text-[13px] font-bold text-[#4A423E]">Arrière-plan</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "theme", label: "Thème" },
                      { id: "color", label: "Couleur" },
                      { id: "image", label: "Image" },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => {
                        // Quitter le fond « image » : une image en cours d'envoi ne le remet pas.
                        if (o.id !== "image") photoRev.current += 1;
                        patchOpening({ bgMode: o.id });
                      }}
                      className={
                        "rounded-xl border px-3 py-2 text-[12px] transition " +
                        (bgMode === o.id
                          ? "border-v3-ink bg-v3-ink text-white"
                          : "border-v3-border-soft bg-white hover:border-v3-ink/40")
                      }
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {has("backgroundMode") && bgMode === "color" && (
              <div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingColor((v) => !v)}
                    className="size-10 rounded-full shadow-sm ring-1 ring-black/10 transition active:scale-95"
                    style={{ backgroundColor: bgColor }}
                    aria-label="Choisir la couleur de fond"
                  />
                  <span className="text-[13px] font-bold text-[#4A423E]">{bgColor}</span>
                </div>
                {editingColor && (
                  <HexEditor
                    value={bgColor}
                    onChange={(v) => patchOpening({ bgColor: v })}
                    onClose={() => setEditingColor(false)}
                  />
                )}
              </div>
            )}

            {has("photo") && (!has("backgroundMode") || bgMode === "image") && (
              <div className="space-y-3">
                {couple.splashBgImageUrl ? (
                  <div className="relative overflow-hidden rounded-[16px] border border-v3-border-soft">
                    <img
                      src={couple.splashBgImageUrl}
                      alt="Fond de la page d'ouverture"
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        photoRev.current += 1;
                        patchOpening({ photoUrl: null });
                      }}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 shadow"
                      aria-label="Retirer l'image"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ) : (
                  <p className="text-[12px] opacity-60">
                    Ajoutez une photo verticale : elle remplira tout l'écran d'ouverture.
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-2 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3 text-[12px] disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ImageIcon className="size-4" />
                    )}
                    Galerie
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-2 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3 text-[12px] disabled:opacity-50"
                  >
                    <Camera className="size-4" />
                    Photo
                  </button>
                </div>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
              </div>
            )}

            {/* Texts */}
            {has("kicker") ? (
              <div>
                <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                  Petite phrase
                </label>
                <input
                  type="text"
                  value={kicker}
                  maxLength={40}
                  placeholder="Vous êtes invité(e)"
                  onChange={(e) => {
                    setKicker(e.target.value);
                    patchOpening({ kicker: e.target.value });
                  }}
                  className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {familyCopy(family).openingKickers.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setKicker(s);
                        patchOpening({ kicker: s });
                      }}
                      className="rounded-full border border-v3-border-soft bg-v3-border-soft px-3 py-1.5 text-[11px] transition hover:bg-v3-ink hover:text-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {has("tapLabel") && effect === "tap" ? (
              <div>
                <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                  Texte du bouton d'ouverture
                </label>
                <input
                  type="text"
                  value={tapLabel}
                  maxLength={30}
                  placeholder="Tapez pour ouvrir"
                  onChange={(e) => {
                    setTapLabel(e.target.value);
                    patchOpening({ tapLabel: e.target.value });
                  }}
                  className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
                />
              </div>
            ) : null}

            {!modelMeta.designed && (
              <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Afficher la date et la ville</p>
                  <p className="text-[11px] opacity-60">Sous vos prénoms.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showDate}
                  onClick={() => patchOpening({ showDate: !showDate })}
                  className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
                >
                  <span
                    className={
                      "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                      (showDate ? "bg-v3-ink" : "bg-[#E0D8D2]")
                    }
                  >
                    <span
                      className={
                        "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                        (showDate ? "translate-x-5" : "")
                      }
                    />
                  </span>
                </button>
              </label>
            )}

            <Button
              type="button"
              onClick={() => openPreview()}
              className="flex w-full items-center justify-center gap-2 rounded-[16px] bg-v3-ink px-4 py-3 text-[12px] text-white"
            >
              <Eye className="size-4" />
              Voir l'aperçu
            </Button>
          </div>

          {error && (
            <p className="rounded-[16px] border border-red-500/30 bg-red-500/10 p-3 text-[12px]">
              {error}
            </p>
          )}
        </div>
      </BottomSheet>

      {/* Rendered in a portal on <body>: inside the sheet the overlay inherits
          the dialog's pointer-events/aria-hidden lock and stops responding
          after the first open. */}
      {preview && typeof document !== "undefined"
        ? createPortal(
            <div
              key={previewKey}
              style={{ pointerEvents: "auto" }}
              className="fixed inset-0 z-[9999]"
            >
              <OpeningPage
                opening={{
                  ...opening,
                  model: previewModel ?? model,
                  effect: previewEffect ?? effect,
                  // Une photo de démonstration quand le couple n'a pas encore
                  // la sienne, pour que l'aperçu ne soit jamais vide.
                  photoUrl: previewPhotoFor(previewModel ?? model, couple),
                }}
                family={family}
                couple={shown.couple}
                ceremonies={ceremonies}
                samplePhotos
                partner1Name={couple.partner1Name}
                partner2Name={couple.partner2Name}
                eventDate={shown.couple.eventDate}
                city={couple.city}
                theme={theme}
                onDone={() => setPreview(false)}
              />
              <div className="fixed right-4 top-4 z-[10000] flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="h-11 gap-1.5 rounded-full bg-white/85 px-4 text-[12px] text-v3-ink shadow-lg backdrop-blur-sm transition active:scale-95"
                >
                  <RotateCcw className="size-4" />
                  Revoir
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={() => setPreview(false)}
                  aria-label="Fermer l'aperçu"
                  className="size-10 rounded-full bg-white/85 text-v3-ink shadow-lg backdrop-blur-sm transition active:scale-95"
                >
                  <X className="size-5" />
                </Button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
