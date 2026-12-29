import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Eye, EyeOff, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, Card, Empty, PageHead, Pill, fmtDate } from "@/components/admin3/ui";
import { BannerSection } from "@/components/admin3/BannerSection";
import { CreationSwitch } from "@/components/admin3/CreationSwitch";
import {
  getAdminSettings,
  getMyAdminProfile,
  grantAdminAccess,
  revokeAdminAccess,
  saveMyAdminProfile,
} from "@/lib/admin-v3.functions";
import { listAdminAuditLog } from "@/lib/admin.functions";
import { GA_ID } from "@/lib/analytics";
import { FB_PIXEL_ID } from "@/lib/facebook-pixel";

const TABS = [
  { value: "profil", label: "Mon profil" },
  { value: "general", label: "Général" },
  { value: "equipe", label: "Équipe et rôles" },
  { value: "paiements", label: "Paiements" },
  { value: "emails", label: "Domaine et e-mails" },
  { value: "integrations", label: "Intégrations" },
  { value: "securite", label: "Sécurité" },
] as const;
type Tab = (typeof TABS)[number]["value"];

export const Route = createFileRoute("/admin/settings")({
  validateSearch: (s) =>
    z.object({ tab: z.enum(TABS.map((t) => t.value) as [Tab, ...Tab[]]).optional() }).parse(s),
  component: AdminSettings,
});

type Settings = Awaited<ReturnType<typeof getAdminSettings>>;

