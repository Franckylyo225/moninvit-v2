import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Ban, Download, ExternalLink, Mail, Search, Shield, Trash } from "lucide-react";
import { toast } from "sonner";
import {
  adminCancelDeletion,
  adminDeleteUser,
  adminResetUserMfa,
  adminSetUserDisabled,
  listAllUsers,
  listAllWeddings,
  sendPasswordResetEmail,
  setUserRole,
} from "@/lib/admin.functions";
import {
  DeleteAccountDialog,
  DeletionRequests,
  deletionDue,
  deletionLate,
  type DeletionAccount,
} from "@/components/admin3/DeletionRequests";
import { familyLabel } from "@/components/admin3/families";
import {
  Avatar,
  BarRow,
  Card,
  Donut,
  Empty,
  Kpi,
  PageHead,
  Pager,
  Pill,
  downloadCsv,
  fmtDate,
  fmtF,
  fmtN,
  fmtPct,
} from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

type Row = Awaited<ReturnType<typeof listAllUsers>>[number];
type Tab = "all" | "paying" | "publishers" | "unconfirmed" | "inactive" | "team" | "disabled";

const DAY = 86_400_000;
const PAGE = 12;

const nameOf = (u: Row) =>
  [u.user_first_name, u.user_last_name].filter((x) => x && x.trim()).join(" ") ||
  u.display_name ||
  u.email ||
  "Sans nom";

function relative(d: string | null) {
  if (!d) return "jamais";
  const days = Math.floor((Date.now() - new Date(d).getTime()) / DAY);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days < 7) return `il y a ${days} j`;
  return fmtDate(d, { day: "numeric", month: "short" });
}

const asDeletion = (u: Row): DeletionAccount => ({
  id: u.id,
  name: nameOf(u),
  email: u.email,
  requestedAt: u.deletion_requested_at,
  lastSignInAt: u.last_sign_in_at,
  events: u.weddings_total,
  published: u.weddings_published,
  paid: u.paid_count,
});

const isTeam = (u: Row) => u.roles.some((r) => r === "admin" || r === "owner" || r === "moderator");
const active30 = (u: Row) =>
  !!u.last_sign_in_at && Date.now() - new Date(u.last_sign_in_at).getTime() < 30 * DAY;

