import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Eye, Loader2, Pencil, Share2, X, AlertCircle } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import { AutosaveProvider, useAutosaveContext } from "@/lib/autosave-context";
import { componentForTheme } from "@/components/invitation-templates";
import { TemplateRsvpForm } from "@/components/invitation-templates/rsvp-form";
import { PreviewEditor } from "@/components/editor/PreviewEditor";
import { ThemeRoot, useResolvedTheme } from "@/components/theme/ThemeRoot";
import { ParticleCanvas } from "@/components/particles/ParticleCanvas";
import type {
  ParticleColorMode,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";
import { cn } from "@/lib/utils";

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
      <div className="px-5 pt-4">
        <div className="h-8 w-40 animate-pulse rounded-pilule bg-v3-border" />
        <div className="mt-4 h-[520px] animate-pulse rounded-[30px] bg-v3-border" />
      </div>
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
  const router = useRouter();
  const { couple, ceremonies, eventId } = useWedding();
  const { status } = useAutosaveContext();
  const resolved = useResolvedTheme(couple);
  const [visitorView, setVisitorView] = useState(false);

  const mode: "preview" | "edit" = edit ? "edit" : "preview";
  const coupleTheme = { ...couple, accent: resolved.accent };
  const Template = componentForTheme(coupleTheme.theme);
  const title =
    couple.partner1Name && couple.partner2Name
      ? `${couple.partner1Name} & ${couple.partner2Name}`
      : couple.partner1Name || "Ma page";

  const setEdit = (on: boolean) => {
    navigate({ to: "/app/e/$id/page", params: { id }, search: on ? { edit: true } : {}, replace: true });
    // The layout reads the event from its own loader: refresh it after editing.
    if (!on) void router.invalidate();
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
          }}
          burstOnMount={coupleTheme.particleTriggerOpen ? 24 : 0}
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
    <div className={cn("px-3", mode === "edit" ? "pb-[200px]" : "pb-[120px]")}>
      {mode === "edit" ? (
        <div className="sticky top-0 z-30 -mx-3 bg-v3-bg px-5" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="flex h-16 items-center gap-3">
            <button
              type="button"
              onClick={() => setEdit(false)}
              className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
              aria-label="Quitter l'éditeur"
            >
              <X size={20} strokeWidth={1.8} />
            </button>
            <span className="min-w-0 flex-1 text-center">
              <b className="block truncate text-[15px]">{title}</b>
              <SaveStatus status={status} />
            </span>
            <button
              type="button"
              onClick={() => setEdit(false)}
              className="flex h-11 shrink-0 items-center rounded-pilule bg-v3-ink px-[18px] text-[14px] font-bold text-white"
            >
              Terminer
            </button>
          </div>
        </div>
      ) : (
        <div className="flex h-16 items-center gap-3 px-2">
          <h1 className="flex-1 text-[28px] font-bold tracking-tight">Ma page</h1>
          <span
            className={cn(
              "inline-flex h-[26px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold",
              couple.isPublished ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-v3-border text-v3-muted",
            )}
          >
            {couple.isPublished && <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />}
            {couple.isPublished ? "En ligne" : "Brouillon"}
          </span>
        </div>
      )}

      <div
        className="mt-1 overflow-hidden rounded-[30px]"
        style={{ boxShadow: "0 0 0 1px #EEE8E3, 0 20px 40px rgba(22,17,15,.08)" }}
      >
        <ThemeRoot
          couple={couple}
          className={cn(mode === "edit" && "[&_[data-editable]]:preview-editable")}
        >
          {invitation}
        </ThemeRoot>
      </div>

      {mode === "edit" ? (
        <PreviewEditor mode="edit" initialSheet={sheet} hideSaveIndicator />
      ) : (
        <div
          className="fixed z-30 flex items-center gap-1.5 rounded-pilule border border-v3-border bg-white p-1.5"
          style={{
            left: 16,
            right: 16,
            bottom: "calc(max(22px, env(safe-area-inset-bottom)) + 76px)",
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
              to="/publish"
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

function SaveStatus({ status }: { status: ReturnType<typeof useAutosaveContext>["status"] }) {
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
      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-framboise-700">
        <AlertCircle size={12} />
        Échec de l'enregistrement
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1F8A55]">
      <Check size={12} strokeWidth={3} />
      Enregistré
    </span>
  );
}
