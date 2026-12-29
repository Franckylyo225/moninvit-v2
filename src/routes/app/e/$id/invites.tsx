import { tallyReplies, type ReplyStatus } from "@/lib/replies";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { guestsQuery, useInvalidateEvent } from "@/lib/event-queries";
import { Bone, GuestListSkeleton } from "@/components/app/skeletons";
import { Search, Plus, Users, Settings2, ChevronRight, Upload } from "lucide-react";
import { useWedding } from "@/lib/wedding-store";
import { useEditorEvent } from "@/lib/event-editor-context";
import { deleteGuest } from "@/lib/event.functions";
import type { Guest, RsvpRow } from "@/lib/event.functions";
import { toast } from "sonner";
import { GuestSheet } from "@/components/guests/GuestSheet";
import { guestGroupLabel } from "@/lib/guest-groups";
import { GuestImportSheet } from "@/components/guests/GuestImportSheet";
import { GuestDetailSheet, WhatsAppIcon } from "@/components/guests/GuestDetailSheet";
import { InvitationSettingsSheet } from "@/components/guests/InvitationSettingsSheet";
import { RelanceSheet } from "@/components/guests/RelanceSheet";
import { isCustomTemplate } from "@/lib/invite-message";
import { BackLink } from "@/components/app/back-link";
import { AsideCard, Columns, HeaderButton, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";

const EMPTY_GUESTS: Guest[] = [];
const EMPTY_RSVPS: RsvpRow[] = [];

export const Route = createFileRoute("/app/e/$id/invites")({
  // Depuis l'éditeur : toucher le formulaire de réponse ouvre ses réglages.
  validateSearch: (search: Record<string, unknown>): { reglages?: true } => ({
    reglages: search.reglages === true || search.reglages === "true" ? true : undefined,
  }),
  head: () => ({ meta: [{ title: "Invités — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(guestsQuery(params.id));
  },
  component: InvitesPage,
});

const AVATAR_COLORS = [
  "#E82050",
  "#3E66B0",
  "#C98A1B",
  "#8A4A6A",
  "#1F8A55",
  "#6B625E",
  "#A3163A",
  "#2D7A9C",
  "#7C5BBF",
  "#D4722A",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function InvitesPage() {
  const { event, ceremonies, reload } = useEditorEvent();
  const { eventId: storeEventId, refreshActiveWedding } = useWedding();
  const { id } = Route.useParams();
  const desktop = useIsDesktop();

  const guestsData = useQuery(guestsQuery(id));
  const guests: Guest[] = guestsData.data?.guests ?? EMPTY_GUESTS;
  const rsvps: RsvpRow[] = guestsData.data?.rsvps ?? EMPTY_RSVPS;
  const loading = guestsData.isPending;
  const invalidate = useInvalidateEvent(id);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ReplyStatus | "all">("all");
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const { reglages } = Route.useSearch();
  const [sheet, setSheet] = useState<"add" | "import" | "settings" | "relance" | null>(
    reglages ? "settings" : null,
  );
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [detailGuest, setDetailGuest] = useState<Guest | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isSelectMode = selectedIds.size > 0;

  // Après un ajout, une modification ou une suppression : invités, tableau de
  // bord et statistiques sont relus ensemble.
  const loadGuests = useCallback(() => invalidate(), [invalidate]);

  const tally = useMemo(() => tallyReplies(guests, rsvps), [guests, rsvps]);
  const statusOf = useCallback(
    (g: Guest): ReplyStatus => tally.byGuest.get(g.id)?.status ?? "pending",
    [tally],
  );

  const filtered = useMemo(() => {
    let list = guests;
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.phone?.toLowerCase().includes(q) ||
          g.email?.toLowerCase().includes(q) ||
          g.groupName?.toLowerCase().includes(q),
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((g) => statusOf(g) === statusFilter);
    }
    if (groupFilter) list = list.filter((g) => g.guestType === groupFilter);
    return list;
  }, [guests, statusOf, query, statusFilter, groupFilter]);

  // Groupes réellement présents dans la liste, pour les filtres.
  const groupsInList = useMemo(() => {
    const seen = new Map<string, number>();
    for (const g of guests) {
      if (!g.guestType || g.guestType === "autre" || !guestGroupLabel(g.guestType)) continue;
      seen.set(g.guestType, (seen.get(g.guestType) ?? 0) + 1);
    }
    return [...seen.entries()].sort((a, b) => b[1] - a[1]);
  }, [guests]);

  const pendingGuests = useMemo(
    () => guests.filter((g) => statusOf(g) === "pending"),
    [guests, statusOf],
  );

  const stats = {
    total: guests.length,
    // Les invités de la liste, comme les filtres ; les autres sont dits à part.
    confirmed: guests.filter((g) => statusOf(g) === "confirmed").length,
    declined: guests.filter((g) => statusOf(g) === "declined").length,
    pending: pendingGuests.length,
    totalHeads: tally.confirmedHeads,
    unlisted: tally.unlisted.length,
  };

  const handleDelete = async (guestId: string) => {
    try {
      await deleteGuest({ data: { guestId } });
      toast.success("Invité retiré");
    } catch (e) {
      console.error("[guests] delete", e);
      toast.error("La suppression n'a pas abouti. Réessayez.");
    }
    await loadGuests();
  };

  const toggleSelect = (guestId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(guestId)) next.delete(guestId);
      else next.add(guestId);
      return next;
    });
  };

  const selectAll = () => {
    setSelectedIds(new Set(filtered.map((g) => g.id)));
  };

  const clearSelection = () => setSelectedIds(new Set());

  const totalBar = stats.confirmed + stats.pending + stats.declined || 1;

  const summaryCard = loading ? (
    <div
      aria-hidden="true"
      className="mt-1.5 rounded-feuille lg:mt-0 lg:rounded-[26px] border border-v3-border bg-white p-4.5"
    >
      <div className="flex items-end gap-2">
        <Bone className="h-10 w-12" />
        <Bone className="mb-1 h-3.5 w-48" />
      </div>
      <Bone className="mt-3.5 h-2.5 rounded-[10px]" />
      <div className="mt-2.5 flex gap-4">
        <Bone className="h-3 w-20" />
        <Bone className="h-3 w-24" />
        <Bone className="h-3 w-12" />
      </div>
    </div>
  ) : (
    <div className="mt-1.5 rounded-feuille lg:mt-0 lg:rounded-[26px] border border-v3-border bg-white p-4.5">
      <div className="flex items-baseline gap-2">
        <b className="text-[40px] leading-none tracking-tighter">{stats.totalHeads}</b>
        <span className="text-[14px] text-v3-muted">
          personnes attendues · {stats.total} invités
        </span>
      </div>
      {/* Stacked bar */}
      <div className="mt-3.5 flex h-2.5 gap-[3px] overflow-hidden rounded-[10px]">
        {stats.confirmed > 0 && (
          <span
            className="rounded-[10px] bg-v3-ink"
            style={{ width: `${(stats.confirmed / totalBar) * 100}%` }}
          />
        )}
        {stats.pending > 0 && (
          <span
            className="rounded-[10px] bg-[#E9B44C]"
            style={{ width: `${(stats.pending / totalBar) * 100}%` }}
          />
        )}
        {stats.declined > 0 && (
          <span
            className="rounded-[10px] bg-v3-border-soft"
            style={{ width: `${(stats.declined / totalBar) * 100}%` }}
          />
        )}
      </div>
      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 whitespace-nowrap text-[12.5px] font-semibold">
        <span className="flex items-center gap-1.5">
          <i className="inline-block size-2 rounded-pilule bg-v3-ink" />
          {stats.confirmed} {stats.confirmed > 1 ? "viennent" : "vient"}
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block size-2 rounded-pilule bg-[#E9B44C]" />
          {stats.pending} en attente
        </span>
        <span className="flex items-center gap-1.5 text-v3-muted">
          <i className="inline-block size-2 rounded-pilule bg-v3-border-soft" />
          {stats.declined} non
        </span>
      </div>
      {stats.unlisted > 0 && (
        <p className="mt-2.5 text-[12.5px] leading-snug text-v3-muted">
          {stats.unlisted > 1
            ? `${stats.unlisted} autres réponses viennent de personnes hors de cette liste.`
            : "1 autre réponse vient d'une personne hors de cette liste."}
        </p>
      )}
      {/* Relance CTA */}
      {stats.pending > 0 && (
        <button
          type="button"
          onClick={() => setSheet("relance")}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-pilule bg-v3-ink px-3 text-[14.5px] font-bold text-white transition active:scale-[0.98] lg:max-xl:gap-1.5 lg:max-xl:px-2 lg:max-xl:text-[12.5px]"
        >
          <WhatsAppIcon />
          Relancer {stats.pending > 1 ? `les ${stats.pending} invités` : "l'invité"} en attente
        </button>
      )}
    </div>
  );

  const settingsCard = (
    <button
      type="button"
      onClick={() => setSheet("settings")}
      className="mt-3 lg:mt-0 flex min-h-[60px] w-full items-center gap-3 rounded-feuille border border-v3-border bg-white px-4 py-2.5 text-left transition active:scale-[0.99]"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-v3-bg">
        <Settings2 size={19} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight">Réglages de l'invitation</b>
        <span className="mt-0.5 block truncate text-[12.5px] font-semibold text-v3-muted">
          {event.rsvpEnabled
            ? event.rsvpQuota
              ? `Réponses ouvertes · ${stats.totalHeads}/${event.rsvpQuota} places`
              : "Réponses ouvertes · sans limite"
            : "Réponses en ligne désactivées"}
          {" · "}
          {isCustomTemplate(event.whatsappInviteTemplate, event.kind)
            ? "message personnalisé"
            : "message proposé"}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-v3-muted-light" />
    </button>
  );

  // Colonne de droite, sur ordinateur : les mêmes fenêtres que le bouton « + ».
  const addCard = (
    <AsideCard title="Ajouter des invités">
      <div className="grid gap-2.5">
        {(
          [
            ["add", Plus, "Un par un", "Nom, téléphone, groupe"],
            ["import", Upload, "Importer une liste", "Contacts collés ou fichier CSV"],
          ] as const
        ).map(([key, Icon, title, sub]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSheet(key)}
            className="flex min-h-[64px] items-center gap-3 rounded-[20px] border border-v3-border px-3 py-2.5 text-left transition hover:border-v3-hover active:scale-[0.99]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-v3-bg">
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[14.5px] leading-tight">{title}</b>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-v3-muted">{sub}</span>
            </span>
          </button>
        ))}
      </div>
    </AsideCard>
  );
  const groupsCard = groupsInList.length > 0 && (
    <AsideCard
      title="Groupes"
      action={
        groupFilter && (
          <button
            type="button"
            onClick={() => setGroupFilter(null)}
            className="-my-2.5 inline-flex h-11 items-center text-[13px] font-bold underline underline-offset-[3px]"
          >
            Tout voir
          </button>
        )
      }
    >
      <ul className="-mx-2">
        {groupsInList.map(([g, n]) => (
          <li key={g}>
            <button
              type="button"
              aria-pressed={groupFilter === g}
              onClick={() => setGroupFilter(groupFilter === g ? null : g)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-[12px] px-2 text-left text-[14px] transition ${
                groupFilter === g ? "bg-v3-ink text-white" : "hover:bg-v3-bg"
              }`}
            >
              <i
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ background: avatarColor(g) }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate">{guestGroupLabel(g)}</span>
              <b className="tabular-nums">{n}</b>
            </button>
          </li>
        ))}
      </ul>
    </AsideCard>
  );

  const searchField = (
    <div className="relative mt-1 mb-3 lg:m-0">
      <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-v3-muted" />
      <input
        type="text"
        placeholder="Rechercher un invité..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus={!desktop}
        className="h-[50px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pl-10 pr-4 font-site text-[15px] font-semibold text-v3-ink outline-none focus:border-v3-ink"
      />
    </div>
  );

  return (
    <div className={`${pageClass} pb-28 lg:pb-12`}>
      {/* V3 Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="accueil" />
        <h1 className="flex-1 text-[26px] font-bold lg:text-[30px] tracking-tight">Invités</h1>
        <button
          type="button"
          onClick={() => setShowSearch(!showSearch)}
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white lg:hidden"
          aria-label="Rechercher"
        >
          <Search size={20} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={() => setSheet("settings")}
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95 lg:hidden"
          aria-label="Réglages de l'invitation"
        >
          <Settings2 size={20} strokeWidth={1.8} />
        </button>
        <HeaderButton primary onClick={() => setSheet("add")}>
          <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
          Ajouter des invités
        </HeaderButton>
      </div>

      {!desktop && showSearch && searchField}

      {!desktop && summaryCard}
      {!desktop && settingsCard}

      <Columns
        desktop={desktop}
        label="Résumé et ajout d'invités"
        className="mt-2"
        aside={
          <>
            {summaryCard}
            {addCard}
            {groupsCard}
            {settingsCard}
          </>
        }
      >
        {desktop && searchField}

        {/* Filter chips */}
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1.5 scrollbar-none lg:mx-0 lg:mt-3 lg:flex-wrap lg:px-0">
          {(
            [
              { key: "all" as const, label: "Tous", n: stats.total },
              { key: "confirmed" as const, label: "Viennent", n: stats.confirmed },
              { key: "pending" as const, label: "En attente", n: stats.pending },
              { key: "declined" as const, label: "Ne viennent pas", n: stats.declined },
            ] as const
          )
            .filter((c) => c.key === "all" || c.n > 0 || statusFilter === c.key)
            .map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={statusFilter === c.key}
                onClick={() => setStatusFilter(c.key)}
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule px-4 text-[14px] font-semibold transition active:scale-[0.97] ${
                  statusFilter === c.key
                    ? "border border-v3-ink bg-v3-ink text-white"
                    : "border border-v3-border-soft bg-white"
                }`}
              >
                {c.label}
              </button>
            ))}
          {(desktop ? [] : groupsInList).map(([g]) => (
            <button
              key={g}
              type="button"
              aria-pressed={groupFilter === g}
              onClick={() => setGroupFilter(groupFilter === g ? null : g)}
              className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pilule px-4 text-[14px] font-semibold transition active:scale-[0.97] ${
                groupFilter === g
                  ? "border border-v3-ink bg-v3-ink text-white"
                  : "border border-dashed border-v3-hover bg-white"
              }`}
            >
              {guestGroupLabel(g)}
            </button>
          ))}
        </div>

        {/* Selection bar */}
        {isSelectMode && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[14px] font-bold">
              {selectedIds.size} sélectionné{selectedIds.size > 1 ? "s" : ""}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={selectAll}
                className="text-[13px] font-bold text-v3-muted"
              >
                Tout sélectionner
              </button>
              <button
                type="button"
                onClick={clearSelection}
                className="text-[13px] font-bold text-framboise-500"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Guest list */}
        <div className="mt-2 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:px-5 lg:py-2 lg:[&>button:last-child]:border-b-0">
          {loading && <GuestListSkeleton />}

          {!loading && filtered.length === 0 && (
            <div className="rounded-feuille border border-v3-border bg-white px-4 py-10 text-center lg:border-0">
              <Users className="mx-auto size-10 text-v3-border-soft" />
              <p className="mt-3 text-[15px] font-bold">
                {guests.length === 0 ? "Aucun invité" : "Aucun résultat"}
              </p>
              <p className="mt-1 text-[13px] text-v3-muted">
                {guests.length === 0
                  ? "Ajoutez vos premiers invités pour commencer."
                  : "Essayez un autre terme de recherche."}
              </p>
            </div>
          )}

          {!loading &&
            filtered.map((g) => {
              const status = statusOf(g);
              const initials = g.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const isSelected = selectedIds.has(g.id);
              const bgColor = avatarColor(g.name);

              const statusPill =
                status === "confirmed"
                  ? { label: "Vient", bg: "bg-[#E6F6EC]", text: "text-[#1F8A55]" }
                  : status === "pending"
                    ? { label: "En attente", bg: "bg-[#FFF4E0]", text: "text-[#9A6512]" }
                    : { label: "Ne vient pas", bg: "bg-[#F3EEEA]", text: "text-v3-muted" };

              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    if (isSelectMode) toggleSelect(g.id);
                    else setDetailGuest(g);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleSelect(g.id);
                  }}
                  className="flex w-full items-center gap-3 border-b border-[#ECE6E1] py-3 text-left"
                >
                  {isSelectMode ? (
                    <div
                      className={`grid size-11 shrink-0 place-items-center rounded-pilule border-2 transition ${
                        isSelected
                          ? "border-framboise-500 bg-framboise-500"
                          : "border-v3-border-soft bg-white"
                      }`}
                    >
                      {isSelected && (
                        <svg
                          className="size-5 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  ) : (
                    <span
                      className="grid size-11 shrink-0 place-items-center rounded-pilule text-[14px] font-bold text-white"
                      style={{ backgroundColor: bgColor }}
                    >
                      {initials}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15px]">{g.name}</b>
                    <span className="text-[12.5px] text-v3-muted">
                      {g.groupName || guestGroupLabel(g.guestType) || "Invité"}
                      {g.allowedPlusOnes > 0 && ` · ${1 + g.allowedPlusOnes} pers.`}
                    </span>
                  </span>
                  <span
                    className={`inline-flex h-[26px] shrink-0 items-center rounded-pilule px-2.5 text-[12px] font-bold ${statusPill.bg} ${statusPill.text}`}
                  >
                    {statusPill.label}
                  </span>
                </button>
              );
            })}
        </div>
      </Columns>

      {/* FAB */}
      <button
        type="button"
        onClick={() => setSheet("add")}
        className="fixed right-5 z-20 grid size-[58px] place-items-center lg:hidden rounded-pilule bg-framboise-500 text-white"
        style={{
          bottom: "calc(max(16px, env(safe-area-inset-bottom)) + 8px)",
          boxShadow: "0 14px 30px rgba(232,32,80,.35)",
        }}
        aria-label="Ajouter des invités"
      >
        <Plus size={26} strokeWidth={2.4} />
      </button>

      {detailGuest && (
        <GuestDetailSheet
          guest={detailGuest}
          rsvps={rsvps}
          ceremonies={ceremonies}
          event={event}
          avatarColor={avatarColor(detailGuest.name)}
          onClose={() => setDetailGuest(null)}
          onEdit={() => {
            setEditingGuest(detailGuest);
            setDetailGuest(null);
          }}
          onEditMessage={() => {
            setDetailGuest(null);
            setSheet("settings");
          }}
        />
      )}

      {(sheet === "add" || editingGuest) && (
        <GuestSheet
          key={editingGuest?.id ?? "new"}
          guest={editingGuest}
          eventId={event.id}
          ceremonies={ceremonies}
          family={event.kind}
          onClose={() => {
            setSheet(null);
            setEditingGuest(null);
          }}
          onSaved={() => {
            setSheet(null);
            setEditingGuest(null);
            loadGuests();
          }}
          onDelete={
            editingGuest
              ? async () => {
                  const gid = editingGuest.id;
                  setEditingGuest(null);
                  await handleDelete(gid);
                }
              : undefined
          }
          onImport={() => setSheet("import")}
        />
      )}

      {sheet === "import" && (
        <GuestImportSheet
          eventId={event.id}
          ceremonies={ceremonies}
          onClose={() => setSheet(null)}
          onImported={() => {
            setSheet(null);
            loadGuests();
          }}
        />
      )}

      <InvitationSettingsSheet
        open={sheet === "settings"}
        onClose={() => setSheet(null)}
        event={event}
        confirmedSeats={stats.totalHeads}
        sampleGuestName={guests[0]?.name}
        onSaved={() => {
          reload();
          // L'aperçu de la page lit l'événement en mémoire : il suit aussi.
          if (storeEventId === event.id) refreshActiveWedding();
        }}
      />

      <RelanceSheet
        open={sheet === "relance"}
        onClose={() => setSheet(null)}
        event={event}
        pending={pendingGuests}
        onEditMessage={() => setSheet("settings")}
      />
    </div>
  );
}
