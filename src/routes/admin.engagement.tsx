import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { getAdminEngagement } from "@/lib/admin-v3.functions";
import { FAMILY_ORDER, familyLabel } from "@/components/admin3/families";
import {
  BarRow,
  Bars,
  Card,
  Donut,
  Empty,
  Kpi,
  LineChart,
  PageHead,
  PeriodSeg,
  downloadCsv,
  fmtN,
  fmtPct,
  type PeriodDays,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/engagement")({
  head: () => ({ meta: [{ title: "Engagement des invités — Admin MonInvit" }] }),
  component: Engagement,
});

type Data = Awaited<ReturnType<typeof getAdminEngagement>>;

const FEATURES: { key: string; label: string; extra?: (f: Record<string, number>) => string }[] = [
  { key: "rsvp", label: "Confirmation de présence" },
  { key: "programme", label: "Programme avec horaires" },
  { key: "carte", label: "Lieu avec itinéraire" },
  { key: "musique", label: "Musique" },
  { key: "histoire", label: "Histoire" },
  { key: "galerie", label: "Galerie de photos" },
  { key: "tenue", label: "Dress code" },
  { key: "cadeaux", label: "Liste de cadeaux" },
  {
    key: "livre",
    label: "Livre d'or",
    extra: (f) => (f.messages ? plural(f.messages, "message") : ""),
  },
  {
    key: "tables",
    label: "Plan de table",
    extra: (f) => (f.places ? plural(f.places, "invité placé") : ""),
  },
];
const LEAD_LABELS = ["> 60 j", "30–60 j", "14–30 j", "7–14 j", "< 7 j", "après"];

const share = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
const growth = (a: number, b: number | null) => (b ? ((a - b) / b) * 100 : null);
/** « invité placé » → « 3 invités placés ». */
const plural = (n: number, words: string) =>
  `${fmtN(n)} ${n > 1 ? words.replace(/(?= |$)/g, "s") : words}`;
