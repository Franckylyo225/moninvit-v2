import { OG_ORIGIN } from "@/lib/og-image";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Download, ExternalLink, Search } from "lucide-react";
import { LegacyPagesCard } from "@/components/admin3/LegacyPagesCard";
import { listAllWeddings } from "@/lib/admin.functions";
import { FAMILY_COLOR, FAMILY_ORDER, familyLabel } from "@/components/admin3/families";
import {
  Avatar,
  BarRow,
  Card,
  Empty,
  Kpi,
  PageHead,
  Pager,
  Pill,
  downloadCsv,
  fmtDate,
  fmtN,
  fmtPct,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/weddings")({
  component: AdminEvents,
});

type Row = Awaited<ReturnType<typeof listAllWeddings>>[number];
type State = "draft" | "online" | "today" | "ending" | "done" | "removed";
type Tab = "all" | "online" | "draft" | "week" | "ending" | "done";

const DAY = 86_400_000;
const PAGE = 12;

function dayStart(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

function stateOf(e: Row, today: number): { state: State; days?: number } {
  if (!e.is_published) return { state: "draft" };
  if (e.online_until) {
    const until = new Date(e.online_until).getTime();
    if (until < Date.now()) return { state: "removed" };
    const days = Math.ceil((until - Date.now()) / DAY);
    if (days <= 7) return { state: "ending", days };
  }
  if (e.event_date) {
    const d = dayStart(new Date(e.event_date));
    if (d === today) return { state: "today" };
    if (d < today) return { state: "done" };
  }
  return { state: "online" };
}

function StatePill({ s }: { s: { state: State; days?: number } }) {
  switch (s.state) {
    case "draft":
      return <Pill tone="gy" dot>Brouillon</Pill>;
    case "online":
      return <Pill tone="gr" dot>En ligne</Pill>;
    case "today":
      return <Pill tone="pk" dot>Jour J</Pill>;
    case "ending":
      return <Pill tone="am" dot>Retrait dans {s.days} j</Pill>;
    case "done":
      return <Pill tone="bl" dot>Terminé</Pill>;
    case "removed":
      return <Pill tone="gy" dot>Retiré</Pill>;
  }
}

const eventName = (e: Row) =>
  [e.partner1_name, e.partner2_name].filter((x) => x && x.trim()).join(" & ") || "Sans nom";
const ownerName = (e: Row) =>
  [e.owner_name, e.owner_last_name].filter(Boolean).join(" ") || e.owner_email || "—";
const responseRate = (e: Row) => (e.guests_count > 0 ? Math.min(100, (e.rsvp_count / e.guests_count) * 100) : null);

function median(xs: number[]) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function AdminEvents() {
  const fetchEvents = useServerFn(listAllWeddings);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "events"], queryFn: () => fetchEvents() });
  const [tab, setTab] = useState<Tab>("all");
  const [family, setFamily] = useState<string>("all");
  const [tier, setTier] = useState<string>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const today = dayStart(new Date());
  const rows = useMemo(() => (data ?? []).map((e) => ({ e, s: stateOf(e, today) })), [data, today]);

  const inWeek = (e: Row) => {
    if (!e.event_date) return false;
    const d = dayStart(new Date(e.event_date));
    return d >= today && d < today + 7 * DAY;
  };

  const counts = useMemo(() => {
    const c = { all: rows.length, online: 0, draft: 0, week: 0, ending: 0, done: 0 };
    for (const { e, s } of rows) {
      if (s.state === "draft") c.draft++;
      else if (s.state === "done") c.done++;
      else if (s.state !== "removed") c.online++;
      if (s.state === "ending") c.ending++;
      if (e.is_published && inWeek(e)) c.week++;
    }
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const kpis = useMemo(() => {
    const published = rows.filter(({ e }) => e.is_published).map(({ e }) => e);
    const dormant = rows.filter(
      ({ e, s }) => s.state === "draft" && Date.now() - new Date(e.created_at).getTime() > 14 * DAY,
    ).length;
    const guests = published.map((e) => e.guests_count).filter((n) => n > 0);
    const rates = published.map(responseRate).filter((x): x is number => x != null);
    return {
      dormant,
      medianGuests: median(guests),
      avgRate: rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : null,
      weekRsvpOpen: published.filter((e) => inWeek(e)).length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter(({ e, s }) => {
      if (tab === "online" && !["online", "today", "ending"].includes(s.state)) return false;
      if (tab === "draft" && s.state !== "draft") return false;
      if (tab === "week" && !(e.is_published && inWeek(e))) return false;
      if (tab === "ending" && s.state !== "ending") return false;
      if (tab === "done" && s.state !== "done") return false;
      if (family !== "all" && e.event_type !== family) return false;
      if (tier !== "all" && (e.tier ?? "none") !== tier) return false;
      if (needle) {
        const hay = `${eventName(e)} ${ownerName(e)} ${e.owner_email ?? ""} ${e.slug ?? ""} ${e.city ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, tab, family, tier, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const slice = filtered.slice(cur * PAGE, cur * PAGE + PAGE);

  // Calendrier du mois en cours : événements publiés par jour.
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const perDay = useMemo(() => {
    const m = new Array(daysInMonth + 1).fill(0);
    for (const { e } of rows) {
      if (!e.is_published || !e.event_date) continue;
      const d = new Date(e.event_date);
      if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) m[d.getDate()]++;
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, daysInMonth]);
  const maxDay = Math.max(1, ...perDay);
  const peak = perDay.reduce((best, n, i) => (n > perDay[best] ? i : best), 1);
  const lead = (monthStart.getDay() + 6) % 7;

  const byFamily = useMemo(() => {
    const m = new Map<string, number>();
    for (const { e, s } of rows) {
      if (!["online", "today", "ending"].includes(s.state)) continue;
      const f = e.event_type ?? "autres";
      m.set(f, (m.get(f) ?? 0) + 1);
    }
    return FAMILY_ORDER.map((f) => ({ f, n: m.get(f) ?? 0 }));
  }, [rows]);
  const maxFam = Math.max(1, ...byFamily.map((x) => x.n));

  const exportCsv = () =>
    downloadCsv("evenements.csv", [
      ["Événement", "Famille", "Organisateur", "E-mail", "Niveau", "État", "Date", "Invités", "Réponses", "Lien"],
      ...filtered.map(({ e, s }) => [
        eventName(e),
        familyLabel(e.event_type),
        ownerName(e),
        e.owner_email,
        e.tier ?? "",
        s.state,
        e.event_date ? new Date(e.event_date).toLocaleDateString("fr-FR") : "",
        e.guests_count,
        e.rsvp_count,
        e.slug ? `${OG_ORIGIN}/e/${e.slug}` : "",
      ]),
    ]);

  const tabs: { k: Tab; label: string; n: number }[] = [
    { k: "all", label: "Tous", n: counts.all },
    { k: "online", label: "En ligne", n: counts.online },
    { k: "draft", label: "Brouillons", n: counts.draft },
    { k: "week", label: "Jour J cette semaine", n: counts.week },
    { k: "ending", label: "Retrait proche", n: counts.ending },
    { k: "done", label: "Terminés", n: counts.done },
  ];

  return (
    <>
      <PageHead eyebrow="Toutes les familles" title="Événements">
        <button type="button" className="bt" onClick={exportCsv} disabled={!filtered.length}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>

      <div className="g c5">
        <Kpi label="Pages en ligne" value={isLoading ? "…" : fmtN(counts.online)} foot="en ce moment" />
        <Kpi
          label="Brouillons"
          value={isLoading ? "…" : fmtN(counts.draft)}
          foot={`${fmtN(kpis.dormant)} dormants (plus de 14 j)`}
        />
        <Kpi label="Jour J cette semaine" value={isLoading ? "…" : fmtN(counts.week)} foot="sur 7 jours" />
        <Kpi label="Invités par événement" value={fmtN(kpis.medianGuests)} foot="médiane, pages publiées" />
        <Kpi label="Taux de réponse moyen" value={fmtPct(kpis.avgRate, 0)} foot="réponses sur invités listés" />
      </div>

      <LegacyPagesCard />

      <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) 330px", alignItems: "start" }}>
        <Card>
          <div className="row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {tabs.map((t) => (
              <button
                key={t.k}
                type="button"
                className={`chip ${tab === t.k ? "on" : ""}`}
                aria-pressed={tab === t.k}
                onClick={() => {
                  setTab(t.k);
                  setPage(0);
                }}
              >
                {t.label} · {fmtN(t.n)}
              </button>
            ))}
          </div>
          <div className="row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            <label className="srch" style={{ maxWidth: 300, height: 38 }}>
              <Search size={15} aria-hidden="true" />
              <input
                value={q}
                onChange={(ev) => {
                  setQ(ev.target.value);
                  setPage(0);
                }}
                placeholder="Nom, organisateur, lien…"
                aria-label="Rechercher un événement"
              />
            </label>
            <span style={{ flex: 1 }} />
            <select
              className="chip"
              value={family}
              aria-label="Famille"
              onChange={(ev) => {
                setFamily(ev.target.value);
                setPage(0);
              }}
            >
              <option value="all">Toutes les familles</option>
              {FAMILY_ORDER.map((f) => (
                <option key={f} value={f}>
                  {familyLabel(f)}
                </option>
              ))}
            </select>
            <select
              className="chip"
              value={tier}
              aria-label="Niveau"
              onChange={(ev) => {
                setTier(ev.target.value);
                setPage(0);
              }}
            >
              <option value="all">Tous les niveaux</option>
              <option value="premium">Premium</option>
              <option value="standard">Standard</option>
              <option value="none">Gratuit</option>
            </select>
          </div>

          {isLoading ? (
            <Empty>Chargement des événements…</Empty>
          ) : !slice.length ? (
            <Empty>Aucun événement pour ces filtres.</Empty>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tb">
                <thead>
                  <tr>
                    <th>Événement</th>
                    <th>Niveau</th>
                    <th>État</th>
                    <th>Date</th>
                    <th className="r">Invités</th>
                    <th>Réponses</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {slice.map(({ e, s }) => {
                    const rate = responseRate(e);
                    return (
                      <tr key={e.id}>
                        <td>
                          <div className="who">
                            <Avatar name={eventName(e)} />
                            <div style={{ minWidth: 0 }}>
                              <b>{eventName(e)}</b>
                              <small>
                                {familyLabel(e.event_type)} · {ownerName(e)}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          {e.tier === "premium" ? (
                            <Pill tone="pk">Premium</Pill>
                          ) : e.tier === "standard" ? (
                            <Pill tone="gy">Standard</Pill>
                          ) : (
                            <span className="mut">Gratuit</span>
                          )}
                        </td>
                        <td>
                          <StatePill s={s} />
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>{fmtDate(e.event_date)}</td>
                        <td className="r">{fmtN(e.guests_count || e.rsvp_count)}</td>
                        <td>
                          {rate == null ? (
                            <span className="mut">{e.rsvp_count ? `${fmtN(e.rsvp_count)} rép.` : "—"}</span>
                          ) : (
                            <div className="row" style={{ gap: 8 }}>
                              <div className="bar" style={{ width: 44 }}>
                                <i style={{ width: `${rate}%`, background: rate >= 50 ? "#E82050" : "#16110F" }} />
                              </div>
                              <b style={{ fontSize: 13 }}>{fmtPct(rate, 0)}</b>
                            </div>
                          )}
                        </td>
                        <td className="r">
                          {e.slug && e.is_published ? (
                            <a
                              href={`/e/${e.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="bt sm"
                              aria-label={`Voir la page de ${eventName(e)}`}
                            >
                              <ExternalLink size={13} aria-hidden="true" /> Voir
                            </a>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pager
            page={cur}
            pages={pages}
            total={filtered.length}
            from={cur * PAGE + 1}
            to={Math.min(filtered.length, cur * PAGE + PAGE)}
            onPage={setPage}
          />
        </Card>

        <div style={{ display: "grid", gap: 16 }}>
          <Card
            title={`${now.toLocaleDateString("fr-FR", { month: "long" }).replace(/^./, (c) => c.toUpperCase())} · événements par jour`}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5, textAlign: "center" }}>
              {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                <span key={i} className="mut" style={{ fontSize: 11, fontWeight: 700, paddingBottom: 4 }}>
                  {d}
                </span>
              ))}
              {Array.from({ length: lead }).map((_, i) => (
                <span key={`l${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const n = perDay[day];
                const k = n / maxDay;
                const bg = n === 0 ? "#F6F3EF" : k > 0.66 ? "#E82050" : k > 0.33 ? "#F3A9BB" : "#FCE6EC";
                const isToday = day === now.getDate();
                return (
                  <div
                    key={day}
                    title={`${day} : ${n} événement${n > 1 ? "s" : ""}`}
                    style={{
                      background: bg,
                      color: k > 0.66 ? "#fff" : "#16110F",
                      borderRadius: 10,
                      padding: "5px 0 3px",
                      outline: isToday ? "2px solid #16110F" : undefined,
                      outlineOffset: -2,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{day}</div>
                    <div style={{ fontSize: 10, opacity: 0.8, minHeight: 12 }}>{n || ""}</div>
                  </div>
                );
              })}
            </div>
            <p className="mut" style={{ fontSize: 12.5, marginTop: 12, lineHeight: 1.5 }}>
              {perDay[peak] > 0
                ? `Pic le ${peak} : ${perDay[peak]} événement${perDay[peak] > 1 ? "s" : ""} publié${perDay[peak] > 1 ? "s" : ""} ce jour-là.`
                : "Aucun événement publié ce mois-ci."}
            </p>
          </Card>

          <Card title="Par famille" sub="pages en ligne">
            {byFamily.map(({ f, n }) => (
              <BarRow key={f} label={familyLabel(f)} value={n} max={maxFam} color={FAMILY_COLOR[f]} />
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
