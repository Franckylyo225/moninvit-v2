import { useEffect, useState } from "react";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BackLink } from "@/components/app/back-link";
import { pageClass } from "@/components/app/desktop-columns";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";
import { ErrorState } from "@/components/organisation/ui";
import { useIsDesktop } from "@/hooks/use-desktop";
import { eventKey } from "@/lib/event-queries";
import {
  KEEP_DESIGN_ADVANTAGES,
  NEW_DESIGN_ADVANTAGES,
  SAME_FOR_BOTH,
} from "@/lib/legacy-advantages";
import { chooseLegacyDesign, markLegacyChoiceSeen } from "@/lib/legacy-page.functions";
import { legacyChoiceQuery, returningStatusQuery } from "@/lib/legacy-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/e/$id/design")({
  head: () => ({ meta: [{ title: "Le design de votre page — MonInvit" }] }),
  component: DesignChoicePage,
});

type Design = "v1" | "v2";

const VERSIONS: Record<
  Design,
  { name: string; advantages: readonly { title: string; text: string }[]; action: string }
> = {
  v1: { name: "Votre page actuelle", advantages: KEEP_DESIGN_ADVANTAGES, action: "Garder ma page" },
  v2: {
    name: "Le nouveau design",
    advantages: NEW_DESIGN_ADVANTAGES,
    action: "Passer au nouveau design",
  },
};

/** Largeur d'un téléphone : la page y est dessinée, puis réduite au cadre. */
const PHONE = { w: 390, h: 760 };

