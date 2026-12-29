import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, LayoutGrid, PenLine } from "lucide-react";
import { useCreationCatalog } from "@/components/creation/catalog-context";
import { useWide } from "@/components/creation/creation-frame";
import { Reveal } from "@/components/creation/reveal";
import { StyleStrip } from "@/components/creation/style-strip";
import { useSignedIn } from "@/components/creation/use-signed-in";
import { themesForFamily } from "@/components/onboarding/steps/theme-step";
import { ThemePreviewSurface } from "@/components/onboarding/theme-preview";
import { useTemplate } from "@/components/invitation-templates/use-template";
import {
  awaitAccount,
  updateCreation,
  useCreation,
  type CreationDraft,
  bindAwait,
  cancelAwait,
} from "@/lib/creation-draft";
import { supabase } from "@/integrations/supabase/client";
import { creationSteps, firstMissing } from "@/lib/creation-flow";
import { creationPreview } from "@/lib/creation-preview";
import { eventName, hasMusic } from "@/lib/event-family";
import { THEMES } from "@/lib/wedding-theme";
import type { ThemeId } from "@/lib/wedding-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/creer/apercu")({ component: PreviewScreen });

function PreviewScreen() {
  const draft = useCreation();
  const navigate = useNavigate();
  // Un thème inconnu de cette version du site se redemande, au lieu d'une page vide.
  const known = !!draft && !!THEMES[draft.theme as ThemeId];
  const missing = draft ? (firstMissing(draft) ?? (known ? null : "/creer/theme")) : null;

  useEffect(() => {
    if (draft === null) void navigate({ to: "/creer", replace: true });
    else if (missing) void navigate({ to: missing, replace: true });
  }, [draft, missing, navigate]);

  // Revenir ici, c'est renoncer pour l'instant à créer le compte.
  useEffect(() => cancelAwait(), []);

  if (!draft || missing) return null;
  return <Result draft={draft} />;
}

/** L'invitation générée, avec ses propres informations. Rien n'est en ligne. */
function Result({ draft }: { draft: CreationDraft }) {
  const navigate = useNavigate();
  const wide = useWide();
  const signedIn = useSignedIn();
  const { themes } = useCreationCatalog();
  const theme = draft.theme as ThemeId;
  const family = draft.family ?? "mariage";
  const available = useMemo(() => themesForFamily(themes, family), [themes, family]);
  const premium = available.tier(theme) === "premium";
  const { shown, failed } = useTemplate(theme);
  const name = eventName(family, draft.first, draft.second);

  const pick = (id: ThemeId) => {
    if (id === theme) return;
    updateCreation({ theme: id, look: id });
    trackCreation("theme_selected", {
      step: "preview",
      theme_tier: available.tier(id) === "premium" ? "premium" : "standard",
    });
  };
  // Affichée pour de bon, puis vue une fois le carton ouvert.
  const generated = shown === theme && !failed;
  const viewed = generated && !!draft.revealed;
  useEffect(() => {
    const theme_tier = premium ? "premium" : "standard";
    if (generated) trackCreation("invitation_generated", { theme_tier }, { once: true });
    if (viewed) trackCreation("invitation_preview_viewed", { theme_tier }, { once: true });
  }, [generated, viewed, premium]);
  const keep = async () => {
    const { data } = await supabase.auth.getSession();
    if (signedIn && data.session) {
      awaitAccount();
      bindAwait(data.session.user.id);
      void navigate({ to: "/creer/enregistrement" });
    } else void navigate({ to: "/creer/compte" });
  };

  const infos = (
    <dl>
      <Info label="Noms" to="/creer/prenoms">
        {name}
      </Info>
      <Info label="Date et lieu" to="/creer/dates">
        {whenWhere(draft)}
      </Info>
    </dl>
  );
  const cta = (
    <button
      type="button"
      onClick={() => void keep()}
      className="flex h-14 w-full items-center justify-center rounded-pilule bg-framboise-500 px-5 text-[16px] font-bold text-white transition hover:bg-framboise-600 active:scale-[0.99]"
    >
      Enregistrer mon invitation
    </button>
  );
  const offer = premium
    ? "Thème Premium, à l'essai libre. L'offre se choisit à la publication"
    : "Gratuit jusqu'à la publication. Rien n'est encore en ligne";

  return (
    <>
      {!draft.revealed ? (
        <Reveal
          draft={draft}
          ready={shown === theme || failed}
          onDone={() => updateCreation({ revealed: true })}
        />
      ) : null}
      {wide ? (
        <div className="flex flex-1 flex-col justify-center py-8">
          <h1 className="text-[40px] leading-[1.04] font-bold tracking-[-0.03em]">
            Voici votre invitation
          </h1>
          <p className="mt-3 max-w-[44ch] text-[16px] leading-[1.5] text-v3-muted">
            Faites-la défiler dans le téléphone. {laterText(draft)} ensuite, dans l'éditeur.
          </p>
          <div className="mt-7 border-y border-v3-border">{infos}</div>
          <h2 className="mt-7 mb-2 text-[17px] font-bold tracking-[-0.015em]">
            Essayer un autre style
          </h2>
          <StyleStrip
            wrap
            list={available.list}
            tier={available.tier}
            current={theme}
            onPick={pick}
          />
          <div className="mt-7">
            {cta}
            <p className="mt-2.5 text-center text-[13px] text-v3-muted">{offer}</p>
          </div>
        </div>
      ) : (
        <MobileResult
          draft={draft}
          theme={theme}
          back={creationSteps(draft).at(-1) ?? "/creer/dates"}
          infos={infos}
          strip={
            <StyleStrip list={available.list} tier={available.tier} current={theme} onPick={pick} />
          }
          cta={cta}
          offer={offer}
        />
      )}
    </>
  );
}

