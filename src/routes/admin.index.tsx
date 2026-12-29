import { FAMILY_COLOR, FAMILY_LABEL } from "@/components/admin3/families";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AlertTriangle, ArrowRight, Clock, Coins, Gem, LifeBuoy, Percent, Send, ShoppingBag, UserX } from "lucide-react";
import { getAdminOverview } from "@/lib/admin-v3.functions";
import {
  Avatar,
  Card,
  Donut,
  Empty,
  Heatmap,
  Kpi,
  LineChart,
  PageHead,
  PeriodSeg,
  Pill,
  fmtCompact,
  fmtF,
  fmtN,
  fmtPct,
  type PeriodDays,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Vue d'ensemble — Admin MonInvit" }] }),
  component: Overview,
});

const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
const growth = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : a > 0 ? 100 : 0);

function ago(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  const time = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
  return sameDay ? time : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

function Overview() {
  const [days, setDays] = useState<PeriodDays>(30);
  const fetchOverview = useServerFn(getAdminOverview);
  const { data: o, isPending, isError, refetch } = useQuery({
    queryKey: ["admin-overview", days],
    queryFn: () => fetchOverview({ data: { days } }),
    staleTime: 60_000,
  });

  const today = new Date()
    .toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();

  return (
    <>
      <PageHead eyebrow={today} title="Vue d'ensemble">
        <PeriodSeg value={days} onChange={setDays} />
      </PageHead>

      {isError ? (
        <Card>
          <Empty>
            Les chiffres n'ont pas pu être chargés.{" "}
            <button type="button" className="bt sm" onClick={() => void refetch()}>
              Réessayer
            </button>
          </Empty>
        </Card>
      ) : isPending || !o ? (
        <div className="g c5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card" style={{ height: 150, opacity: 0.6 }} />
          ))}
        </div>
      ) : (
        <Body o={o} />
      )}
    </>
  );
}

