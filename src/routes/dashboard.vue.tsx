import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { X } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import { buildPageModel } from "@/lib/page-model";
import { useTemplate } from "@/components/invitation-templates/use-template";
import { TemplateRsvpForm } from "@/components/invitation-templates/rsvp-form";
import { ParticleCanvas, RsvpBurstOverlay } from "@/components/particles/ParticleCanvas";
import { AmbientMusicPlayer } from "@/components/music/AmbientMusicPlayer";
import { ThemeRoot, useResolvedTheme } from "@/components/theme/ThemeRoot";
import type {
  ParticleColorMode,
  ParticleIntensity,
  ParticleSize,
  ParticleSlug,
} from "@/lib/particles/types";

export const Route = createFileRoute("/dashboard/vue")({
  head: () => ({
    meta: [{ title: "Aperçu visiteur — MonInvit.com" }, { name: "robots", content: "noindex" }],
  }),
  component: FullscreenPreview,
});

function FullscreenPreview() {
  const { couple, ceremonies, eventId } = useWedding();
  const navigate = useNavigate();
  const [rsvpBurst, setRsvpBurst] = useState(false);

  // Même calcul que la page publique (voir `page-model`).
  const model = buildPageModel(couple, ceremonies);
  const resolved = useResolvedTheme(model.couple);
  const coupleTheme = { ...model.couple, accent: resolved.accent };
  const { Template } = useTemplate(coupleTheme.theme);

  return (
    <ThemeRoot couple={couple} className="fixed inset-0 z-50 overflow-y-auto">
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
          burstOnMount={coupleTheme.particleTriggerOpen ? 24 : 0}
          loop={!!coupleTheme.particleTriggerLoop}
        />
      ) : null}

      {rsvpBurst ? (
        <RsvpBurstOverlay
          accentColor={resolved.accent}
          ornamentColor={resolved.ornament}
          onDone={() => setRsvpBurst(false)}
        />
      ) : null}

      {Template && (
        <Template
          couple={coupleTheme}
          ceremonies={model.ceremonies}
          rsvpSlot={
            <TemplateRsvpForm
              theme={coupleTheme.theme}
              eventId={coupleTheme.isPublished && eventId ? eventId : undefined}
              ceremonies={model.ceremonies}
              onConfirmed={() => {
                if (coupleTheme.particleTriggerRsvp !== false) setRsvpBurst(true);
              }}
            />
          }
        />
      )}

      <AmbientMusicPlayer slug={coupleTheme.musicSlug} enabled={coupleTheme.musicEnabled} />

      <button
        type="button"
        onClick={() => navigate({ to: "/dashboard/preview", search: { sheet: undefined } })}
        aria-label="Fermer l'aperçu visiteur"
        className="fixed right-4 top-4 z-[70] inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/55 px-3 py-2 text-[11px] font-medium text-white backdrop-blur transition hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[12px]"
        style={{ paddingTop: "max(0.5rem, env(safe-area-inset-top))" }}
      >
        <X size={14} strokeWidth={2.5} />
        <span>Fermer</span>
      </button>
    </ThemeRoot>
  );
}