function AdminUsers() {
  const fetchUsers = useServerFn(listAllUsers);
  const fetchEvents = useServerFn(listAllWeddings);
  const toggleRole = useServerFn(setUserRole);
  const sendReset = useServerFn(sendPasswordResetEmail);
  const setDisabled = useServerFn(adminSetUserDisabled);
  const resetMfa = useServerFn(adminResetUserMfa);
  const deleteUser = useServerFn(adminDeleteUser);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => fetchUsers(),
  });
  const { data: events } = useQuery({
    queryKey: ["admin", "events"],
    queryFn: () => fetchEvents(),
  });

  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [selId, setSelId] = useState<string | null>(null);

  const [toDelete, setToDelete] = useState<DeletionAccount | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const cancelDeletion = useServerFn(adminCancelDeletion);

  const users = data ?? [];
  // La demande la plus ancienne d'abord.
  const requests = users
    .filter((u) => u.deletion_requested_at)
    .map(asDeletion)
    .sort((a, b) => (a.requestedAt ?? "").localeCompare(b.requestedAt ?? ""));
  const authKnown = users.some((u) => u.auth_status_available);

  const counts = useMemo(
    () => ({
      all: users.length,
      paying: users.filter((u) => u.paid_count > 0).length,
      publishers: users.filter((u) => u.weddings_published > 0).length,
      unconfirmed: users.filter((u) => u.auth_status_available && !u.email_confirmed_at).length,
      inactive: users.filter((u) => u.auth_status_available && !active30(u)).length,
      team: users.filter(isTeam).length,
      disabled: users.filter((u) => u.is_disabled).length,
      active: users.filter(active30).length,
      new30: users.filter((u) => Date.now() - new Date(u.created_at).getTime() < 30 * DAY).length,
      google: users.filter((u) => u.provider === "google").length,
    }),
    [users],
  );
  const revenue = users.reduce((a, u) => a + u.spent_fcfa, 0);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return users.filter((u) => {
      if (tab === "paying" && !(u.paid_count > 0)) return false;
      if (tab === "publishers" && !(u.weddings_published > 0)) return false;
      if (tab === "unconfirmed" && !(u.auth_status_available && !u.email_confirmed_at))
        return false;
      if (tab === "inactive" && !(u.auth_status_available && !active30(u))) return false;
      if (tab === "team" && !isTeam(u)) return false;
      if (tab === "disabled" && !u.is_disabled) return false;
      if (needle && !`${nameOf(u)} ${u.email ?? ""}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [users, tab, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const slice = filtered.slice(cur * PAGE, cur * PAGE + PAGE);
  const sel = users.find((u) => u.id === selId) ?? slice[0] ?? null;
  const selEvents = useMemo(
    () => (sel ? (events ?? []).filter((e) => e.owner_id === sel.id) : []),
    [events, sel],
  );

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "users"] });

  async function handleToggleAdmin(u: Row) {
    const isAdmin = u.roles.includes("admin");
    if (
      !confirm(
        isAdmin
          ? `Retirer les droits admin de ${u.email} ?`
          : `Donner les droits admin à ${u.email} ?`,
      )
    )
      return;
    try {
      await toggleRole({ data: { userId: u.id, role: "admin", grant: !isAdmin } });
      toast.success(isAdmin ? "Droits admin retirés." : "Droits admin accordés.");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible");
    }
  }

  async function handleSendReset(u: Row) {
    if (!u.email || !confirm(`Envoyer un lien de réinitialisation à ${u.email} ?`)) return;
    try {
      await sendReset({ data: { email: u.email } });
      toast.success("Lien de réinitialisation envoyé.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible");
    }
  }

  async function handleResetMfa(u: Row) {
    if (
      !confirm(
        `Retirer la double authentification de ${u.email ?? "ce compte"} ? Un nouveau QR code lui sera demandé à sa prochaine connexion.`,
      )
    )
      return;
    try {
      await resetMfa({ data: { userId: u.id } });
      toast.success("Double authentification réinitialisée.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible");
    }
  }

  async function handleDisabled(u: Row) {
    if (
      !confirm(
        `Voulez-vous ${u.is_disabled ? "réactiver" : "bloquer"} le compte ${u.email ?? ""} ?`,
      )
    )
      return;
    try {
      await setDisabled({ data: { userId: u.id, disabled: !u.is_disabled } });
      toast.success(u.is_disabled ? "Compte réactivé." : "Compte bloqué.");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible");
    }
  }

  async function handleDelete(a: DeletionAccount) {
    setDeleting(a.id);
    try {
      await deleteUser({ data: { userId: a.id } });
      toast.success("Compte et données supprimés.");
      setToDelete(null);
      setSelId(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Suppression impossible");
    } finally {
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["admin"] });
      void qc.invalidateQueries({ queryKey: ["admin-overview"] });
    }
  }

  async function handleCancelDeletion(a: DeletionAccount) {
    if (!confirm(`Garder le compte ${a.email ?? a.name} et retirer sa demande de suppression ?`))
      return;
    try {
      await cancelDeletion({ data: { userId: a.id } });
      toast.success("Demande annulée. Le compte est conservé.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible");
    }
    void qc.invalidateQueries({ queryKey: ["admin"] });
    void qc.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  const exportCsv = () =>
    downloadCsv("utilisateurs.csv", [
      [
        "Nom",
        "E-mail",
        "Inscription",
        "Dernière connexion",
        "Pages",
        "Publiées",
        "Dépensé (F)",
        "Rôles",
        "E-mail confirmé",
        "Bloqué",
        "Suppression demandée",
      ],
      ...filtered.map((u) => [
        nameOf(u),
        u.email,
        new Date(u.created_at).toLocaleDateString("fr-FR"),
        u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleDateString("fr-FR") : "",
        u.weddings_total,
        u.weddings_published,
        u.spent_fcfa,
        u.roles.join(" "),
        u.email_confirmed_at ? "oui" : "non",
        u.is_disabled ? "oui" : "non",
        u.deletion_requested_at
          ? new Date(u.deletion_requested_at).toLocaleDateString("fr-FR")
          : "",
      ]),
    ]);

  const tabs: { k: Tab; label: string; n: number; hide?: boolean }[] = [
    { k: "all", label: "Toutes", n: counts.all },
    { k: "paying", label: "Payantes", n: counts.paying },
    { k: "publishers", label: "Page publiée", n: counts.publishers },
    { k: "unconfirmed", label: "E-mail non confirmé", n: counts.unconfirmed, hide: !authKnown },
    { k: "inactive", label: "Inactives 30 j", n: counts.inactive, hide: !authKnown },
    { k: "team", label: "Équipe", n: counts.team },
    { k: "disabled", label: "Bloquées", n: counts.disabled, hide: counts.disabled === 0 },
  ];

  const segments = [
    { label: "Ont payé", value: counts.paying, color: "#E82050" },
    {
      label: "Page publiée, sans paiement",
      value: Math.max(
        0,
        counts.publishers -
          users.filter((u) => u.weddings_published > 0 && u.paid_count > 0).length,
      ),
      color: "#16110F",
    },
    {
      label: "Brouillon seulement",
      value: users.filter(
        (u) => u.weddings_total > 0 && u.weddings_published === 0 && u.paid_count === 0,
      ).length,
      color: "#C9BFB8",
    },
    {
      label: "Aucune page",
      value: users.filter((u) => u.weddings_total === 0 && u.paid_count === 0).length,
      color: "#EDE6E0",
    },
  ];

  return (
    <>
      <PageHead eyebrow="Clients" title="Utilisateurs">
        <button type="button" className="bt" onClick={exportCsv} disabled={!filtered.length}>
          <Download size={16} aria-hidden="true" /> Exporter
        </button>
      </PageHead>

      <div className="g c5">
        <Kpi
          label="Inscrites"
          value={isLoading ? "…" : fmtN(counts.all)}
          foot={`${fmtN(counts.new30)} sur 30 jours`}
        />
        <Kpi
          label="Actives sur 30 j"
          value={authKnown ? fmtN(counts.active) : "—"}
          foot={
            authKnown
              ? `${fmtPct(counts.all ? (counts.active / counts.all) * 100 : null, 0)} des inscrites`
              : "connexions indisponibles"
          }
        />
        <Kpi
          label="Clientes qui paient"
          value={fmtN(counts.paying)}
          foot={`${fmtPct(counts.all ? (counts.paying / counts.all) * 100 : null, 1)} des inscrites`}
        />
        <Kpi
          label="Dépense moyenne"
          value={counts.paying ? fmtF(revenue / counts.paying) : "—"}
          foot="par cliente qui paie"
        />
        <Kpi
          label="Connexion Google"
          value={authKnown ? fmtN(counts.google) : "—"}
          foot={authKnown ? "comptes créés avec Google" : "indisponible"}
        />
      </div>

      <DeletionRequests
        accounts={requests}
        busyId={deleting}
        onDelete={setToDelete}
        onCancel={(a) => void handleCancelDeletion(a)}
      />
      {toDelete ? (
        <DeleteAccountDialog
          key={toDelete.id}
          account={toDelete}
          busy={deleting !== null}
          onConfirm={() => void handleDelete(toDelete)}
          onClose={() => setToDelete(null)}
        />
      ) : null}

      <div
        className="g"
        style={{ gridTemplateColumns: "minmax(0,1fr) 340px", alignItems: "start" }}
      >
        <Card>
          <div className="row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {tabs
              .filter((t) => !t.hide)
              .map((t) => (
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
          <label className="srch" style={{ maxWidth: 320, height: 38, marginBottom: 14 }}>
            <Search size={15} aria-hidden="true" />
            <input
              value={q}
              onChange={(ev) => {
                setQ(ev.target.value);
                setPage(0);
              }}
              placeholder="Nom ou e-mail…"
              aria-label="Rechercher une cliente"
            />
          </label>

          {isLoading ? (
            <Empty>Chargement des comptes…</Empty>
          ) : !slice.length ? (
            <Empty>Aucun compte pour ces filtres.</Empty>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tb">
                <thead>
                  <tr>
                    <th>Cliente</th>
                    <th>Statut</th>
                    <th className="r">Pages</th>
                    <th className="r">Dépensé</th>
                    <th>Activité</th>
                  </tr>
                </thead>
                <tbody>
                  {slice.map((u) => (
                    <tr
                      key={u.id}
                      className={`click ${sel?.id === u.id ? "sel" : ""}`}
                      onClick={() => setSelId(u.id)}
                      tabIndex={0}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          setSelId(u.id);
                        }
                      }}
                      aria-selected={sel?.id === u.id}
                    >
                      <td>
                        <div className="who">
                          <Avatar name={nameOf(u)} />
                          <div style={{ minWidth: 0 }}>
                            <b>{nameOf(u)}</b>
                            {u.email && u.email !== nameOf(u) ? <small>{u.email}</small> : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusPill u={u} />
                      </td>
                      <td className="r">
                        {fmtN(u.weddings_total)}
                        {u.weddings_published ? (
                          <span className="mut"> · {u.weddings_published} en ligne</span>
                        ) : null}
                      </td>
                      <td className="r" style={{ fontWeight: 700 }}>
                        {u.spent_fcfa ? fmtF(u.spent_fcfa) : <span className="mut">—</span>}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {u.auth_status_available ? relative(u.last_sign_in_at) : "—"}
                      </td>
                    </tr>
                  ))}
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

        <Card>
          {!sel ? (
            <Empty>Sélectionnez un compte.</Empty>
          ) : (
            <>
              <div className="who" style={{ alignItems: "flex-start" }}>
                <Avatar name={nameOf(sel)} size={40} />
                <div style={{ minWidth: 0 }}>
                  <b style={{ fontSize: 17, wordBreak: "break-word" }}>{nameOf(sel)}</b>
                  {sel.email && sel.email !== nameOf(sel) ? (
                    <small style={{ wordBreak: "break-all" }}>{sel.email}</small>
                  ) : null}
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 6, margin: "12px 0 14px" }}>
                <StatusPill u={sel} />
                {sel.roles.map((r) => (
                  <Pill key={r} tone="ink">
                    {r === "admin"
                      ? "Admin"
                      : r === "owner"
                        ? "Propriétaire"
                        : r === "moderator"
                          ? "Modération"
                          : r}
                  </Pill>
                ))}
                {sel.provider === "google" ? <Pill tone="gy">Google</Pill> : null}
              </div>
              {sel.deletion_requested_at ? (
                <div
                  style={{
                    background: "#FBEDED",
                    borderRadius: 14,
                    padding: "10px 12px",
                    marginBottom: 14,
                    fontSize: 13,
                  }}
                >
                  <b style={{ color: "#A32F2F" }}>Suppression demandée</b>
                  <div>
                    Le {fmtDate(sel.deletion_requested_at)}.{" "}
                    {deletionLate(sel.deletion_requested_at)
                      ? "Délai dépassé depuis le"
                      : "À effacer avant le"}{" "}
                    {fmtDate(deletionDue(sel.deletion_requested_at))}.
                  </div>
                </div>
              ) : null}
              <div className="g c3" style={{ gap: 8, marginBottom: 16 }}>
                <MiniStat label="Dépensé" value={sel.spent_fcfa ? fmtF(sel.spent_fcfa) : "0 F"} />
                <MiniStat label="Pages" value={`${fmtN(sel.weddings_total)}`} />
                <MiniStat
                  label="Inscrite le"
                  value={fmtDate(sel.created_at, {
                    day: "numeric",
                    month: "short",
                    year: "2-digit",
                  })}
                />
              </div>

              <div className="eb" style={{ marginBottom: 8 }}>
                Ses événements
              </div>
              {selEvents.length === 0 ? (
                <p className="mut" style={{ fontSize: 13, margin: "0 0 14px" }}>
                  Aucun événement créé.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                  {selEvents.slice(0, 5).map((e) => (
                    <div key={e.id} className="row" style={{ alignItems: "flex-start" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                          {[e.partner1_name, e.partner2_name].filter(Boolean).join(" & ") ||
                            "Sans nom"}
                        </div>
                        <div className="mut" style={{ fontSize: 12 }}>
                          {familyLabel(e.event_type)} · {e.is_published ? "en ligne" : "brouillon"}
                          {e.tier === "premium"
                            ? " · Premium"
                            : e.tier === "standard"
                              ? " · Standard"
                              : ""}{" "}
                          · {fmtN(e.rsvp_count)} réponses
                        </div>
                      </div>
                      {e.slug && e.is_published ? (
                        <a
                          href={`/e/${e.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="bt sm"
                          aria-label="Voir la page"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  ))}
                  {selEvents.length > 5 ? (
                    <span className="mut" style={{ fontSize: 12 }}>
                      et {selEvents.length - 5} autre{selEvents.length - 5 > 1 ? "s" : ""}
                    </span>
                  ) : null}
                </div>
              )}

              <div style={{ display: "grid", gap: 8 }}>
                <button
                  type="button"
                  className="bt"
                  onClick={() => void handleSendReset(sel)}
                  disabled={!sel.email}
                >
                  <Mail size={15} aria-hidden="true" /> Envoyer un lien de réinitialisation
                </button>
                <button type="button" className="bt" onClick={() => void handleToggleAdmin(sel)}>
                  <Shield size={15} aria-hidden="true" />
                  {sel.roles.includes("admin") ? "Retirer le rôle admin" : "Donner le rôle admin"}
                </button>
                {isTeam(sel) ? (
                  <button type="button" className="bt" onClick={() => void handleResetMfa(sel)}>
                    <Shield size={15} aria-hidden="true" /> Réinitialiser la double authentification
                  </button>
                ) : null}
                <div className="row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="bt"
                    style={{ flex: 1, color: "#C23B3B" }}
                    onClick={() => void handleDisabled(sel)}
                  >
                    <Ban size={15} aria-hidden="true" /> {sel.is_disabled ? "Réactiver" : "Bloquer"}
                  </button>
                  <button
                    type="button"
                    className="bt"
                    style={{ flex: 1, color: "#C23B3B" }}
                    onClick={() => setToDelete(asDeletion(sel))}
                  >
                    <Trash size={15} aria-hidden="true" /> Supprimer
                  </button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="g c2">
        <Card title="Profils" sub="selon l'usage">
          <div className="row" style={{ gap: 22, flexWrap: "wrap" }}>
            <Donut
              parts={segments.map((s) => ({ label: s.label, value: s.value, color: s.color }))}
              center={fmtN(counts.all)}
              sub="comptes"
            />
            <div className="lg" style={{ flexDirection: "column", gap: 10 }}>
              {segments.map((s) => (
                <span key={s.label}>
                  <i style={{ background: s.color }} />
                  {s.label} · {fmtN(s.value)}
                </span>
              ))}
            </div>
          </div>
        </Card>
        <Card title="Plus grosses clientes" sub="cumul payé">
          {users.filter((u) => u.spent_fcfa > 0).length === 0 ? (
            <Empty>Aucun paiement encaissé pour l'instant.</Empty>
          ) : (
            [...users]
              .filter((u) => u.spent_fcfa > 0)
              .sort((a, b) => b.spent_fcfa - a.spent_fcfa)
              .slice(0, 5)
              .map((u, _i, arr) => (
                <BarRow
                  key={u.id}
                  label={nameOf(u)}
                  value={u.spent_fcfa}
                  max={arr[0].spent_fcfa}
                  color="#E82050"
                  right={fmtF(u.spent_fcfa)}
                />
              ))
          )}
        </Card>
      </div>
    </>
  );
}

function StatusPill({ u }: { u: Row }) {
  if (u.deletion_requested_at)
    return (
      <Pill tone={deletionLate(u.deletion_requested_at) ? "rd" : "am"} dot>
        {deletionLate(u.deletion_requested_at) ? "Suppression en retard" : "Suppression demandée"}
      </Pill>
    );
  if (u.is_disabled)
    return (
      <Pill tone="rd" dot>
        Bloquée
      </Pill>
    );
  if (u.paid_count > 0)
    return (
      <Pill tone="pk" dot>
        Payante
      </Pill>
    );
  if (u.weddings_published > 0)
    return (
      <Pill tone="gr" dot>
        Page en ligne
      </Pill>
    );
  if (u.auth_status_available && !u.email_confirmed_at)
    return (
      <Pill tone="am" dot>
        Non confirmée
      </Pill>
    );
  return <Pill tone="gy">Inscrite</Pill>;
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: "#F6F3EF", borderRadius: 14, padding: "10px 10px" }}>
      <div className="mut" style={{ fontSize: 11.5, fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ fontWeight: 800, fontSize: 15, marginTop: 2 }}>{value}</div>
    </div>
  );
}