function Body({ o }: { o: Awaited<ReturnType<typeof getAdminOverview>> }) {
  const t = o.totals;
  const conv = pct(t.published, t.signups);
  const convPrev = pct(t.publishedPrev, t.signupsPrev);
  const prem = pct(t.premium, t.published);
  const premPrev = pct(t.premiumPrev, t.publishedPrev);
  const basket = t.payN ? t.paid / t.payN : null;
  const basketPrev = t.payNPrev ? t.paidPrev / t.payNPrev : null;
  const famTotal = o.byFamily.reduce((s, f) => s + f.value, 0);
  const projection = o.month.elapsed > 0 ? (o.month.paid / o.month.elapsed) * o.month.total : 0;
  const monthName = new Date().toLocaleDateString("fr-FR", { month: "long" });

  const f = o.funnel;
  const steps = [
    { label: "Inscriptions", v: f.signups },
    { label: "Brouillons créés", v: f.drafts },
    { label: "Publications", v: f.published },
    { label: "Premium", v: f.premium },
  ];
  const fMax = Math.max(1, ...steps.map((s) => s.v));

  const watch: { icon: React.ReactNode; title: string; text: string; to: string }[] = [];
  if (o.watch.deletions > 0)
    watch.push({
      icon: <UserX size={15} />,
      title: `${fmtN(o.watch.deletions)} demande${o.watch.deletions > 1 ? "s" : ""} de suppression de compte`,
      text: o.watch.deletionsLate
        ? `Dont ${fmtN(o.watch.deletionsLate)} au-delà des 30 jours annoncés.`
        : "À traiter sous 30 jours.",
      to: "/admin/users",
    });
  if (o.watch.pending7 > 0)
    watch.push({
      icon: <AlertTriangle size={15} />,
      title: `${fmtN(o.watch.pending7)} paiement${o.watch.pending7 > 1 ? "s" : ""} resté${o.watch.pending7 > 1 ? "s" : ""} en attente`,
      text: `Sur 7 jours, contre ${fmtN(o.watch.success7)} réussi${o.watch.success7 > 1 ? "s" : ""}.`,
      to: "/admin/payments",
    });
  if (o.watch.dormant > 0)
    watch.push({
      icon: <Clock size={15} />,
      title: `${fmtN(o.watch.dormant)} brouillon${o.watch.dormant > 1 ? "s" : ""} dormant${o.watch.dormant > 1 ? "s" : ""}`,
      text: "Aucune modification depuis 14 jours, date d'événement dans moins de 60 jours.",
      to: "/admin/weddings",
    });
  if (o.watch.tickets > 0)
    watch.push({
      icon: <LifeBuoy size={15} />,
      title: `${fmtN(o.watch.tickets)} demande${o.watch.tickets > 1 ? "s" : ""} de support ouverte${o.watch.tickets > 1 ? "s" : ""}`,
      text: "À traiter dans Support.",
      to: "/admin/support",
    });

  return (
    <>
      <div className="g c5">
        <Kpi label="Encaissé" icon={<Coins size={14} />} value={fmtF(t.paid)} delta={growth(t.paid, t.paidPrev)} foot={`vs ${fmtF(t.paidPrev)}`} spark={o.paid} />
        <Kpi label="Publications" icon={<Send size={14} />} value={fmtN(t.published)} delta={growth(t.published, t.publishedPrev)} foot={`dont ${fmtN(t.premium)} Premium`} spark={o.pub} />
        <Kpi
          label="Conversion inscription → publication"
          icon={<Percent size={14} />}
          value={fmtPct(conv)}
          delta={conv != null && convPrev != null ? conv - convPrev : null}
          deltaUnit="pts"
          foot={`${fmtN(t.signups)} inscriptions`}
          spark={o.sign}
          sparkColor="#16110F"
        />
        <Kpi label="Part de Premium" icon={<Gem size={14} />} value={fmtPct(prem)} delta={prem != null && premPrev != null ? prem - premPrev : null} deltaUnit="pts" foot="des publications" />
        <Kpi label="Panier moyen" icon={<ShoppingBag size={14} />} value={fmtF(basket)} delta={basket != null && basketPrev ? growth(basket, basketPrev) : null} foot={`${fmtN(t.payN)} paiement${t.payN > 1 ? "s" : ""}`} />
      </div>

      <div className="g" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
        <Card
          title="Encaissé par jour"
          sub={`${o.days} derniers jours`}
          right={
            <span className="lg">
              <span><i style={{ background: "#E82050" }} />Cette période</span>
              <span><i style={{ background: "#C9BFB8" }} />Période précédente</span>
            </span>
          }
        >
          <LineChart
            labels={o.labels}
            series={[
              { name: "Période précédente", values: o.paidPrev, color: "#C9BFB8", dashed: true },
              { name: "Cette période", values: o.paid, color: "#E82050" },
            ]}
          />
        </Card>
        <Card className="dark">
          <div className="eb" style={{ color: "#A39A95" }}>
            {monthName.toUpperCase()} EN COURS
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-.025em", margin: "10px 0 4px" }}>{fmtF(o.month.paid)}</div>
          <div style={{ color: "#CFC7C2", fontSize: 13 }}>encaissés depuis le 1er {monthName}</div>
          <div className="g c2" style={{ marginTop: 18, marginBottom: 0 }}>
            <div style={{ background: "#2A2421", borderRadius: 16, padding: 14 }}>
              <div style={{ fontSize: 12, color: "#A39A95", fontWeight: 600 }}>Projection fin de mois</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{fmtF(projection)}</div>
              <div style={{ fontSize: 11.5, color: "#A39A95" }}>au rythme actuel</div>
            </div>
            <div style={{ background: "#2A2421", borderRadius: 16, padding: 14 }}>
              <div style={{ fontSize: 12, color: "#A39A95", fontWeight: 600 }}>Il reste</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>
                {o.month.total - o.month.elapsed} jour{o.month.total - o.month.elapsed > 1 ? "s" : ""}
              </div>
              <div style={{ fontSize: 11.5, color: "#A39A95" }}>
                ≈ {fmtF(o.month.elapsed ? o.month.paid / o.month.elapsed : 0)} par jour
              </div>
            </div>
          </div>
          <p style={{ fontSize: 12, color: "#A39A95", marginTop: 14, marginBottom: 0 }}>
            L'objectif mensuel pourra se régler dans Réglages.
          </p>
        </Card>
      </div>

      <div className="g" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
        <Card title="Entonnoir de conversion" sub="de l'inscription au Premium, sur la période">
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${steps.length}, 1fr)`, gap: 8, alignItems: "end" }}>
            {steps.map((s, i) => (
              <div key={s.label}>
                <div className="mut" style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}>{s.label}</div>
                <div style={{ height: 130, background: "#F6F3EF", borderRadius: 12, display: "flex", alignItems: "flex-end", overflow: "hidden" }}>
                  <div style={{ width: "100%", height: `${Math.max(4, (s.v / fMax) * 100)}%`, background: i === steps.length - 1 ? "#E82050" : ["#16110F", "#3A322E", "#5A514C"][i], borderRadius: 12 }} />
                </div>
                <div className="row" style={{ marginTop: 6, justifyContent: "space-between" }}>
                  <b className="num" style={{ fontSize: 18 }}>{fmtN(s.v)}</b>
                  {i > 0 ? <span className="mut num" style={{ fontSize: 11.5 }}>{fmtPct(pct(s.v, steps[i - 1].v))}</span> : null}
                </div>
              </div>
            ))}
          </div>
          <p className="mut" style={{ fontSize: 12, marginTop: 12, marginBottom: 0 }}>
            Les visites du site ne sont pas encore mesurées : l'entonnoir commence à l'inscription.
          </p>
        </Card>
        <Card title="Chiffre d'affaires par famille">
          {famTotal === 0 ? (
            <Empty>Aucun encaissement sur la période.</Empty>
          ) : (
            <div className="row" style={{ alignItems: "center", gap: 18 }}>
              <Donut
                parts={o.byFamily.map((x) => ({ label: x.family, value: x.value, color: FAMILY_COLOR[x.family] ?? "#C9BFB8" }))}
                center={fmtCompact(famTotal)}
                sub="F CFA"
                size={140}
              />
              <div style={{ flex: 1, display: "grid", gap: 8 }}>
                {o.byFamily.map((x) => (
                  <div key={x.family} className="row" style={{ fontSize: 13 }}>
                    <i style={{ width: 10, height: 10, borderRadius: 3, background: FAMILY_COLOR[x.family] ?? "#C9BFB8", flex: "none" }} />
                    <span style={{ flex: 1, fontWeight: 600 }}>{FAMILY_LABEL[x.family] ?? x.family}</span>
                    <b className="num">{fmtPct((x.value / famTotal) * 100, 0)}</b>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="g c3">
        <Card title="À surveiller" right={watch.length ? <Pill tone="pk">{watch.length}</Pill> : null}>
          {watch.length === 0 ? (
            <Empty>Rien à signaler.</Empty>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {watch.map((w) => (
                <Link key={w.title} to={w.to as "/admin"} className="row" style={{ alignItems: "flex-start" }}>
                  <span className="av" style={{ background: "#FCE6EC", color: "#C2163F" }}>{w.icon}</span>
                  <span style={{ flex: 1 }}>
                    <b style={{ display: "block", fontSize: 13.5 }}>{w.title}</b>
                    <span className="mut" style={{ fontSize: 12.5 }}>{w.text}</span>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card title="Dernières publications" right={<Link to="/admin/weddings" className="mut" style={{ fontSize: 12.5, fontWeight: 600 }}>Tout voir</Link>}>
          {o.latest.length === 0 ? (
            <Empty>Aucune page publiée.</Empty>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {o.latest.map((e) => (
                <div key={e.id} className="who">
                  <Avatar name={e.names} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.names}</b>
                    <small>
                      {FAMILY_LABEL[e.family] ?? e.family} · {ago(e.publishedAt)}
                    </small>
                  </span>
                  {e.tier === "premium" ? <Pill tone="pk">Premium</Pill> : <Pill>Standard</Pill>}
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Aujourd'hui">
          <div className="g c2" style={{ marginBottom: 0 }}>
            {[
              { l: "Réponses reçues", v: o.today.rsvps },
              { l: "Invités ajoutés", v: o.today.guests },
              { l: "Pages publiées", v: o.today.published },
              { l: "Organisateurs actifs", v: o.today.activeOwners },
            ].map((x) => (
              <div key={x.l} style={{ background: "#F6F3EF", borderRadius: 16, padding: 14 }}>
                <div className="mut" style={{ fontSize: 12, fontWeight: 600 }}>{x.l}</div>
                <div className="num" style={{ fontSize: 24, fontWeight: 800 }}>{fmtN(x.v)}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Quand les clientes publient" sub="publications par jour et par créneau, 90 jours">
        <Heatmap
          rows={["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]}
          cols={Array.from({ length: 12 }, (_, i) => `${i * 2} h`)}
          values={o.heatmap}
        />
      </Card>
    </>
  );
}
