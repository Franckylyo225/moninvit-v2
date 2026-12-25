import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import imageCompression from "browser-image-compression";
import { supabase } from "@/integrations/supabase/client";
import { photoPath } from "@/lib/photo-path";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Camera, Crop, ImageIcon, Loader2, RotateCw, Trash2 } from "lucide-react";
import { ensureAuthOrMessage, friendlyUploadError } from "@/lib/upload-errors";
import { v3Primary, v3Secondary } from "@/components/app/v3-form";
import { cn } from "@/lib/utils";
import { useAutosaveContext } from "@/lib/autosave-context";

interface HeroPhotoSheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  eventId: string | null;
  currentUrl?: string;
  onUploaded: (url: string) => void | Promise<void>;
  onRemove: () => void | Promise<void>;
  /** Ouvre directement le recadrage de la photo actuelle. */
  startInCrop?: boolean;
}

type Step = "source" | "crop" | "uploading";

// 10 years (max acceptable)
const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10;
const ASPECT = 2 / 3;

export function HeroPhotoSheet({
  open,
  onOpenChange,
  eventId,
  currentUrl,
  onUploaded,
  onRemove,
  startInCrop,
}: HeroPhotoSheetProps) {
  const [step, setStep] = useState<Step>("source");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [error, setError] = useState<string | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { track, beginOp } = useAutosaveContext();

  // Track the current object URL so we can revoke it and free memory —
  // critical on low-RAM Android (Tecno / Itel) where large data URLs OOM.
  const objectUrlRef = useRef<string | null>(null);
  const revokeObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };
  useEffect(() => () => revokeObjectUrl(), []);

  const reset = () => {
    revokeObjectUrl();
    setStep("source");
    setImageSrc(null);
    setRotation(0);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedArea(null);
    setError(null);
  };

  const handleClose = (o: boolean) => {
    if (!o) reset();
    onOpenChange(o);
  };

  const handleFile = async (file: File) => {
    setError(null);
    // HEIC/HEIF from newer phone cameras can't be decoded by the browser.
    const nameLower = file.name.toLowerCase();
    const looksHeic =
      /image\/hei[cf]/i.test(file.type) ||
      nameLower.endsWith(".heic") ||
      nameLower.endsWith(".heif");
    if (looksHeic) {
      setError(
        "Ce format (HEIC) n'est pas lisible par votre navigateur. Dans les réglages de votre appareil photo, choisissez « JPEG » ou « Plus compatible », puis reprenez la photo.",
      );
      return;
    }
    try {
      // Pre-downscale large photos BEFORE feeding the cropper. Full-res
      // phone photos (12MP+) blow up the WebView canvas on low-end Android
      // and either silently fail or freeze. 2000px on the long edge is
      // plenty for a hero image and keeps memory in check.
      let source: Blob = file;
      try {
        source = await imageCompression(file, {
          maxSizeMB: 3,
          maxWidthOrHeight: 2000,
          useWebWorker: true,
          fileType: "image/jpeg",
          initialQuality: 0.9,
        });
      } catch (preErr) {
        console.warn("[hero] pre-downscale failed, using original", preErr);
      }
      revokeObjectUrl();
      const url = URL.createObjectURL(source);
      objectUrlRef.current = url;
      // Verify the image actually decodes before entering the cropper.
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("decode"));
        img.src = url;
      });
      setImageSrc(url);
      setStep("crop");
    } catch (err) {
      console.error("[hero] handleFile", err);
      setError("Impossible d'ouvrir cette photo. Essayez une autre image ou reprenez-la en JPEG.");
    }
  };

  // Recadrer la photo déjà en ligne : on la recharge dans l'outil de recadrage.
  const [loadingCurrent, setLoadingCurrent] = useState(false);
  const recropCurrent = async () => {
    if (!currentUrl) return;
    setError(null);
    setLoadingCurrent(true);
    try {
      const res = await fetch(currentUrl);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      await handleFile(new File([blob], "hero.jpg", { type: blob.type || "image/jpeg" }));
    } catch (err) {
      console.error("[hero] recrop", err);
      setError(
        "Impossible de recharger la photo actuelle. Choisissez-la à nouveau depuis vos photos.",
      );
    } finally {
      setLoadingCurrent(false);
    }
  };
  const recropRequested = useRef(false);
  useEffect(() => {
    if (!open) {
      recropRequested.current = false;
      return;
    }
    if (startInCrop && currentUrl && !recropRequested.current) {
      recropRequested.current = true;
      void recropCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, startInCrop, currentUrl]);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedArea(pixels);
  }, []);

  // Une seule confirmation à la fois : un deuxième appui pendant la
  // vérification de connexion ne lance pas un second envoi concurrent.
  const confirming = useRef(false);
  const handleConfirm = async () => {
    if (!imageSrc || !croppedArea || !eventId || confirming.current) return;
    confirming.current = true;
    try {
      await confirmUpload(imageSrc, croppedArea, eventId);
    } finally {
      confirming.current = false;
    }
  };

  const confirmUpload = async (imageSrc: string, croppedArea: Area, eventId: string) => {
    setError(null);
    const alive = beginOp();
    let authMsg: string | null = null;
    try {
      // L'envoi est suivi dès la vérification de connexion (la sortie de
      // l'éditeur l'attend) ; l'enregistrement qui suit (`onUploaded`) attend
      // la file, il reste donc en dehors.
      const url = await track(
        (async () => {
          authMsg = await ensureAuthOrMessage();
          if (authMsg) throw new Error(authMsg);
          setStep("uploading");
          return uploadCropped(imageSrc, croppedArea, eventId, alive);
        })(),
      );
      // Abandonné pendant l'envoi : la photo n'est pas posée sur la page.
      if (!alive()) return;
      await onUploaded(url);
      reset();
      onOpenChange(false);
    } catch (err) {
      console.error("[hero upload]", err);
      setError(authMsg ?? friendlyUploadError(err));
      setStep("crop");
    }
  };

  const uploadCropped = async (
    imageSrc: string,
    croppedArea: Area,
    eventId: string,
    alive: () => boolean,
  ) => {
    // 1. Render cropped canvas (JPEG — universally supported on Android/iOS)
    const blob = await renderCroppedBlob(imageSrc, croppedArea, rotation);
    // 2. Compress (best-effort — fall back to original if it fails)
    let toUpload: Blob = blob;
    try {
      toUpload = await imageCompression(new File([blob], "hero.jpg", { type: "image/jpeg" }), {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 2000,
        useWebWorker: true,
        fileType: "image/jpeg",
      });
    } catch (compErr) {
      console.warn("[hero] compression failed, uploading original", compErr);
    }
    // 3. Upload
    const path = await photoPath(eventId, "hero");
    // Abandonné pendant la préparation : rien n'est envoyé.
    if (!alive()) throw new Error("Envoi abandonné");
    const { error: upErr } = await supabase.storage
      .from("wedding-photos")
      .upload(path, toUpload, { contentType: "image/jpeg", upsert: false });
    if (upErr) throw upErr;

    // 4. Signed URL (10 years)
    const { data: signed, error: sErr } = await supabase.storage
      .from("wedding-photos")
      .createSignedUrl(path, SIGNED_URL_EXPIRY);
    if (sErr || !signed?.signedUrl) throw sErr ?? new Error("URL introuvable");
    return signed.signedUrl;
  };

  const busy = loadingCurrent;

  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => step !== "uploading" && handleClose(o)}
      title={step === "crop" ? "Recadrer la photo" : "Photo principale"}
      hideAction={step !== "source"}
      footer={
        step === "crop" ? (
          <>
            <button type="button" onClick={reset} className={cn(v3Secondary, "flex-1")}>
              Annuler
            </button>
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={!croppedArea || !eventId}
              className={cn(v3Primary, "flex-[1.4]")}
            >
              Utiliser cette photo
            </button>
          </>
        ) : undefined
      }
    >
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void handleFile(f);
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void handleFile(f);
        }}
      />

      {step === "source" && (
        <div className="space-y-4 pb-1">
          <div className="flex items-center gap-4">
            <div className="relative h-[120px] w-[80px] shrink-0 overflow-hidden rounded-[16px] bg-v3-bg">
              {currentUrl ? (
                <img
                  src={currentUrl}
                  alt="Photo principale actuelle"
                  className="size-full object-cover"
                />
              ) : (
                <span className="grid size-full place-items-center border-[1.5px] border-dashed border-v3-hover text-v3-muted rounded-[16px]">
                  <ImageIcon className="size-6" strokeWidth={1.6} />
                </span>
              )}
              {busy && (
                <span className="absolute inset-0 grid place-items-center bg-white/70">
                  <Loader2 className="size-5 animate-spin" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <b className="block text-[15px] leading-tight">
                {currentUrl ? "Votre photo est en place" : "Aucune photo pour l'instant"}
              </b>
              <p className="mt-1 text-[13px] leading-snug font-medium text-v3-muted">
                Elle s'affiche en haut de votre page, au format portrait. Un visage bien éclairé
                rend le mieux.
              </p>
              {currentUrl && (
                <div className="mt-1.5 flex flex-wrap gap-x-4">
                  <button
                    type="button"
                    onClick={() => void recropCurrent()}
                    disabled={busy}
                    className="inline-flex h-10 items-center gap-1.5 text-[13.5px] font-bold text-v3-ink disabled:opacity-50"
                  >
                    <Crop className="size-4" />
                    Recadrer
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onRemove();
                      onOpenChange(false);
                    }}
                    className="inline-flex h-10 items-center gap-1.5 text-[13.5px] font-bold text-[#B3261E]"
                  >
                    <Trash2 className="size-4" />
                    Retirer
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={!eventId}
              className={cn(v3Primary, "flex-[1.4] px-3")}
            >
              <ImageIcon className="size-[18px]" />
              {currentUrl ? "Changer de photo" : "Choisir une photo"}
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              disabled={!eventId}
              className={cn(v3Secondary, "flex-1 px-3")}
            >
              <Camera className="size-[18px]" />
              Appareil
            </button>
          </div>

          {!eventId && (
            <p className="text-[12.5px] font-semibold text-[#9A6512]">
              Enregistrez d'abord votre page pour ajouter une photo.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-[14px] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] font-semibold text-[#B3261E]"
            >
              {error}
            </p>
          )}
        </div>
      )}

      {step === "crop" && imageSrc && (
        <div className="space-y-3 pb-1">
          <div
            className="relative mx-auto aspect-[2/3] overflow-hidden rounded-[18px] bg-v3-ink"
            style={{ height: "min(46dvh, 400px)" }}
          >
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={ASPECT}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              objectFit="cover"
            />
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="hero-zoom" className="shrink-0 text-[13px] font-bold">
              Zoom
            </label>
            <input
              id="hero-zoom"
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-11 min-w-0 flex-1 accent-v3-ink"
            />
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              aria-label="Pivoter d'un quart de tour"
              className="grid size-11 shrink-0 place-items-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white transition active:scale-95"
            >
              <RotateCw className="size-[18px]" />
            </button>
          </div>
          <p className="text-center text-[12.5px] font-medium text-v3-muted">
            Faites glisser la photo pour la placer dans le cadre.
          </p>

          {error && (
            <p
              role="alert"
              className="rounded-[14px] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] font-semibold text-[#B3261E]"
            >
              {error}
            </p>
          )}
        </div>
      )}

      {step === "uploading" && (
        <div className="flex items-center gap-3 py-8">
          <Loader2 className="size-6 animate-spin text-v3-muted" />
          <p className="text-[14px] font-bold">Envoi de la photo…</p>
        </div>
      )}
    </BottomSheet>
  );
}

/** Safe UUID that works even on browsers without crypto.randomUUID. */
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

/** Draw the cropped area at native resolution as JPEG blob. */
async function renderCroppedBlob(src: string, area: Area, rotation: number): Promise<Blob> {
  const image = await loadImage(src);
  const rad = (rotation * Math.PI) / 180;

  // Rotated bounding box
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const bBoxW = image.width * cos + image.height * sin;
  const bBoxH = image.width * sin + image.height * cos;

  const rotCanvas = document.createElement("canvas");
  rotCanvas.width = bBoxW;
  rotCanvas.height = bBoxH;
  const rotCtx = rotCanvas.getContext("2d");
  if (!rotCtx) throw new Error("Canvas indisponible");
  rotCtx.translate(bBoxW / 2, bBoxH / 2);
  rotCtx.rotate(rad);
  rotCtx.drawImage(image, -image.width / 2, -image.height / 2);

  const out = document.createElement("canvas");
  out.width = area.width;
  out.height = area.height;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  ctx.drawImage(rotCanvas, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);

  return new Promise((resolve, reject) => {
    out.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Export blob impossible"))),
      "image/jpeg",
      0.92,
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
