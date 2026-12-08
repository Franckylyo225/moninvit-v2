import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { getOwnProfile, saveOwnProfile } from "@/lib/dashboard.functions";
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Phone,
  Lock,
  Bell,
  CreditCard,
  HelpCircle,
  Download,
  LogOut,
  Trash2,
  ChevronRight,
  Eye,
  EyeOff,
  X,
} from "lucide-react";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [{ title: "Mon profil — MonInvit.com" }, { name: "robots", content: "noindex" }],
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

function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [openSheet, setOpenSheet] = useState<
    null | "firstName" | "phone" | "email" | "password" | "logout" | "delete"
  >(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        navigate({ to: "/login", replace: true });
        return;
      }
      setUser(data.user);
      const { profile: prof } = await getOwnProfile();
      setProfile((prof as ProfileRow | null) ?? null);
      setLoading(false);
    })();
  }, [navigate]);

  const isGoogle = useMemo(() => {
    const idents = user?.identities ?? [];
    return idents.some((i) => i.provider === "google") && !idents.some((i) => i.provider === "email");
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
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-greige font-ui">
        <div className="mx-auto max-w-md space-y-4 px-4 py-16">
          <div className="h-8 w-32 animate-pulse rounded-champ bg-encre-100" />
          <div className="h-24 w-full animate-pulse rounded-carte bg-encre-100" />
          <div className="h-40 w-full animate-pulse rounded-carte bg-encre-100" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-greige font-ui text-encre-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
          <button
            onClick={() => navigate({ to: "/dashboard" })}
            className="flex items-center gap-1.5 text-[13px] text-encre-500 transition hover:text-encre-900"
          >
            <ArrowLeft size={16} strokeWidth={1.75} />
            Retour
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pb-10 pt-6">
        <h1 className="font-titre text-[24px] font-semibold">Mon profil</h1>

        {/* Avatar + identity */}
        <section className="mt-5 flex items-center gap-4 rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-framboise-500/10 ring-2 ring-framboise-500/20">
            {googleAvatar && !avatarBroken ? (
              <img
                src={googleAvatar}
                alt=""
                referrerPolicy="no-referrer"
                className="size-full rounded-full object-cover"
                onError={() => setAvatarBroken(true)}
              />
            ) : (
              <span className="font-titre text-[22px] font-semibold text-framboise-500">{initial}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-titre text-[20px] font-semibold">{firstName || "—"}</p>
            <p className="text-[12px] text-encre-500">{user?.email}</p>
            {memberSince && (
              <p className="mt-0.5 text-[11px] text-encre-400">Membre depuis {memberSince}</p>
            )}
          </div>
        </section>

        {/* Informations personnelles */}
        <SectionLabel>Informations personnelles</SectionLabel>
        <Card>
          <Row
            icon={<UserIcon size={16} strokeWidth={1.75} />}
            label="Nom affiché"
            value={firstName || "Ajouter"}
            onTap={() => setOpenSheet("firstName")}
          />
          <Divider />
          <Row
            icon={<Mail size={16} strokeWidth={1.75} />}
            label="Email"
            value={user?.email ?? "—"}
            badge={isGoogle ? "Google" : undefined}
            onTap={isGoogle ? undefined : () => setOpenSheet("email")}
          />
          <Divider />
          <Row
            icon={<Phone size={16} strokeWidth={1.75} />}
            label="Téléphone WhatsApp"
            value="Ajouter"
            onTap={() => setOpenSheet("phone")}
          />
        </Card>

        {/* Sécurité */}
        {!isGoogle && (
          <>
            <SectionLabel>Sécurité</SectionLabel>
            <Card>
              <Row
                icon={<Lock size={16} strokeWidth={1.75} />}
                label="Mot de passe"
                value="••••••••"
                onTap={() => setOpenSheet("password")}
              />
            </Card>
          </>
        )}

        {/* Liens rapides */}
        <SectionLabel>Réglages</SectionLabel>
        <Card>
          <NavRow icon={<CreditCard size={16} strokeWidth={1.75} />} label="Facturation" to="/app/facturation" />
          <Divider />
          <NavRow icon={<Bell size={16} strokeWidth={1.75} />} label="Notifications" to="/app/notifications-prefs" />
          <Divider />
          <NavRow icon={<HelpCircle size={16} strokeWidth={1.75} />} label="Aide et support" to="/app/help" />
          <Divider />
          <NavRow icon={<Download size={16} strokeWidth={1.75} />} label="Installer l'application" to="/app/installer" />
        </Card>

        {/* Zone de danger */}
        <SectionLabel>Zone de danger</SectionLabel>
        <div className="overflow-hidden rounded-carte ring-1 ring-red-200">
          <DangerRow
            icon={<LogOut size={16} strokeWidth={1.75} />}
            title="Se déconnecter"
            onClick={() => setOpenSheet("logout")}
          />
          <div className="border-t border-red-100" />
          <DangerRow
            icon={<Trash2 size={16} strokeWidth={1.75} />}
            title="Supprimer mon compte"
            onClick={() => setOpenSheet("delete")}
          />
        </div>

        <p className="mt-8 pb-4 text-center text-[10px] text-encre-400">MonInvit.com · v2.0</p>
      </main>

      {/* Sheets */}
      {openSheet === "firstName" && (
        <FirstNameSheet
          initial={firstName}
          onClose={() => setOpenSheet(null)}
          onSave={async (v) => {
            await updateProfile({ user_first_name: v });
            toast.success("Prénom mis à jour");
            setOpenSheet(null);
          }}
        />
      )}
      {openSheet === "phone" && <PhoneSheet onClose={() => setOpenSheet(null)} />}
      {openSheet === "email" && user && (
        <EmailSheet onClose={() => setOpenSheet(null)} currentEmail={user.email ?? ""} />
      )}
      {openSheet === "password" && <PasswordSheet onClose={() => setOpenSheet(null)} />}
      {openSheet === "logout" && (
        <ConfirmSheet
          title="Voulez-vous vous déconnecter ?"
          confirmLabel="Se déconnecter"
          onClose={() => setOpenSheet(null)}
          onConfirm={async () => {
            await supabase.auth.signOut();
            navigate({ to: "/login", replace: true });
          }}
        />
      )}
      {openSheet === "delete" && user && (
        <DeleteAccountSheet
          isGoogle={isGoogle}
          email={user.email ?? ""}
          onClose={() => setOpenSheet(null)}
          onConfirmed={async () => {
            try {
              await updateProfile({ deletion_requested_at: new Date().toISOString() });
            } catch (e) {
              console.error(e);
            }
            await supabase.auth.signOut();
            toast.success("Demande enregistrée. Votre compte sera supprimé dans 30 jours.");
            navigate({ to: "/login", replace: true });
          }}
        />
      )}
    </div>
  );
}

/* ---------- primitives ---------- */

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 mt-6 px-1 text-[11px] font-bold uppercase tracking-wider text-encre-400">{children}</p>;
}

function Card({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-carte bg-white ring-1 ring-encre-100">{children}</div>;
}

function Divider() {
  return <div className="mx-4 border-t border-encre-100/60" />;
}

function Row({
  icon,
  label,
  value,
  badge,
  onTap,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
  badge?: string;
  onTap?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onTap}
      disabled={!onTap}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-encre-50 disabled:hover:bg-transparent"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-50 text-encre-600">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-encre-400">{label}</p>
        {value && <p className="truncate text-[14px] font-bold">{value}</p>}
      </div>
      {badge && (
        <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] font-bold text-encre-500">
          {badge}
        </span>
      )}
      {onTap && <ChevronRight size={14} className="shrink-0 text-encre-400" />}
    </button>
  );
}

