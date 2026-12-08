import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ChevronRight, ChevronLeft, MapPin, Clock } from "lucide-react";
import { findGuestTable } from "@/lib/event.functions";

interface TableResult {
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
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selected, setSelected] = useState<TableResult | null>(null);

  if (!initialData || !initialData.event) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-greige font-ui text-encre-900">
        <div className="text-center">
          <p className="font-titre text-[24px] font-semibold">Page introuvable</p>
          <p className="mt-2 text-[14px] text-encre-500">
            Ce lien n'est plus valide ou l'événement n'est pas publié.
          </p>
        </div>
      </div>
    );
  }

  if (initialData.notOpenYet) {
    const opensDate = initialData.opensAt ? new Date(initialData.opensAt) : null;
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F6EFE3] font-ui text-encre-900">
        <div className="mx-4 max-w-sm text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-white/60">
            <Clock className="size-8 text-encre-400" />
          </div>
          <p className="font-titre text-[24px] font-semibold">Pas encore disponible</p>
          <p className="mt-2 text-[14px] text-encre-500">
            Le plan de table sera accessible
            {opensDate && (
              <>
                {" "}le{" "}
                <span className="font-bold text-encre-700">
                  {opensDate.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                </span>
                {" "}à{" "}
                <span className="font-bold text-encre-700">
                  {opensDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </>
            )}
            .
          </p>
          <p className="mt-4 text-[13px] text-encre-400">Revenez un peu plus tard !</p>
        </div>
      </div>
    );
  }

  const ev = initialData.event;
  const isMariage = ev.family === "mariage";
  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Événement";
  const kicker = isMariage ? `Le mariage d'${title}` : title;

  const eventDate = ev.eventDate
    ? new Date(ev.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (q.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }
    setSearching(true);
    const data = await findGuestTable({ data: { slug, query: q.trim() } });
    if (data) {
      setResults(data.results);
    }
    setHasSearched(true);
    setSearching(false);
  };

  const allTables = initialData.allTables || [];

  // H3 — Selected result
  if (selected) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#F6EFE3] font-ui text-[#3B2A1A]">
        {/* Theme band top */}
        <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />

        <div className="mx-auto w-full max-w-[480px] flex-1 px-6 py-8 text-center">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="mb-6 flex items-center gap-1 text-[14px] font-bold text-[#8B4513]"
          >
            <ChevronLeft className="size-4" /> Retour
          </button>

          <p className="text-[15px] text-[#6B5B4E]">
            {selected.guestName}, votre place est à la
          </p>

          {/* Big table badge */}
          <div className="mx-auto mt-5 grid size-28 place-items-center rounded-full bg-[#3B2A1A]">
            <div className="text-center text-white">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">Table</p>
              <p className="font-titre text-[40px] font-semibold leading-none">{selected.tableNumber}</p>
            </div>
          </div>

          <h2 className="mt-4 font-titre text-[28px] font-semibold">{selected.tableName}</h2>
          <p className="text-[14px] text-[#6B5B4E]">
            Vous êtes {selected.personCount} personne{selected.personCount > 1 ? "s" : ""}
          </p>

          {/* Mini floor plan */}
          {allTables.length > 0 && (
            <div className="mx-auto mt-6 rounded-carte border border-[#D4C5AE] bg-white px-4 py-4">
              <div className="mb-3 flex items-center gap-2 text-[12px] text-[#8B7E6E]">
                <MapPin className="size-3.5" />
                Plan de la salle
              </div>
              <div className="grid grid-cols-4 gap-2">
                {allTables.map((t) => (
                  <div
                    key={t.number}
                    className={`grid size-10 place-items-center rounded-full text-[12px] font-bold ${
                      t.number === selected.tableNumber
                        ? "bg-framboise-500 text-white"
                        : "bg-[#E8DFD0] text-[#8B7E6E]"
                    }`}
                  >
                    {t.number}
                  </div>
                ))}
              </div>
              <p className="mt-2 text-right text-[10px] text-[#B8AD9E]">Vous entrez ici</p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSelected(null)}
            className="mt-6 text-[14px] font-bold text-framboise-500"
          >
            Ce n'est pas moi
          </button>
        </div>

        {/* Footer */}
        <p className="flex items-center justify-center gap-1.5 py-4 text-[11px] text-[#B8AD9E]">
          Invitation créée avec
          <img src="/media/d10bd409-logo-heart.png" alt="" className="inline-block size-3 opacity-50" />
          <span className="font-bold">MonInvit</span>
        </p>

        <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />
      </div>
    );
  }

  // H2 / H4 — Search page
  return (
    <div className="flex min-h-dvh flex-col bg-[#F6EFE3] font-ui text-[#3B2A1A]">
      {/* Theme band top */}
      <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />

      <div className="mx-auto w-full max-w-[480px] flex-1 px-6 py-10 text-center">
        <p className="font-marque text-[10px] font-bold uppercase tracking-[0.15em] text-[#8B4513]">
          {kicker}
        </p>
        <h1 className="mt-3 font-titre text-[32px] font-semibold leading-[1.1]">
          Trouvez votre table
        </h1>
        <p className="mt-2 text-[14px] text-[#6B5B4E]">
          Bienvenue. Tapez votre nom, ou celui de la personne qui a répondu à l'invitation.
        </p>

        {/* Search input */}
        <div className="relative mx-auto mt-6 max-w-sm">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8B7E6E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Votre nom..."
            className="h-[52px] w-full rounded-carte border-2 border-[#D4C5AE] bg-white pl-11 pr-4 font-ui text-[16px] text-[#3B2A1A] outline-none transition placeholder:text-[#B8AD9E] focus:border-[#8B4513] focus:ring-2 focus:ring-[#C6A15B]/20"
            autoFocus
          />
        </div>

        {/* Results */}
        {hasSearched && results.length > 0 && (
          <div className="mx-auto mt-4 max-w-sm text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B7E6E]">
              Est-ce vous ?
            </p>
            <div className="mt-2 flex flex-col gap-2">
              {results.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelected(r)}
                  className="flex items-center justify-between rounded-carte border border-[#D4C5AE] bg-white px-4 py-3 text-left transition hover:border-[#8B4513] hover:shadow-sm"
                >
                  <div>
                    <p className="text-[15px] font-bold">{r.guestName}</p>
                    <p className="text-[12px] text-[#8B7E6E]">
                      Réponse pour {r.personCount} personne{r.personCount > 1 ? "s" : ""}
                    </p>
                  </div>
                  <ChevronRight className="size-5 text-[#C6A15B]" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* H4 — Not found */}
        {hasSearched && results.length === 0 && query.trim().length >= 2 && (
          <div className="mx-auto mt-4 max-w-sm rounded-carte border border-[#D4C5AE] bg-white px-4 py-5 text-left">
            <h3 className="font-titre text-[18px] font-semibold">
              Aucun nom ne correspond à « {query.trim()} »
            </h3>
            <p className="mt-2 text-[14px] text-[#6B5B4E]">
              Essayez uniquement votre nom de famille, ou le nom de la personne qui a répondu pour vous.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setHasSearched(false);
              }}
              className="mt-3 w-full rounded-bouton border border-[#D4C5AE] py-2.5 text-[14px] font-bold text-[#3B2A1A]"
            >
              Effacer et réessayer
            </button>
            <p className="mt-3 text-[13px] text-[#8B7E6E]">
              Toujours rien ? Montrez cet écran à <strong>l'équipe d'accueil</strong>.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="flex items-center justify-center gap-1.5 py-4 text-[11px] text-[#B8AD9E]">
        Invitation créée avec
        <img src="/media/d10bd409-logo-heart.png" alt="" className="inline-block size-3 opacity-50" />
        <span className="font-bold">MonInvit</span>
      </p>

      <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />
    </div>
  );
}
