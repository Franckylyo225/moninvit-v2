import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { checkInQuery } from "@/lib/event-queries";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";
import { Search, Check, UserPlus, LayoutGrid, QrCode } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { checkInGuest } from "@/lib/event.functions";
import { PremiumGate, parentIsPremium } from "@/components/app/premium-gate";

export const Route = createFileRoute("/app/e/$id/plan-de-table_/accueil")({
  head: () => ({ meta: [{ title: "Mode accueil — MonInvit" }] }),
  loader: async ({ context, params, parentMatchPromise }) => {
    if (!(await parentIsPremium(parentMatchPromise))) return;
    void context.queryClient.prefetchQuery(checkInQuery(params.id));
  },
  component: GatedModeAccueil,
});

const EMPTY_GUESTS: AccueilGuest[] = [];

interface AccueilGuest {
  id: string;
  name: string;
  tableNumber: number | null;
  tableName: string | null;
  personCount: number;
  arrived: boolean;
}

function GatedModeAccueil() {
  return (
    <PremiumGate feature="plan-de-table" back="organisation">
      <ModeAccueil />
    </PremiumGate>
  );
}

function ModeAccueil() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const queryClient = useQueryClient();
  const checkIn = useQuery(checkInQuery(id));
  const guests: AccueilGuest[] = checkIn.data?.guests ?? EMPTY_GUESTS;
  const totalExpected = checkIn.data?.totalExpected ?? 0;
  const totalArrived = checkIn.data?.totalArrived ?? 0;
  const loading = checkIn.isPending;
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return guests;
    const q = query.toLowerCase();
    return guests.filter((g) => g.name.toLowerCase().includes(q));
  }, [guests, query]);

  const handleCheckIn = async (guestId: string, arrived: boolean) => {
    // Affiché tout de suite ; en cas d'échec, la liste serveur est relue.
    const key = checkInQuery(id).queryKey;
    await queryClient.cancelQueries({ queryKey: key });
    queryClient.setQueryData(key, (prev) =>
      prev
        ? {
            ...prev,
            guests: prev.guests.map((g) => (g.id === guestId ? { ...g, arrived } : g)),
            totalArrived: prev.totalArrived + (arrived ? 1 : -1),
          }
        : prev,
    );
    try {
      await checkInGuest({ data: { guestId, arrived } });
    } finally {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };

  const p1 = event.partner1Name || "";
  const p2 = event.partner2Name || "";
  const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Événement";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  const pct = totalExpected > 0 ? Math.round((totalArrived / totalExpected) * 100) : 0;

  if (loading) {
    return (
      <SkeletonRegion className="min-h-dvh bg-v3-ink px-4 pt-4">
        <div className="flex items-center justify-between">
          <Bone className="h-5 w-32 bg-white/15" />
          <Bone className="h-6 w-20 rounded-pilule bg-white/15" />
        </div>
        <Bone className="mt-2 h-3.5 w-48 bg-white/10" />
        <Bone className="mt-4 h-9 w-28 bg-white/15" />
        <Bone className="mt-3 h-2 rounded-pilule bg-white/10" />
        <Bone className="mt-5 h-12 rounded-pilule bg-white/10" />
        <div className="mt-4 flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <Bone key={i} className="h-[64px] rounded-[18px] bg-white/[0.07]" />
          ))}
        </div>
      </SkeletonRegion>
    );
  }

  return (
    <div className="min-h-dvh bg-v3-ink font-site text-white" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Header */}
      <div className="px-4 pb-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/media/d10bd409-logo-heart.png" alt="" className="size-5" />
            <span className="text-[14px] font-bold">Mode accueil</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-pilule bg-green-600 px-2.5 py-1">
            <span className="size-2 animate-pulse rounded-full bg-green-300" />
            <span className="text-[11px] font-bold">En direct</span>
          </div>
        </div>

        <p className="mt-1 text-[13px] text-white/60">
          {title} · {eventDate}
        </p>

        {/* Counter */}
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-[42px] font-extrabold tabular-nums leading-none">{totalArrived}</span>
            <span className="text-[16px] text-white/60">arrivés sur {totalExpected}</span>
          </div>
          {/* Progress bar */}
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#E6F6EC]0 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un invité..."
            className="h-[48px] w-full rounded-feuille border border-white/10 bg-white/5 pl-10 pr-4 text-[15px] text-white outline-none transition placeholder:text-white/40 focus:border-framboise-500"
            autoFocus
          />
          {query && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] text-white/40">
              {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* Guest list */}
      <div className="flex flex-col gap-1 px-4 pb-28">
        {filtered.map((g) => (
          <div
            key={g.id}
            className={`flex items-center gap-3 rounded-feuille px-4 py-3 transition ${
              g.arrived ? "bg-white/5" : "bg-white/[0.02]"
            }`}
          >
            {/* Table number badge */}
            <div
              className={`grid size-10 shrink-0 place-items-center rounded-full text-[14px] font-bold ${
                g.arrived
                  ? "bg-green-600/20 text-green-400"
                  : "border border-white/20 text-white/60"
              }`}
            >
              {g.tableNumber ?? "–"}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <p className={`truncate text-[15px] font-bold ${g.arrived ? "text-white/50 line-through" : ""}`}>
                {g.name}
              </p>
              <p className="text-[12px] text-white/40">
                {g.personCount} pers.{g.tableName ? ` · ${g.tableName}` : ""}
              </p>
            </div>

            {/* Check-in button */}
            <button
              type="button"
              onClick={() => handleCheckIn(g.id, !g.arrived)}
              className={`shrink-0 rounded-pilule px-4 py-2 text-[13px] font-bold transition ${
                g.arrived
                  ? "bg-green-600/20 text-green-400"
                  : "bg-green-600 text-white hover:bg-[#E6F6EC]0"
              }`}
            >
              {g.arrived ? (
                <span className="flex items-center gap-1.5">
                  <Check className="size-4" /> Arrivé
                </span>
              ) : (
                "Accueillir"
              )}
            </button>
          </div>
        ))}

        {filtered.length === 0 && query.trim() && (
          <div className="mt-4 text-center">
            <p className="text-[14px] text-white/50">Aucun résultat pour « {query} »</p>
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-v3-ink/95 backdrop-blur"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex h-16 max-w-xl items-center justify-center gap-3 px-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex flex-1 items-center justify-center gap-2 rounded-pilule border border-white/20 py-3 text-[14px] font-bold text-white"
          >
            <LayoutGrid className="size-4" />
            Plan de salle
          </button>
          <button
            type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-pilule border border-white/20 py-3 text-[14px] font-bold text-white"
          >
            <UserPlus className="size-4" />
            Invité imprévu
          </button>
        </div>

        {/* Shared access info */}
        <div className="mx-auto max-w-xl px-4 pb-3">
          <div className="rounded-[16px] bg-white/5 px-3 py-2.5 text-center text-[12px] text-white/50">
            Accès partagé avec <strong className="text-white/70">vos hôtesses</strong> via un lien d'accueil. Elles voient les noms et les tables, pas vos statistiques ni vos paiements.
          </div>
        </div>
      </div>
    </div>
  );
}
