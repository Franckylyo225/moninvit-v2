import { useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { supabase } from "@/integrations/supabase/client";
import { photoPath } from "@/lib/photo-path";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import {
  Camera,
  ImageIcon,
  Loader2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { normalizeGalleryDisplay, type GalleryDisplay } from "@/lib/gallery-display";
import { ensureAuthOrMessage, friendlyUploadError } from "@/lib/upload-errors";
import { useAutosaveContext } from "@/lib/autosave-context";

const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10;

interface PhotoGridSheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  intro?: string;
  eventId: string | null;
  folder: string;
  enabled: boolean;
  onEnabledChange: (v: boolean) => void;
  titleField?: {
    label: string;
    value: string;
    placeholder?: string;
    onChange: (v: string) => void;
  };
  bodyField?: {
    label: string;
    value: string;
    placeholder?: string;
    onChange: (v: string) => void;
  };
  images: string[];
  onImagesChange: (next: string[]) => void;
  maxImages?: number;
  extraControls?: React.ReactNode;
  /** Choix de l'affichage, pour la galerie : fondu, mosaïque ou défilement portrait. */
  displayField?: {
    value: string | undefined;
    onChange: (v: GalleryDisplay) => void;
  };
}

export function PhotoGridSheet({
  open,
  onOpenChange,
  title,
  intro,
  eventId,
  folder,
  enabled,
  onEnabledChange,
  titleField,
  bodyField,
  images,
  onImagesChange,
  maxImages = 12,
  extraControls,
  displayField,
}: PhotoGridSheetProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  // La liste la plus récente : chaque photo envoyée s'ajoute à ce qui est
  // déjà là, même si l'utilisateur en retire une pendant l'envoi.
  const { track, beginOp } = useAutosaveContext();
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Photo touchée : ses actions (déplacer, mettre en premier, retirer) s'affichent.
  const [selected, setSelected] = useState<number | null>(null);

  // Local drafts so typing feels instant; parent persists debounced.
  const [titleDraft, setTitleDraft] = useState(titleField?.value ?? "");
  const [bodyDraft, setBodyDraft] = useState(bodyField?.value ?? "");

  // Sync from parent when the sheet (re)opens or the underlying value changes
  // from outside (e.g. after initial load).
  useEffect(() => {
    if (open) {
      setTitleDraft(titleField?.value ?? "");
      setBodyDraft(bodyField?.value ?? "");
      setSelected(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Suivi dès le premier instant : quitter l'éditeur attend la fin des envois.
  const handleFiles = (files: FileList) => track(uploadFiles(files));

  const uploadFiles = async (files: FileList) => {
    // Après « Quitter sans enregistrer », les photos qui finissent sont ignorées.
    const alive = beginOp();
    if (!eventId) {
      setError("Terminez d'abord votre profil pour ajouter des photos.");
      return;
    }
    setError(null);
    const authMsg = await ensureAuthOrMessage();
    if (authMsg) {
      setError(authMsg);
      // Échec signalé à l\'enregistrement : la sortie de l\'éditeur le dira.
      throw new Error(authMsg);
    }
    setUploading(true);
    try {
      const remaining = Math.max(0, maxImages - images.length);
      const toUpload = Array.from(files).slice(0, remaining);
      // Au-delà de la limite : ces photos ne partent pas, on le dit.
      const overflow = files.length - toUpload.length;
      const skipped: string[] = [];
      let failed = 0;
      let lastErr: unknown = null;
      setProgress({ done: 0, total: toUpload.length });
      for (const file of toUpload) {
        // Abandonné (quitter sans enregistrer) : on n'envoie plus rien.
        if (!alive()) return;
        // Reject HEIC/HEIF up-front — browsers can't decode them, and the
        // compressor would silently fail on low-end Android (Tecno, Itel).
        const nameLower = file.name.toLowerCase();
        const looksHeic =
          /image\/hei[cf]/i.test(file.type) ||
          nameLower.endsWith(".heic") ||
          nameLower.endsWith(".heif");
        if (looksHeic) {
          skipped.push(file.name || "photo");
          setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
          continue;
        }
        try {
          // Compress best-effort; fall back to the original file (Android Chrome
          // sometimes fails to encode WebP / very large HEIC-derived JPEGs).
          let payload: Blob = file;
          try {
            payload = await imageCompression(file, {
              maxSizeMB: 1.2,
              maxWidthOrHeight: 1800,
              useWebWorker: true,
              fileType: "image/jpeg",
            });
          } catch (compErr) {
            console.warn("[photo] compression failed, uploading original", compErr);
          }
          const path = await photoPath(eventId, folder);
          if (!alive()) return;
          const { error: upErr } = await supabase.storage
            .from("wedding-photos")
            .upload(path, payload, { contentType: "image/jpeg", upsert: false });
          if (upErr) throw upErr;
          const { data: signed, error: sErr } = await supabase.storage
            .from("wedding-photos")
            .createSignedUrl(path, SIGNED_URL_EXPIRY);
          if (sErr || !signed?.signedUrl) throw sErr ?? new Error("URL introuvable");
          // Chaque photo est enregistrée dès qu'elle est envoyée : une erreur
          // sur la suivante ne fait pas perdre celles déjà parties.
          if (!alive()) return;
          const next = [...imagesRef.current, signed.signedUrl];
          imagesRef.current = next;
          onImagesChange(next);
        } catch (err) {
          console.error("[photo upload]", err);
          failed += 1;
          lastErr = err;
        }
        setProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
      }
      const messages: string[] = [];
      if (overflow > 0) {
        messages.push(
          `${overflow} photo${overflow > 1 ? "s" : ""} non ajoutée${overflow > 1 ? "s" : ""} : la galerie est limitée à ${maxImages} photos.`,
        );
      }
      if (failed > 0) {
        messages.push(
          failed === toUpload.length
            ? friendlyUploadError(lastErr)
            : `${failed} photo${failed > 1 ? "s" : ""} sur ${toUpload.length} n'${failed > 1 ? "ont" : "a"} pas pu être envoyée${failed > 1 ? "s" : ""}. ${friendlyUploadError(lastErr)}`,
        );
      }
      if (skipped.length > 0) {
        messages.push(
          `Format HEIC non lisible par votre navigateur (${skipped.length} photo${skipped.length > 1 ? "s" : ""} ignorée${skipped.length > 1 ? "s" : ""}). Dans les réglages de votre appareil photo, choisissez « JPEG » ou « Plus compatible ».`,
        );
      }
      if (messages.length > 0) setError(messages.join(" "));
      // Les photos envoyées sont gardées ; l'échec des autres est signalé à
      // l'enregistrement (la sortie de l'éditeur le dira).
      // Photos non envoyées, ignorées (HEIC) ou au-delà de la limite : la
      // sortie de l'éditeur le signale aussi, même si ce panneau est fermé.
      if (failed > 0) throw lastErr ?? new Error("Photo non envoyée");
      if (skipped.length > 0 || overflow > 0) throw new Error("Photos non ajoutées");
    } catch (err) {
      console.error("[photo upload]", err);
      setError((cur) => cur ?? friendlyUploadError(err));
      throw err;
    } finally {
      setUploading(false);
      setProgress(null);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  function safeUuid(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    (crypto as Crypto).getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  const removeImage = (i: number) => {
    onImagesChange(images.filter((_, idx) => idx !== i));
    setSelected(null);
  };

  /** Déplace une photo ; la sélection la suit. */
  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [img] = next.splice(from, 1);
    next.splice(to, 0, img);
    onImagesChange(next);
    setSelected(to);
  };

  const display = displayField ? normalizeGalleryDisplay(displayField.value) : null;

  const canAdd = images.length < maxImages;

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title}>
      <div className="space-y-5">
        {intro && <p className="text-[12px] opacity-70">{intro}</p>}

        <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
          <div>
            <p className="text-sm font-medium">Afficher ce bloc</p>
            <p className="text-[11px] opacity-60">Vos invités verront ce bloc sur votre page.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onEnabledChange(!enabled)}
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
            "space-y-4 transition-opacity " + (!enabled ? "pointer-events-none opacity-40" : "")
          }
        >
          {titleField && (
            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                {titleField.label}
              </label>
              <input
                type="text"
                value={titleDraft}
                placeholder={titleField.placeholder}
                onChange={(e) => {
                  setTitleDraft(e.target.value);
                  titleField.onChange(e.target.value);
                }}
                className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>
          )}

          {bodyField && (
            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                {bodyField.label}
              </label>
              <textarea
                value={bodyDraft}
                rows={5}
                placeholder={bodyField.placeholder}
                onChange={(e) => {
                  setBodyDraft(e.target.value);
                  bodyField.onChange(e.target.value);
                }}
                className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
              />
            </div>
          )}

          {displayField && display && (
            <div>
              <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
                Affichage sur votre page
              </label>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Affichage">
                {DISPLAY_OPTIONS.map((o) => (
                  <DisplayOption
                    key={o.value}
                    active={display === o.value}
                    onClick={() => displayField.onChange(o.value)}
                    title={o.title}
                    preview={<o.Preview images={images} />}
                  />
                ))}
              </div>
              <p className="mt-2 text-[12px] leading-snug text-v3-muted">
                {DISPLAY_OPTIONS.find((o) => o.value === display)?.hint}
              </p>
            </div>
          )}

          {extraControls}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[13px] font-bold text-[#4A423E]">
                Photos ({images.length}/{maxImages})
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelected(selected === i ? null : i)}
                  aria-pressed={selected === i}
                  aria-label={`Photo ${i + 1}${selected === i ? ", sélectionnée" : ""}`}
                  className={
                    "relative aspect-square overflow-hidden rounded-[16px] transition " +
                    (selected === i
                      ? "ring-[3px] ring-v3-ink ring-offset-2"
                      : "ring-1 ring-v3-border-soft")
                  }
                >
                  <img src={src} alt="" className="size-full object-cover" draggable={false} />
                  <span className="absolute left-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-black/65 px-1.5 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </button>
              ))}

              {canAdd && (
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={uploading}
                  aria-label="Ajouter des photos"
                  className="grid aspect-square place-items-center rounded-[16px] border-2 border-dashed border-v3-border-soft text-v3-muted transition hover:border-v3-ink/40 hover:text-v3-ink disabled:opacity-50"
                >
                  {uploading ? (
                    <span className="grid place-items-center gap-1 text-[11px] font-semibold">
                      <Loader2 className="size-5 animate-spin" />
                      {progress && progress.total > 1 ? `${progress.done}/${progress.total}` : null}
                    </span>
                  ) : (
                    <Plus className="size-6" />
                  )}
                </button>
              )}
            </div>

            {selected !== null && images[selected] ? (
              <div className="mt-2 flex items-center gap-1 rounded-[16px] border border-v3-border-soft bg-white p-1.5">
                <button
                  type="button"
                  onClick={() => moveImage(selected, selected - 1)}
                  disabled={selected === 0}
                  aria-label="Déplacer avant"
                  className="grid size-11 place-items-center rounded-full transition hover:bg-v3-border-soft/50 disabled:opacity-30"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(selected, selected + 1)}
                  disabled={selected === images.length - 1}
                  aria-label="Déplacer après"
                  className="grid size-11 place-items-center rounded-full transition hover:bg-v3-border-soft/50 disabled:opacity-30"
                >
                  <ChevronRight className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(selected, 0)}
                  disabled={selected === 0}
                  className="flex h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition hover:bg-v3-border-soft/50 disabled:opacity-30"
                >
                  <Star className="size-4" />
                  En premier
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(selected)}
                  className="ml-auto flex h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="size-4" />
                  Retirer
                </button>
              </div>
            ) : images.length > 1 ? (
              <p className="mt-2 text-[12px] text-v3-muted">
                Touchez une photo pour la déplacer ou la retirer. La première est la plus mise en
                valeur.
              </p>
            ) : null}
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />

          {canAdd && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-[16px] border border-v3-border-soft bg-white px-3 py-3 text-sm transition active:scale-[0.98] disabled:opacity-50"
              >
                <Camera className="size-4" />
                Prendre une photo
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => galleryInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-[16px] border border-v3-border-soft bg-white px-3 py-3 text-sm transition active:scale-[0.98] disabled:opacity-50"
              >
                <ImageIcon className="size-4" />
                Depuis mes photos
              </button>
            </div>
          )}

          {error && (
            <p className="rounded-[16px] border border-red-500/30 bg-red-500/10 p-3 text-[12px] text-red-500">
              {error}
            </p>
          )}

          {!eventId && (
            <p className="text-[11px] text-amber-600">
              Terminez d'abord votre profil pour ajouter des photos.
            </p>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

const DISPLAY_OPTIONS: {
  value: GalleryDisplay;
  title: string;
  hint: string;
  Preview: (p: { images: string[] }) => React.ReactElement;
}[] = [
  {
    value: "fade",
    title: "Grande photo",
    hint: "Une grande photo à la fois, remplacée par la suivante en fondu. Idéal de 3 à 10 photos.",
    Preview: FadePreview,
  },
  {
    value: "grid",
    title: "Mosaïque",
    hint: "Par groupes de trois : une grande photo et deux petites. Idéal avec 3, 6 ou 9 photos.",
    Preview: BentoPreview,
  },
  {
    value: "portrait",
    title: "Défilement",
    hint: "Une rangée de photos en hauteur qui défile, que vos invités font aussi glisser du doigt.",
    Preview: PortraitPreview,
  },
];

function DisplayOption({
  active,
  onClick,
  title,
  preview,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  preview: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      onClick={onClick}
      aria-checked={active}
      className={
        "flex flex-col overflow-hidden rounded-2xl border-2 text-left transition active:scale-[0.98] " +
        (active ? "border-v3-ink shadow-sm" : "border-v3-border-soft hover:border-v3-ink/40")
      }
    >
      <div className="relative h-[88px] w-full overflow-hidden bg-[#F3EEE9]">{preview}</div>
      <div className="border-t border-v3-border-soft bg-white px-2.5 py-2">
        <p className="text-[12px] font-semibold leading-tight">{title}</p>
      </div>
    </button>
  );
}

/** Tuile d'aperçu : la photo de l'organisateur si elle existe, sinon un aplat. */
function Tile({
  src,
  className,
  style,
}: {
  src?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={"block rounded-[5px] bg-v3-ink/25 bg-cover bg-center " + (className ?? "")}
      style={{ ...(src ? { backgroundImage: `url(${src})` } : {}), ...style }}
    />
  );
}

const PREVIEW_CSS = `
@keyframes mi-pv-fade{0%,40%{opacity:1}50%,90%{opacity:0}100%{opacity:1}}
@keyframes mi-pv-slide{0%,20%{transform:translateX(0)}45%,70%{transform:translateX(-26px)}95%,100%{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){.mi-pv-anim{animation:none !important}}
`;

function FadePreview({ images }: { images: string[] }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <style>{PREVIEW_CSS}</style>
      <div className="relative h-[70px] w-[56px]">
        <Tile
          src={images[1]}
          className="absolute inset-0"
          style={{ opacity: images[1] ? 1 : 0.55 }}
        />
        <Tile
          src={images[0]}
          className="mi-pv-anim absolute inset-0"
          style={{ animation: "mi-pv-fade 4s ease-in-out infinite" }}
        />
      </div>
      <div className="absolute bottom-1.5 flex gap-1">
        <span className="h-1 w-3 rounded-full bg-v3-ink/70" />
        <span className="size-1 rounded-full bg-v3-ink/30" />
        <span className="size-1 rounded-full bg-v3-ink/30" />
      </div>
    </div>
  );
}

function BentoPreview({ images }: { images: string[] }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="grid h-[66px] w-[72px] grid-cols-[1.25fr_1fr] grid-rows-2 gap-1">
        <Tile src={images[0]} className="row-span-2" />
        <Tile src={images[1]} />
        <Tile src={images[2]} />
      </div>
    </div>
  );
}

function PortraitPreview({ images }: { images: string[] }) {
  return (
    <div className="absolute inset-0 flex items-center overflow-hidden pl-3">
      <style>{PREVIEW_CSS}</style>
      <div
        className="mi-pv-anim flex gap-1"
        style={{ animation: "mi-pv-slide 5s ease-in-out infinite" }}
      >
        {[0, 1, 2, 3].map((i) => (
          <Tile key={i} src={images[i]} className="h-[60px] w-[40px] flex-none" />
        ))}
      </div>
    </div>
  );
}
