import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { clearAllDrafts } from "@/lib/local-drafts";
import {
  Bell,
  CalendarDays,
  CreditCard,
  Download,
  HelpCircle,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnProfile, saveOwnProfile } from "@/lib/dashboard.functions";
import { PasswordChecklist, validatePassword } from "@/components/auth/password-strength";
import { AccountPage, SideTop, Split, SplitMain } from "@/components/app/account-page";
import {
  Badge,
  Card,
  Field,
  Notice,
  PasswordInput,
  Row,
  SectionLabel,
  Sheet,
  dangerButton,
  primaryButton,
  secondaryButton,
  v3Input,
} from "@/components/app/account-ui";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [{ title: "Mon profil — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: ProfilePage,
});

type ProfileRow = {
  id: string;
  email: string | null;
  user_first_name: string | null;
  user_last_name: string | null;
  display_name: string | null;
  email_notifications: boolean | null;
  deletion_requested_at: string | null;
};

type SheetKey = null | "firstName" | "phone" | "email" | "password" | "logout" | "delete";

function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [openSheet, setOpenSheet] = useState<SheetKey>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        navigate({ to: "/login", replace: true });
        return;
      }
      setUser(data.user);
      try {
        const { profile: prof } = await getOwnProfile();
        setProfile((prof as ProfileRow | null) ?? null);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    })();
  }, [navigate]);

  const isGoogle = useMemo(() => {
    const idents = user?.identities ?? [];
    return (
      idents.some((i) => i.provider === "google") && !idents.some((i) => i.provider === "email")
    );
  }, [user]);

  const googleAvatar = useMemo(() => {
    if (!isGoogle) return null;
    const meta = user?.user_metadata as { avatar_url?: string; picture?: string } | undefined;
    return meta?.avatar_url || meta?.picture || null;
  }, [isGoogle, user]);

  const firstName =
    profile?.user_first_name ||
    profile?.display_name ||
    (user?.user_metadata as { full_name?: string } | undefined)?.full_name?.split(" ")[0] ||
    (user?.email ? user.email.split("@")[0] : "");

  const initial = (firstName || user?.email || "?").trim()[0]?.toUpperCase() ?? "?";

  const memberSince = useMemo(() => {
    const iso = user?.created_at;
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  }, [user]);

  const updateProfile = async (patch: Partial<ProfileRow>) => {
    if (!user) return;
    const res = await saveOwnProfile({ data: { patch: patch as Record<string, unknown> } });
    if (!res.ok) throw new Error("Enregistrement impossible.");
    setProfile((p) => (p ? { ...p, ...patch } : p));
    // Le prénom sert au bonjour de « Mes événements », qui le garde en cache.
    void queryClient.invalidateQueries({ queryKey: ["my-profile"] });
  };

  const close = () => setOpenSheet(null);

  if (loading) {
    return (
      <AccountPage title="Mon profil">
        <div className="mt-6 flex flex-col gap-3" aria-busy="true">
          <div className="h-[96px] animate-pulse rounded-[22px] bg-white" />
          <div className="h-[200px] animate-pulse rounded-[22px] bg-white" />
          <div className="h-[140px] animate-pulse rounded-[22px] bg-white" />
        </div>
      </AccountPage>
    );
  }

  return (
    <AccountPage title="Mon profil">
      <Split>
        <SplitMain>
          {/* Identité */}
          <section className="mt-5 flex items-center gap-4 rounded-[22px] border border-v3-border bg-white p-4">
            <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-pilule bg-v3-ink">
              {googleAvatar && !avatarBroken ? (
                <img
                  src={googleAvatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                  onError={() => setAvatarBroken(true)}
                />
              ) : (
                <span className="text-[24px] font-bold text-white">{initial}</span>
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <b className="truncate text-[20px] leading-[26px]">{firstName || "Mon compte"}</b>
              <span className="truncate text-[14px] text-v3-muted">{user?.email}</span>
              {memberSince && (
                <span className="mt-0.5 text-[12.5px] text-v3-muted-light">
                  Membre depuis {memberSince}
                </span>
              )}
            </span>
          </section>

          <SectionLabel>Informations personnelles</SectionLabel>
          <Card>
            <Row
              icon={<UserIcon size={18} strokeWidth={1.8} />}
              label="Prénom affiché"
              value={firstName || "Ajouter"}
              onClick={() => setOpenSheet("firstName")}
            />
            <Row
              icon={<Mail size={18} strokeWidth={1.8} />}
              label="E-mail"
              value={user?.email ?? "Non renseigné"}
              badge={isGoogle ? <Badge>Google</Badge> : undefined}
              onClick={isGoogle ? undefined : () => setOpenSheet("email")}
            />
            <Row
              icon={<Phone size={18} strokeWidth={1.8} />}
              label="Téléphone WhatsApp"
              value="Bientôt disponible"
              onClick={() => setOpenSheet("phone")}
            />
          </Card>
        </SplitMain>
        <SideTop>
          {!isGoogle && (
            <>
              <SectionLabel>Sécurité</SectionLabel>
              <Card>
                <Row
                  icon={<Lock size={18} strokeWidth={1.8} />}
                  label="Mot de passe"
                  hint="Changez-le à tout moment"
                  onClick={() => setOpenSheet("password")}
                />
              </Card>
            </>
          )}

          {/* Sur ordinateur, le menu de gauche y mène déjà. */}
          <div className="lg:hidden">
            <SectionLabel>Mon espace</SectionLabel>
            <Card>
              <Row
                icon={<CalendarDays size={18} strokeWidth={1.8} />}
                label="Mes événements"
                to="/app"
              />
              <Row
                icon={<CreditCard size={18} strokeWidth={1.8} />}
                label="Facturation et reçus"
                to="/app/facturation"
              />
              <Row
                icon={<Bell size={18} strokeWidth={1.8} />}
                label="Notifications"
                to="/app/notifications-prefs"
              />
              <Row
                icon={<HelpCircle size={18} strokeWidth={1.8} />}
                label="Aide et support"
                to="/app/help"
              />
              <Row
                icon={<Download size={18} strokeWidth={1.8} />}
                label="Installer l'application"
                to="/app/installer"
              />
            </Card>
          </div>

          <SectionLabel className={isGoogle ? "lg:mt-0" : undefined}>Compte</SectionLabel>
          <Card>
            <Row
              icon={<LogOut size={18} strokeWidth={1.8} />}
              label="Se déconnecter"
              onClick={() => setOpenSheet("logout")}
            />
            <Row
              icon={<Trash2 size={18} strokeWidth={1.8} />}
              label="Supprimer mon compte"
              danger
              onClick={() => setOpenSheet("delete")}
            />
          </Card>

          <p className="mt-8 text-center text-[12px] text-v3-muted-light lg:mt-5">MonInvit 2.0</p>
        </SideTop>
      </Split>

      {openSheet === "firstName" && (
        <FirstNameSheet
          initial={profile?.user_first_name || firstName}
          onClose={close}
          onSave={async (v) => {
            await updateProfile({ user_first_name: v });
            toast.success("Prénom mis à jour.");
            close();
          }}
        />
      )}
      {openSheet === "phone" && <PhoneSheet onClose={close} />}
      {openSheet === "email" && user && (
        <EmailSheet onClose={close} currentEmail={user.email ?? ""} />
      )}
      {openSheet === "password" && <PasswordSheet onClose={close} />}
      {openSheet === "logout" && (
        <LogoutSheet
          onClose={close}
          onConfirm={async () => {
            clearAllDrafts();
            await supabase.auth.signOut();
            navigate({ to: "/login", replace: true });
          }}
        />
      )}
      {openSheet === "delete" && user && (
        <DeleteAccountSheet
          isGoogle={isGoogle}
          email={user.email ?? ""}
          onClose={close}
          onConfirmed={async () => {
            try {
              await updateProfile({ deletion_requested_at: new Date().toISOString() });
            } catch (e) {
              console.error(e);
            }
            clearAllDrafts();
            await supabase.auth.signOut();
            toast.success("Demande enregistrée. Votre compte sera supprimé dans 30 jours.");
            navigate({ to: "/login", replace: true });
          }}
        />
      )}
    </AccountPage>
  );
}

/* ---------- Panneaux ---------- */

function FirstNameSheet({
  initial,
  onSave,
  onClose,
}: {
  initial: string;
  onSave: (v: string) => Promise<void>;
  onClose: () => void;
}) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Sheet
      title="Votre prénom"
      description="Il s'affiche dans votre espace et dans les e-mails que vous recevez."
      onClose={onClose}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!v.trim()) return;
          setSaving(true);
          setError(null);
          try {
            await onSave(v.trim());
          } catch {
            setError("Enregistrement impossible pour l'instant. Réessayez dans un instant.");
          } finally {
            setSaving(false);
          }
        }}
      >
        <Field label="Prénom" htmlFor="first-name">
          <input
            id="first-name"
            autoFocus
            autoComplete="given-name"
            value={v}
            maxLength={60}
            onChange={(e) => setV(e.target.value)}
            className={v3Input}
          />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <button type="submit" disabled={saving || !v.trim()} className={primaryButton}>
          {saving && <Loader2 size={17} className="animate-spin" />}
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </Sheet>
  );
}

function PhoneSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet
      title="Téléphone WhatsApp"
      description="Bientôt, votre numéro servira aux relances d'invités et aux alertes par WhatsApp. Nous vous préviendrons dès que ce sera possible."
      onClose={onClose}
    >
      <button type="button" onClick={onClose} className={secondaryButton}>
        Compris
      </button>
    </Sheet>
  );
}

function EmailSheet({ onClose, currentEmail }: { onClose: () => void; currentEmail: string }) {
  const [newEmail, setNewEmail] = useState("");
  const [pw, setPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newEmail.includes("@")) return setError("Cette adresse e-mail n'est pas valide.");
    setSaving(true);
    const { error: reErr } = await supabase.auth.signInWithPassword({
      email: currentEmail,
      password: pw,
    });
    if (reErr) {
      setSaving(false);
      setError("Le mot de passe actuel est incorrect.");
      return;
    }
    const { error: upErr } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setSaving(false);
    if (upErr) {
      setError("Changement impossible. Cette adresse est peut-être déjà utilisée.");
      return;
    }
    setSent(true);
  };

  return (
    <Sheet
      title="Changer d'e-mail"
      description={sent ? undefined : `Adresse actuelle : ${currentEmail}`}
      onClose={onClose}
    >
      {sent ? (
        <div className="flex flex-col gap-4">
          <Notice tone="success" title="Vérifiez votre nouvelle boîte mail">
            Un lien de confirmation vient de partir à {newEmail.trim()}. Le changement prendra effet
            une fois ce lien ouvert.
          </Notice>
          <button type="button" onClick={onClose} className={primaryButton}>
            Fermer
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="Nouvel e-mail" htmlFor="new-email">
            <input
              id="new-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="aya.kouassi@exemple.ci"
              autoFocus
              className={v3Input}
            />
          </Field>
          <Field label="Mot de passe actuel" htmlFor="email-pw">
            <PasswordInput
              id="email-pw"
              value={pw}
              onChange={setPw}
              placeholder="Pour confirmer que c'est vous"
            />
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <button
            type="submit"
            disabled={saving || !newEmail.trim() || !pw}
            className={primaryButton}
          >
            {saving && <Loader2 size={17} className="animate-spin" />}
            {saving ? "Enregistrement…" : "Changer d'e-mail"}
          </button>
        </form>
      )}
    </Sheet>
  );
}

