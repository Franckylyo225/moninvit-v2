import { familyCopy } from "@/lib/family-copy";
import * as React from "react";
import { useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { supabase } from "@/integrations/supabase/client";
import { photoPath } from "@/lib/photo-path";
import {
  createOwnStoryStepFn,
  deleteOwnStoryStepFn,
  reorderOwnStoryStepsFn,
} from "@/lib/dashboard.functions";
import { useAutosaveContext } from "@/lib/autosave-context";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Loader2, Plus, Trash2, ImageIcon, ChevronDown, ArrowUp, ArrowDown } from "lucide-react";
import { ensureAuthOrMessage, friendlyUploadError } from "@/lib/upload-errors";
import { isV2Theme } from "@/lib/themes-v2";
import { normalizeStoryMode, type StoryMode } from "@/lib/story-mode";
import { DisplayChooser, DISPLAY_PREVIEW_CSS } from "./DisplayChooser";
import { useWedding, type Couple } from "@/lib/wedding-store";
import {
  STORY_PHOTO_SHAPES,
  type StoryLayout,
  type StoryPhotoShape,
  type StoryStep,
} from "@/components/public/StoryTimeline";

const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10;

function safeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface StorySheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  eventId: string | null;
  couple: Couple;
  persist: (patch: Partial<Couple>) => void;
  /** Type d'événement, pour proposer des étapes adaptées. */
  family?: string;
}

