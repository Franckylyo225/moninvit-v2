import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Ban, Check, EllipsisVertical, Key, Mail, Shield, ShieldCheck, Trash } from "lucide-react";
import { toast } from "sonner";
import {
  listAllUsers,
  setUserRole,
  sendPasswordResetEmail,
  adminSetUserPassword,
  adminSetUserDisabled,
  adminDeleteUser,
} from "@/lib/admin.functions";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

type Row = Awaited<ReturnType<typeof listAllUsers>>[number];

function AdminUsers() {
  const fetchUsers = useServerFn(listAllUsers);
  const toggleRole = useServerFn(setUserRole);
  const sendReset = useServerFn(sendPasswordResetEmail);
  const setPassword = useServerFn(adminSetUserPassword);
  const setDisabled = useServerFn(adminSetUserDisabled);
  const deleteUser = useServerFn(adminDeleteUser);
  const qc = useQueryClient();

  const [pwTarget, setPwTarget] = useState<Row | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => fetchUsers(),
  });

  async function handleToggleAdmin(userId: string, isAdmin: boolean) {
    if (!confirm(isAdmin ? "Retirer les droits admin ?" : "Accorder les droits admin ?")) return;
    await toggleRole({ data: { userId, role: "admin", grant: !isAdmin } });
    qc.invalidateQueries({ queryKey: ["admin", "users"] });
  }

  async function handleSendReset(u: Row) {
    if (!u.email) return;
    if (!confirm(`Envoyer un email de réinitialisation à ${u.email} ?`)) return;
    try {
      await sendReset({ data: { email: u.email } });
      toast.success("Email de réinitialisation envoyé.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible");
    }
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!pwTarget) return;
    setSaving(true);
    try {
      await setPassword({ data: { userId: pwTarget.id, password: newPassword } });
      toast.success("Mot de passe mis à jour.");
      setPwTarget(null);
      setNewPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de la mise à jour");
    } finally {
      setSaving(false);
    }
  }

  async function handleDisabled(u: Row) {
    const action = u.is_disabled ? "réactiver" : "désactiver";
    if (!confirm(`Voulez-vous ${action} le compte ${u.email ?? "de cet utilisateur"} ?`)) return;
    try {
      await setDisabled({ data: { userId: u.id, disabled: !u.is_disabled } });
      toast.success(u.is_disabled ? "Compte réactivé." : "Compte désactivé.");
      await qc.invalidateQueries({ queryKey: ["admin", "users"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action impossible");
    }
  }

  async function handleDelete(u: Row) {
    if (!confirm(`Supprimer définitivement le compte ${u.email ?? "de cet utilisateur"} et ses données ?`)) return;
    if (!confirm("Cette action est irréversible. Confirmer la suppression définitive ?")) return;
    try {
      await deleteUser({ data: { userId: u.id } });
      toast.success("Compte supprimé.");
      await qc.invalidateQueries({ queryKey: ["admin", "users"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Suppression impossible");
    }
  }

  const columns: Column<Row>[] = [
    {
      key: "user",
      label: "Utilisateur",
      sortValue: (u) => u.user_first_name || u.display_name || u.email || "",
      csvValue: (u) => u.user_first_name || u.display_name || "",
      render: (u) => (
        <div className="min-w-0">
          <p className="truncate font-bold text-encre-900">{u.user_first_name || u.display_name || "—"}</p>
          <p className="truncate text-[11px] text-encre-400">{u.email}</p>
        </div>
      ),
    },
    {
      key: "total",
      label: "Événements",
      sortValue: (u) => u.weddings_total,
      render: (u) => <span className="tabular-nums">{u.weddings_total}</span>,
      align: "right",
    },
    {
      key: "published",
      label: "Publiés",
      sortValue: (u) => u.weddings_published,
      align: "right",
      render: (u) => (
        <span className="rounded-pilule bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
          {u.weddings_published}
        </span>
      ),
    },
    {
      key: "created",
      label: "Inscription",
      sortValue: (u) => u.created_at,
      csvValue: (u) => u.created_at,
      render: (u) => (
        <span className="text-[12px] text-encre-500">
          {new Date(u.created_at).toLocaleDateString("fr-FR")}
        </span>
      ),
    },
    {
      key: "status",
      label: "Statut",
      sortValue: (u) => (u.is_disabled ? "0" : u.email_confirmed_at ? "2" : "1"),
      csvValue: (u) =>
        u.is_disabled
          ? "Désactivé"
          : !u.auth_status_available
            ? "Indisponible"
            : u.email_confirmed_at
              ? "Confirmé"
              : "Non confirmé",
      render: (u) => {
        if (u.is_disabled) {
          return <span className="rounded-pilule bg-framboise-500/10 px-2 py-0.5 text-[10px] font-bold text-framboise-500">Désactivé</span>;
        }
        if (!u.auth_status_available) {
          return <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] font-bold text-encre-400">Indisponible</span>;
        }
        return u.email_confirmed_at ? (
          <span className="inline-flex items-center gap-1 rounded-pilule bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
            <Check size={10} /> Confirmé
          </span>
        ) : (
          <span className="rounded-pilule bg-champagne-500/10 px-2 py-0.5 text-[10px] font-bold text-champagne-700">Non confirmé</span>
        );
      },
    },
    {
      key: "roles",
      label: "Rôles",
      sortValue: (u) => u.roles.join(","),
      csvValue: (u) => u.roles.join("|"),
      render: (u) =>
        u.roles.length ? (
          <div className="flex flex-wrap gap-1">
            {u.roles.map((r) => (
              <span
                key={r}
                className="inline-flex items-center gap-1 rounded-pilule bg-framboise-500/10 px-2 py-0.5 text-[10px] font-bold text-framboise-500"
              >
                <ShieldCheck size={10} /> {r}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-encre-400">—</span>
        ),
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (u) => {
        const isAdmin = u.roles.includes("admin");
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`Actions pour ${u.email ?? "cet utilisateur"}`}>
                <EllipsisVertical size={18} className="text-encre-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onSelect={() => void handleSendReset(u)}>
                <Mail /> Envoyer un lien reset
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => { setPwTarget(u); setNewPassword(""); }}>
                <Key /> Définir le mot de passe
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void handleToggleAdmin(u.id, isAdmin)}>
                <Shield /> {isAdmin ? "Retirer le rôle admin" : "Promouvoir admin"}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void handleDisabled(u)}>
                <Ban /> {u.is_disabled ? "Réactiver le compte" : "Désactiver le compte"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => void handleDelete(u)}
                className="text-framboise-500 focus:text-framboise-500"
              >
                <Trash /> Supprimer définitivement
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-4 text-encre-900">
      <div>
        <h1 className="font-titre text-[24px] font-semibold">Utilisateurs</h1>
        <p className="mt-1 text-[13px] text-encre-500">{data?.length ?? 0} comptes au total</p>
      </div>
      <DataTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        searchable={(u) =>
          `${u.email ?? ""} ${u.user_first_name ?? ""} ${u.display_name ?? ""}`
        }
        rowKey={(u) => u.id}
        filename="utilisateurs.csv"
      />

      {pwTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre-900/40 p-4"
          onClick={() => setPwTarget(null)}
        >
          <form
            onSubmit={handleSetPassword}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-feuille bg-white p-6 shadow-xl"
          >
            <div>
              <h2 className="font-titre text-[18px] font-semibold">Nouveau mot de passe</h2>
              <p className="text-[12px] text-encre-500">{pwTarget.email}</p>
            </div>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              maxLength={128}
              autoComplete="off"
              placeholder="8 car. min, 1 majuscule, 1 minuscule, 1 chiffre"
              className="w-full rounded-champ border border-encre-200 px-3 py-2.5 text-[14px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
            />
            <p className="text-[11px] text-encre-400">
              Communiquez ce mot de passe à l'utilisateur et invitez-le à le changer
              depuis son profil.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPwTarget(null)}
                className="rounded-bouton border border-encre-200 px-4 py-2 text-[13px] font-bold transition hover:bg-encre-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-bouton bg-framboise-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-framboise-600 disabled:opacity-50"
              >
                {saving ? "Enregistrement…" : "Mettre à jour"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