function PasswordSheet({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const check = validatePassword(next);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!check.valid)
      return setError("Le nouveau mot de passe ne respecte pas encore tous les critères.");
    if (next !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setSaving(true);
    const { data: userRes } = await supabase.auth.getUser();
    const email = userRes.user?.email;
    if (email) {
      const { error: reErr } = await supabase.auth.signInWithPassword({ email, password: current });
      if (reErr) {
        setSaving(false);
        setError("Le mot de passe actuel est incorrect.");
        return;
      }
    }
    const { error: upErr } = await supabase.auth.updateUser({ password: next });
    setSaving(false);
    if (upErr) {
      setError(
        /different|same/i.test(upErr.message)
          ? "Choisissez un mot de passe différent de l'actuel."
          : "Mise à jour impossible pour l'instant. Réessayez dans un instant.",
      );
      return;
    }
    toast.success("Mot de passe mis à jour.");
    onClose();
  };

  return (
    <Sheet title="Changer de mot de passe" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Mot de passe actuel" htmlFor="pw-current">
          <PasswordInput id="pw-current" value={current} onChange={setCurrent} autoFocus />
        </Field>
        <Field label="Nouveau mot de passe" htmlFor="pw-next">
          <PasswordInput id="pw-next" value={next} onChange={setNext} autoComplete="new-password" />
        </Field>
        <PasswordChecklist password={next} />
        <Field label="Confirmez le nouveau mot de passe" htmlFor="pw-confirm">
          <PasswordInput
            id="pw-confirm"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            invalid={!!confirm && confirm !== next}
          />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <button
          type="submit"
          disabled={saving || !current || !next || !confirm}
          className={primaryButton}
        >
          {saving && <Loader2 size={17} className="animate-spin" />}
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </Sheet>
  );
}