/** Ce qui reste à ajouter dans l'éditeur, selon le type d'événement. */
const laterText = (d: CreationDraft) =>
  hasMusic(d.family ?? "mariage")
    ? "Vos photos, le programme et la musique s'ajoutent"
    : "Vos photos et le programme s'ajoutent";

function whenWhere(d: CreationDraft): string {
  const date = d.date
    ? new Date(`${d.date}T12:00:00`).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date à fixer";
  return [date, d.venue.trim() || d.city.trim()].filter(Boolean).join(", ");
}

function Info({
  label,
  to,
  children,
}: {
  label: string;
  to: "/creer/prenoms" | "/creer/dates";
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[60px] items-center gap-4 border-b border-v3-border last:border-b-0">
      <dt className="w-[104px] shrink-0 text-[14px] text-v3-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-[15.5px] font-bold break-words first-letter:uppercase">
        {children}
      </dd>
      <Link
        to={to}
        search={{ retour: true }}
        aria-label={`Modifier : ${label.toLowerCase()}`}
        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white"
      >
        <PenLine size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}

type Panel = "styles" | "infos";

/** Sur téléphone, l'invitation prend tout l'écran ; les commandes restent au bord. */
function MobileResult({
  draft,
  theme,
  back,
  strip,
  infos,
  cta,
  offer,
}: {
  draft: CreationDraft;
  theme: ThemeId;
  back: string;
  strip: ReactNode;
  infos: ReactNode;
  cta: ReactNode;
  offer: string;
}) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const view = useMemo(() => creationPreview(draft, theme), [draft, theme]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const tab = (id: Panel, label: string, icon: ReactNode) => (
    <button
      type="button"
      onClick={() => setPanel((p) => (p === id ? null : id))}
      aria-expanded={panel === id}
      className={cn(
        "flex h-11 flex-1 items-center justify-center gap-1.5 rounded-pilule border text-[13px] font-bold whitespace-nowrap transition-colors min-[360px]:gap-2 min-[360px]:text-[14px]",
        panel === id ? "border-v3-ink bg-white" : "border-v3-border-soft bg-white",
      )}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-v3-bg">
      <header
        className="flex shrink-0 items-center gap-3 px-4 pb-2"
        style={{ paddingTop: "max(8px, env(safe-area-inset-top))" }}
      >
        <Link
          to={back}
          aria-label="Retour"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-v3-border bg-white"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-center text-[16px] font-bold tracking-[-0.01em]">
          Votre invitation
        </h1>
        <span className="size-11 shrink-0" aria-hidden="true" />
      </header>

      <main
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-t-[28px] bg-white shadow-[0_-1px_0_#E7E0DA]"
        aria-label="Aperçu de votre invitation"
      >
        <ThemePreviewSurface
          themeSlug={theme}
          previewCouple={view.couple as never}
          ceremonies={view.ceremonies}
        />
        <p className="bg-v3-bg px-6 py-5 text-center text-[13px] leading-[1.5] text-v3-muted">
          La photo est un exemple. {laterText(draft)} ensuite.
        </p>
      </main>

      <div
        className="shrink-0 border-t border-v3-border bg-v3-bg pt-3"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        {panel === "styles" ? <div className="pb-3">{strip}</div> : null}
        {panel === "infos" ? <div className="px-5 pb-2">{infos}</div> : null}
        <div className="flex gap-2 px-5">
          {tab("styles", "Changer de style", <LayoutGrid size={16} aria-hidden="true" />)}
          {tab("infos", "Modifier", <PenLine size={16} aria-hidden="true" />)}
        </div>
        <div className="px-5 pt-2.5">
          {cta}
          <p className="mt-2 text-center text-[12.5px] leading-[1.4] text-v3-muted">{offer}</p>
        </div>
      </div>
    </div>
  );
}
