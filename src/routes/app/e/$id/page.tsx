import { isWizardFamily } from "@/components/onboarding/wizard-ui";
import { trackEvent } from "@/lib/analytics";
import { eventName, hostName } from "@/lib/event-family";
import { createFileRoute, Link, useBlocker, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Eye,
  ImageIcon,
  Loader2,
  Pencil,
  Share2,
  X,
  AlertCircle,
} from "lucide-react";
import { useWedding, type Couple } from "@/lib/wedding-store";
import { AutosaveProvider, useAutosaveContext } from "@/lib/autosave-context";
import { TemplatePending, useTemplate } from "@/components/invitation-templates/use-template";
import { toast } from "sonner";
import { takeCreationSaved } from "@/lib/creation-saved";
import { useCalmValue } from "@/hooks/use-calm-value";
import { usePreviewPause } from "@/hooks/use-preview-pause";
import { V2GuestbookForm } from "@/components/invitation-templates/v2/guestbook-form";
import { findHeroPhoto, inferTarget, TITLE_SELECTOR } from "@/components/editor/preview-target";
import { themeCapabilities } from "@/lib/theme-capabilities";
import { isV2Theme } from "@/lib/themes-v2";
import { TemplateRsvpForm } from "@/components/invitation-templates/rsvp-form";
import {
  newEditorMemory,
  PreviewEditor,
  warnOpenDraft,
  type EditorRequest,
} from "@/components/editor/PreviewEditor";
import { ThemeRoot, useResolvedTheme } from "@/components/theme/ThemeRoot";
import { ParticleCanvas } from "@/components/particles/ParticleCanvas";
import type {
  ParticleColorMode,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";
import { cn } from "@/lib/utils";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useEditorEvent } from "@/lib/event-editor-context";
import { buildPageModel, pageLocation, type OfferView } from "@/lib/page-model";
import { premiumItemsInUse } from "@/lib/offers";
import { triesPremiumOpening } from "@/components/public/opening/config";
import { OfferPreviewBar } from "@/components/editor/OfferPreviewBar";
import { LegacyEditorNotice } from "@/components/legacy/LegacyEditorNotice";
import { PageSummary } from "@/components/editor/PageSummary";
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
        <div
          className="flex h-16 items-center gap-3 px-5"
          style={{ marginTop: "env(safe-area-inset-top)" }}
        >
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
    <AutosaveProvider key={id} eventId={id}>
      <PageEditor />
    </AutosaveProvider>
  );
}

