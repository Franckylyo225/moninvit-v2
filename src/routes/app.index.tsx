import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Drawer } from "vaul";
import { toast } from "sonner";
import { ArrowRight, ChevronRight, Loader2, Plus, Trash2 } from "lucide-react";
import { AccountShell, SideTop, Split, SplitMain } from "@/components/app/account-page";
import { WhatsAppCard } from "@/components/app/account-ui";
import { AsideCard, AsideLine, HeaderButton } from "@/components/app/desktop-columns";
import { whatsappSupportUrl } from "@/lib/support-contact";
import { ReturningNotices } from "@/components/legacy/ReturningNotices";
import { CreationResumeCard } from "@/components/creation/resume-card";
import { useWedding } from "@/lib/wedding-store";
import type { SwitcherEvent } from "@/lib/event-switcher.functions";
import { myEventsQuery } from "@/lib/event-queries";
import { getOwnProfile } from "@/lib/dashboard.functions";
import { FIRST_ONBOARDING_STEP, unfinishedStep } from "@/lib/onboarding-steps";
import { daysBetween, todayIso } from "@/lib/organisation";
import { eventTitle, familyLabel, FAMILY_TINT } from "@/components/app/EventSwitcher";

/**
 * Mes événements : la page d'arrivée après connexion quand le compte en compte
 * plusieurs. Le prochain événement est mis en avant, les autres suivent.
 */
export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "Mes événements — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: MyEventsPage,
});

function fullDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function countdown(e: SwitcherEvent, today: string): string {
  if (!e.eventDate) return "Date à fixer";
  const d = daysBetween(today, e.eventDate);
  if (d < 0) return "Terminé";
  if (d === 0) return "C'est aujourd'hui";
  if (d === 1) return "C'est demain";
  return `Dans ${d} jours`;
}

function responses(e: SwitcherEvent): string | null {
  if (!e.isPublished) return null;
  return `${e.responseCount} réponse${e.responseCount > 1 ? "s" : ""}`;
}