function LogoutSheet({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Sheet
      title="Se déconnecter"
      description="Vos événements restent enregistrés. Reconnectez-vous à tout moment pour les retrouver."
      onClose={onClose}
    >
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
          }}
          className={primaryButton}
        >
          {busy && <Loader2 size={17} className="animate-spin" />}
          Se déconnecter
        </button>
        <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
          Annuler
        </button>
      </div>
    </Sheet>
  );
}

function DeleteAccountSheet({
  isGoogle,
  email,
  onClose,
  onConfirmed,
}: {
  isGoogle: boolean;
  email: string;
  onClose: () => void;
  onConfirmed: () => Promise<void>;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [pw, setPw] = useState("");
  const [confirmWord, setConfirmWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (step === 1) {
    return (
      <Sheet title="Supprimer votre compte" onClose={onClose}>
        <div className="flex flex-col gap-4">
          <div className="rounded-[18px] border border-v3-border bg-white px-4 py-3.5 text-[14.5px] leading-[1.5]">
            <p className="font-bold">Seront supprimés définitivement :</p>
            <ul className="mt-1.5 list-disc pl-5 text-v3-muted">
              <li>votre compte et vos données ;</li>
              <li>toutes vos pages d'invitation ;</li>
              <li>vos listes d'invités et leurs réponses ;</li>
              <li>vos livres d'or.</li>
            </ul>
          </div>
          <p className="text-[13.5px] leading-[1.45] text-v3-muted">
            Vos pages publiées restent accessibles 30 jours, puis sont supprimées.
          </p>
          <div className="flex flex-col gap-2.5">
            <button type="button" onClick={() => setStep(2)} className={dangerButton}>
              Continuer
            </button>
            <button type="button" onClick={onClose} className={secondaryButton}>
              Annuler
            </button>
          </div>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet title="Confirmez la suppression" onClose={onClose} dismissible={!busy}>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setBusy(true);
          if (!isGoogle) {
            const { error: err } = await supabase.auth.signInWithPassword({ email, password: pw });
            if (err) {
              setBusy(false);
              setError("Le mot de passe est incorrect.");
              return;
            }
          }
          await onConfirmed();
        }}
      >
        {!isGoogle && (
          <Field label="Mot de passe actuel" htmlFor="del-pw">
            <PasswordInput
              id="del-pw"
              value={pw}
              onChange={setPw}
              autoFocus
              placeholder="Votre mot de passe"
            />
          </Field>
        )}
        <Field label="Tapez SUPPRIMER pour confirmer" htmlFor="del-word">
          <input
            id="del-word"
            value={confirmWord}
            onChange={(e) => setConfirmWord(e.target.value)}
            placeholder="SUPPRIMER"
            autoCapitalize="characters"
            autoComplete="off"
            className={v3Input}
          />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <button
          type="submit"
          disabled={busy || confirmWord.trim().toUpperCase() !== "SUPPRIMER" || (!isGoogle && !pw)}
          className={dangerButton}
        >
          {busy && <Loader2 size={17} className="animate-spin" />}
          {busy ? "Suppression…" : "Supprimer définitivement mon compte"}
        </button>
      </form>
    </Sheet>
  );
}