function PageEditor() {
  const { id } = Route.useParams();
  const { edit, sheet } = Route.useSearch();
  const navigate = useNavigate();
  const { reload, event, themes, standardView, openings } = useEditorEvent();
  const { couple, ceremonies, eventId } = useWedding();
  const {
    status,
    flush,
    retry,
    hasUnsaved,
    discard,
    resume,
    lastFailure,
    acknowledgeFailure,
    keptOnDevice,
  } = useAutosaveContext();
  const [visitorView, setVisitorView] = useState(false);
  const fromCreation = useRef(false);
  // Arrivée depuis la création sans compte : l'invitation est bien là.
  useEffect(() => {
    const saved = takeCreationSaved();
    if (!saved) return;
    fromCreation.current = true;
    if (saved === "theme") {
      toast.info(
        "Votre invitation est enregistrée. Le thème choisi n'est plus proposé : un autre l'a remplacé, changez-le dans Style.",
        { duration: 10_000 },
      );
      return;
    }
    toast.success("Votre invitation est enregistrée. Ajoutez vos photos pour la rendre unique.");
  }, []);
  // Aperçu plein écran : la page telle qu'elle sera publiée en Standard ou en
  // Premium, avec le même calcul que le serveur (voir `page-model`).
  const offer = useMemo<OfferView>(() => {
    const premium = new Set(standardView.premiumThemes);
    return {
      tier: event.tier,
      isPremiumTheme: (t) => premium.has(t),
      fallbackTheme: standardView.fallbackTheme,
    };
  }, [event.tier, standardView]);
  const premiumInUse = useMemo(
    () =>
      premiumItemsInUse({ ...couple, family: event.family }, offer.isPremiumTheme, {
        storySteps: couple.storySteps?.length ?? 0,
        premiumOpening: triesPremiumOpening(couple, event.kind, {
          rules: openings,
          tier: event.tier,
        }),
      }),
    [couple, offer, openings, event.family, event.kind, event.tier],
  );
  // La barre de comparaison ne sert que s'il y a une différence à montrer ; la
  // vue Standard, elle, est toujours calculée comme le serveur la publiera.
  const canCompare = event.tier !== "premium" && premiumInUse.length > 0;
  const [offerView, setOfferView] = useState<"standard" | "premium">(
    event.tier === "standard" ? "standard" : "premium",
  );
  const showStandard = visitorView && event.tier !== "premium" && offerView === "standard";
  // L'aperçu suit la frappe sans se redessiner à chaque lettre.
  const latest = useMemo(() => ({ couple, ceremonies }), [couple, ceremonies]);
  const page = useCalmValue(latest);
  const wanted = useMemo(
    () => buildPageModel(page.couple, page.ceremonies, showStandard ? { offer } : {}),
    [page, showStandard, offer],
  );
  // Nouveau modèle choisi : la page garde l'ancien, avec ses couleurs, tant que
  // le nouveau n'est pas téléchargé.
  const template = useTemplate(wanted.couple.theme);
  const { Template } = template;
  const lastModel = useRef(wanted);
  if (template.shown === wanted.couple.theme) lastModel.current = wanted;
  const model = lastModel.current;
  const resolved = useResolvedTheme(model.couple);
  const [request, setRequest] = useState<EditorRequest | null>(null);
  const memory = useRef(newEditorMemory());
  // Sur ordinateur, l'en-tête reste cliquable pendant un réglage : celui qui
  // attend « Enregistrer » n'est pas quitté par mégarde.
  const drafts = useRef(0);
  const unlessDraft = (go: () => void) => () => (drafts.current > 0 ? warnOpenDraft() : go());
  const [leaving, setLeaving] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const mode: "preview" | "edit" = edit ? "edit" : "preview";
  const paused = usePreviewPause(previewRef, mode === "edit", model);
  const title = eventName(event.kind, couple.partner1Name, couple.partner2Name) || "Ma page";

  // Toute sortie de l'éditeur (Terminer, menu, retour du navigateur) attend
  // que les changements soient partis. Si l'envoi échoue, on demande.
  const blocker = useBlocker({
    shouldBlockFn: async () => {
      if (!hasUnsaved()) return false;
      setLeaving(true);
      const ok = await flush();
      setLeaving(false);
      return !ok;
    },
    // La fermeture de l'onglet est déjà surveillée par l'enregistrement.
    enableBeforeUnload: false,
    withResolver: true,
  });
  const [retrying, setRetrying] = useState(false);
  const retryThenLeave = async () => {
    setRetrying(true);
    const ok = await flush();
    setRetrying(false);
    if (ok) blocker.proceed?.();
  };

  const opened = useRef(false);
  useEffect(() => {
    if (mode !== "edit" || opened.current) return;
    opened.current = true;
    trackEvent("invitation_editor_opened", {
      event_type: isWizardFamily(event.family) ? event.family : undefined,
      ...(fromCreation.current ? { flow_version: "invitation_first", step: "creation" } : {}),
    });
  }, [mode, event.family]);

  const setEdit = (on: boolean) => {
    void navigate({
      to: "/app/e/$id/page",
      params: { id },
      search: on ? { edit: true } : {},
      replace: true,
    });
  };

  // Sortie de l'éditeur réussie : le gabarit et les écrans en cache lisent
  // l'événement, on les rafraîchit.
  const wasEditing = useRef(mode === "edit");
  // Sortie par « Quitter sans enregistrer », ou hors connexion : pas de
  // rechargement, qui échouerait et remplacerait l'aperçu par une erreur.
  const skipReload = useRef(false);
  useEffect(() => {
    if (wasEditing.current && mode === "preview") {
      if (!skipReload.current && navigator.onLine !== false) reload();
      skipReload.current = false;
    }
    // De retour dans l'éditeur après un abandon : l'enregistrement reprend.
    if (mode === "edit") resume();
    wasEditing.current = mode === "edit";
  }, [mode, reload, resume]);

  // Sortie directe vers une autre page (le programme, par exemple) : les écrans
  // en cache y sont rafraîchis aussi.
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  useEffect(
    () => () => {
      if (wasEditing.current && !skipReload.current && navigator.onLine !== false) {
        reloadRef.current();
      }
    },
    [],
  );

  const ask = useCallback(
    (target: string) => setRequest((r) => ({ target, n: (r?.n ?? 0) + 1 })),
    [],
  );

  // Colonne « Votre invitation » : en lecture, une ligne passe en édition.
  const openFromSummary = (target: string) => {
    if (mode === "edit") {
      ask(target);
      return;
    }
    memory.current.link = null;
    void navigate({
      to: "/app/e/$id/page",
      params: { id },
      search: { edit: true, sheet: target },
      replace: true,
    });
  };

  // En mode édition, toucher l'aperçu ouvre le bon réglage au lieu de suivre
  // les liens ou de remplir le formulaire de réponse.
  const onPreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "edit") return;
    e.preventDefault();
    e.stopPropagation();
    const root = previewRef.current;
    if (!root) return;
    const hit = inferTarget(e.target as HTMLElement, root, model.couple, {
      venue: pageLocation(model.couple, model.ceremonies).venue,
      captionEditable: themeCapabilities(model.couple.theme).caption,
      point: { x: e.clientX, y: e.clientY },
    });
    if (!hit) {
      ask("none");
      return;
    }
    flash(hit.el);
    ask(hit.target);
  };

  // Le même élément tant que la page n'a pas changé : React n'y retouche pas
  // quand seul l'éditeur autour a bougé.
  const invitation = useMemo(() => {
    const coupleTheme = { ...model.couple, accent: resolved.accent };
    const owners = hostName(event.kind, coupleTheme.partner1Name, coupleTheme.partner2Name);
    // Le livre d'or et le formulaire de réponse de l'aperçu n'envoient rien :
    // l'organisateur les essaie sans créer de message ni de réponse.
    const guestbookSlot = coupleTheme.hasGuestbook ? (
      <V2GuestbookForm eventId={id} owners={owners} theme={coupleTheme.theme} preview />
    ) : null;
    const rsvpForm = (
      <TemplateRsvpForm
        theme={coupleTheme.theme}
        ceremonies={model.ceremonies}
        owners={owners}
        eventPhoto={coupleTheme.heroImageUrl || undefined}
      />
    );
    // Réponses en ligne désactivées : les invités n'ont pas de formulaire.
    const rsvpSlot = !model.couple.rsvpEnabled ? null : isV2Theme(coupleTheme.theme) ? (
      rsvpForm
    ) : (
      <div data-editable="rsvp">{rsvpForm}</div>
    );

    return Template ? (
      <Template
        couple={coupleTheme}
        ceremonies={model.ceremonies}
        rsvpSlot={rsvpSlot}
        guestbookSlot={guestbookSlot}
      />
    ) : null;
  }, [Template, model, resolved, event.kind, id]);
  // À part : les figer pendant une saisie ne redessine pas le modèle.
  const particles = useMemo(() => {
    const c = model.couple;
    return c.particleEffectSlug ? (
      <ParticleCanvas
        config={{
          slug: c.particleEffectSlug as ParticleSlug,
          intensity: (c.particleIntensity ?? "normal") as ParticleIntensity,
          speed: c.particleSpeed ?? 1,
          size: (c.particleSize ?? "normal") as ParticleSize,
          colorMode: (c.particleColorMode ?? "auto") as ParticleColorMode,
          accentColor: resolved.accent,
          ornamentColor: resolved.ornament,
        }}
        key={c.particleEffectSlug}
        burstOnMount={c.particleTriggerOpen || mode === "edit" ? 24 : 0}
        loop={!!c.particleTriggerLoop}
        paused={paused}
      />
    ) : null;
  }, [model, resolved, mode, paused]);
  const pending =
    template.shown === wanted.couple.theme && Template ? null : (
      <TemplateNotice first={!Template} failed={template.failed} onRetry={template.retry} />
    );

  if (visitorView) {
    return (
      <ThemeRoot couple={model.couple} className="fixed inset-0 z-[60] overflow-y-auto">
        {pending}
        {invitation}
        {particles}
        {canCompare && (
          <OfferPreviewBar
            view={offerView}
            onChange={setOfferView}
            hidden={premiumInUse}
            themeSwap={
              showStandard && model.couple.theme !== couple.theme
                ? (themes.find((t) => t.id === model.couple.theme)?.name ?? null)
                : null
            }
          />
        )}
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
        "px-3 lg:px-0 lg:pb-12 xl:pr-[288px]",
        mode === "edit"
          ? "pb-[calc(var(--editor-dock-h,200px)+24px)] lg:pl-[var(--editor-panel-w)] lg:[--editor-panel-w:372px] xl:[--editor-panel-w:408px]"
          : "pb-[120px]",
      )}
    >
      {mode === "edit" ? (
        <div
          className="sticky top-0 z-30 -mx-3 bg-v3-bg px-5 lg:mx-0 lg:ml-[calc(-1*var(--editor-panel-w))] xl:-mr-[288px] lg:border-b lg:border-v3-border lg:bg-white"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="flex h-16 items-center gap-3 lg:h-[63px]">
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[15px]">{title}</b>
              <SaveStatus status={status} kept={keptOnDevice()} onRetry={retry} />
            </span>
            <button
              type="button"
              onClick={unlessDraft(() => setVisitorView(true))}
              className={cn(headerButton, "hidden lg:flex")}
            >
              <Eye size={17} strokeWidth={1.9} />
              Aperçu
            </button>
            <button
              type="button"
              onClick={unlessDraft(() => setEdit(false))}
              disabled={leaving}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-pilule bg-v3-ink px-[18px] text-[14px] font-bold text-white transition active:scale-[0.97] lg:border lg:border-v3-border-soft lg:bg-white lg:text-v3-ink lg:hover:bg-v3-bg"
            >
              {leaving && <Loader2 size={15} className="animate-spin" />}
              Terminer
            </button>
            <PageAction
              id={id}
              published={!!couple.isPublished}
              onClick={(e) => {
                if (drafts.current === 0) return;
                e.preventDefault();
                warnOpenDraft();
              }}
              className="hidden px-5 lg:flex"
            />
          </div>
        </div>
      ) : (
        <div
          className="sticky top-0 z-30 -mx-3 flex h-16 items-center gap-3 bg-v3-bg px-5 lg:mx-0 lg:px-8 xl:-mr-[288px] xl:border-b xl:border-v3-border xl:px-10"
          style={{ paddingTop: "env(safe-area-inset-top)", boxSizing: "content-box" }}
        >
          <Link
            to="/app/e/$id/accueil"
            params={{ id }}
            aria-label="Quitter Ma page"
            className="side-hides grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
          >
            <ArrowLeft size={20} strokeWidth={1.9} />
          </Link>
          <h1 className="min-w-0 flex-1 truncate text-[22px] font-bold tracking-tight lg:flex-none lg:text-[26px]">
            Ma page
          </h1>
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
          <div className="ml-auto hidden items-center gap-2.5 lg:flex">
            <button type="button" onClick={() => setVisitorView(true)} className={headerButton}>
              <Eye size={17} strokeWidth={1.9} />
              Aperçu
            </button>
            <button type="button" onClick={() => setEdit(true)} className={headerButton}>
              <Pencil size={16} strokeWidth={1.9} />
              Modifier
            </button>
            <PageAction id={id} published={!!couple.isPublished} className="px-5" />
          </div>
        </div>
      )}

      <LegacyEditorNotice eventId={id} />

      {/* Les modèles V2 se dessinent comme sur un téléphone ; les anciens gardent
          la largeur que l'aperçu avait déjà. */}
      <div
        className={cn(
          "relative mt-1 lg:mx-auto lg:mt-6",
          isV2Theme(model.couple.theme) ? "lg:max-w-[390px]" : "lg:max-w-xl",
        )}
      >
        {pending}
        <div
          ref={previewRef}
          onClickCapture={onPreviewClick}
          onMouseDownCapture={(e) => {
            // Pas de clavier ni de focus sur le formulaire de l'aperçu.
            if (mode === "edit" && (e.target as HTMLElement).closest("input, textarea, select")) {
              e.preventDefault();
            }
          }}
          // En édition, les particules de la page ne passent pas devant les réglages.
          className={cn("overflow-hidden rounded-[30px]", mode === "edit" && "lg:isolate")}
          style={{ boxShadow: "0 0 0 1px #EEE8E3, 0 20px 40px rgba(22,17,15,.08)" }}
        >
          <ThemeRoot
            couple={model.couple}
            className={cn(mode === "edit" && "[&_[data-editable]]:preview-editable")}
          >
            {invitation}
            {particles}
          </ThemeRoot>
        </div>
        {mode === "edit" && <PreviewHints rootRef={previewRef} couple={couple} onAsk={ask} />}
      </div>

      {blocker.status === "blocked" && (
        <UnsavedDialog
          kind={lastFailure() === "operation" ? "operation" : "patches"}
          retrying={retrying}
          onRetry={() => void retryThenLeave()}
          onStay={() => {
            // L'échec d'une action a été vu : la prochaine sortie ne le redemande pas.
            if (lastFailure() === "operation") acknowledgeFailure();
            blocker.reset?.();
          }}
          onLeave={() => {
            // L'aperçu revient à la version enregistrée, sans attendre le réseau.
            discard();
            skipReload.current = true;
            blocker.proceed?.();
          }}
        />
      )}

      {mode === "edit" ? (
        <PreviewEditor
          mode="edit"
          initialSheet={sheet}
          hideSaveIndicator
          request={request}
          memory={memory}
          drafts={drafts}
        />
      ) : (
        <div
          className="fixed z-30 flex items-center gap-1.5 rounded-pilule border border-v3-border bg-white p-1.5 lg:hidden"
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
          <PageAction id={id} published={!!couple.isPublished} className="flex-1" />
        </div>
      )}

      {/* En dernier : au clavier, on passe des réglages de gauche à ce panneau de droite. */}
      <PageSummary
        couple={couple}
        ceremonies={ceremonies}
        family={event.kind}
        themeName={themes.find((t) => t.id === couple.theme)?.name ?? null}
        openings={{ rules: openings, tier: event.tier }}
        trial={event.tier === "premium" ? [] : premiumInUse}
        editing={mode === "edit"}
        onOpen={openFromSummary}
      />
    </div>
  );
}