function MyEventsPage() {
  const navigate = useNavigate();
  const { loading, account, switchActiveWedding, createNewWedding, deleteWedding } = useWedding();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [busy, setBusy] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SwitcherEvent | null>(null);
  const [deleting, setDeleting] = useState(false);
  const today = todayIso();
  const ready = !loading && account.isAuthenticated;

  useEffect(() => {
    if (!loading && !account.isAuthenticated) navigate({ to: "/login", replace: true });
  }, [loading, account.isAuthenticated, navigate]);

  // Liste et prénom en cache : revenir ici depuis un événement est instantané.
  const queryClient = useQueryClient();
  // Toujours relue : un événement a pu être créé ou avancer entre-temps.
  const eventsQuery = useQuery({ ...myEventsQuery(), enabled: ready, refetchOnMount: "always" });
  const events = eventsQuery.data ?? null;
  const failed = eventsQuery.isError && !events;
  const load = () => void eventsQuery.refetch();
  const profileQuery = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getOwnProfile(),
    enabled: ready,
    staleTime: 5 * 60_000,
  });
  const firstName = profileQuery.data?.profile?.user_first_name?.trim() || null;

  const { upcoming, past } = useMemo(() => {
    const list = events ?? [];
    const up = list
      .filter((e) => !e.eventDate || e.eventDate >= today)
      .sort((a, b) => (a.eventDate ?? "9999").localeCompare(b.eventDate ?? "9999"));
    const pa = list
      .filter((e) => !!e.eventDate && e.eventDate < today)
      .sort((a, b) => (b.eventDate ?? "").localeCompare(a.eventDate ?? ""));
    return { upcoming: up, past: pa };
  }, [events, today]);

  // Sans événement à venir, on ouvre directement sur les événements terminés.
  useEffect(() => {
    if (events && upcoming.length === 0 && past.length > 0) setTab("past");
  }, [events, upcoming.length, past.length]);

  const online = (events ?? []).filter((e) => e.isPublished).length;
  const featured = upcoming[0] ?? null;
  const rest = tab === "upcoming" ? upcoming.slice(1) : past;

  const open = async (e: SwitcherEvent) => {
    if (busy) return;
    setBusy(e.id);
    const resume = unfinishedStep(e);
    try {
      await switchActiveWedding(e.id);
      // Création laissée en route : on reprend à la question où elle s'est arrêtée.
      if (resume) {
        navigate({ to: resume });
        return;
      }
    } catch (err) {
      console.error(err);
      // Le wizard écrit dans l'événement actif : jamais dans un autre que celui choisi.
      if (resume) {
        setBusy(null);
        toast.error("Cet événement n'a pas pu s'ouvrir. Réessayez dans un instant.");
        void queryClient.invalidateQueries({ queryKey: myEventsQuery().queryKey });
        return;
      }
      // Ailleurs, l'événement actif n'est qu'une préférence : on ouvre quand même.
    }
    navigate({ to: "/app/e/$id/accueil", params: { id: e.id } });
  };

  const create = async () => {
    if (busy) return;
    setBusy("create");
    const id = await createNewWedding();
    if (!id) {
      setBusy(null);
      toast.error("Création impossible pour l'instant. Réessayez dans un instant.");
      return;
    }
    navigate({ to: FIRST_ONBOARDING_STEP });
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    const ok = await deleteWedding(pendingDelete.id);
    setDeleting(false);
    if (ok) {
      queryClient.setQueryData(myEventsQuery().queryKey, (list) =>
        list?.filter((e) => e.id !== pendingDelete.id),
      );
      toast.success("Brouillon supprimé.");
    } else {
      toast.error("Suppression impossible. Réessayez dans un instant.");
    }
    setPendingDelete(null);
  };

  const greeting = `${new Date().getHours() < 18 ? "Bonjour" : "Bonsoir"}${firstName ? ` ${firstName}` : ""}`;
  const initial = (firstName || account.email || "M").trim()[0]?.toUpperCase() ?? "M";

  return (
    <AccountShell>
      <main
        className="mx-auto w-full max-w-xl px-5 lg:max-w-[1240px] lg:px-8 lg:pt-3 xl:px-10"
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "max(32px, env(safe-area-inset-bottom))",
        }}
      >
        <header className="flex items-center gap-3 pt-5 pb-4 lg:pb-0">
          <div className="min-w-0 flex-1">
            <span className="block text-[13.5px] text-v3-muted">{greeting}</span>
            <h1 className="text-[28px] leading-[34px] font-bold tracking-tight lg:text-[30px]">
              Mes événements
            </h1>
          </div>
          <Link
            to="/app/profile"
            aria-label="Mon profil"
            className="grid size-11 shrink-0 place-items-center rounded-pilule bg-v3-ink text-[15px] font-bold text-white lg:hidden"
          >
            {initial}
          </Link>
          <HeaderButton primary disabled={busy !== null} onClick={() => void create()}>
            {busy === "create" ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Plus size={18} strokeWidth={2.2} />
            )}
            {busy === "create" ? "Création…" : "Créer un événement"}
          </HeaderButton>
        </header>

        <Split>
          <SplitMain>
            <ReturningNotices />
            <CreationResumeCard />

            {failed && (
              <div className="rounded-feuille border border-v3-border bg-white px-4 py-6 text-center">
                <b className="block text-[16px]">Impossible de charger vos événements</b>
                <p className="mt-1 text-[14px] text-v3-muted">
                  Vérifiez votre connexion, puis réessayez.
                </p>
                <button
                  type="button"
                  onClick={load}
                  className="mt-4 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white"
                >
                  Réessayer
                </button>
              </div>
            )}

            {!events && !failed && (
              <div className="flex flex-col gap-3" aria-busy="true" aria-label="Chargement">
                <div className="h-[268px] animate-pulse rounded-[30px] bg-white" />
                <div className="h-[84px] animate-pulse rounded-[22px] bg-white" />
                <div className="h-[84px] animate-pulse rounded-[22px] bg-white" />
              </div>
            )}

            {events && (
              <>
                {featured && tab === "upcoming" && (
                  <FeaturedCard
                    e={featured}
                    today={today}
                    busy={busy === featured.id}
                    onOpen={() => void open(featured)}
                  />
                )}

                {past.length > 0 && (
                  <div className="mt-5 mb-3 flex gap-2" role="tablist" aria-label="Période">
                    {(
                      [
                        { key: "upcoming", label: `À venir · ${upcoming.length}` },
                        { key: "past", label: `Terminés · ${past.length}` },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => setTab(t.key)}
                        className={`h-11 rounded-pilule border-[1.5px] px-4 text-[14px] font-semibold transition ${
                          tab === t.key
                            ? "border-v3-ink bg-v3-ink text-white"
                            : "border-v3-border-soft bg-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}

                {past.length === 0 && rest.length > 0 && (
                  <span className="mt-6 mb-2.5 block px-1 text-[12px] font-bold tracking-wider text-v3-muted-light uppercase">
                    Vos autres événements
                  </span>
                )}

                <div
                  className={`flex flex-col gap-2.5 min-[1400px]:grid min-[1400px]:grid-cols-2 min-[1400px]:gap-4 ${past.length === 0 && rest.length === 0 ? "mt-4" : ""}`}
                >
                  {tab === "upcoming" && upcoming.length === 0 && (
                    <p className="col-span-full rounded-[22px] bg-white px-4 py-5 text-center text-[14px] text-v3-muted">
                      Aucun événement à venir.
                    </p>
                  )}
                  {rest.map((e) => (
                    <EventRow
                      key={e.id}
                      e={e}
                      today={today}
                      past={tab === "past"}
                      busy={busy === e.id}
                      onOpen={() => void open(e)}
                      onDelete={e.isPublished ? undefined : () => setPendingDelete(e)}
                    />
                  ))}

                  <button
                    type="button"
                    onClick={() => void create()}
                    disabled={busy !== null}
                    className="flex h-[68px] w-full items-center gap-3 rounded-[22px] border-[1.5px] border-dashed lg:hidden border-[#CFC6C0] px-3.5 text-left text-[15px] font-bold transition active:scale-[0.99] disabled:opacity-50"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-v3-border bg-white">
                      {busy === "create" ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Plus size={19} strokeWidth={2} />
                      )}
                    </span>
                    <span className="flex-1">
                      {busy === "create" ? "Création…" : "Créer un nouvel événement"}
                    </span>
                    <span className="text-[12.5px] font-semibold text-v3-muted">10 min</span>
                  </button>
                </div>
              </>
            )}
          </SplitMain>
          {/* Le résumé n'existe que sur ordinateur : sur mobile, la liste suffit. */}
          <SideTop>
            <div className="hidden gap-4 lg:grid xl:gap-5">
              {events && events.length > 0 && (
                <AsideCard title="En bref">
                  <dl>
                    <AsideLine label="À venir" value={upcoming.length} />
                    <AsideLine label="En ligne" value={online} />
                    <AsideLine label="Brouillons" value={events.length - online} />
                    {past.length > 0 && <AsideLine label="Terminés" value={past.length} />}
                  </dl>
                </AsideCard>
              )}
              <WhatsAppCard
                href={whatsappSupportUrl(account.email)}
                title="Écrire sur WhatsApp"
                text="Une question ? L'équipe MonInvit vous répond."
              />
            </div>
          </SideTop>
        </Split>
      </main>

      <Drawer.Root
        open={pendingDelete !== null}
        onOpenChange={(o) => {
          if (!o && !deleting) setPendingDelete(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-v3-ink/55" />
          <Drawer.Content
            className="v3-app fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-xl flex-col rounded-t-[30px] bg-v3-bg px-5 pt-2.5 font-site text-v3-ink outline-none"
            style={{ paddingBottom: "max(26px, env(safe-area-inset-bottom))" }}
          >
            <div className="mx-auto mb-4 h-[5px] w-10 rounded-[5px] bg-[#D8D0CA]" />
            <Drawer.Title className="text-[22px] font-bold tracking-tight">
              Supprimer ce brouillon
            </Drawer.Title>
            <Drawer.Description className="mt-2 text-[14.5px] leading-[21px] text-v3-muted">
              {pendingDelete ? <b className="text-v3-ink">{eventTitle(pendingDelete)}</b> : null}{" "}
              sera effacé avec son programme, ses invités et ses messages. Cette action est
              définitive.
            </Drawer.Description>
            <button
              type="button"
              onClick={() => void confirmDelete()}
              disabled={deleting}
              className="mt-6 flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule bg-[#B3261E] text-[15.5px] font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
            >
              {deleting && <Loader2 size={17} className="animate-spin" />}
              {deleting ? "Suppression…" : "Supprimer le brouillon"}
            </button>
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              disabled={deleting}
              className="mt-2.5 flex h-[54px] w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[15.5px] font-bold"
            >
              Annuler
            </button>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </AccountShell>
  );
}

function StatusPill({ published, onPhoto = false }: { published: boolean; onPhoto?: boolean }) {
  return (
    <span
      className={`inline-flex h-[24px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold ${
        published
          ? "bg-[#E6F6EC] text-[#1F8A55]"
          : onPhoto
            ? "bg-white text-[#9A6512]"
            : "bg-[#FFF4E0] text-[#9A6512]"
      }`}
    >
      {published && <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />}
      {published ? "En ligne" : "Brouillon"}
    </span>
  );
}

function FeaturedCard({
  e,
  today,
  busy,
  onOpen,
}: {
  e: SwitcherEvent;
  today: string;
  busy: boolean;
  onOpen: () => void;
}) {
  const answers = responses(e);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Ouvrir ${eventTitle(e)}`}
      className="relative flex h-[268px] w-full lg:h-[320px] lg:p-6 flex-col justify-between overflow-hidden rounded-[30px] p-4 text-left text-white transition active:scale-[0.99]"
      style={{
        background: FAMILY_TINT[e.family] ?? FAMILY_TINT.entreprise,
        boxShadow: "0 20px 40px rgba(22,17,15,.14)",
      }}
    >
      {e.heroImageUrl && (
        <img
          src={e.heroImageUrl}
          alt=""
          className="absolute inset-0 size-full object-cover lg:object-[center_30%]"
        />
      )}
      <span
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(22,17,15,.18) 0%, rgba(22,17,15,0) 30%, rgba(22,17,15,.25) 55%, rgba(22,17,15,.78) 100%)",
        }}
        aria-hidden="true"
      />
      <span className="relative flex items-center justify-between gap-2">
        <span className="inline-flex h-[24px] items-center rounded-pilule bg-white/90 px-2.5 text-[12px] font-bold text-v3-ink">
          Prochain événement
        </span>
        <StatusPill published={e.isPublished} onPhoto />
      </span>
      <span className="relative flex items-end gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[12.5px] font-semibold tracking-wide text-white/85 uppercase">
            {familyLabel(e.family)}
          </span>
          <b className="mt-0.5 truncate font-titre text-[30px] leading-[36px] font-semibold lg:text-[38px] lg:leading-[46px]">
            {eventTitle(e)}
          </b>
          <span className="mt-1 text-[14px] text-white/90">
            {e.eventDate ? fullDate(e.eventDate) : "Date à fixer"}
          </span>
          <span className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-[26px] items-center rounded-pilule bg-white/20 px-2.5 text-[12.5px] font-bold backdrop-blur-sm">
              {unfinishedStep(e) ? "À terminer" : countdown(e, today)}
            </span>
            {answers && (
              <span className="inline-flex h-[26px] items-center rounded-pilule bg-white/20 px-2.5 text-[12.5px] font-bold backdrop-blur-sm">
                {answers}
              </span>
            )}
          </span>
        </span>
        <span className="grid size-12 shrink-0 place-items-center rounded-pilule bg-white text-v3-ink">
          {busy ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <ArrowRight size={20} strokeWidth={2.2} />
          )}
        </span>
      </span>
    </button>
  );
}

function EventRow({
  e,
  today,
  past,
  busy,
  onOpen,
  onDelete,
}: {
  e: SwitcherEvent;
  today: string;
  past: boolean;
  busy: boolean;
  onOpen: () => void;
  onDelete?: () => void;
}) {
  const hint = !past && unfinishedStep(e) ? "À terminer" : (responses(e) ?? countdown(e, today));
  return (
    <div className="flex items-center rounded-[22px] border border-v3-border bg-white pr-1.5">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-[22px] p-3 text-left transition active:bg-v3-bg"
      >
        <span
          className={`size-[60px] shrink-0 overflow-hidden rounded-[16px] ${past ? "opacity-70 grayscale-[35%]" : ""}`}
          style={{ background: FAMILY_TINT[e.family] ?? FAMILY_TINT.entreprise }}
          aria-hidden="true"
        >
          {e.heroImageUrl && <img src={e.heroImageUrl} alt="" className="size-full object-cover" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <b className="truncate text-[15.5px]">{eventTitle(e)}</b>
          <span className="truncate text-[12.5px] text-v3-muted">
            {familyLabel(e.family)}
            {e.eventDate ? ` · ${shortDate(e.eventDate)}` : ""}
          </span>
          <span className="flex items-center gap-2">
            {past ? (
              <span className="inline-flex h-[22px] items-center rounded-pilule bg-v3-border px-2 text-[11.5px] font-bold text-v3-muted">
                {e.isPublished ? "Terminé" : "Non publié"}
              </span>
            ) : (
              <StatusPill published={e.isPublished} />
            )}
            <span className="truncate text-[12px] font-semibold text-v3-muted">{hint}</span>
          </span>
        </span>
        {busy ? (
          <Loader2 size={18} className="shrink-0 animate-spin text-v3-muted" />
        ) : (
          <ChevronRight size={18} className="shrink-0 text-v3-muted" />
        )}
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Supprimer le brouillon ${eventTitle(e)}`}
          className="grid size-11 shrink-0 place-items-center rounded-pilule text-v3-muted transition hover:bg-[#FBEAEA] hover:text-[#B3261E]"
        >
          <Trash2 size={17} strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
