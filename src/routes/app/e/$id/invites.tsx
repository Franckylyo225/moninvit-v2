import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { guestsQuery, useInvalidateEvent } from "@/lib/event-queries";
import { Bone, GuestListSkeleton } from "@/components/app/skeletons";
import {
  Search,
  Plus,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Download,
  Upload,
  MessageCircle,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import {
  deleteGuest,
} from "@/lib/event.functions";
import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";
import { GuestSheet } from "@/components/guests/GuestSheet";
import { GuestImportSheet } from "@/components/guests/GuestImportSheet";
import { GuestDetailSheet } from "@/components/guests/GuestDetailSheet";
import { BackLink } from "@/components/app/back-link";

const EMPTY_GUESTS: Guest[] = [];
const EMPTY_RSVPS: RsvpRow[] = [];

export const Route = createFileRoute("/app/e/$id/invites")({
  head: () => ({ meta: [{ title: "Invités — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(guestsQuery(params.id));
  },
  component: InvitesPage,
});

type RsvpStatus = "confirmed" | "declined" | "pending";

function guestRsvpStatus(guest: Guest, rsvps: RsvpRow[]): RsvpStatus {
  const guestRsvps = rsvps.filter((r) => r.guestId === guest.id);
  if (guestRsvps.length === 0) return "pending";
  if (guestRsvps.some((r) => r.attending)) return "confirmed";
  return "declined";
}

const AVATAR_COLORS = [
  "#E82050", "#3E66B0", "#C98A1B", "#8A4A6A", "#1F8A55", "#6B625E", "#A3163A",
  "#2D7A9C", "#7C5BBF", "#D4722A",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

const GUEST_TYPES: Record<string, string> = {
  parent_mariee: "Parent mariée",
  parent_marie: "Parent marié",
  ami_mariee: "Ami mariée",
  ami_marie: "Ami marié",
  collegue_mariee: "Collègue mariée",
  collegue_marie: "Collègue marié",
  vip: "VIP",
  intervenant: "Intervenant",
  partenaire: "Partenaire",
  autre: "Autre",
};

function InvitesPage() {
  const { event, ceremonies } = useEditorEvent();
  const { id } = Route.useParams();

  const guestsData = useQuery(guestsQuery(id));
  const guests: Guest[] = guestsData.data?.guests ?? EMPTY_GUESTS;
  const rsvps: RsvpRow[] = guestsData.data?.rsvps ?? EMPTY_RSVPS;
  const loading = guestsData.isPending;
  const invalidate = useInvalidateEvent(id);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [statusFilter, setStatusFilter] = useState<RsvpStatus | "all">("all");
  const [sheet, setSheet] = useState<"add" | "import" | null>(null);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [detailGuest, setDetailGuest] = useState<Guest | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isSelectMode = selectedIds.size > 0;

  // Après un ajout, une modification ou une suppression : invités, tableau de
  // bord et statistiques sont relus ensemble.
  const loadGuests = useCallback(() => invalidate(), [invalidate]);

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
      list = list.filter((g) => guestRsvpStatus(g, rsvps) === statusFilter);
    }
    return list;
  }, [guests, rsvps, query, statusFilter]);

  const stats = useMemo(() => {
    let confirmed = 0;
    let declined = 0;
    let pending = 0;
    let totalHeads = 0;
    for (const g of guests) {
      const s = guestRsvpStatus(g, rsvps);
      if (s === "confirmed") {
        confirmed++;
        const gRsvps = rsvps.filter((r) => r.guestId === g.id && r.attending);
        totalHeads += 1 + gRsvps.reduce((a, r) => a + r.companions, 0);
      } else if (s === "declined") declined++;
      else pending++;
    }
    return { total: guests.length, confirmed, declined, pending, totalHeads };
  }, [guests, rsvps]);

  const handleDelete = async (guestId: string) => {
    await deleteGuest({ data: { guestId } });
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

  return (
    <div className="px-5 pt-2 pb-28">
      {/* V3 Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="accueil" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Invités</h1>
        <button
          type="button"
          onClick={() => setShowSearch(!showSearch)}
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
          aria-label="Rechercher"
        >
          <Search size={20} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
          aria-label="Filtrer"
        >
          <SlidersHorizontal size={20} strokeWidth={1.8} />
        </button>
      </div>

      {/* Search bar (expandable) */}
      {showSearch && (
        <div className="relative mt-1 mb-3">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-v3-muted" />
          <input
            type="text"
            placeholder="Rechercher un invité..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="h-[50px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pl-10 pr-4 font-site text-[15px] font-semibold text-v3-ink outline-none focus:border-v3-ink"
          />
        </div>
      )}

      {/* Summary card : en squelette tant que les chiffres ne sont pas là. */}
      {loading ? (
        <div aria-hidden="true" className="mt-1.5 rounded-feuille border border-v3-border bg-white p-4.5">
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
      <div className="mt-1.5 rounded-feuille border border-v3-border bg-white p-4.5">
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
        <div className="mt-2.5 flex gap-4 text-[12.5px] font-semibold">
          <span className="flex items-center gap-1.5">
            <i className="inline-block size-2 rounded-pilule bg-v3-ink" />
            {stats.confirmed} viennent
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
        {/* Relance CTA */}
        {stats.pending > 0 && (
          <button
            type="button"
            className="mt-4 flex h-[46px] w-full items-center justify-center gap-2.5 rounded-pilule bg-v3-ink text-[14.5px] font-bold text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.4-2-1.4-2.4-2.4l1-1-1-2z" fill="currentColor" stroke="none" /></svg>
            Relancer les {stats.pending} en attente
          </button>
        )}
      </div>
      )}

      {/* Filter chips */}
      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1.5 scrollbar-none">
        {([
          { key: "all" as const, label: "Tous" },
          { key: "confirmed" as const, label: "Viennent" },
          { key: "pending" as const, label: "En attente" },
        ] as const).map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatusFilter(s.key)}
            className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-pilule px-4 text-[14px] font-semibold transition ${
              statusFilter === s.key
                ? "border border-v3-ink bg-v3-ink text-white"
                : "border border-v3-border-soft bg-white"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Selection bar */}
      {isSelectMode && (
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[14px] font-bold">{selectedIds.size} sélectionné{selectedIds.size > 1 ? "s" : ""}</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={selectAll} className="text-[13px] font-bold text-v3-muted">
              Tout sélectionner
            </button>
            <button type="button" onClick={clearSelection} className="text-[13px] font-bold text-framboise-500">
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Guest list */}
      <div className="mt-2">
        {loading && <GuestListSkeleton />}

        {!loading && filtered.length === 0 && (
          <div className="rounded-feuille border border-v3-border bg-white px-4 py-10 text-center">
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
            const status = guestRsvpStatus(g, rsvps);
            const initials = g.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            const isSelected = selectedIds.has(g.id);
            const bgColor = avatarColor(g.name);

            const statusPill = status === "confirmed"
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
                onContextMenu={(e) => { e.preventDefault(); toggleSelect(g.id); }}
                className="flex w-full items-center gap-3 border-b border-[#ECE6E1] py-3 text-left"
              >
                {isSelectMode ? (
                  <div className={`grid size-11 shrink-0 place-items-center rounded-pilule border-2 transition ${
                    isSelected ? "border-framboise-500 bg-framboise-500" : "border-v3-border-soft bg-white"
                  }`}>
                    {isSelected && (
                      <svg className="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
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
                    {g.groupName || GUEST_TYPES[g.guestType] || "Invité"}
                    {g.allowedPlusOnes > 0 && ` · ${1 + g.allowedPlusOnes} pers.`}
                  </span>
                </span>
                <span className={`inline-flex h-[26px] shrink-0 items-center rounded-pilule px-2.5 text-[12px] font-bold ${statusPill.bg} ${statusPill.text}`}>
                  {statusPill.label}
                </span>
              </button>
            );
          })}
      </div>

      {/* FAB */}
      <button
        type="button"
        onClick={() => setSheet("add")}
        className="fixed z-20 grid size-[58px] place-items-center rounded-pilule bg-framboise-500 text-white"
        style={{
          right: 20,
          bottom: "calc(max(16px, env(safe-area-inset-bottom)) + 8px)",
          boxShadow: "0 14px 30px rgba(232,32,80,.35)",
        }}
        aria-label="Ajouter des invités"
      >
        <Plus size={26} strokeWidth={2.4} />
      </button>

      {/* Guest detail sheet */}
      {detailGuest && (
        <GuestDetailSheet
          guest={detailGuest}
          rsvps={rsvps}
          ceremonies={ceremonies}
          eventSlug={event.slug}
          eventTitle={event.partner1Name && event.partner2Name ? `${event.partner1Name} & ${event.partner2Name}` : event.partner1Name || ""}
          eventDate={event.eventDate ? new Date(event.eventDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : ""}
          onClose={() => setDetailGuest(null)}
          onEdit={() => { setEditingGuest(detailGuest); setDetailGuest(null); }}
        />
      )}

      {/* Add/edit sheet */}
      {(sheet === "add" || editingGuest) && (
        <GuestSheet
          guest={editingGuest}
          eventId={event.id}
          ceremonies={ceremonies}
          family={event.family}
          onClose={() => { setSheet(null); setEditingGuest(null); }}
          onSaved={() => { setSheet(null); setEditingGuest(null); loadGuests(); }}
          onDelete={editingGuest ? () => { handleDelete(editingGuest.id); setEditingGuest(null); } : undefined}
        />
      )}

      {/* Import sheet */}
      {sheet === "import" && (
        <GuestImportSheet
          eventId={event.id}
          ceremonies={ceremonies}
          onClose={() => setSheet(null)}
          onImported={() => { setSheet(null); loadGuests(); }}
        />
      )}
    </div>
  );
}