function AdminSettings() {
  const { tab = "profil" } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/settings" });
  const fetchSettings = useServerFn(getAdminSettings);
  const needsSettings = tab !== "profil" && tab !== "general";
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => fetchSettings(),
    enabled: needsSettings,
  });

  return (
    <>
      <PageHead eyebrow="Système" title="Réglages" />
      <div className="row" role="tablist" aria-label="Rubriques des réglages" style={{ gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            className={`chip${tab === t.value ? " on" : ""}`}
            style={{ height: 40 }}
            onClick={() => navigate({ search: { tab: t.value }, replace: true })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profil" ? <ProfileTab /> : null}
      {tab === "general" ? (
        <div className="g" style={{ gap: 20 }}>
          <CreationSwitch />
          <BannerSection />
        </div>
      ) : null}
      {needsSettings && isLoading ? (
        <Card>
          <Empty>Chargement…</Empty>
        </Card>
      ) : null}
      {needsSettings && error ? (
        <Card>
          <Empty>{error instanceof Error ? error.message : "Chargement impossible."}</Empty>
        </Card>
      ) : null}
      {data && tab === "equipe" ? <TeamTab data={data} /> : null}
      {data && tab === "paiements" ? <PaymentsTab data={data} /> : null}
      {data && tab === "emails" ? <MailTab data={data} /> : null}
      {data && tab === "integrations" ? <IntegrationsTab data={data} /> : null}
      {tab === "securite" ? <SecurityTab /> : null}
    </>
  );
}

/* ------------------------------------------------------------ outils --- */

function StatusRow({ title, sub, ok, okLabel = "Connecté", koLabel = "Non configuré" }: { title: string; sub: string; ok: boolean; okLabel?: string; koLabel?: string }) {
  return (
    <div className="row" style={{ gap: 12, padding: "14px 0", borderTop: "1px solid #F1ECE8" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
        <div className="mut" style={{ fontSize: 12.5 }}>
          {sub}
        </div>
      </div>
      <Pill tone={ok ? "gr" : "gy"} dot>
        {ok ? okLabel : koLabel}
      </Pill>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row" style={{ gap: 12, padding: "12px 0", borderTop: "1px solid #F1ECE8", alignItems: "baseline" }}>
      <div className="mut" style={{ fontSize: 13, width: 200, flex: "none" }}>
        {label}
      </div>
      <div style={{ fontWeight: 600, fontSize: 13.5, minWidth: 0, overflowWrap: "anywhere" }}>{children}</div>
    </div>
  );
}

const providerLabel = (p: string) => (p === "email" ? "E-mail et mot de passe" : p === "google" ? "Google" : p);

function authError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("different from the old")) return "Le nouveau mot de passe doit être différent de l'actuel.";
  if (m.includes("weak") || m.includes("at least") || m.includes("characters")) return "Ce mot de passe est trop faible : 8 caractères minimum, avec lettres et chiffres.";
  if (m.includes("reauthentication") || m.includes("nonce")) return "Supabase demande une nouvelle vérification. Déconnectez-vous, reconnectez-vous, puis réessayez.";
  if (m.includes("rate") || m.includes("too many")) return "Trop de tentatives. Réessayez dans quelques minutes.";
  return message;
}

/* ------------------------------------------------------------ mon profil --- */

function ProfileTab() {
  const fetchProfile = useServerFn(getMyAdminProfile);
  const save = useServerFn(saveMyAdminProfile);
  const qc = useQueryClient();
  const { data: me, isLoading } = useQuery({ queryKey: ["admin", "me"], queryFn: () => fetchProfile() });
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me) {
      setFirst(me.firstName);
      setLast(me.lastName);
    }
  }, [me]);

  if (isLoading || !me)
    return (
      <Card>
        <Empty>Chargement…</Empty>
      </Card>
    );

  const display = [me.firstName, me.lastName].filter(Boolean).join(" ") || (me.email ?? "").split("@")[0];
  const dirty = first.trim() !== me.firstName || last.trim() !== me.lastName;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await save({ data: { firstName: first, lastName: last } });
      toast.success("Profil enregistré.");
      await qc.invalidateQueries({ queryKey: ["admin", "me"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", alignItems: "start" }}>
      <Card title="Mon profil">
        <div className="row" style={{ gap: 14, marginBottom: 18 }}>
          <Avatar name={display} size={48} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{display}</div>
            <div className="mut" style={{ fontSize: 13, overflowWrap: "anywhere" }}>
              {me.email}
            </div>
          </div>
          <span style={{ flex: 1 }} />
          <Pill tone="ink">{me.isOwner ? "Propriétaire" : "Administrateur"}</Pill>
        </div>
        <form onSubmit={submit}>
          <div className="g c2" style={{ gap: 10, marginBottom: 10 }}>
            <label>
              <span className="lbl">Prénom</span>
              <input className="inp" value={first} onChange={(e) => setFirst(e.target.value)} maxLength={80} autoComplete="given-name" />
            </label>
            <label>
              <span className="lbl">Nom</span>
              <input className="inp" value={last} onChange={(e) => setLast(e.target.value)} maxLength={80} autoComplete="family-name" />
            </label>
          </div>
          <label>
            <span className="lbl">Adresse e-mail</span>
            <input className="inp" value={me.email ?? ""} readOnly aria-readonly="true" style={{ background: "#F6F3EF", color: "#6B625E" }} />
          </label>
          <div className="row" style={{ justifyContent: "flex-end", marginTop: 14 }}>
            <button type="submit" className="bt ink" disabled={busy || !dirty}>
              {busy ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
        <div style={{ marginTop: 8 }}>
          <InfoRow label="Connexion">{me.providers.length ? me.providers.map(providerLabel).join(" · ") : "—"}</InfoRow>
          <InfoRow label="Dernière connexion">{me.lastSignInAt ? fmtDate(me.lastSignInAt, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}</InfoRow>
          <InfoRow label="Compte créé le">{fmtDate(me.createdAt)}</InfoRow>
        </div>
      </Card>
      <PasswordCard email={me.email} hasPassword={me.providers.includes("email")} />
    </div>
  );
}

function PasswordField({ label, value, onChange, autoComplete, show }: { label: string; value: string; onChange: (v: string) => void; autoComplete: string; show: boolean }) {
  return (
    <label style={{ display: "block", marginBottom: 10 }}>
      <span className="lbl">{label}</span>
      <input
        className="inp"
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
        minLength={autoComplete === "new-password" ? 8 : undefined}
      />
    </label>
  );
}

function PasswordCard({ email, hasPassword }: { email: string | null; hasPassword: boolean }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const qc = useQueryClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (next.length < 8) return setErr("Le nouveau mot de passe doit contenir au moins 8 caractères.");
    if (next !== confirm) return setErr("Les deux mots de passe ne sont pas identiques.");
    if (!email) return setErr("Adresse du compte introuvable.");
    setBusy(true);
    try {
      if (hasPassword) {
        // Vérification sur un client à part : la session en cours, validée par
        // la double authentification, n'est pas remplacée par une session
        // « mot de passe seul » qui ne pourrait plus changer le mot de passe.
        const { createClient } = await import("@supabase/supabase-js");
        const probe = createClient(
          import.meta.env.VITE_SUPABASE_URL as string,
          import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
          { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
        );
        const { error } = await probe.auth.signInWithPassword({ email, password: current });
        if (error) {
          setErr("Le mot de passe actuel est incorrect.");
          return;
        }
        await probe.auth.signOut({ scope: "local" });
      }
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) {
        setErr(authError(error.message));
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success(hasPassword ? "Mot de passe modifié." : "Mot de passe défini.");
      await qc.invalidateQueries({ queryKey: ["admin", "me"] });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title={hasPassword ? "Changer de mot de passe" : "Définir un mot de passe"}
      right={
        <button type="button" className="bt sm" onClick={() => setShow((s) => !s)} aria-pressed={show}>
          {show ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
          {show ? "Masquer" : "Afficher"}
        </button>
      }
    >
      {!hasPassword ? (
        <p className="mut" style={{ fontSize: 13, margin: "0 0 12px" }}>
          Vous vous connectez avec Google. Un mot de passe vous permettra aussi de vous connecter avec votre adresse e-mail.
        </p>
      ) : null}
      <form onSubmit={submit}>
        {hasPassword ? <PasswordField label="Mot de passe actuel" value={current} onChange={setCurrent} autoComplete="current-password" show={show} /> : null}
        <PasswordField label="Nouveau mot de passe" value={next} onChange={setNext} autoComplete="new-password" show={show} />
        <PasswordField label="Confirmer le nouveau mot de passe" value={confirm} onChange={setConfirm} autoComplete="new-password" show={show} />
        <p className="mut" style={{ fontSize: 12.5, margin: "2px 0 12px" }}>
          8 caractères minimum. Évitez un mot de passe déjà utilisé ailleurs.
        </p>
        {err ? (
          <p role="alert" style={{ color: "#B4123A", fontSize: 13, fontWeight: 600, margin: "0 0 12px" }}>
            {err}
          </p>
        ) : null}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="submit" className="bt acc" disabled={busy}>
            {busy ? "Enregistrement…" : hasPassword ? "Changer le mot de passe" : "Définir le mot de passe"}
          </button>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------ équipe --- */

function roleLabel(roles: string[]) {
  if (roles.includes("owner")) return { label: "Propriétaire", tone: "ink" as const };
  if (roles.includes("admin")) return { label: "Administrateur", tone: "ink" as const };
  return { label: "Modérateur", tone: "gy" as const };
}

function TeamTab({ data }: { data: Settings }) {
  const grant = useServerFn(grantAdminAccess);
  const revoke = useServerFn(revokeAdminAccess);
  const qc = useQueryClient();
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm(`Donner l'accès complet au back-office à ${email.trim()} ?`)) return;
    setBusy(true);
    try {
      await grant({ data: { email: email.trim() } });
      toast.success("Accès accordé.");
      setEmail("");
      setInviting(false);
      await qc.invalidateQueries({ queryKey: ["admin", "settings"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ajout impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(userId: string, label: string) {
    if (!confirm(`Retirer l'accès au back-office de ${label} ? Son compte MonInvit reste actif.`)) return;
    try {
      await revoke({ data: { userId } });
      toast.success("Accès retiré.");
      await qc.invalidateQueries({ queryKey: ["admin", "settings"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Retrait impossible.");
    }
  }

  return (
    <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) 320px", alignItems: "start" }}>
      <Card
        title="Équipe"
        sub={`${data.team.length} membre${data.team.length > 1 ? "s" : ""}`}
        right={
          !inviting ? (
            <button type="button" className="bt ink sm" onClick={() => setInviting(true)}>
              <Plus size={13} aria-hidden="true" /> Ajouter
            </button>
          ) : null
        }
      >
        {inviting ? (
          <form onSubmit={add} className="row" style={{ gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <label style={{ flex: 1, minWidth: 220 }}>
              <span className="lbl">Adresse du compte MonInvit</span>
              <input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus placeholder="prenom@exemple.com" />
            </label>
            <div className="row" style={{ gap: 8, alignSelf: "flex-end" }}>
              <button type="button" className="bt" onClick={() => setInviting(false)}>
                Annuler
              </button>
              <button type="submit" className="bt acc" disabled={busy}>
                {busy ? "Ajout…" : "Donner l'accès"}
              </button>
            </div>
          </form>
        ) : null}
        <div style={{ overflowX: "auto" }}>
          <table className="tb">
            <thead>
              <tr>
                <th>Membre</th>
                <th>Rôle</th>
                <th>Dernière connexion</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.team.map((m) => {
                const name = m.name || (m.email ?? "").split("@")[0] || "—";
                const r = roleLabel(m.roles);
                const isMe = m.userId === data.me;
                const removable = m.roles.includes("admin") && !m.roles.includes("owner");
                return (
                  <tr key={m.userId}>
                    <td>
                      <div className="who">
                        <Avatar name={name} />
                        <div style={{ minWidth: 0 }}>
                          <b style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {name}
                            {isMe ? <Pill tone="pk">vous</Pill> : null}
                          </b>
                          <small>{m.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Pill tone={r.tone}>{r.label}</Pill>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {m.lastSignInAt ? fmtDate(m.lastSignInAt) : "jamais"}
                      <div className="mut" style={{ fontSize: 12 }}>
                        {m.providers.map((p) => (p === "email" ? "Mot de passe" : providerLabel(p))).join(" · ")}
                      </div>
                    </td>
                    <td className="r">
                      {isMe ? (
                        <Link to="/admin/settings" search={{ tab: "profil" }} className="bt sm">
                          Mon profil
                        </Link>
                      ) : removable ? (
                        <button type="button" className="bt sm" onClick={() => remove(m.userId, name)}>
                          Retirer
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Rôles">
        <div style={{ display: "grid", gap: 14, fontSize: 13.5 }}>
          <div>
            <Pill tone="ink">Administrateur</Pill>
            <p className="mut" style={{ margin: "6px 0 0" }}>
              Accès complet au back-office : chiffres, paiements, tarifs, support, équipe. Vérifié côté serveur à chaque action.
            </p>
          </div>
          <div>
            <Pill tone="gy">Modérateur</Pill>
            <p className="mut" style={{ margin: "6px 0 0" }}>N'ouvre pas le back-office.</p>
          </div>
          <p className="mut" style={{ margin: 0, fontSize: 12.5 }}>
            Les rôles détaillés de la maquette (Finance, Marketing, Support) ne sont pas encore en place : tout membre de l'équipe a l'accès complet.
          </p>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------ paiements --- */

function PaymentsTab({ data }: { data: Settings }) {
  const p = data.status.payments;
  return (
    <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", alignItems: "start" }}>
      <Card title="Paiement en ligne">
        <StatusRow title="Paystack" sub="Wave, Orange Money, MTN, carte bancaire" ok={p.paystack} okLabel="Ouvert" koLabel="Fermé" />
        <StatusRow title="Activation après paiement" sub="Secret partagé avec le webhook Paystack" ok={p.activationSecret} okLabel="Configuré" />
        <p className="mut" style={{ fontSize: 12.5, margin: "12px 0 0" }}>
          Le paiement s'ouvre dès que la clé secrète Paystack est ajoutée aux variables d'environnement de Vercel.
        </p>
      </Card>
      <Card title="Offres et promotions">
        <InfoRow label="Devise">Franc CFA (XOF)</InfoRow>
        <InfoRow label="Paiement">Une seule fois, à la publication</InfoRow>
        <InfoRow label="Prix payé">Figé au paiement, ne change jamais</InfoRow>
        <div className="row" style={{ justifyContent: "flex-end", marginTop: 14 }}>
          <Link to="/admin/tarifs" className="bt">
            Tarifs et codes promo
          </Link>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------ e-mails --- */

function MailTab({ data }: { data: Settings }) {
  const m = data.status.mail;
  return (
    <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", alignItems: "start" }}>
      <Card title="Domaine">
        <InfoRow label="Adresse des liens">
          {m.siteUrl ?? m.siteUrlFallback}
          {!m.siteUrl ? <span className="mut" style={{ fontWeight: 500 }}> (par défaut)</span> : null}
        </InfoRow>
        <InfoRow label="Expéditeur">{m.from}</InfoRow>
        <InfoRow label="Réponses reçues sur">{m.replyTo}</InfoRow>
        <p className="mut" style={{ fontSize: 12.5, margin: "12px 0 0" }}>
          L'adresse des liens se règle avec la variable SITE_URL sur Vercel. Les e-mails de compte (code, mot de passe) partent de Supabase, avec les modèles collés dans son tableau de bord.
        </p>
      </Card>
      <Card title="Envoi">
        <StatusRow title="Resend" sub="E-mails système : bienvenue, réponses, support" ok={m.resend} />
        <StatusRow title="Campagnes et automatisations" sub="Prévues dans une prochaine version" ok={false} koLabel="En pause" />
        <div className="row" style={{ justifyContent: "flex-end", marginTop: 14 }}>
          <Link to="/admin/emails" className="bt">
            Suivi des e-mails
          </Link>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------ intégrations --- */

function IntegrationsTab({ data }: { data: Settings }) {
  const s = data.status;
  return (
    <Card title="Intégrations" style={{ maxWidth: 760 }}>
      <StatusRow title="Paystack" sub="Paiements Wave, Orange Money, MTN, carte" ok={s.payments.paystack} />
      <StatusRow title="Resend" sub="E-mails système" ok={s.mail.resend} />
      <StatusRow title="WhatsApp Business" sub={`Support · +${s.integrations.whatsapp}`} ok={Boolean(s.integrations.whatsapp)} />
      <StatusRow title="Google Analytics 4" sub={`Mesure du site · ${GA_ID}`} ok={Boolean(GA_ID)} />
      <StatusRow title="Meta Pixel" sub={`Publicités Facebook et Instagram · ${FB_PIXEL_ID}`} ok={Boolean(FB_PIXEL_ID)} />
      <StatusRow title="Supabase" sub="Base de données, comptes, photos" ok />
      <StatusRow title="Slack" sub="Alertes paiement et support" ok={false} koLabel="Non connecté" />
      <p className="mut" style={{ fontSize: 12.5, margin: "12px 0 0" }}>
        Statut lu sur le serveur : « Connecté » signifie que la clé est présente. Aucune valeur secrète n'est affichée.
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------ sécurité --- */

function SecurityTab() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function signOutEverywhere() {
    if (!confirm("Vous déconnecter de tous les appareils, y compris celui-ci ?")) return;
    setBusy(true);
    const { error } = await supabase.auth.signOut({ scope: "global" });
    setBusy(false);
    if (error) return toast.error(authError(error.message));
    navigate({ to: "/admin/login", replace: true });
  }

  return (
    <div className="g" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", alignItems: "start" }}>
      <Card title="Accès au back-office">
        <InfoRow label="Qui peut entrer">Comptes avec le rôle administrateur</InfoRow>
        <InfoRow label="Contrôle">Côté serveur, à chaque action</InfoRow>
        <InfoRow label="Connexion">E-mail et mot de passe, ou Google, puis code à 6 chiffres</InfoRow>
        <StatusRow
          title="Double authentification"
          sub="Obligatoire pour toute l'équipe, vérifiée côté serveur"
          ok
          okLabel="Activée"
        />
      </Card>
      <Card title="Sessions">
        <p className="mut" style={{ fontSize: 13.5, margin: "0 0 14px" }}>
          Un appareil perdu, un ordinateur partagé ? Fermez toutes vos sessions ouvertes. Il faudra vous reconnecter partout.
        </p>
        <button type="button" className="bt" onClick={signOutEverywhere} disabled={busy}>
          {busy ? "Déconnexion…" : "Me déconnecter de tous les appareils"}
        </button>
      </Card>
      <div style={{ gridColumn: "1 / -1" }}>
        <AuditLogCard />
      </div>
    </div>
  );
}

const AUDIT_LABELS: Record<string, string> = {
  setCreationMode: "Création sans compte réglée",
  recordAdminLogin: "Connexion au back-office",
  adminDeleteUser: "Suppression d'un compte",
  adminCancelDeletion: "Demande de suppression annulée",
  adminSetUserDisabled: "Blocage ou réactivation d'un compte",
  adminResetUserMfa: "Réinitialisation d'une double authentification",
  sendPasswordResetEmail: "Envoi d'un lien de réinitialisation",
  setUserRole: "Changement de rôle",
  grantAdminAccess: "Ajout d'un membre de l'équipe",
  revokeAdminAccess: "Retrait d'un membre de l'équipe",
  saveMyAdminProfile: "Modification de son profil",
  saveGridPrices: "Modification des prix",
  saveFamilySetting: "Réglage d'une famille d'événements",
  saveTheme: "Modification d'un thème",
  saveOpening: "Modification d'une ouverture",
  upsertPromoCode: "Code promo enregistré",
  deletePromoCode: "Code promo supprimé",
  upsertSiteBanner: "Bandeau enregistré",
  deleteSiteBanner: "Bandeau supprimé",
  upsertBlogPost: "Article enregistré",
  deleteBlogPost: "Article supprimé",
  setBlogPostPublished: "Article publié ou dépublié",
  uploadBlogImageFn: "Image d'article envoyée",
  adminUpdateTicketStatus: "Statut d'un ticket support",
  updateEmailAutomation: "Réglage d'un e-mail automatique",
  runEmailAutomationsNow: "Envoi manuel des e-mails automatiques",
  sendAutomationTest: "E-mail de test",
  sendCampaignTest: "Campagne : e-mail de test",
  sendCampaignBatch: "Campagne : envoi",
  previewCampaign: "Campagne : aperçu",
};

/** Les 200 dernières actions d'administration, refus compris. */
function AuditLogCard() {
  const fetchLog = useServerFn(listAdminAuditLog);
  const [onlyRefused, setOnlyRefused] = useState(false);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "audit"],
    queryFn: () => fetchLog(),
  });
  const rows = (data ?? []).filter((r) => !onlyRefused || !r.ok);

  return (
    <Card
      title="Journal des actions"
      sub="Chaque modification faite depuis le back-office, avec son auteur et son adresse IP."
      right={
        <button type="button" className={`chip${onlyRefused ? " on" : ""}`} onClick={() => setOnlyRefused((v) => !v)}>
          Refus seulement
        </button>
      }
    >
      {isLoading ? <p className="mut">Chargement…</p> : null}
      {error ? <Empty>Journal indisponible.</Empty> : null}
      {data && rows.length === 0 ? <Empty>Aucune action pour l'instant.</Empty> : null}
      {rows.length ? (
        <div style={{ overflowX: "auto" }}>
          <table className="tb">
            <thead>
              <tr>
                <th>Date</th>
                <th>Qui</th>
                <th>Action</th>
                <th>Résultat</th>
                <th>Adresse IP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} title={r.details}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {new Date(r.createdAt).toLocaleString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Africa/Abidjan",
                    })}
                  </td>
                  <td>{r.actorEmail ?? "?"}</td>
                  <td>{AUDIT_LABELS[r.action] ?? r.action}</td>
                  <td>{r.ok ? <Pill tone="gr">Fait</Pill> : <Pill tone="rd">Refusé ou échoué</Pill>}</td>
                  <td className="mut">{r.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </Card>
  );
}
