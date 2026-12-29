import { toast } from "sonner";
import { eventName } from "@/lib/event-family";
import { useEffect, useState } from "react";
import { Drawer } from "vaul";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { myEventsQuery } from "@/lib/event-queries";
import type { SwitcherEvent } from "@/lib/event-switcher.functions";
import { useWedding } from "@/lib/wedding-store";
import { FIRST_ONBOARDING_STEP, unfinishedStep } from "@/lib/onboarding-steps";
import { daysBetween, todayIso } from "@/lib/organisation";

/** Rubriques qu'on retrouve d'un événement à l'autre en changeant d'événement. */
const SECTIONS = new Set([
  "accueil",
  "organisation",
  "invites",
  "page",
  "programme",
  "partage",
  "plan-de-table",
  "livre-or",
  "budget",
  "planning",
  "statistiques",
]);

const FAMILY_LABEL: Record<string, string> = {
  mariage: "Mariage",
  entreprise: "Entreprise",
  anniversaire: "Anniversaire",
  bapteme: "Baptême",
  inauguration: "Inauguration",
  hommage: "Hommage",
  autres: "Événement",
};

export const FAMILY_TINT: Record<string, string> = {
  mariage: "linear-gradient(135deg,#E9C9B8,#B9806A)",
  anniversaire: "linear-gradient(135deg,#F4D58D,#E0884B)",
  bapteme: "linear-gradient(135deg,#CFE0F2,#7F9FC9)",
  entreprise: "linear-gradient(135deg,#D9D4CF,#6B625E)",
};

export function familyLabel(family: string): string {
  return FAMILY_LABEL[family] ?? "Événement";
}

export function eventTitle(e: {
  family: string;
  partner1Name: string;
  partner2Name: string;
}): string {
  return eventName(e.family, e.partner1Name, e.partner2Name) || "Mon événement";
}

function longDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function hint(e: SwitcherEvent, today: string): string {
  if (e.isPublished) return `${e.responseCount} réponse${e.responseCount > 1 ? "s" : ""}`;
  if (!e.eventDate) return "Date à fixer";
  const d = daysBetween(today, e.eventDate);
  if (d < 0) return "Terminé";
  if (d === 0) return "Aujourd'hui";
  return `Dans ${d} jour${d > 1 ? "s" : ""}`;
}

