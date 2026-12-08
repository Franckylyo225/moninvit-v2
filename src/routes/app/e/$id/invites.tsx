import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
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
} from "lucide-react";
import { useEditorEvent } from "../$id";
import {
  getEventGuests,
  deleteGuest,
} from "@/lib/event.functions";
import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";
import { GuestSheet } from "@/components/guests/GuestSheet";
import { GuestImportSheet } from "@/components/guests/GuestImportSheet";
import { GuestDetailSheet } from "@/components/guests/GuestDetailSheet";

export const Route = createFileRoute("/app/e/$id/invites")({
  head: () => ({ meta: [{ title: "Invités — MonInvit" }] }),
  component: InvitesPage,
});

type RsvpStatus = "confirmed" | "declined" | "pending";

function guestRsvpStatus(guest: Guest, rsvps: RsvpRow[]): RsvpStatus {
  const guestRsvps = rsvps.filter((r) => r.guestId === guest.id);
  if (guestRsvps.length === 0) return "pending";
  if (guestRsvps.some((r) => r.attending)) return "confirmed";
  return "declined";
}

function statusMeta(s: RsvpStatus) {
  switch (s) {
    case "confirmed":
      return { label: "Confirmé", color: "bg-green-100 text-green-700", Icon: CheckCircle2 };
    case "declined":
      return { label: "Décliné", color: "bg-red-100 text-red-700", Icon: XCircle };
    case "pending":
      return { label: "En attente", color: "bg-amber-100 text-amber-700", Icon: Clock };
  }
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

  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RsvpStatus | "all">("all");
  const [sheet, setSheet] = useState<"add" | "import" | null>(null);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [detailGuest, setDetailGuest] = useState<Guest | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isSelectMode = selectedIds.size > 0;

  const loadGuests = useCallback(async () => {
    setLoading(true);
    const data = await getEventGuests({ data: { eventId: event.id } });
    if (data) {
      setGuests(data.guests);
      setRsvps(data.rsvps);
    }
    setLoading(false);
  }, [event.id]);

  // Load on mount
  useState(() => { loadGuests(); });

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

  const tier = event.tier || "standard";
  const guestCap = tier === "standard" ? 100 : null;
  const showCapGauge = guestCap && stats.total >= 50;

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

  return (
    <div className="pb-24">
      {/* Tab toggle: Liste / Plan de table */}
      <div className="flex border-b border-encre-100">
        <div className="flex-1 border-b-2 border-framboise-500 py-3 text-center text-[14px] font-bold text-framboise-500">
          Liste des invités
        </div>
        <Link
          to={"/app/e/$id/plan-de-table" as const}
          params={{ id }}
          className="flex-1 py-3 text-center text-[14px] font-bold text-encre-400 transition hover:text-encre-700"
        >
          Plan de table
        </Link>
      </div>

      {/* Standard cap gauge */}
      {showCapGauge && (
        <div className="mx-4 mt-3 flex items-center gap-3 rounded-carte bg-white px-4 py-3 ring-1 ring-encre-100">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-bold">{stats.total} sur {guestCap} invités</span>
              <span className="font-bold text-encre-500">Plafond Standard</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-encre-100">
              <div
                className={`h-full rounded-full transition-all ${stats.total >= guestCap! ? "bg-framboise-500" : "bg-green-500"}`}
                style={{ width: `${Math.min(100, (stats.total / guestCap!) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Selection bar */}
      {isSelectMode ? (
        <div className="flex items-center justify-between px-4 pt-3">
          <span className="text-[14px] font-bold">{selectedIds.size} sélectionné{selectedIds.size > 1 ? "s" : ""}</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={selectAll} className="text-[13px] font-bold text-encre-500">
              Tout sélectionner
            </button>
            <button type="button" onClick={clearSelection} className="text-[13px] font-bold text-framboise-500">
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="px-4 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-titre text-[24px] font-semibold">Mes invités</h1>
                <p className="text-[13px] text-encre-500">
                  {stats.total} invité{stats.total > 1 ? "s" : ""} ·{" "}
                  {stats.totalHeads} personne{stats.totalHeads > 1 ? "s" : ""} attendue{stats.totalHeads > 1 ? "s" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheet("import")}
                className="flex items-center gap-1.5 rounded-bouton border border-encre-200 px-3 py-2 text-[13px] font-bold text-encre-700"
              >
                <Upload className="size-4" /> Importer
              </button>
            </div>
          </div>
        </>
      )}

      {/* Stats badges */}
      <div className="mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {([
          { key: "all" as const, label: "Tous", count: stats.total, color: "bg-encre-100 text-encre-700" },
          { key: "confirmed" as const, label: "Confirmés", count: stats.confirmed, color: "bg-green-100 text-green-700" },
          { key: "pending" as const, label: "En attente", count: stats.pending, color: "bg-amber-100 text-amber-700" },
          { key: "declined" as const, label: "Déclinés", count: stats.declined, color: "bg-red-100 text-red-700" },
        ] as const).map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatusFilter(s.key)}
            className={`flex shrink-0 items-center gap-1.5 rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${
              statusFilter === s.key
                ? `${s.color} ring-2 ring-offset-1 ring-encre-300`
                : "bg-encre-50 text-encre-500"
            }`}
          >
            {s.label}
            <span className="tabular-nums">{s.count}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mt-3 px-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-encre-400" />
          <input
            type="text"
            placeholder="Rechercher un invité..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 w-full rounded-champ border border-encre-200 bg-white pl-9 pr-3 text-[14px] outline-none transition focus:border-encre-900 focus:ring-2 focus:ring-framboise-500/15"
          />
        </div>
      </div>

      {/* Guest list */}
      <div className="mt-4 flex flex-col gap-1.5 px-4">
        {loading && (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-carte bg-encre-100" />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="rounded-carte bg-white px-4 py-10 text-center ring-1 ring-encre-100">
            <Users className="mx-auto size-10 text-encre-300" />
            <p className="mt-3 text-[15px] font-bold">
              {guests.length === 0 ? "Aucun invité" : "Aucun résultat"}
            </p>
            <p className="mt-1 text-[13px] text-encre-500">
              {guests.length === 0
                ? "Ajoutez vos premiers invités pour commencer."
                : "Essayez un autre terme de recherche."}
            </p>
          </div>
        )}

        {!loading &&
          filtered.map((g) => {
            const status = guestRsvpStatus(g, rsvps);
            const meta = statusMeta(status);
            const initials = g.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            const isSelected = selectedIds.has(g.id);

            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  if (isSelectMode) toggleSelect(g.id);
                  else setDetailGuest(g);
                }}
                onContextMenu={(e) => { e.preventDefault(); toggleSelect(g.id); }}
                className={`flex items-center gap-3 rounded-carte bg-white px-4 py-3 text-left ring-1 transition hover:ring-encre-200 active:scale-[0.99] ${
                  isSelected ? "ring-framboise-500 bg-framboise-500/5" : "ring-encre-100"
                }`}
              >
                {isSelectMode ? (
                  <div className={`grid size-10 shrink-0 place-items-center rounded-full border-2 transition ${
                    isSelected ? "border-framboise-500 bg-framboise-500" : "border-encre-200 bg-white"
                  }`}>
                    {isSelected && (
                      <svg className="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ) : (
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-encre-100 text-[12px] font-bold text-encre-600">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{g.name}</p>
                  <p className="truncate text-[12px] text-encre-500">
                    {g.groupName || GUEST_TYPES[g.guestType] || "Invité"}
                    {g.allowedPlusOnes > 0 && <span> · +{g.allowedPlusOnes}</span>}
                    {g.ceremonyIds.length > 0 && (
                      <span> · invité le {new Date(g.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                    )}
                  </p>
                </div>
                <span className={`flex shrink-0 items-center gap-1 rounded-pilule px-2 py-0.5 text-[11px] font-bold ${meta.color}`}>
                  {meta.label}
                </span>
              </button>
            );
          })}
      </div>

      {/* Bottom actions */}
      <div className="fixed inset-x-0 bottom-16 z-20 px-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto max-w-xl">
          {isSelectMode ? (
            <div className="flex gap-2">
              <button
                type="button"
                className="flex h-[48px] flex-1 items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[14px] font-extrabold text-white transition hover:bg-framboise-600"
              >
                <MessageCircle className="size-4" />
                Relancer les {selectedIds.size}
              </button>
              <button
                type="button"
                className="flex h-[48px] items-center justify-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 text-[14px] font-bold transition hover:bg-encre-50"
              >
                Groupe
              </button>
              <button
                type="button"
                className="flex h-[48px] items-center justify-center rounded-bouton border border-encre-200 bg-white px-3 transition hover:bg-encre-50"
              >
                ···
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSheet("add")}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-bouton bg-framboise-500 text-[16px] font-extrabold text-white transition hover:bg-framboise-600"
            >
              <Plus className="size-5" />
              Ajouter un invité
            </button>
          )}
        </div>
      </div>

      {/* Guest detail sheet (C6) */}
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