export function StorySheet({
  open,
  onOpenChange,
  eventId,
  couple,
  persist,
  family = "mariage",
}: StorySheetProps) {
  const { updateCouple } = useWedding();
  const { persistStoryStep, dropStoryStep, restoreStoryStep, track, isFrozen, beginOp } =
    useAutosaveContext();
  // Ajouts, suppressions et déplacements partent un par un, dans l'ordre, et
  // la sortie de l'éditeur les attend.
  const structChain = useRef<Promise<unknown>>(Promise.resolve());
  // Une opération à la fois : les boutons d'ordre et de suppression attendent
  // la réponse, pour qu'un retour en arrière ne défasse pas l'opération suivante.
  const [structBusy, setStructBusy] = useState(0);
  // Chaque choix ou retrait de photo d'une étape la fait changer de version :
  // un envoi plus ancien qui finit après ne l'écrase pas.
  const photoRev = useRef<Map<string, number>>(new Map());
  const bumpPhoto = (stepId: string) => {
    const n = (photoRev.current.get(stepId) ?? 0) + 1;
    photoRev.current.set(stepId, n);
    return n;
  };
  const serial = <T,>(fn: () => Promise<T>): Promise<T> => {
    setStructBusy((n) => n + 1);
    const run = structChain.current.then(fn, fn).finally(() => setStructBusy((n) => n - 1));
    structChain.current = run.catch(() => undefined);
    return track(run);
  };
  const words = familyCopy(family);
  const enabled = couple.storyEnabled ?? true;
  const steps = couple.storySteps ?? [];
  const layout = couple.storyLayout ?? "left";
  const shape: StoryPhotoShape = couple.storyPhotoShape ?? "rounded";
  // Les deux affichages valent pour tous les thèmes. Une page classique déjà
  // réglée garde l'ancien, proposé en plus tant que l'éditeur est ouvert.
  const isLegacy = !isV2Theme(couple.theme) && layout !== "tabs" && layout !== "stories";
  const legacyLayout = useRef<StoryLayout | null>(null);
  if (isLegacy && steps.length > 0) legacyLayout.current = layout as StoryLayout;
  const oldLayout = isV2Theme(couple.theme) ? null : legacyLayout.current;
  const mode: StoryMode | "ancien" =
    isLegacy && steps.length > 0 ? "ancien" : normalizeStoryMode(layout);

  const [titleDraft, setTitleDraft] = useState(couple.storyTitle ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const targetStep = useRef<string | null>(null);
  // Always mirror the freshest steps so rapid keystrokes never write stale arrays.
  const stepsRef = useRef<StoryStep[]>(steps);
  stepsRef.current = steps;

  useEffect(() => {
    if (open) setTitleDraft(couple.storyTitle ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Steps live in their own table: update local state immediately (not debounced).
  const setSteps = (next: StoryStep[]) => {
    stepsRef.current = next;
    void updateCouple({ storySteps: next });
  };

  const addStep = async (title = "") => {
    const alive = beginOp();
    if (!eventId) {
      setError("Terminez d'abord votre profil pour ajouter une étape.");
      return;
    }
    if (adding) return;
    setError(null);
    setAdding(true);
    let nouvelId: string;
    try {
      const res = await serial(async () => {
        const r = await createOwnStoryStepFn({
          data: { eventId, sortOrder: stepsRef.current.length },
        });
        if (!r.step) throw new Error("Étape non créée");
        return r;
      });
      nouvelId = res.step!.id;
    } catch {
      if (!alive()) return;
      setError("Impossible d'ajouter l'étape.");
      return;
    } finally {
      setAdding(false);
    }
    // Abandonné entre-temps (quitter sans enregistrer) : l'aperçu n'est plus touché.
    if (!alive()) return;
    // Première étape : la page prend l'affichage montré comme choisi.
    if (stepsRef.current.length === 0 && layout !== "tabs" && layout !== "stories") {
      persist({ storyLayout: "tabs" });
    }
    setSteps([
      ...stepsRef.current,
      { id: nouvelId, year: "", title: "", text: "", photoUrl: null },
    ]);
    if (title) updateStep(nouvelId, { title });
    setOpenId(nouvelId);
    setConfirmId(null);
  };

  const updateStep = (id: string, patch: Partial<StoryStep>) => {
    // Abandonné (quitter sans enregistrer) : une photo qui finit de partir est ignorée.
    if (isFrozen()) return;
    setSteps(stepsRef.current.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    const row: Record<string, unknown> = {};
    if (patch.year !== undefined) row.year = patch.year || null;
    if (patch.title !== undefined) row.title = patch.title ?? "";
    if (patch.text !== undefined) row.text = patch.text || null;
    if (patch.photoUrl !== undefined) row.photo_url = patch.photoUrl || null;
    // Fusionné avec les frappes suivantes et envoyé avec le reste de la page :
    // un échec s'affiche dans l'état d'enregistrement et retient la sortie.
    persistStoryStep(id, row);
  };

  const deleteStep = async (id: string) => {
    const alive = beginOp();
    const index = stepsRef.current.findIndex((s) => s.id === id);
    const removed = stepsRef.current[index];
    if (!removed) return;
    setSteps(stepsRef.current.filter((s) => s.id !== id));
    setConfirmId(null);
    bumpPhoto(id);
    const pendingRow = dropStoryStep(id);
    try {
      await serial(async () => {
        const r = await deleteOwnStoryStepFn({ data: { stepId: id } });
        if (!r.ok) throw new Error("Étape non supprimée");
      });
    } catch {
      if (!alive()) return;
      // L'étape revient à sa place, avec ses changements pas encore partis ;
      // les autres étapes gardent ce qui a été modifié entre-temps.
      const cur = stepsRef.current.filter((s) => s.id !== id);
      cur.splice(Math.min(index, cur.length), 0, removed);
      setSteps(cur);
      restoreStoryStep(id, pendingRow);
      setError("Suppression impossible. Vérifiez votre connexion.");
    }
  };

  const moveStep = async (index: number, dir: -1 | 1) => {
    const alive = beginOp();
    const beforeOrder = stepsRef.current.map((s) => s.id);
    const next = [...stepsRef.current];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSteps(next);
    // Le nouvel ordre part d'un bloc : le serveur numérote les rangs dans une
    // transaction, là où une mise à jour par étape pouvait s'interrompre à
    // mi-parcours et laisser deux étapes au même rang.
    const ids = next.map((s) => s.id);
    try {
      await serial(async () => {
        const r = await reorderOwnStoryStepsFn({ data: { stepIds: ids } });
        if (!r.ok) throw new Error("Ordre non enregistré");
      });
    } catch {
      if (!alive()) return;
      // Seul l'ordre revient en arrière : le contenu modifié entre-temps reste.
      const rank = (id: string) => {
        const i = beforeOrder.indexOf(id);
        return i === -1 ? beforeOrder.length : i;
      };
      setSteps([...stepsRef.current].sort((x, y) => rank(x.id) - rank(y.id)));
      setError("Le nouvel ordre n'a pas pu être enregistré. Vérifiez votre connexion.");
    }
  };

  const pickPhoto = (stepId: string) => {
    targetStep.current = stepId;
    fileRef.current?.click();
  };

  // L'étape visée est lue tout de suite, au choix du fichier : un envoi
  // précédent qui se termine ne peut plus l'effacer.
  const handleFile = (file: File) => {
    const stepId = targetStep.current;
    targetStep.current = null;
    return track(uploadStepPhoto(file, stepId));
  };

  const uploadStepPhoto = async (file: File, stepId: string | null) => {
    const alive = beginOp();
    const rev = stepId ? bumpPhoto(stepId) : 0;
    if (!stepId || !eventId) return;
    setError(null);
    const authMsg = await ensureAuthOrMessage();
    if (authMsg) {
      setError(authMsg);
      // Échec signalé à l\'enregistrement : la sortie de l\'éditeur le dira.
      throw new Error(authMsg);
    }
    setBusyId(stepId);
    try {
      let payload: Blob = file;
      try {
        payload = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1400,
          useWebWorker: true,
          fileType: "image/jpeg",
        });
      } catch {
        /* upload original */
      }
      const path = await photoPath(eventId, "story-steps");
      if (!alive()) return;
      const { error: upErr } = await supabase.storage
        .from("wedding-photos")
        .upload(path, payload, { contentType: "image/jpeg", upsert: false });
      if (upErr) throw upErr;
      const { data: signed, error: sErr } = await supabase.storage
        .from("wedding-photos")
        .createSignedUrl(path, SIGNED_URL_EXPIRY);
      if (sErr || !signed?.signedUrl) throw sErr ?? new Error("URL introuvable");
      if (!alive() || photoRev.current.get(stepId) !== rev) return;
      updateStep(stepId, { photoUrl: signed.signedUrl });
    } catch (err) {
      setError(friendlyUploadError(err));
      throw err;
    } finally {
      setBusyId(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const suggestions = (STEP_SUGGESTIONS[family] ?? STEP_SUGGESTIONS.autres).filter(
    (t) => !steps.some((s) => (s.title ?? "").trim().toLowerCase() === t.toLowerCase()),
  );
  const missingPhotos = steps.filter((s) => !s.photoUrl).length;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={words.storyTitle}>
      <style>{DISPLAY_PREVIEW_CSS}</style>
      <div className="space-y-6">
        <p className="text-[13px] leading-snug text-v3-muted">
          {family === "mariage" || family === "entreprise"
            ? "Racontez votre histoire"
            : family === "hommage"
              ? "Retracez son parcours"
              : "Racontez"}{" "}
          en quelques étapes : une date, un titre, quelques mots et une photo.
        </p>

        <label className="flex items-center justify-between gap-3 rounded-[18px] border border-v3-border-soft bg-white px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Afficher ce bloc</p>
            <p className="text-[12px] text-v3-muted">Visible par vos invités sur votre page.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => persist({ storyEnabled: !enabled })}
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
            "space-y-6 transition-opacity " + (!enabled ? "pointer-events-none opacity-40" : "")
          }
        >
          <div>
            <label
              htmlFor="story-title"
              className="mb-2 block text-[13px] font-bold text-[#4A423E]"
            >
              Titre du bloc
            </label>
            <input
              id="story-title"
              value={titleDraft}
              placeholder="Au fil des années"
              onChange={(e) => {
                setTitleDraft(e.target.value);
                persist({ storyTitle: e.target.value });
              }}
              className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
            />
          </div>

          <DisplayChooser<StoryMode | "ancien">
            options={[
              ...MODE_OPTIONS.map((o) => ({ ...o, preview: <o.Preview steps={steps} /> })),
              ...(oldLayout
                ? [
                    {
                      value: "ancien" as const,
                      title: "Actuel",
                      short: "Votre page d'aujourd'hui",
                      hint: "L'affichage que votre page utilise déjà. Il reste disponible tant que vous ne quittez pas l'éditeur.",
                      preview: (
                        <span className="grid size-full place-items-center">
                          <LayoutIcon id={oldLayout} />
                        </span>
                      ),
                    },
                  ]
                : []),
            ]}
            value={mode}
            onChange={(v) => persist({ storyLayout: v === "ancien" ? oldLayout! : v })}
            extraHint={
              mode === "stories" && steps.length > 0 && missingPhotos > 0
                ? `${missingPhotos === 1 ? "Une étape n'a" : `${missingPhotos} étapes n'ont`} pas encore de photo : ${missingPhotos === 1 ? "elle s'affichera" : "elles s'afficheront"} sur un fond de couleur.`
                : undefined
            }
          />

          {mode === "ancien" && (
            <div>
              <p className="mb-2 block text-[13px] font-bold text-[#4A423E]">Forme des photos</p>
              <div className="grid grid-cols-3 gap-2">
                {STORY_PHOTO_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => persist({ storyPhotoShape: s.id })}
                    aria-pressed={shape === s.id}
                    className={
                      "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition " +
                      (shape === s.id
                        ? "border-v3-ink bg-white ring-1 ring-v3-ink"
                        : "border-v3-border-soft bg-white")
                    }
                  >
                    <span
                      className="block bg-v3-ink/25"
                      style={
                        s.id === "rounded"
                          ? { width: 18, height: 24, borderRadius: 999 }
                          : s.id === "circle"
                            ? { width: 22, height: 22, borderRadius: "50%" }
                            : { width: 22, height: 22, borderRadius: 3 }
                      }
                    />
                    <span className="text-[11px] font-medium">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[13px] font-bold text-[#4A423E]">
              Étapes{steps.length > 0 ? ` (${steps.length})` : ""}
            </p>

            {steps.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-v3-border-soft bg-white px-4 py-5 text-center">
                <p className="text-[14px] font-semibold">Par où commencer ?</p>
                <p className="mt-1 text-[12.5px] leading-snug text-v3-muted">
                  Touchez une idée pour créer l'étape, ou ajoutez la vôtre.
                </p>
              </div>
            ) : (
              <ol className="space-y-2.5">
                {steps.map((step, i) => {
                  const isOpen = openId === step.id;
                  const label =
                    [step.year, step.title].filter((x) => x && x.trim()).join(" · ") ||
                    "Étape sans titre";
                  const len = (step.text ?? "").length;
                  return (
                    <li
                      key={step.id}
                      className={
                        "overflow-hidden rounded-[18px] border bg-white transition " +
                        (isOpen ? "border-v3-ink/40 shadow-sm" : "border-v3-border-soft")
                      }
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setOpenId(isOpen ? null : step.id);
                          setConfirmId(null);
                        }}
                        aria-expanded={isOpen}
                        className="flex min-h-[60px] w-full items-center gap-3 px-3 py-2 text-left"
                      >
                        <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-[#F3EEE9] text-v3-muted">
                          {step.photoUrl ? (
                            <img src={step.photoUrl} alt="" className="size-full object-cover" />
                          ) : (
                            <span className="text-[13px] font-bold">{i + 1}</span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-semibold">{label}</span>
                          <span className="block truncate text-[12px] text-v3-muted">
                            {step.text?.trim() ? step.text : "Pas encore de texte"}
                          </span>
                        </span>
                        <ChevronDown
                          className={
                            "size-4 shrink-0 text-v3-muted transition-transform " +
                            (isOpen ? "rotate-180" : "")
                          }
                        />
                      </button>

                      {isOpen && (
                        <div className="space-y-3 border-t border-v3-border-soft px-3 pt-3 pb-3">
                          <button
                            type="button"
                            onClick={() => pickPhoto(step.id)}
                            className={
                              "relative flex w-full items-center justify-center overflow-hidden rounded-[14px] border border-dashed border-v3-border-soft bg-[#F8F5F2] " +
                              (mode === "stories" ? "h-[180px]" : "h-[132px]")
                            }
                          >
                            {busyId === step.id ? (
                              <Loader2 className="size-5 animate-spin" />
                            ) : step.photoUrl ? (
                              <>
                                <img
                                  src={step.photoUrl}
                                  alt=""
                                  className="absolute inset-0 size-full object-cover"
                                />
                                <span className="absolute right-2 bottom-2 rounded-pilule bg-black/65 px-3 py-1.5 text-[12px] font-semibold text-white">
                                  Changer la photo
                                </span>
                              </>
                            ) : (
                              <span className="flex flex-col items-center gap-1.5 text-v3-muted">
                                <ImageIcon className="size-5" />
                                <span className="text-[13px] font-semibold text-v3-ink">
                                  Ajouter une photo
                                </span>
                                <span className="text-[11.5px]">
                                  {mode === "stories"
                                    ? "Une photo en hauteur rend le mieux"
                                    : "Facultatif"}
                                </span>
                              </span>
                            )}
                          </button>
                          {step.photoUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                bumpPhoto(step.id);
                                updateStep(step.id, { photoUrl: null });
                              }}
                              className="-mt-1 h-9 text-[12.5px] font-semibold text-v3-muted underline underline-offset-2"
                            >
                              Retirer la photo
                            </button>
                          )}

                          <div className="flex gap-2">
                            <div className="w-[104px] shrink-0">
                              <label
                                htmlFor={`st-y-${step.id}`}
                                className="mb-1 block text-[12px] font-semibold text-[#4A423E]"
                              >
                                Date
                              </label>
                              <input
                                id={`st-y-${step.id}`}
                                defaultValue={step.year ?? ""}
                                placeholder="2018"
                                maxLength={30}
                                onChange={(e) => updateStep(step.id, { year: e.target.value })}
                                className="h-12 w-full rounded-[14px] border-[1.5px] border-v3-border-soft bg-white px-3 text-[16px] outline-none focus:border-v3-ink"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <label
                                htmlFor={`st-t-${step.id}`}
                                className="mb-1 block text-[12px] font-semibold text-[#4A423E]"
                              >
                                Titre
                              </label>
                              <input
                                id={`st-t-${step.id}`}
                                defaultValue={step.title ?? ""}
                                placeholder="Notre rencontre"
                                maxLength={80}
                                onChange={(e) => updateStep(step.id, { title: e.target.value })}
                                className="h-12 w-full rounded-[14px] border-[1.5px] border-v3-border-soft bg-white px-3 text-[16px] outline-none focus:border-v3-ink"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="mb-1 flex items-baseline justify-between">
                              <label
                                htmlFor={`st-x-${step.id}`}
                                className="text-[12px] font-semibold text-[#4A423E]"
                              >
                                Quelques mots
                              </label>
                              <span
                                className={
                                  "text-[11.5px] tabular-nums " +
                                  (len > TEXT_ADVISED
                                    ? "font-semibold text-[#B4532A]"
                                    : "text-v3-muted")
                                }
                              >
                                {len} / {TEXT_ADVISED}
                              </span>
                            </div>
                            <textarea
                              id={`st-x-${step.id}`}
                              defaultValue={step.text ?? ""}
                              placeholder="Ce jour-là…"
                              rows={3}
                              onChange={(e) => updateStep(step.id, { text: e.target.value })}
                              className="w-full resize-none rounded-[14px] border-[1.5px] border-v3-border-soft bg-white px-3 py-2.5 text-[16px] leading-snug outline-none focus:border-v3-ink"
                            />
                            {len > TEXT_ADVISED && (
                              <p className="mt-1 text-[11.5px] leading-snug text-[#B4532A]">
                                Texte long : sur la page, la fin risque d'être coupée.
                              </p>
                            )}
                          </div>

                          {confirmId === step.id ? (
                            <div className="flex items-center gap-2 rounded-[14px] bg-[#FBEDE8] p-2 pl-3">
                              <p className="flex-1 text-[13px] font-semibold text-[#8A2E14]">
                                Supprimer cette étape ?
                              </p>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="h-11 rounded-pilule px-3 text-[13px] font-semibold"
                              >
                                Annuler
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteStep(step.id)}
                                disabled={structBusy > 0}
                                className="h-11 rounded-pilule bg-[#B42318] px-4 text-[13px] font-bold text-white"
                              >
                                Supprimer
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Monter cette étape"
                                onClick={() => void moveStep(i, -1)}
                                disabled={i === 0 || structBusy > 0}
                                className="grid size-11 place-items-center rounded-full border border-v3-border-soft disabled:opacity-30"
                              >
                                <ArrowUp className="size-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Descendre cette étape"
                                onClick={() => void moveStep(i, 1)}
                                disabled={i === steps.length - 1 || structBusy > 0}
                                className="grid size-11 place-items-center rounded-full border border-v3-border-soft disabled:opacity-30"
                              >
                                <ArrowDown className="size-4" />
                              </button>
                              <span className="flex-1" />
                              <button
                                type="button"
                                onClick={() => setConfirmId(step.id)}
                                className="inline-flex h-11 items-center gap-1.5 rounded-pilule px-3 text-[13px] font-semibold text-[#B42318]"
                              >
                                <Trash2 className="size-4" /> Supprimer
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            {suggestions.length > 0 && steps.length < 4 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((t) => (
                  <button
                    key={t}
                    type="button"
                    disabled={adding || structBusy > 0}
                    onClick={() => void addStep(t)}
                    className="inline-flex h-11 items-center gap-1 rounded-pilule border border-v3-border-soft bg-white px-3.5 text-[13px] font-semibold transition active:scale-[0.97] disabled:opacity-50"
                  >
                    <Plus className="size-3.5" /> {t}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => void addStep()}
              disabled={adding || structBusy > 0}
              className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-dashed border-v3-ink/30 text-[14px] font-bold transition active:scale-[0.98] disabled:opacity-50"
            >
              {adding ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Ajouter une étape
            </button>
          </div>

          {error && (
            <p role="alert" className="text-[12.5px] font-semibold text-[#B42318]">
              {error}
            </p>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
      </div>
    </BottomSheet>
  );
}

/** Longueur conseillée d'un texte d'étape : au-delà, le plein écran le coupe. */
const TEXT_ADVISED = 280;

const STEP_SUGGESTIONS: Record<string, string[]> = {
  mariage: ["Notre rencontre", "Le premier rendez-vous", "La demande", "Le grand jour"],
  anniversaire: ["Les débuts", "Les belles années", "Aujourd'hui"],
  bapteme: ["L'attente", "La naissance", "Les premiers mois"],
  entreprise: ["La création", "Les premiers clients", "Une étape clé", "Aujourd'hui"],
  inauguration: ["Le projet", "Le chantier", "L'ouverture"],
  hommage: ["L'enfance", "La famille", "Le parcours", "Ce qu'il nous laisse"],
  autres: ["Le début", "Une étape clé", "Aujourd'hui"],
};

type PreviewStep = Pick<StoryStep, "photoUrl" | "year" | "title">;

const MODE_OPTIONS: {
  value: StoryMode;
  title: string;
  short: string;
  hint: string;
  Preview: (p: { steps: PreviewStep[] }) => React.ReactElement;
}[] = [
  {
    value: "tabs",
    title: "Années",
    short: "Un onglet par étape",
    hint: "Vos invités touchent une année pour lire l'étape, avec sa photo au-dessus du texte.",
    Preview: TabsPreview,
  },
  {
    value: "stories",
    title: "Plein écran",
    short: "En plein cadre, qui défilent",
    hint: "Chaque étape s'affiche en grand sur sa photo et laisse place à la suivante, l'une après l'autre. Vos invités touchent pour avancer ou revenir.",
    Preview: StoriesPreview,
  },
];

function TabsPreview({ steps }: { steps: PreviewStep[] }) {
  const labels = steps.length
    ? steps.slice(0, 3).map((s, i) => s.year || `${i + 1}`)
    : ["2016", "2019", "2024"];
  const photo = steps.find((s) => s.photoUrl)?.photoUrl;
  return (
    <div className="absolute inset-0 flex flex-col items-center px-3 pt-3">
      <div className="flex gap-1">
        {labels.map((l, i) => (
          <span
            key={i}
            className={
              "max-w-[46px] truncate rounded-full border px-1.5 py-[2px] text-[8.5px] font-bold " +
              (i === 0 ? "border-v3-ink bg-v3-ink text-white" : "border-v3-ink/30 text-v3-ink/70")
            }
          >
            {l}
          </span>
        ))}
      </div>
      <div className="mt-2 w-full max-w-[120px] overflow-hidden rounded-[7px] border border-v3-ink/10 bg-white">
        <span
          className="block h-[40px] bg-v3-ink/20 bg-cover bg-center"
          style={photo ? { backgroundImage: `url(${photo})` } : undefined}
        />
        <span className="block space-y-1 p-1.5">
          <span className="block h-1.5 w-3/5 rounded-full bg-v3-ink/45" />
          <span className="block h-1 w-full rounded-full bg-v3-ink/15" />
          <span className="block h-1 w-4/5 rounded-full bg-v3-ink/15" />
        </span>
      </div>
    </div>
  );
}

function StoriesPreview({ steps }: { steps: PreviewStep[] }) {
  const photo = steps.find((s) => s.photoUrl)?.photoUrl;
  const year = steps[0]?.year || "2016";
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative h-[96px] w-[76px] overflow-hidden rounded-[9px] bg-[#3B2F2A] shadow-[0_8px_18px_-10px_rgba(0,0,0,.6)]">
        <span
          className="mi-st-anim absolute inset-0 bg-cover bg-center"
          style={{
            ...(photo
              ? { backgroundImage: `url(${photo})` }
              : { background: "linear-gradient(160deg,#C9897A,#5B3A33)" }),
            animation: "mi-st-kb 6s ease-out infinite alternate",
          }}
        />
        <span className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 to-transparent" />
        <span className="absolute top-1.5 right-1.5 left-1.5 flex gap-[3px]">
          <span className="h-[2px] flex-1 rounded-full bg-white" />
          <span className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/40">
            <span
              className="mi-st-anim absolute inset-y-0 left-0 bg-white"
              style={{ animation: "mi-st-fill 3s linear infinite" }}
            />
          </span>
          <span className="h-[2px] flex-1 rounded-full bg-white/40" />
        </span>
        <span className="absolute bottom-2 left-2 right-2 text-left text-white">
          <span className="block truncate font-serif text-[15px] leading-none">{year}</span>
          <span className="mt-1 block h-1 w-4/5 rounded-full bg-white/80" />
          <span className="mt-[3px] block h-1 w-3/5 rounded-full bg-white/50" />
        </span>
      </div>
    </div>
  );
}

function LayoutIcon({ id }: { id: StoryLayout }) {
  if (id === "center") {
    return (
      <span className="flex h-8 w-full items-center justify-center gap-1">
        <span className="h-1.5 w-4 rounded-full bg-v3-ink/25" />
        <span className="h-6 w-px bg-v3-ink/40" />
        <span className="h-1.5 w-4 rounded-full bg-v3-ink/15" />
      </span>
    );
  }
  if (id === "cards") {
    return (
      <span className="flex h-8 w-full flex-col justify-center gap-1">
        <span className="h-2.5 w-full rounded bg-v3-ink/20" />
        <span className="h-2.5 w-full rounded bg-v3-ink/20" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-full items-center gap-1.5">
      <span className="h-6 w-px bg-v3-ink/40" />
      <span className="flex flex-1 flex-col gap-1">
        <span className="h-1.5 w-full rounded-full bg-v3-ink/25" />
        <span className="h-1.5 w-3/4 rounded-full bg-v3-ink/15" />
      </span>
    </span>
  );
}