const headerButton =
  "flex h-11 shrink-0 items-center justify-center gap-2 rounded-pilule border border-v3-border-soft bg-white px-5 text-[14px] font-bold transition hover:bg-v3-bg active:scale-[0.98]";

/** Le bouton principal de la page : la publier, puis la partager. */
function PageAction({
  id,
  published,
  className,
  onClick,
}: {
  id: string;
  published: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const cls = cn(
    "flex h-11 items-center justify-center gap-2 rounded-pilule bg-framboise-500 text-[14px] font-bold text-white",
    className,
  );
  return published ? (
    <Link to="/app/e/$id/partage" params={{ id }} onClick={onClick} className={cls}>
      <Share2 size={16} strokeWidth={1.9} />
      Partager
    </Link>
  ) : (
    <Link
      to="/app/e/$id/offre"
      params={{ id }}
      search={{ intent: "publish", from: `/app/e/${id}/page` }}
      onClick={onClick}
      className={cls}
    >
      Publier
    </Link>
  );
}

/**
 * Sortie demandée alors que des changements n'ont pas pu partir. Une vraie
 * fenêtre modale (focus et clics gérés), utilisable même si un panneau de
 * réglage est encore ouvert.
 */
function UnsavedDialog({
  kind,
  retrying,
  onRetry,
  onStay,
  onLeave,
}: {
  /** « operation » : une photo ou un changement d'ordre n'a pas abouti, à refaire à la main. */
  kind: "patches" | "operation";
  retrying: boolean;
  onRetry: () => void;
  onStay: () => void;
  onLeave: () => void;
}) {
  return (
    <AlertDialog open onOpenChange={(o) => !o && !retrying && onStay()}>
      <AlertDialogContent className="z-[90] w-[calc(100%-32px)] max-w-[400px] rounded-[24px] p-5">
        <AlertDialogTitle className="text-[17px] leading-tight">
          {kind === "operation" ? "Une action n'a pas abouti" : "Modifications non enregistrées"}
        </AlertDialogTitle>
        <AlertDialogDescription className="text-[14px] leading-relaxed text-v3-muted">
          {kind === "operation"
            ? "Une photo, la date, une étape du programme ou un changement d'ordre n'a pas pu être enregistré. Restez dans l'éditeur pour le refaire, ou quittez sans."
            : "Vos dernières modifications n'ont pas pu être enregistrées. Vérifiez votre connexion, puis réessayez. Si vous quittez maintenant, elles seront perdues."}
        </AlertDialogDescription>
        <div>
          {kind === "patches" && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-pilule bg-framboise-500 text-[14px] font-bold text-white transition active:scale-[0.98] disabled:opacity-70"
            >
              {retrying && <Loader2 size={15} className="animate-spin" />}
              Réessayer
            </button>
          )}
          {/* Le bouton « Annuler » de la fenêtre : il reçoit le focus à l'ouverture. */}
          <AlertDialogPrimitive.Cancel asChild>
            <button
              type="button"
              onClick={onStay}
              disabled={retrying}
              className={cn(
                "flex h-11 w-full items-center justify-center rounded-pilule text-[14px] font-bold disabled:opacity-60",
                kind === "operation"
                  ? "bg-framboise-500 text-white"
                  : "mt-2 border border-v3-border",
              )}
            >
              Rester dans l'éditeur
            </button>
          </AlertDialogPrimitive.Cancel>
          <button
            type="button"
            onClick={onLeave}
            disabled={retrying}
            className="mt-1 flex h-11 w-full items-center justify-center text-[13.5px] font-semibold text-v3-muted underline underline-offset-4 disabled:opacity-60"
          >
            {kind === "operation" ? "Quitter sans la refaire" : "Quitter sans enregistrer"}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Le modèle choisi se télécharge, ou n'a pas pu arriver ; l'ancien reste affiché dessous. */
function TemplateNotice({
  first,
  failed,
  onRetry,
}: {
  /** Aucun modèle affiché : la page vient de s'ouvrir. */
  first: boolean;
  failed: boolean;
  onRetry: () => void;
}) {
  if (first) return <TemplatePending failed={failed} onRetry={onRetry} />;
  return (
    <div className="pointer-events-none sticky top-20 z-20 h-0 text-center" role="status">
      <span className="pointer-events-auto mt-4 inline-flex min-h-11 items-center gap-2 rounded-pilule bg-v3-ink/85 px-4 font-site text-[13px] font-bold text-white backdrop-blur">
        {failed ? (
          <>
            Ce modèle n'a pas pu s'afficher.
            <button type="button" onClick={onRetry} className="h-11 underline underline-offset-4">
              Réessayer
            </button>
          </>
        ) : (
          <>
            <Loader2 size={15} className="animate-spin" />
            Chargement du modèle
          </>
        )}
      </span>
    </div>
  );
}

function SaveStatus({
  status,
  kept,
  onRetry,
}: {
  /** Ce qui n'est pas enregistré est gardé sur l'appareil. */
  kept: boolean;
  status: ReturnType<typeof useAutosaveContext>["status"];
  onRetry: () => void;
}) {
  if (status === "saving" || status === "pending") {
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
        className="-my-3 inline-flex h-11 items-center gap-1 text-[12px] font-semibold text-framboise-700 underline-offset-2 hover:underline"
      >
        <AlertCircle size={12} />
        {kept ? "Gardé sur cet appareil" : "Non enregistré"} · Réessayer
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
    const img = findHeroPhoto(root, couple.heroImageUrl);
    if (img) {
      const r = rel(img.getBoundingClientRect());
      photo = { top: Math.max(12, r.top + 12), left: Math.max(12, r.left + 12) };
    }

    let names: HintPos["names"] = null;
    const h1 = root.querySelector(TITLE_SELECTOR);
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
    "absolute z-10 inline-flex h-8 items-center before:absolute before:-inset-1.5 before:content-[''] gap-1.5 rounded-pilule bg-[rgba(22,17,15,.82)] px-3 font-site text-[12px] font-bold text-white backdrop-blur transition active:scale-95";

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
