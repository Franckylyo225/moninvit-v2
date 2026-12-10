import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Eye, ImageIcon, Loader2, Pencil, Share2, X, AlertCircle } from "lucide-react";
import { formatFrenchDate, useWedding, type Couple } from "@/lib/wedding-store";
import { AutosaveProvider, useAutosaveContext } from "@/lib/autosave-context";
import { componentForTheme } from "@/components/invitation-templates";
import { TemplateRsvpForm } from "@/components/invitation-templates/rsvp-form";
import { PreviewEditor, type EditorRequest } from "@/components/editor/PreviewEditor";
import { ThemeRoot, useResolvedTheme } from "@/components/theme/ThemeRoot";
import { ParticleCanvas } from "@/components/particles/ParticleCanvas";
import type {
  ParticleColorMode,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";
import { cn } from "@/lib/utils";
import { useEditorEvent } from "@/lib/event-editor-context";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";

export const Route = createFileRoute("/app/e/$id/page")({
  validateSearch: (search: Record<string, unknown>): { edit?: true; sheet?: string } => ({
    edit: search.edit === true || search.edit === "true" || search.edit === 1 ? true : undefined,
    sheet: typeof search.sheet === "string" ? search.sheet : undefined,
  }),
  head: () => ({ meta: [{ title: "Ma page — MonInvit" }, { name: "robots", content: "noindex" }] }),
  component: MaPage,
});

function MaPage() {
  const { id } = Route.useParams();
  const { eventId, loading, switchActiveWedding } = useWedding();

  // The editor writes through the wedding store, which edits its active event.
  useEffect(() => {
    if (!loading && eventId !== id) void switchActiveWedding(id);
  }, [loading, eventId, id, switchActiveWedding]);

  if (eventId !== id) {
    return (
      <SkeletonRegion>
        <div className="flex h-16 items-center gap-3 px-5" style={{ marginTop: "env(safe-area-inset-top)" }}>
          <Bone className="size-11 shrink-0 rounded-pilule" />
          <Bone className="h-5 w-28" />
          <Bone className="ml-auto h-[26px] w-20 rounded-pilule" />
        </div>
        <div className="px-5">
          <Bone className="h-[min(560px,68dvh)] rounded-[30px]" />
        </div>
      </SkeletonRegion>
    );
  }

  return (
    <AutosaveProvider>
      <PageEditor />
    </AutosaveProvider>
  );
}

function PageEditor() {
  const { id } = Route.useParams();
  const { edit, sheet } = Route.useSearch();
  const navigate = useNavigate();
  const { reload } = useEditorEvent();
  const { couple, ceremonies, eventId } = useWedding();
  const { status, flush, retry } = useAutosaveContext();
  const resolved = useResolvedTheme(couple);
  const [visitorView, setVisitorView] = useState(false);
  const [request, setRequest] = useState<EditorRequest | null>(null);
  const [leaving, setLeaving] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const mode: "preview" | "edit" = edit ? "edit" : "preview";
  const coupleTheme = { ...couple, accent: resolved.accent };
  const Template = componentForTheme(coupleTheme.theme);
  const title =
    couple.partner1Name && couple.partner2Name
      ? `${couple.partner1Name} & ${couple.partner2Name}`
      : couple.partner1Name || "Ma page";

  const setEdit = async (on: boolean) => {
    if (!on) {
      // Rien ne doit rester en attente quand on quitte l'éditeur.
      setLeaving(true);
      await flush();
      setLeaving(false);
    }
    navigate({
      to: "/app/e/$id/page",
      params: { id },
      search: on ? { edit: true } : {},
      replace: true,
    });
    // Le gabarit et les écrans en cache lisent l'événement : on les rafraîchit.
    if (!on) reload();
  };

  const ask = useCallback(
    (target: string) => setRequest((r) => ({ target, n: (r?.n ?? 0) + 1 })),
    [],
  );

  // En mode édition, toucher l'aperçu ouvre le bon réglage au lieu de suivre
  // les liens ou de remplir le formulaire de réponse.
  const onPreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "edit") return;
    e.preventDefault();
    e.stopPropagation();
    const root = previewRef.current;
    if (!root) return;
    const hit = inferTarget(e.target as HTMLElement, root, couple);
    if (!hit) {
      ask("none");
      return;
    }
    flash(hit.el);
    ask(hit.target);
  };

  const invitation = (
    <>
      <Template
        couple={coupleTheme}
        ceremonies={ceremonies}
        rsvpSlot={
          <TemplateRsvpForm
            theme={coupleTheme.theme}
            eventId={coupleTheme.isPublished && eventId ? eventId : undefined}
            ceremonies={ceremonies}
          />
        }
      />
      {coupleTheme.particleEffectSlug ? (
        <ParticleCanvas
          config={{
            slug: coupleTheme.particleEffectSlug as ParticleSlug,
            intensity: (coupleTheme.particleIntensity ?? "normal") as ParticleIntensity,
            speed: coupleTheme.particleSpeed ?? 1,
            size: (coupleTheme.particleSize ?? "normal") as ParticleSize,
            colorMode: (coupleTheme.particleColorMode ?? "auto") as ParticleColorMode,
            accentColor: resolved.accent,
            ornamentColor: resolved.ornament,
          }}
          key={coupleTheme.particleEffectSlug}
          burstOnMount={coupleTheme.particleTriggerOpen || mode === "edit" ? 24 : 0}
          loop={!!coupleTheme.particleTriggerLoop}
        />
      ) : null}
    </>
  );

  if (visitorView) {
    return (
      <ThemeRoot couple={couple} className="fixed inset-0 z-[60] overflow-y-auto">
        {invitation}
        <button
          type="button"
          onClick={() => setVisitorView(false)}
          aria-label="Fermer l'aperçu"
          className="fixed right-4 z-[70] inline-flex h-11 items-center gap-1.5 rounded-pilule bg-v3-ink/85 px-4 font-site text-[13px] font-bold text-white backdrop-blur"
          style={{ top: "max(1rem, env(safe-area-inset-top))" }}
        >
          <X size={16} strokeWidth={2.2} />
          Fermer
        </button>
      </ThemeRoot>
    );
  }

  return (
    <div
      className={cn(
        "px-3",
        mode === "edit" ? "pb-[calc(var(--editor-dock-h,200px)+24px)]" : "pb-[120px]",
      )}
    >
      {mode === "edit" ? (
        <div
          className="sticky top-0 z-30 -mx-3 bg-v3-bg px-5"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="flex h-16 items-center gap-3">
            <button
              type="button"
              onClick={() => void setEdit(false)}
              disabled={leaving}
              className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
              aria-label="Quitter l'éditeur"
            >
              <X size={20} strokeWidth={1.8} />
            </button>
            <span className="min-w-0 flex-1 text-center">
              <b className="block truncate text-[15px]">{title}</b>
              <SaveStatus status={status} onRetry={retry} />
            </span>
            <button
              type="button"
              onClick={() => void setEdit(false)}
              disabled={leaving}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-pilule bg-v3-ink px-[18px] text-[14px] font-bold text-white transition active:scale-[0.97]"
            >
              {leaving && <Loader2 size={15} className="animate-spin" />}
              Terminer
            </button>
          </div>
        </div>
      ) : (
        <div
          className="sticky top-0 z-30 -mx-3 flex h-16 items-center gap-3 bg-v3-bg px-5"
          style={{ paddingTop: "env(safe-area-inset-top)", boxSizing: "content-box" }}
        >
          <Link
            to="/app/e/$id/accueil"
            params={{ id }}
            aria-label="Quitter Ma page"
            className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
          >
            <ArrowLeft size={20} strokeWidth={1.9} />
          </Link>
          <h1 className="min-w-0 flex-1 truncate text-[22px] font-bold tracking-tight">Ma page</h1>
          <span
            className={cn(
              "inline-flex h-[26px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold",
              couple.isPublished ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-v3-border text-v3-muted",
            )}
          >
            {couple.isPublished && (
              <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />
            )}
            {couple.isPublished ? "En ligne" : "Brouillon"}
          </span>
        </div>
      )}

      <div className="relative mt-1">
        <div
          ref={previewRef}
          onClickCapture={onPreviewClick}
          onMouseDownCapture={(e) => {
            // Pas de clavier ni de focus sur le formulaire de l'aperçu.
            if (mode === "edit" && (e.target as HTMLElement).closest("input, textarea, select")) {
              e.preventDefault();
            }
          }}
          className="overflow-hidden rounded-[30px]"
          style={{ boxShadow: "0 0 0 1px #EEE8E3, 0 20px 40px rgba(22,17,15,.08)" }}
        >
          <ThemeRoot
            couple={couple}
            className={cn(mode === "edit" && "[&_[data-editable]]:preview-editable")}
          >
            {invitation}
          </ThemeRoot>
        </div>
        {mode === "edit" && <PreviewHints rootRef={previewRef} couple={couple} onAsk={ask} />}
      </div>

      {mode === "edit" ? (
        <PreviewEditor mode="edit" initialSheet={sheet} hideSaveIndicator request={request} />
      ) : (
        <div
          className="fixed z-30 flex items-center gap-1.5 rounded-pilule border border-v3-border bg-white p-1.5"
          style={{
            left: 16,
            right: 16,
            bottom: "max(22px, env(safe-area-inset-bottom))",
            maxWidth: 480,
            marginInline: "auto",
            boxShadow: "0 14px 34px rgba(22,17,15,.14)",
          }}
        >
          <button
            type="button"
            onClick={() => setVisitorView(true)}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-pilule text-[14px] font-bold"
          >
            <Eye size={17} strokeWidth={1.9} />
            Aperçu
          </button>
          <button
            type="button"
            onClick={() => setEdit(true)}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-pilule bg-v3-ink text-[14px] font-bold text-white"
          >
            <Pencil size={16} strokeWidth={1.9} />
            Modifier
          </button>
          {couple.isPublished ? (
            <Link
              to="/app/e/$id/partage"
              params={{ id }}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-pilule bg-framboise-500 text-[14px] font-bold text-white"
            >
              <Share2 size={16} strokeWidth={1.9} />
              Partager
            </Link>
          ) : (
            <Link
              to="/app/e/$id/offre"
              params={{ id }}
              search={{ intent: "publish", from: `/app/e/${id}/page` }}
              className="flex h-11 flex-1 items-center justify-center rounded-pilule bg-framboise-500 text-[14px] font-bold text-white"
            >
              Publier
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function SaveStatus({
  status,
  onRetry,
}: {
  status: ReturnType<typeof useAutosaveContext>["status"];
  onRetry: () => void;
}) {
  if (status === "saving") {
    return (
      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-v3-muted">
        <Loader2 size={12} className="animate-spin" />
        Enregistrement
      </span>
    );
  }
  if (status === "error") {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="-my-2 inline-flex h-8 items-center gap-1 text-[12px] font-semibold text-framboise-700 underline-offset-2 hover:underline"
      >
        <AlertCircle size={12} />
        Non enregistré · Réessayer
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1F8A55]">
      <Check size={12} strokeWidth={3} />
      Enregistré
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * Toucher pour modifier
 * ------------------------------------------------------------------------- */

const norm = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Devine ce que l'utilisateur a touché dans l'aperçu. Les sections portent un
 * `data-editable` ; l'en-tête des modèles n'en a pas, on le reconnaît donc à
 * son contenu : la photo, la petite phrase, les prénoms, la date ou la ville.
 */
function inferTarget(
  target: HTMLElement,
  root: HTMLElement,
  couple: Couple,
): { target: string; el: HTMLElement } | null {
  const editable = target.closest<HTMLElement>("[data-editable]");
  if (editable && root.contains(editable)) {
    return { target: editable.dataset.editable ?? "", el: editable };
  }

  const hero = couple.heroImageUrl;
  if (hero) {
    const img = target.closest("img");
    if (img && img.src === hero) return { target: "hero", el: img };
    let el: HTMLElement | null = target;
    for (let depth = 0; el && el !== root && depth < 6; depth++, el = el.parentElement) {
      if (el.style.backgroundImage.includes(hero)) return { target: "hero", el };
    }
  }

  const text = norm(target.textContent);
  if (text && text.length <= 140) {
    const caption = norm(couple.caption);
    const p1 = norm(couple.partner1Name);
    const p2 = norm(couple.partner2Name);
    const city = norm(couple.city);
    const date = norm(couple.eventDate ? formatFrenchDate(couple.eventDate) : "");
    if (caption && text === caption) return { target: "caption", el: target };
    if (
      target.closest("h1") ||
      (p1 && text.includes(p1)) ||
      (p2 && text.includes(p2)) ||
      text === "&"
    ) {
      return { target: "names", el: target.closest<HTMLElement>("h1") ?? target };
    }
    if ((city && text === city) || (date && text.includes(date)))
      return { target: "date", el: target };
  }

  // Avant la première section : c'est l'en-tête. Une phrase courte au-dessus
  // des prénoms est la petite phrase ; le reste ouvre la photo principale.
  const firstSection = root.querySelector("[data-editable]");
  const beforeSections =
    !firstSection ||
    !!(target.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (beforeSections) {
    const h1 = root.querySelector("h1");
    const aboveNames =
      h1 && !!(target.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (aboveNames && text && text.length <= 40 && target.children.length === 0) {
      return { target: "caption", el: target };
    }
    return { target: "hero", el: target };
  }
  return null;
}

function flash(el: HTMLElement) {
  el.classList.remove("editor-flash");
  void el.offsetWidth;
  el.classList.add("editor-flash");
  window.setTimeout(() => el.classList.remove("editor-flash"), 800);
}

interface HintPos {
  photo: { top: number; left: number } | null;
  names: { top: number; left: number } | null;
}

/**
 * Pastilles V3-17 posées sur l'aperçu : « Changer la photo » sur la photo
 * principale, « Modifier » à côté des prénoms. Leur place est mesurée dans le
 * modèle réel, puisque chaque thème met en page son en-tête à sa façon.
 */
function PreviewHints({
  rootRef,
  couple,
  onAsk,
}: {
  rootRef: React.RefObject<HTMLDivElement | null>;
  couple: Couple;
  onAsk: (target: string) => void;
}) {
  const [pos, setPos] = useState<HintPos>({ photo: null, names: null });

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const base = root.getBoundingClientRect();
    const rel = (r: DOMRect) => ({
      top: r.top - base.top,
      left: r.left - base.left,
      right: r.right - base.left,
    });

    let photo: HintPos["photo"] = null;
    const hero = couple.heroImageUrl;
    const img = hero
      ? Array.from(root.querySelectorAll("img")).find(
          (i) => i.src === hero && i.getBoundingClientRect().width > 80,
        )
      : null;
    if (img) {
      const r = rel(img.getBoundingClientRect());
      photo = { top: Math.max(12, r.top + 12), left: Math.max(12, r.left + 12) };
    }

    let names: HintPos["names"] = null;
    const h1 = root.querySelector("h1");
    if (h1) {
      const r = rel(h1.getBoundingClientRect());
      names = {
        top: Math.max(12, r.top - 6),
        left: Math.min(base.width - 96, Math.max(12, r.right - 84)),
      };
    }
    setPos((prev) =>
      JSON.stringify(prev) === JSON.stringify({ photo, names }) ? prev : { photo, names },
    );
  }, [rootRef, couple.heroImageUrl]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    // Les images et polices arrivent après le premier rendu.
    const t1 = window.setTimeout(measure, 400);
    const t2 = window.setTimeout(measure, 1500);
    root.addEventListener("load", measure, true);
    return () => {
      ro.disconnect();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      root.removeEventListener("load", measure, true);
    };
  }, [rootRef, measure, couple.theme, couple.partner1Name, couple.partner2Name, couple.caption]);

  const pill =
    "absolute z-10 inline-flex h-8 items-center gap-1.5 rounded-pilule bg-[rgba(22,17,15,.82)] px-3 font-site text-[12px] font-bold text-white backdrop-blur transition active:scale-95";

  return (
    <>
      {pos.photo && (
        <button type="button" onClick={() => onAsk("hero")} className={pill} style={pos.photo}>
          <ImageIcon size={13} strokeWidth={2.2} />
          Changer la photo
        </button>
      )}
      {pos.names && (
        <button type="button" onClick={() => onAsk("names")} className={pill} style={pos.names}>
          <Pencil size={12} strokeWidth={2.2} />
          Modifier
        </button>
      )}
    </>
  );
}
