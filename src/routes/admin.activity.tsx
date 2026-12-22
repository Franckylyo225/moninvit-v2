import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { CalendarPlus, CircleDollarSign, Download, Globe, Heart, LifeBuoy, MailWarning, Search, UserPlus } from "lucide-react";
import { listActivity, listAllUsers, listEmailLog } from "@/lib/admin.functions";
import { Avatar, Card, Empty, PageHead, Pill, Seg, downloadCsv, fmtN, fmtPct } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/activity")({
  component: AdminActivity,
});

type Item = Awaited<ReturnType<typeof listActivity>>[number];
type Filter = "all" | "clients" | "payments" | "guests" | "support";

const META: Record<Item["kind"], { icon: typeof Globe; bg: string; fg: string; group: Filter }> = {
  signup: { icon: UserPlus, bg: "#F1ECE8", fg: "#4A423E", group: "clients" },
  wedding_created: { icon: CalendarPlus, bg: "#F1ECE8", fg: "#4A423E", group: "clients" },
  wedding_published: { icon: Globe, bg: "#E3F4EC", fg: "#16794F", group: "clients" },
  payment: { icon: CircleDollarSign, bg: "#E3F4EC", fg: "#16794F", group: "payments" },
  rsvp: { icon: Heart, bg: "#FCE6EC", fg: "#C2163F", group: "guests" },
  ticket: { icon: LifeBuoy, bg: "#E5EDFC", fg: "#2A55B5", group: "support" },
  email_failed: { icon: MailWarning, bg: "#FBE7E7", fg: "#C23B3B", group: "support" },
};

function dayLabel(d: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - x.getTime()) / 86_400_000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase());
}

function AdminActivity() {
  const fetchActivity = useServerFn(listActivity);
  const fetchUsers = useServerFn(listAllUsers);
  const fetchEmails = useServerFn(listEmailLog);
  const { data, isLoading } = useQuery({ queryKey: ["admin", "activity"], queryFn: () => fetchActivity() });
  const { data: users } = useQuery({ queryKey: ["admin", "users"], queryFn: () => fetchUsers() });
  const { data: emails } = useQuery({ queryKey: ["admin", "email-log"], queryFn: () => fetchEmails() });
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data ?? []).filter((it) => {
      if (!it.created_at) return false;
      if (filter !== "all" && META[it.kind]?.group !== filter) return false;
      if (needle && !`${it.label} ${it.subtitle ?? ""}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [data, filter, q]);

  const groups = useMemo(() => {
    const out: { label: string; items: Item[] }[] = [];
    for (const it of items) {
      const label = dayLabel(new Date(it.created_at));
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(it);
      else out.push({ label, items: [it] });
    }
    return out;
  }, [items]);

  const team = (users ?? []).filter((u) => u.roles.some((r) => r === "admin" || r === "owner"));
  const t = emails?.totals;
  const mailRate = t && t.sent + t.failed > 0 ? (t.sent / (t.sent + t.failed)) * 100 : null;

  const exportCsv = () =>
    downloadCsv("journal-activite.csv", [
      ["Date", "Type", "Libellé", "Détail"],
      ...items.map((it) => [new Date(it.created_at).toLocaleString("fr-FR"), it.kind, it.label, it.subtitle ?? ""]),
    ]);

  return (
    <>
      <PageHead eyebrow="Système" title="Journal d'activité">
        <Seg
          label="Filtrer le journal"
          options={[
            { value: "all", label: "Tout" },
            { value: "clients", label: "Clientes" },
            { value: "payments", label: "Paiements" },
            { value: "guests", label: "Invités" },
            { value: "support", label: "Support" },
          ]}
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
        />
        <button type="button" className="bt" onClick={exportCsv} disabled={!items.length}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>

      <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) 340px", alignItems: "start" }}>
        <Card>
          <label className="srch" style={{ maxWidth: "none", marginBottom: 14 }}>
            <Search size={15} aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer : personne, événement…" aria-label="Filtrer le journal" />
          </label>
          {isLoading ? (
            <Empty>Chargement du journal…</Empty>
          ) : !groups.length ? (
            <Empty>Aucune activité pour ce filtre.</Empty>
          ) : (
            groups.map((g) => (
              <div key={g.label}>
                <div className="eb" style={{ padding: "12px 0 4px" }}>
                  {g.label}
                </div>
                {g.items.map((it) => {
                  const m = META[it.kind] ?? META.signup;
                  const Icon = m.icon;
                  return (
                    <div key={it.id} className="row" style={{ padding: "12px 0", borderBottom: "1px solid #F3EEEA", alignItems: "flex-start" }}>
                      <span className="mut num" style={{ width: 52, fontSize: 13, paddingTop: 6, flex: "none" }}>
                        {new Date(it.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}
                      </span>
                      <span
                        aria-hidden="true"
                        style={{ width: 32, height: 32, borderRadius: 32, background: m.bg, color: m.fg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}
                      >
                        <Icon size={15} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{it.label}</div>
                        {it.subtitle ? (
                          <div className="mut" style={{ fontSize: 12.5 }}>
                            {it.subtitle}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </Card>

        <div style={{ display: "grid", gap: 16 }}>
          <Card title="Envoi d'e-mails" sub="journal Resend">
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontWeight: 700 }}>Taux de distribution</div>
                <div className="mut" style={{ fontSize: 12.5 }}>
                  {t ? `${fmtN(t.failed)} échecs sur ${fmtN(t.sent + t.failed)}` : "—"}
                </div>
              </div>
              {mailRate == null ? null : (
                <Pill tone={mailRate >= 98 ? "gr" : mailRate >= 90 ? "am" : "rd"} dot>
                  {fmtPct(mailRate, 1)}
                </Pill>
              )}
            </div>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 700 }}>Dernières 24 h</div>
                <div className="mut" style={{ fontSize: 12.5 }}>e-mails envoyés</div>
              </div>
              <b>{t ? fmtN(t.last24) : "—"}</b>
            </div>
            <p className="mut" style={{ fontSize: 12, margin: "12px 0 0", lineHeight: 1.5 }}>
              La disponibilité du site et des paiements n'est pas encore mesurée : il faudra brancher un service de
              surveillance pour l'afficher ici.
            </p>
          </Card>

          <Card title="Équipe" sub="comptes avec accès au back-office">
            {team.length === 0 ? (
              <Empty>Chargement…</Empty>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {team.map((u) => {
                  const name = [u.user_first_name, u.user_last_name].filter(Boolean).join(" ") || u.display_name || u.email || "—";
                  return (
                    <div key={u.id} className="who">
                      <Avatar name={name} />
                      <div style={{ minWidth: 0 }}>
                        <b>{name}</b>
                        <small>
                          {u.last_sign_in_at
                            ? `connexion le ${new Date(u.last_sign_in_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`
                            : "jamais connecté"}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