function NavRow({ icon, label, to }: { icon: ReactNode; label: string; to: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-encre-50"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-50 text-encre-600">
        {icon}
      </span>
      <span className="flex-1 text-[14px] font-bold">{label}</span>
      <ChevronRight size={14} className="text-encre-400" />
    </Link>
  );
}

function DangerRow({ icon, title, onClick }: { icon: ReactNode; title: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-red-50"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
        {icon}
      </span>
      <span className="flex-1 text-[14px] font-bold text-red-600">{title}</span>
      <ChevronRight size={14} className="text-red-400" />
    </button>
  );
}

/* ---------- sheets ---------- */

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onEsc);
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center font-ui">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-t-feuille bg-greige p-5 pb-8 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-titre text-[18px] font-semibold">{title}</h2>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-encre-100">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function InputBase(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-champ border border-encre-200 bg-white px-3 py-2.5 text-[14px] outline-none focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20 ${props.className ?? ""}`}
    />
  );
}

function Label({ children }: { children: ReactNode }) {
  return <label className="mb-1 block text-[12px] font-bold text-encre-500">{children}</label>;
}

function PrimaryButton({ children, disabled, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      disabled={disabled}
      className="h-[48px] w-full rounded-bouton bg-framboise-500 text-[15px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function PasswordField({ value, onChange, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <InputBase type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 grid size-8 place-items-center text-encre-400">
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function FirstNameSheet({ initial, onSave, onClose }: { initial: string; onSave: (v: string) => Promise<void>; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  return (
    <Sheet title="Modifier le prénom" onClose={onClose}>
      <Label>Prénom</Label>
      <InputBase autoFocus value={v} onChange={(e) => setV(e.target.value)} />
      <div className="mt-4">
        <PrimaryButton
          disabled={saving || !v.trim()}
          onClick={async () => {
            setSaving(true);
            try { await onSave(v.trim()); } finally { setSaving(false); }
          }}
        >
          {saving ? "Enregistrement…" : "Enregistrer"}
        </PrimaryButton>
      </div>
    </Sheet>
  );
}

function PhoneSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Téléphone WhatsApp" onClose={onClose}>
      <p className="text-[13px] text-encre-500">
        Votre numéro WhatsApp sera utilisé pour les relances d'invités et les notifications.
      </p>
      <div className="mt-3">
        <Label>Numéro avec indicatif</Label>
        <InputBase type="tel" placeholder="+225 07 00 00 00" autoFocus />
      </div>
      <div className="mt-4">
        <PrimaryButton>Enregistrer</PrimaryButton>
      </div>
      <p className="mt-2 text-center text-[11px] text-encre-400">Fonctionnalité disponible prochainement.</p>
    </Sheet>
  );
}

function EmailSheet({ onClose, currentEmail }: { onClose: () => void; currentEmail: string }) {
  const [newEmail, setNewEmail] = useState("");
  const [pw, setPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    setSaving(true);
    const { error: reErr } = await supabase.auth.signInWithPassword({ email: currentEmail, password: pw });
    if (reErr) { setSaving(false); toast.error("Mot de passe incorrect"); return; }
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setSent(true);
  };

  return (
    <Sheet title="Modifier l'email" onClose={onClose}>
      {sent ? (
        <div className="space-y-4">
          <p className="text-[13px]">Un lien de confirmation a été envoyé à votre nouvel email.</p>
          <PrimaryButton onClick={onClose}>Fermer</PrimaryButton>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <Label>Nouvel email</Label>
            <InputBase type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="vous@exemple.com" autoFocus />
          </div>
          <div>
            <Label>Mot de passe actuel</Label>
            <PasswordField value={pw} onChange={setPw} placeholder="Votre mot de passe" />
          </div>
          <PrimaryButton disabled={saving || !newEmail.trim() || !pw} onClick={submit}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </PrimaryButton>
        </div>
      )}
    </Sheet>
  );
}

function PasswordSheet({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (next.length < 8) { toast.error("Au moins 8 caractères"); return; }
    if (next !== confirm) { toast.error("Les mots de passe ne correspondent pas"); return; }
    setSaving(true);
    const { data: userRes } = await supabase.auth.getUser();
    const email = userRes.user?.email;
    if (email) {
      const { error: reErr } = await supabase.auth.signInWithPassword({ email, password: current });
      if (reErr) { setSaving(false); toast.error("Mot de passe actuel incorrect"); return; }
    }
    const { error } = await supabase.auth.updateUser({ password: next });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Mot de passe mis à jour");
    onClose();
  };

  const { score, label: strengthLabel } = passwordStrength(next);
  const colors = ["bg-encre-200", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-green-600"];

  return (
    <Sheet title="Modifier le mot de passe" onClose={onClose}>
      <div className="space-y-3">
        <div>
          <Label>Mot de passe actuel</Label>
          <PasswordField value={current} onChange={setCurrent} autoFocus />
        </div>
        <div>
          <Label>Nouveau mot de passe</Label>
          <PasswordField value={next} onChange={setNext} />
          {next && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${i <= score ? colors[score] : "bg-encre-200"}`} />
                ))}
              </div>
              {strengthLabel && <p className="mt-1 text-[10px] text-encre-400">{strengthLabel}</p>}
            </div>
          )}
        </div>
        <div>
          <Label>Confirmer</Label>
          <PasswordField value={confirm} onChange={setConfirm} />
        </div>
        <PrimaryButton disabled={saving || !current || !next || !confirm} onClick={submit}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </PrimaryButton>
      </div>
    </Sheet>
  );
}

function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!pw) return { score: 0, label: "" };
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  if (pw.length < 8) return { score: 1, label: "Faible" };
  if (pw.length >= 12 && hasUpper && hasDigit && hasSymbol) return { score: 4, label: "Très fort" };
  if (hasUpper && hasDigit) return { score: 3, label: "Fort" };
  if (hasUpper || hasDigit) return { score: 2, label: "Moyen" };
  return { score: 1, label: "Faible" };
}

function ConfirmSheet({ title, confirmLabel, onClose, onConfirm }: { title: string; confirmLabel: string; onClose: () => void; onConfirm: () => void | Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Sheet title={title} onClose={onClose}>
      <div className="flex gap-3">
        <button onClick={onClose} className="h-[48px] flex-1 rounded-bouton border border-encre-200 bg-white text-[14px] font-bold">
          Annuler
        </button>
        <button
          disabled={busy}
          onClick={async () => { setBusy(true); await onConfirm(); }}
          className="h-[48px] flex-1 rounded-bouton bg-red-600 text-[14px] font-bold text-white disabled:opacity-50"
        >
          {confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}

function DeleteAccountSheet({ isGoogle, email, onClose, onConfirmed }: { isGoogle: boolean; email: string; onClose: () => void; onConfirmed: () => Promise<void> }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [pw, setPw] = useState("");
  const [confirmWord, setConfirmWord] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <Sheet title={step === 1 ? "Supprimer votre compte ?" : "Confirmation de suppression"} onClose={onClose}>
      {step === 1 ? (
        <div className="space-y-4">
          <div className="text-[13px] leading-relaxed">
            <p>Cette action supprimera définitivement :</p>
            <ul className="mt-2 space-y-1 text-[12px] text-encre-500">
              <li>· Votre compte et vos données</li>
              <li>· Toutes vos pages d'invitation</li>
              <li>· Vos listes d'invités et confirmations</li>
              <li>· Votre livre d'or</li>
            </ul>
            <p className="mt-3 text-[12px] text-encre-400">
              Vos pages publiées restent accessibles 30 jours, puis sont supprimées.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="h-[48px] flex-1 rounded-bouton border border-encre-200 bg-white text-[14px] font-bold">
              Annuler
            </button>
            <button onClick={() => setStep(2)} className="h-[48px] flex-1 rounded-bouton bg-red-600 text-[14px] font-bold text-white">
              Continuer
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!isGoogle && (
            <div>
              <Label>Mot de passe actuel</Label>
              <PasswordField value={pw} onChange={setPw} autoFocus placeholder="Votre mot de passe" />
            </div>
          )}
          <div>
            <Label>Tapez SUPPRIMER pour confirmer</Label>
            <InputBase
              value={confirmWord}
              onChange={(e) => setConfirmWord(e.target.value)}
              placeholder="SUPPRIMER"
            />
          </div>
          <button
            disabled={busy || confirmWord !== "SUPPRIMER" || (!isGoogle && !pw)}
            onClick={async () => {
              if (!isGoogle) {
                setBusy(true);
                const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
                if (error) { setBusy(false); toast.error("Mot de passe incorrect"); return; }
              }
              setBusy(true);
              await onConfirmed();
            }}
            className="h-[48px] w-full rounded-bouton bg-red-600 text-[14px] font-bold text-white disabled:opacity-50"
          >
            {busy ? "Suppression…" : "Supprimer définitivement mon compte"}
          </button>
        </div>
      )}
    </Sheet>
  );
}