export function EventSwitcher({
  open,
  onOpenChange,
  currentId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentId: string;
}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { switchActiveWedding, createNewWedding } = useWedding();
  const queryClient = useQueryClient();
  // Liste partagée avec « Mes événements » : déjà en cache, elle s'affiche aussitôt.
  const [events, setEvents] = useState<SwitcherEvent[] | null>(
    () => queryClient.getQueryData(myEventsQuery().queryKey) ?? null,
  );
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [picked, setPicked] = useState(currentId);
  const [busy, setBusy] = useState<"open" | "create" | null>(null);
  const today = todayIso();

  const load = () => {
    setFailed(false);
    queryClient
      .fetchQuery(myEventsQuery())
      .then((list) => {
        setEvents(list);
        const current = list.find((e) => e.id === currentId);
        setTab(current?.eventDate && current.eventDate < today ? "past" : "upcoming");
      })
      .catch((e) => {
        console.error(e);
        setFailed(true);
      });
  };

  useEffect(() => {
    if (!open) return;
    setPicked(currentId);
    setBusy(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentId]);

  const isPast = (e: SwitcherEvent) => !!e.eventDate && e.eventDate < today;
  const upcoming = (events ?? []).filter((e) => !isPast(e));
  const past = (events ?? []).filter(isPast);
  const shown = tab === "upcoming" ? upcoming : past;
  const pickedEvent = events?.find((e) => e.id === picked);

  const openPicked = async () => {
    if (!pickedEvent) return;
    if (pickedEvent.id === currentId) return onOpenChange(false);
    setBusy("open");
    const resume = unfinishedStep(pickedEvent);
    try {
      await switchActiveWedding(pickedEvent.id);
    } catch (e) {
      console.error(e);
      // Le wizard écrit dans l'événement actif : jamais dans un autre que celui choisi.
      if (resume) {
        setBusy(null);
        toast.error("Cet événement n'a pas pu s'ouvrir. Réessayez dans un instant.");
        return;
      }
      // Ailleurs, l'événement actif n'est qu'une préférence : on ouvre quand même.
    }
    if (resume) {
      onOpenChange(false);
      navigate({ to: resume });
      return;
    }
    const section = pathname.split("/")[4] ?? "accueil";
    const target = SECTIONS.has(section) ? section : "accueil";
    onOpenChange(false);
    navigate({
      to: `/app/e/$id/${target}` as "/app/e/$id/accueil",
      params: { id: pickedEvent.id },
    });
  };

  const create = async () => {
    setBusy("create");
    const id = await createNewWedding();
    if (!id) {
      setBusy(null);
      setFailed(true);
      return;
    }
    onOpenChange(false);
    navigate({ to: FIRST_ONBOARDING_STEP });
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-v3-ink/55" />
        <Drawer.Content
          aria-describedby={undefined}
          className="v3-app fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] min-h-[60dvh] w-full max-w-xl flex-col rounded-t-[30px] bg-v3-bg px-5 pt-2.5 font-site text-v3-ink outline-none"
          style={{ paddingBottom: "max(26px, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto mb-3.5 h-[5px] w-10 rounded-[5px] bg-[#D8D0CA]" />
          <div className="flex items-center gap-2.5">
            <Drawer.Title className="flex-1 text-[22px] font-bold tracking-tight">
              Mes événements
            </Drawer.Title>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
              aria-label="Fermer"
            >
              <X size={18} strokeWidth={1.8} />
            </button>
          </div>

          <div className="my-3.5 flex gap-2" role="tablist" aria-label="Période">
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

          <div className="-mx-5 flex-1 overflow-y-auto px-5">
            {failed && (
              <div className="rounded-feuille border border-v3-border bg-white px-4 py-5 text-center">
                <b className="block text-[15px]">Action impossible pour l'instant</b>
                <p className="mt-1 text-[13px] text-v3-muted">
                  Vérifiez votre connexion, puis réessayez.
                </p>
                <button
                  type="button"
                  onClick={load}
                  className="mt-3 inline-flex h-11 items-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white"
                >
                  Réessayer
                </button>
              </div>
            )}

            {!events && !failed && (
              <div className="flex flex-col gap-2.5" aria-busy="true">
                {[0, 1].map((i) => (
                  <div key={i} className="h-[84px] animate-pulse rounded-[22px] bg-white" />
                ))}
              </div>
            )}

            {events && (
              <div
                className="flex flex-col gap-2.5"
                role="radiogroup"
                aria-label="Choisir un événement"
              >
                {shown.length === 0 && (
                  <p className="py-4 text-center text-[13.5px] text-v3-muted">
                    {tab === "upcoming" ? "Aucun événement à venir." : "Aucun événement terminé."}
                  </p>
                )}
                {shown.map((e) => {
                  const on = e.id === picked;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPicked(e.id)}
                      className={`flex items-center gap-3 rounded-[22px] border-[1.5px] bg-white p-3 text-left transition ${
                        on ? "border-v3-ink" : "border-v3-border"
                      }`}
                    >
                      <span
                        className="size-[60px] shrink-0 overflow-hidden rounded-[16px]"
                        style={{ background: FAMILY_TINT[e.family] ?? FAMILY_TINT.entreprise }}
                        aria-hidden="true"
                      >
                        {e.heroImageUrl && (
                          <img src={e.heroImageUrl} alt="" className="size-full object-cover" />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <b className="truncate text-[15.5px]">{eventTitle(e)}</b>
                        <span className="truncate text-[12.5px] text-v3-muted">
                          {familyLabel(e.family)}
                          {e.eventDate ? ` · ${longDate(e.eventDate)}` : ""}
                        </span>
                        <span className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-[22px] items-center rounded-pilule px-2 text-[11.5px] font-bold ${
                              e.isPublished
                                ? "bg-[#E6F6EC] text-[#1F8A55]"
                                : "bg-[#FFF4E0] text-[#9A6512]"
                            }`}
                          >
                            {e.isPublished ? "En ligne" : "Brouillon"}
                          </span>
                          <span className="text-[11.5px] font-semibold text-v3-muted">
                            {hint(e, today)}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`grid size-[22px] shrink-0 place-items-center rounded-pilule border-2 ${
                          on ? "border-v3-ink" : "border-[#CFC6C0]"
                        }`}
                        aria-hidden="true"
                      >
                        <i
                          className={`size-2.5 rounded-pilule bg-v3-ink transition ${on ? "opacity-100" : "opacity-0"}`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={create}
              disabled={busy !== null}
              className="mt-3 flex h-16 w-full items-center gap-3 rounded-[22px] border-[1.5px] border-dashed border-[#CFC6C0] px-3.5 text-left text-[15px] font-bold disabled:opacity-50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-v3-border bg-white">
                <Plus size={18} strokeWidth={2} />
              </span>
              {busy === "create" ? "Création…" : "Créer un nouvel événement"}
              <span className="ml-auto text-[12px] font-semibold text-v3-muted">10 min</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openPicked}
            disabled={!pickedEvent || busy !== null}
            className="mt-4 flex h-[54px] w-full items-center justify-center rounded-pilule bg-v3-ink px-5 text-[15.5px] font-bold text-white transition active:scale-[0.98] disabled:opacity-40"
          >
            <span className="truncate">
              {busy === "open"
                ? "Ouverture…"
                : pickedEvent
                  ? `Ouvrir ${eventTitle(pickedEvent)}`
                  : "Choisissez un événement"}
            </span>
          </button>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