function PhonePreview({ slug, design, width }: { slug: string; design: Design; width: number }) {
  const scale = width / PHONE.w;
  return (
    <div
      className="relative mx-auto rounded-[38px] bg-v3-ink p-[7px]"
      style={{ width: width + 14, boxShadow: "0 20px 44px rgba(22,17,15,.16)" }}
    >
      <div
        className="relative overflow-hidden rounded-[31px] bg-white"
        style={{ width, height: PHONE.h * scale }}
      >
        {/* Derrière l'aperçu, qui le recouvre dès ses premiers éléments. */}
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <Loader2 className="size-6 animate-spin text-v3-muted-light" />
        </span>
        <iframe
          src={`/e/${encodeURIComponent(slug)}?design=${design}`}
          title={VERSIONS[design].name}
          className="relative border-0"
          style={{
            width: PHONE.w,
            height: PHONE.h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        />
      </div>
    </div>
  );
}

function Advantages({ design }: { design: Design }) {
  return (
    <ul className="flex flex-col gap-3">
      {VERSIONS[design].advantages.map((a) => (
        <li key={a.title} className="flex gap-3">
          <Check size={18} strokeWidth={2.4} className="mt-0.5 shrink-0" />
          <span className="text-[14.5px] leading-snug text-v3-muted">
            <b className="block text-v3-ink">{a.title}</b>
            {a.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

function DesignChoicePage() {
  const { id } = Route.useParams();
  const desktop = useIsDesktop();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: choice, isPending, isError, refetch } = useQuery(legacyChoiceQuery(id));
  const [shown, setShown] = useState<Design>("v2");
  // Sur téléphone, le second aperçu n'est chargé que si on le demande.
  const [opened, setOpened] = useState<Record<Design, boolean>>({ v1: false, v2: true });

  const unseen = !!choice && !choice.seen;
  useEffect(() => {
    if (!unseen) return;
    void markLegacyChoiceSeen({ data: { eventId: id } })
      .then(() => queryClient.invalidateQueries({ queryKey: returningStatusQuery().queryKey }))
      .catch(() => undefined);
  }, [unseen, id, queryClient]);

  const save = useMutation({
    mutationFn: (design: Design) => chooseLegacyDesign({ data: { eventId: id, design } }),
    onSuccess: async (_, design) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: returningStatusQuery().queryKey }),
        queryClient.invalidateQueries({ queryKey: eventKey(id) }),
      ]);
      toast.success(
        design === "v2" ? "Votre page a son nouveau design." : "Votre page reste comme avant.",
      );
      await navigate({ to: "/app/e/$id/accueil", params: { id } });
    },
    onError: () => toast.error("Votre choix n'a pas été enregistré. Réessayez dans un instant."),
  });

  if (isPending) {
    return (
      <SkeletonRegion>
        <div className={pageClass}>
          <Bone className="mt-4 h-8 w-64" />
          <Bone className="mt-6 h-[420px] rounded-[30px]" />
        </div>
      </SkeletonRegion>
    );
  }
  if (isError) return <ErrorState onRetry={() => void refetch()} />;
  // Page créée sur la V2 : il n'y a rien à choisir.
  if (!choice) return <Navigate to="/app/e/$id/accueil" params={{ id }} replace />;

  const live = (d: Design) => choice.design === d;
  const button = (d: Design) => (
    <button
      type="button"
      disabled={save.isPending || (choice.decided && live(d))}
      onClick={() => save.mutate(d)}
      className={cn(
        "flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule px-5 text-[15.5px] font-bold transition active:scale-[0.98] disabled:opacity-50",
        d === "v2"
          ? "bg-framboise-500 text-white"
          : "border-[1.5px] border-v3-border-soft bg-white text-v3-ink",
      )}
    >
      {save.isPending && save.variables === d && <Loader2 size={18} className="animate-spin" />}
      {choice.decided && live(d) ? "Affiché à vos invités" : VERSIONS[d].action}
    </button>
  );
  const livePill = (
    <span className="inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-[#E6F6EC] px-2.5 text-[12px] font-bold text-[#1F8A55]">
      <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />
      En ligne
    </span>
  );
  const later = !choice.decided && (
    <Link
      to="/app/e/$id/accueil"
      params={{ id }}
      className="mx-auto flex min-h-11 w-fit items-center px-4 text-[14.5px] font-bold underline underline-offset-[3px]"
    >
      Décider plus tard
    </Link>
  );

  return (
    <div className={`${pageClass} pb-10`}>
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="accueil" />
        <h1 className="flex-1 text-[22px] leading-tight font-bold tracking-tight lg:text-[30px]">
          Le design de votre page
        </h1>
      </div>
      <p className="max-w-[640px] text-[15px] leading-[1.5] text-v3-muted">
        MonInvit a un nouveau design. Votre invitation n'a pas changé : gardez-la telle quelle, ou
        adoptez la nouvelle version. {SAME_FOR_BOTH}
      </p>

      {desktop ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-5">
            {(["v1", "v2"] as const).map((d) => (
              <section
                key={d}
                className="flex flex-col rounded-[26px] border border-v3-border bg-white p-6"
              >
                <div className="mb-5 flex min-h-[26px] items-center gap-3">
                  <h2 className="text-[18px] font-bold">{VERSIONS[d].name}</h2>
                  {live(d) && livePill}
                </div>
                <PhonePreview slug={choice.slug} design={d} width={280} />
                <div className="mt-6 flex-1">
                  <Advantages design={d} />
                </div>
                <div className="mt-6">{button(d)}</div>
              </section>
            ))}
          </div>
          <div className="mt-4">{later}</div>
        </>
      ) : (
        <>
          <div
            role="group"
            aria-label="Version affichée"
            className="mt-5 grid grid-cols-2 gap-1 rounded-pilule border border-v3-border bg-white p-1"
          >
            {(["v1", "v2"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={shown === d}
                onClick={() => {
                  setShown(d);
                  setOpened((o) => ({ ...o, [d]: true }));
                }}
                className={cn(
                  "h-11 rounded-pilule text-[14px] font-bold transition",
                  shown === d ? "bg-v3-ink text-white" : "text-v3-muted",
                )}
              >
                {d === "v1" ? "Page actuelle" : "Nouveau design"}
              </button>
            ))}
          </div>
          <div className="mt-5">
            {(["v1", "v2"] as const).map((d) =>
              opened[d] ? (
                <div key={d} hidden={shown !== d}>
                  <PhonePreview slug={choice.slug} design={d} width={236} />
                </div>
              ) : null,
            )}
          </div>
          <div className="mt-6">
            <Advantages design={shown} />
          </div>
          <div
            className="sticky bottom-0 z-20 -mx-5 mt-6 bg-v3-bg px-5 pt-3"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          >
            {button(shown)}
            {later}
          </div>
        </>
      )}
    </div>
  );
}
