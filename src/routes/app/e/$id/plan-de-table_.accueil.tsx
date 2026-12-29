import { eventLabel, eventName } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Download, Printer, Search } from "lucide-react";
import { checkInQuery } from "@/lib/event-queries";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";
import { useEditorEvent } from "@/lib/event-editor-context";
import { checkInGuest } from "@/lib/event.functions";
import { PremiumGate, parentIsPremium } from "@/components/app/premium-gate";
import { BackLink } from "@/components/app/back-link";
import { PremiumPill } from "@/components/organisation/ui";

export const Route = createFileRoute("/app/e/$id/plan-de-table_/accueil")({
  head: () => ({ meta: [{ title: "Accueil — MonInvit" }] }),
  loader: async ({ context, params, parentMatchPromise }) => {
    if (!(await parentIsPremium(parentMatchPromise))) return;
    void context.queryClient.prefetchQuery(checkInQuery(params.id));
  },
  component: GatedModeAccueil,
});

interface AccueilGuest {
  id: string;
  name: string;
  tableNumber: number | null;
  tableName: string | null;
  personCount: number;
  arrived: boolean;
  arrivedAt?: string | null;
}
const EMPTY_GUESTS: AccueilGuest[] = [];

function GatedModeAccueil() {
  return (
    <PremiumGate feature="plan-de-table" back="organisation">
      <ModeAccueil />
    </PremiumGate>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** 18 h 42 */
const hourLabel = (iso: string) => {
  const d = new Date(iso);
  return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, "0")}`;
};

type Filter = "all" | "arrived" | "waiting";

function ModeAccueil() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const checkIn = useQuery(checkInQuery(id));
  const guests: AccueilGuest[] = checkIn.data?.guests ?? EMPTY_GUESTS;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const arrived = guests.filter((g) => g.arrived);
  const waiting = guests.length - arrived.length;
  const pct = guests.length > 0 ? Math.round((arrived.length / guests.length) * 100) : 0;
  const lastArrival = useMemo(() => {
    const times = arrived.map((g) => g.arrivedAt).filter((t): t is string => !!t);
    return times.length ? times.reduce((a, b) => (a > b ? a : b)) : null;
  }, [arrived]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests
      .filter((g) => (filter === "arrived" ? g.arrived : filter === "waiting" ? !g.arrived : true))
      .filter((g) => !q || g.name.toLowerCase().includes(q));
  }, [guests, query, filter]);

  const handleCheckIn = async (guestId: string, next: boolean) => {
    // Affiché tout de suite ; la liste serveur est relue ensuite.
    const key = checkInQuery(id).queryKey;
    await queryClient.cancelQueries({ queryKey: key });
    queryClient.setQueryData(key, (prev) =>
      prev
        ? {
            ...prev,
            guests: prev.guests.map((g) =>
              g.id === guestId
                ? { ...g, arrived: next, arrivedAt: next ? new Date().toISOString() : null }
                : g,
            ),
            totalArrived: prev.totalArrived + (next ? 1 : -1),
          }
        : prev,
    );
    try {
      await checkInGuest({ data: { guestId, arrived: next } });
    } finally {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };

  const name = eventName(event.kind, event.partner1Name, event.partner2Name) || "Événement";
  const title = event.kind === "mariage" ? name : eventLabel(event.kind, name);

  return (
    <div className="px-5 pt-2 pb-10">
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="plan-de-table" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Plan de table</h1>
        <PremiumPill />
      </div>

      <div
        className="mt-1 flex gap-1 rounded-pilule bg-[#ECE6E1] p-1"
        role="tablist"
        aria-label="Vues du plan de table"
      >
        {["Plan de salle", "Liste"].map((label) => (
          <Link
            key={label}
            to="/app/e/$id/plan-de-table"
            params={{ id }}
            role="tab"
            aria-selected="false"
            className="flex h-10 flex-1 items-center justify-center rounded-pilule text-[14px] font-semibold text-v3-ink"
          >
            {label}
          </Link>
        ))}
        <span
          role="tab"
          aria-selected="true"
          className="flex h-10 flex-1 items-center justify-center rounded-pilule bg-v3-ink text-[14px] font-semibold text-white"
        >
          Accueil
        </span>
      </div>

      <WelcomeQr slug={event.slug} published={event.isPublished} title={title} />

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-[20px] font-bold tracking-tight">Présences en direct</h2>
        <span className="inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-[#E6F6EC] px-2.5 text-[12px] font-bold text-[#1F8A55]">
          <i className="size-2 animate-pulse rounded-full bg-[#1F8A55]" aria-hidden="true" />
          En direct
        </span>
      </div>

      {checkIn.isPending ? (
        <SkeletonRegion className="mt-3">
          <Bone className="h-[110px] w-full rounded-[24px]" />
          <Bone className="mt-3 h-10 w-full rounded-pilule" />
          <Bone className="mt-3 h-[260px] w-full rounded-[24px]" />
        </SkeletonRegion>
      ) : (
        <>
          <div className="mt-3 rounded-[24px] border border-v3-border bg-white p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-v3-muted">Arrivés</span>
              <span>
                <b className="text-[28px] tracking-tight tabular-nums">{arrived.length}</b>
                <span className="text-v3-muted"> / {guests.length}</span>
              </span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[#F3EFEB]"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Part des invités arrivés"
            >
              <div
                className="h-full rounded-full bg-[#1F8A55] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[12.5px] text-v3-muted">
              <span>
                {waiting} encore attendu{waiting > 1 ? "s" : ""}
              </span>
              {lastArrival && <span>Dernière arrivée à {hourLabel(lastArrival)}</span>}
            </div>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto">
            {(
              [
                ["all", `Tous · ${guests.length}`],
                ["arrived", `Arrivés · ${arrived.length}`],
                ["waiting", `Attendus · ${waiting}`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
                className={`flex h-10 shrink-0 items-center rounded-pilule px-4 text-[13.5px] font-semibold ${filter === key ? "bg-v3-ink text-white" : "border border-v3-border-soft bg-white text-v3-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative mt-3">
            <Search
              className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-v3-muted-light"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un invité"
              aria-label="Rechercher un invité"
              className="h-[52px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pr-4 pl-12 text-[16px] font-semibold outline-none focus:border-v3-ink"
            />
          </div>

          <ul className="mt-3 divide-y divide-[#F1ECE8] rounded-[24px] border border-v3-border bg-white px-4">
            {filtered.map((g) => (
              <li key={g.id} className="flex items-center gap-3 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#F3EFEB] text-[13px] font-bold">
                  {initials(g.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px]">
                    {g.name}
                    {g.personCount > 1 && (
                      <span className="ml-1 font-semibold text-v3-muted">+{g.personCount - 1}</span>
                    )}
                  </b>
                  <span className="text-[12.5px] text-v3-muted">
                    {g.tableNumber != null ? `Table ${g.tableNumber}` : "Sans table"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCheckIn(g.id, !g.arrived)}
                  aria-label={
                    g.arrived ? `Annuler l'arrivée de ${g.name}` : `Marquer ${g.name} comme arrivé`
                  }
                  className="grid min-h-11 min-w-11 place-items-center"
                >
                  {g.arrived ? (
                    <span className="inline-flex h-[26px] items-center gap-1 rounded-pilule bg-[#E6F6EC] px-2.5 text-[12px] font-bold text-[#1F8A55]">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                      {g.arrivedAt ? hourLabel(g.arrivedAt) : "Arrivé"}
                    </span>
                  ) : (
                    <span className="inline-flex h-[26px] items-center rounded-pilule bg-[#F3EFEB] px-2.5 text-[12px] font-bold text-v3-muted">
                      Attendu
                    </span>
                  )}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="py-6 text-center text-[14px] text-v3-muted">
                {query.trim()
                  ? `Aucun résultat pour « ${query.trim()} »`
                  : "Aucun invité dans cette vue."}
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

/** L'affiche d'entrée : le QR code mène à la page « Trouver ma table ». */
function WelcomeQr({
  slug,
  published,
  title,
}: {
  slug: string | null;
  published: boolean;
  title: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const url =
    slug && typeof window !== "undefined" ? `${window.location.origin}/table/${slug}` : "";

  useEffect(() => {
    if (!url || !published) return;
    let alive = true;
    void import("qrcode").then(({ default: QRCode }) =>
      QRCode.toDataURL(url, {
        width: 1024,
        margin: 2,
        color: { dark: "#16110F", light: "#FFFFFF" },
      }).then((d) => {
        if (alive) setQr(d);
      }),
    );
    return () => {
      alive = false;
    };
  }, [url, published]);

  const print = () => {
    if (!qr) return;
    const w = window.open("", "_blank", "width=800,height=1000");
    if (!w) return;
    const safeTitle = title.replace(/[<>&]/g, "");
    w.document.write(
      `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Affiche d'accueil</title><style>
      @page{size:A4;margin:0}body{margin:0;font-family:system-ui,sans-serif;color:#16110F;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;text-align:center}
      h1{font-size:56px;margin:0 0 8px;font-weight:600}p{margin:0;font-size:26px;color:#6B625E}img{width:520px;height:520px;margin:36px 0}
      </style></head><body><h1>${safeTitle}</h1><p>Scannez pour trouver votre table</p><img src="${qr}" alt="QR code"><p>Ou rendez-vous sur ${url.replace(/[<>&"]/g, "")}</p></body></html>`,
    );
    w.document.close();
    w.focus();
    w.onload = () => w.print();
    setTimeout(() => w.print(), 400);
  };

  return (
    <div className="mt-3 rounded-[24px] border border-v3-border bg-white p-5 text-center">
      <p className="text-[12px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
        QR code d'accueil
      </p>
      <p className="mt-1 font-titre text-[24px] font-semibold">{title}</p>
      {published && slug ? (
        <>
          <div className="mx-auto mt-3 grid size-[200px] place-items-center rounded-[18px] border border-v3-border bg-white p-2">
            {qr ? (
              <img src={qr} alt={`QR code menant à ${url}`} className="size-full" />
            ) : (
              <Bone className="size-full rounded-[12px]" />
            )}
          </div>
          <p className="mt-3 text-[15px] font-bold">Scannez pour trouver votre table</p>
          <p className="text-[13px] text-v3-muted">À imprimer et placer à l'entrée de la salle</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={print}
              disabled={!qr}
              className="flex h-12 items-center justify-center gap-2 rounded-pilule bg-v3-ink text-[15px] font-bold text-white disabled:opacity-50"
            >
              <Printer size={17} aria-hidden="true" /> Imprimer
            </button>
            <a
              href={qr ?? undefined}
              download={`qr-accueil-${slug}.png`}
              aria-disabled={!qr}
              className="flex h-12 items-center justify-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[15px] font-bold"
            >
              <Download size={17} aria-hidden="true" /> Télécharger
            </a>
          </div>
          <p className="mt-2 text-[12px] text-v3-muted">
            Affiche A4 à imprimer, ou image à intégrer à vos supports
          </p>
        </>
      ) : (
        <p className="mx-auto mt-3 max-w-[280px] text-[14px] leading-relaxed text-v3-muted">
          Publiez votre page pour obtenir le QR code d'accueil : il mène vos invités à leur table.
        </p>
      )}
    </div>
  );
}