const longDay = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function Engagement() {
  const load = useServerFn(getAdminEngagement);
  const [days, setDays] = useState<PeriodDays>(30);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "engagement", days],
    queryFn: () => load({ data: { days } }),
  });

  const exportCsv = () => {
    if (!data) return;
    downloadCsv("engagement-invites.csv", [
      ["Jour", "Visites", "Réponses"],
      ...data.opens.map((n, i) => [
        new Date(Date.parse(`${data.from}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10),
        n,
        data.replies[i],
      ]),
    ]);
  };

  return (
    <>
      <PageHead eyebrow="Analyse · ce que vivent les invités" title="Engagement des invités">
        <PeriodSeg value={days} onChange={setDays} />
        <button type="button" className="bt" onClick={exportCsv} disabled={!data}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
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
      ) : isPending ? (
        <div className="g c5" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="card" style={{ height: 120, opacity: 0.6 }} />
          ))}
        </div>
      ) : (
        <Body d={data} />
      )}
    </>
  );
}

function Body({ d }: { d: Data }) {
  const opens = d.opens.reduce((a, n) => a + n, 0);
  const got = d.got.confirmed + d.got.declined;
  const gotPrev = d.gotPrev.confirmed + d.gotPrev.declined;
  const yes = share(d.got.confirmed, got);
  const yesPrev = share(d.gotPrev.confirmed, gotPrev);
  const labels = d.opens.map((_, i) =>
    new Date(Date.parse(`${d.from}T00:00:00Z`) + i * 86_400_000).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  );
  const lateViews = d.opensSince != null && d.opensSince > d.from;
  const lists = [
    { label: "Viennent", value: d.lists.confirmed, color: "#E82050" },
    { label: "Ne viennent pas", value: d.lists.declined, color: "#16110F" },
    { label: "Sans réponse", value: d.lists.guests - d.lists.answered, color: "#E4DCD5" },
  ];
  const families = FAMILY_ORDER.flatMap((f) => d.families.filter((x) => x.family === f));
  const features = FEATURES.map((f) => ({ ...f, n: d.features[f.key] ?? 0 })).sort(
    (a, b) => b.n - a.n,
  );
  const leadTotal = d.lead.reduce((a, n) => a + n, 0);
  const lastWeek = share(d.lead[4], leadTotal);

  return (
    <>
      <div className="g c5">
        <Kpi
          label="Visites d'invitations"
          value={fmtN(opens)}
          delta={growth(opens, d.opensPrev)}
          foot={lateViews ? `depuis le ${longDay(d.opensSince!)}` : "rechargements non comptés"}
          spark={opens ? d.opens : undefined}
          sparkColor="#16110F"
        />
        <Kpi
          label="Réponses reçues"
          value={fmtN(got)}
          delta={growth(got, gotPrev)}
          foot="une par personne"
          spark={got ? d.replies : undefined}
        />
        <Kpi
          label="Taux de réponse"
          value={fmtPct(share(d.lists.answered, d.lists.guests), 0)}
          foot={
            d.lists.guests
              ? `${fmtN(d.lists.answered)} sur ${plural(d.lists.guests, "invité")} des listes`
              : "aucune liste d'invités"
          }
        />
        <Kpi
          label="Présences confirmées"
          value={fmtPct(yes, 0)}
          delta={yes != null && yesPrev != null ? yes - yesPrev : null}
          deltaUnit="pts"
          foot={got ? "des réponses reçues" : "aucune réponse"}
        />
        <Kpi
          label="Présence réelle"
          value={fmtPct(share(d.door.arrived, d.door.confirmed), 0)}
          foot={d.door.events ? "accueillis sur attendus" : "aucun accueil par QR"}
        />
      </div>

      <div
        className="g"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}
      >
        <Card
          title="Visites et réponses par jour"
          right={
            <div className="lg">
              <span>
                <i style={{ background: "#16110F" }} />
                Visites
              </span>
              <span>
                <i style={{ background: "#E82050" }} />
                Réponses
              </span>
            </div>
          }
        >
          {opens + got === 0 ? (
            <Empty>Aucune visite ni réponse sur la période.</Empty>
          ) : (
            <LineChart
              series={[
                { name: "Visites", values: d.opens, color: "#16110F" },
                { name: "Réponses", values: d.replies, color: "#E82050" },
              ]}
              labels={labels}
              yFormat={(n) => (Number.isInteger(n) ? fmtN(n) : "")}
            />
          )}
          {lateViews ? (
            <Note>Les visites sont comptées depuis le {longDay(d.opensSince!)}.</Note>
          ) : null}
        </Card>

        <Card title="Où en sont les listes" sub="événements à venir ou passés sur la période">
          {d.lists.guests === 0 ? (
            <Empty>Aucune page publiée n'a de liste d'invités sur la période.</Empty>
          ) : (
            <div className="row" style={{ gap: 22, flexWrap: "wrap" }}>
              <Donut
                parts={lists}
                center={fmtN(d.lists.guests)}
                sub={d.lists.guests > 1 ? "invités" : "invité"}
              />
              <div className="lg" style={{ flexDirection: "column", gap: 10 }}>
                {lists.map((s) => (
                  <span key={s.label}>
                    <i style={{ background: s.color }} />
                    {s.label} · {fmtN(s.value)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="g c2">
        <Card title="Quand les invités répondent" sub="jours avant l'événement">
          {leadTotal === 0 ? (
            <Empty>Aucune réponse sur la période.</Empty>
          ) : (
            <>
              <Bars
                values={d.lead}
                labels={LEAD_LABELS}
                yFormat={(n) => (Number.isInteger(n) ? fmtN(n) : "")}
              />
              <Note>
                {fmtPct(lastWeek, 0)} des réponses arrivent dans la dernière semaine avant
                l'événement.
              </Note>
            </>
          )}
        </Card>

        <Card title="Taux de réponse par type" sub="invités inscrits sur les listes">
          {families.length === 0 ? (
            <Empty>Aucune page publiée n'a de liste d'invités sur la période.</Empty>
          ) : (
            families.map((f) => (
              <BarRow
                key={f.family}
                label={familyLabel(f.family)}
                sub={`${fmtN(f.answered)} sur ${plural(f.guests, "invité")}`}
                value={f.answered}
                max={f.guests}
                color="#E82050"
                right={fmtPct(share(f.answered, f.guests), 0)}
              />
            ))
          )}
        </Card>
      </div>

      <div className="g c2">
        <Card
          title="Fonctions utilisées"
          sub={`sur ${d.pages > 1 ? `les ${fmtN(d.pages)} pages` : "la page"} en ligne aujourd'hui`}
        >
          {d.pages === 0 ? (
            <Empty>Aucune page en ligne.</Empty>
          ) : (
            features.map((f) => (
              <BarRow
                key={f.key}
                label={f.label}
                sub={f.n ? f.extra?.(d.features) : undefined}
                value={f.n}
                max={d.pages}
                right={
                  <>
                    {fmtN(f.n)} <span className="mut">/ {fmtN(d.pages)}</span>
                  </>
                }
              />
            ))
          )}
        </Card>

        <section
          className="card"
          style={{ background: "#16110F", color: "#fff", alignSelf: "start" }}
        >
          <div className="eb" style={{ color: "rgba(255,255,255,.72)", marginBottom: 12 }}>
            Jour J
          </div>
          <div className="g c2" style={{ gap: 10, marginBottom: 0 }}>
            <Dark label="Événements dans les 7 jours" value={d.week.events} />
            <Dark label="Personnes attendues" value={d.week.heads} />
            <Dark label="Invités accueillis par QR" value={d.arrivals.guests} />
            <Dark label="Événements avec accueil QR" value={d.arrivals.events} />
          </div>
          <p
            style={{
              margin: "14px 0 0",
              fontSize: 12.5,
              lineHeight: 1.5,
              color: "rgba(255,255,255,.75)",
            }}
          >
            Les deux premiers regardent la semaine à venir, les deux suivants la période choisie.
          </p>
        </section>
      </div>
    </>
  );
}

function Dark({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ background: "rgba(255,255,255,.08)", borderRadius: 16, padding: 14 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: "rgba(255,255,255,.75)" }}>{label}</div>
      <div className="num" style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
        {fmtN(value)}
      </div>
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <p className="mut" style={{ margin: "12px 0 0", fontSize: 12.5, lineHeight: 1.5 }}>
    {children}
  </p>
);
