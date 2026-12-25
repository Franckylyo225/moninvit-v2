import { eventName } from "@/lib/event-family";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Clock, MapPin, Search } from "lucide-react";
import { findGuestTable, registerArrival } from "@/lib/event.functions";

interface TableResult {
  guestId: string;
  arrived: boolean;
  guestName: string;
  personCount: number;
  tableName: string;
  tableNumber: number;
}

interface EventInfo {
  id: string;
  partner1Name: string;
  partner2Name: string;
  eventDate: string | null;
  city: string | null;
  family: string;
}

export const Route = createFileRoute("/table/$slug")({
  head: () => ({
    meta: [
      { title: "Trouvez votre table — MonInvit" },
      { name: "description", content: "Tapez votre nom pour trouver votre table." },
    ],
  }),
  loader: async ({ params }) => {
    const data = await findGuestTable({ data: { slug: params.slug, query: "" } });
    return data;
  },
  component: FindMyTable,
});

interface Arrival {
  guestName: string;
  personCount: number;
  tableNumber: number | null;
  tableName: string | null;
  alreadyArrived: boolean;
}

function FindMyTable() {
  const initialData = Route.useLoaderData() as {
    event: EventInfo;
    results: TableResult[];
    allTables?: Array<{ number: number; name: string }>;
    notOpenYet?: boolean;
    opensAt?: string;
  } | null;

  const { slug } = Route.useParams();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TableResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Recherche après une courte pause dans la frappe.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const data = await findGuestTable({ data: { slug, query: q } });
        if (cancelled) return;
        setResults(data?.results ?? []);
        setHasSearched(true);
      } catch {
        if (!cancelled) setError("La recherche n'a pas abouti. Réessayez dans un instant.");
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [query, slug]);

  if (!initialData || !initialData.event) {
    return (
      <Shell>
        <div className="my-auto text-center">
          <p className="font-titre text-[24px] font-semibold">Page introuvable</p>
          <p className="mt-2 text-[14px] text-v3-muted">
            Ce lien n'est plus valide ou l'événement n'est pas publié.
          </p>
        </div>
      </Shell>
    );
  }

  if (initialData.notOpenYet) {
    const opensDate = initialData.opensAt ? new Date(initialData.opensAt) : null;
    return (
      <Shell>
        <div className="my-auto text-center">
          <span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-white">
            <Clock className="size-8 text-v3-muted" />
          </span>
          <p className="font-titre text-[24px] font-semibold">Pas encore disponible</p>
          <p className="mt-2 text-[14px] text-v3-muted">
            Le plan de table sera accessible
            {opensDate && (
              <>
                {" "}
                le{" "}
                <b className="text-v3-ink">
                  {opensDate.toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </b>{" "}
                à{" "}
                <b className="text-v3-ink">
                  {opensDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </b>
              </>
            )}
            .
          </p>
          <p className="mt-4 text-[13px] text-v3-muted">Revenez un peu plus tard.</p>
        </div>
      </Shell>
    );
  }

  const ev = initialData.event;
  const allTables = initialData.allTables || [];
  const isMariage = ev.family === "mariage";
  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const title = eventName(ev.family, p1, p2) || "Événement";

  const arrive = async (input: { guestId: string }, key: string) => {
    setBusyId(key);
    setError(null);
    try {
      const out = await registerArrival({ data: { slug, ...input } });
      if (out.status === "ok") {
        setArrival(out);
      } else if (out.status === "not_open") {
        setError("Le plan de table n'est pas encore ouvert.");
      } else {
        setError("Nous ne retrouvons pas cette invitation. Adressez-vous à l'accueil.");
      }
    } catch {
      setError("Votre arrivée n'a pas pu être enregistrée. Réessayez dans un instant.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Shell>
      <div className="text-center">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-v3-muted-light">
          {isMariage ? "Bienvenue au mariage de" : "Bienvenue à"}
        </p>
        <h1 className="mt-1 font-titre text-[34px] leading-[1.1] font-semibold">{title}</h1>
        <p className="mt-2 text-[14px] text-v3-muted">
          Trouvez votre table et signalez votre arrivée.
        </p>
      </div>

      {arrival ? (
        <ArrivalCard arrival={arrival} allTables={allTables} />
      ) : (
        <>
          {
            <div className="mt-4">
              <div className="relative">
                <Search
                  className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-v3-muted-light"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Votre nom"
                  aria-label="Rechercher votre nom"
                  autoComplete="off"
                  className="h-[58px] w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white pr-4 pl-12 text-[17px] font-semibold outline-none focus:border-v3-ink"
                />
              </div>

              {hasSearched && results.length > 0 && (
                <ul className="mt-3 divide-y divide-[#F1ECE8] rounded-[24px] border border-v3-border bg-white px-4">
                  {results.map((r) => (
                    <li key={r.guestId} className="flex items-center gap-3 py-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#F3EFEB] text-[13px] font-bold">
                        {r.guestName
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-[15px]">{r.guestName}</b>
                        <span className="text-[12.5px] text-v3-muted">
                          {r.personCount > 1 ? `${r.personCount} personnes` : "1 personne"}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void arrive({ guestId: r.guestId }, r.guestId)}
                        disabled={busyId !== null}
                        className="inline-flex h-11 shrink-0 items-center rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-bold transition active:scale-95 disabled:opacity-50"
                      >
                        {busyId === r.guestId ? "…" : "C'est moi"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {hasSearched && results.length === 0 && (
                <p className="mt-3 rounded-[18px] bg-white px-4 py-3 text-[13.5px] leading-relaxed text-v3-muted">
                  Aucun nom ne correspond à « {query.trim()} ». Essayez uniquement votre nom de
                  famille, ou le nom de la personne qui a répondu pour vous.
                </p>
              )}

              <p className="mt-3 text-center text-[13px] text-v3-muted">
                Votre nom n'apparaît pas ? Adressez-vous à l'accueil.
              </p>
            </div>
          }

          {error && (
            <p
              role="alert"
              className="mt-3 text-center text-[13.5px] font-semibold text-framboise-500"
            >
              {error}
            </p>
          )}
        </>
      )}

      <div className="mt-auto pt-8">
        <a
          href={`/e/${slug}`}
          className="flex h-[54px] w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
        >
          Voir le programme de la journée
        </a>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-v3-bg text-v3-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-5 pt-10 pb-6">
        {children}
        <p className="flex items-center justify-center gap-1.5 pt-5 text-[11px] text-v3-muted-light">
          Invitation créée avec
          <img
            src="/media/a53d13c7-logo-moninvit.png"
            alt="MonInvit"
            className="inline-block h-3.5 w-auto opacity-70"
          />
        </p>
      </div>
    </div>
  );
}

function ArrivalCard({
  arrival,
  allTables,
}: {
  arrival: Arrival;
  allTables: Array<{ number: number; name: string }>;
}) {
  const first = arrival.guestName.split(/\s+/)[0];
  return (
    <div className="mt-5 rounded-[24px] border border-v3-border bg-white p-5" role="status">
      <div className="flex items-center gap-2 text-[13px] font-bold text-[#1F8A55]">
        <Check size={16} strokeWidth={2.6} aria-hidden="true" />
        {arrival.alreadyArrived ? "Arrivée déjà enregistrée" : "Arrivée enregistrée, merci"}
      </div>
      <div className="mt-3 flex items-center gap-4">
        <span className="min-w-0 flex-1">
          <b className="block text-[19px] leading-tight">Bienvenue {first}</b>
          <span className="text-[13px] text-v3-muted">
            {arrival.personCount > 1
              ? `Vous et vos invités · ${arrival.personCount} personnes`
              : "1 personne"}
          </span>
        </span>
        {arrival.tableNumber != null && (
          <span className="grid size-[84px] shrink-0 place-items-center rounded-[22px] bg-v3-ink text-center text-white">
            <span>
              <em className="block text-[10px] font-bold tracking-[0.1em] text-white/60 not-italic">
                TABLE
              </em>
              <b className="font-titre text-[38px] leading-none">{arrival.tableNumber}</b>
            </span>
          </span>
        )}
      </div>
      {arrival.tableNumber != null ? (
        <>
          {arrival.tableName && (
            <p className="mt-3 text-[12px] font-bold tracking-[0.06em] text-v3-muted-light uppercase">
              Table {arrival.tableNumber} · {arrival.tableName}
            </p>
          )}
          {allTables.length > 0 && (
            <div className="mt-3 rounded-[18px] bg-v3-bg p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] text-v3-muted">
                <MapPin className="size-3.5" aria-hidden="true" /> Plan de la salle
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {allTables.map((t) => (
                  <span
                    key={t.number}
                    className={`grid size-9 place-items-center rounded-full text-[12px] font-bold ${
                      t.number === arrival.tableNumber
                        ? "bg-framboise-500 text-white"
                        : "bg-white text-v3-muted"
                    }`}
                  >
                    {t.number}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="mt-3 rounded-[16px] bg-v3-bg px-4 py-3 text-[13.5px] text-v3-muted">
          Votre table n'est pas encore attribuée. Adressez-vous à l'équipe d'accueil.
        </p>
      )}
    </div>
  );
}

/** Caméra : lit le QR code du lien personnel d'invitation. */
