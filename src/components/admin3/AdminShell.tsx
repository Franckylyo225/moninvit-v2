import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  CircleDollarSign,
  CreditCard,
  Filter,
  Grid3x3,
  Heart,
  Home,
  LogOut,
  Mail,
  MailOpen,
  MessageSquare,
  Palette,
  PenLine,
  Quote,
  Search,
  Send,
  Settings,
  Tag,
  User,
  Zap,
} from "lucide-react";
import { useSupportUnread } from "@/hooks/use-support-unread";
import { Avatar } from "./ui";

type Item = { to: string; label: string; Icon: typeof Home; exact?: boolean; badge?: number };

function groups(support: number): { label: string; items: Item[] }[] {
  return [
    {
      label: "PILOTAGE",
      items: [
        { to: "/admin", label: "Vue d'ensemble", Icon: Home, exact: true },
        { to: "/admin/acquisition", label: "Acquisition", Icon: Filter },
        { to: "/admin/cohortes", label: "Cohortes et fidélité", Icon: Grid3x3 },
        { to: "/admin/revenus", label: "Revenus", Icon: CircleDollarSign },
      ],
    },
    {
      label: "PRODUIT",
      items: [
        { to: "/admin/weddings", label: "Événements", Icon: CalendarDays },
        { to: "/admin/engagement", label: "Engagement invités", Icon: Heart },
        { to: "/admin/themes", label: "Thèmes", Icon: Palette },
        { to: "/admin/ouvertures", label: "Ouvertures", Icon: MailOpen },
      ],
    },
    {
      label: "CLIENTS",
      items: [
        { to: "/admin/users", label: "Utilisateurs", Icon: User },
        { to: "/admin/support", label: "Support", Icon: MessageSquare, badge: support },
      ],
    },
    {
      label: "FINANCE",
      items: [
        { to: "/admin/payments", label: "Paiements", Icon: CreditCard },
        { to: "/admin/tarifs", label: "Tarifs et promotions", Icon: Tag },
      ],
    },
    {
      label: "MARKETING",
      items: [
        { to: "/admin/emails", label: "E-mails", Icon: Mail },
        { to: "/admin/campaigns", label: "Campagnes", Icon: Send },
        { to: "/admin/automatisations", label: "Automatisations", Icon: Zap },
        { to: "/admin/blog", label: "Blog et Guide", Icon: PenLine },
        { to: "/admin/temoignages", label: "Témoignages", Icon: Quote },
      ],
    },
    {
      label: "SYSTÈME",
      items: [
        { to: "/admin/activity", label: "Journal d'activité", Icon: Activity },
        { to: "/admin/settings", label: "Réglages", Icon: Settings },
      ],
    },
  ];
}

/** Barre latérale sombre et barre du haut du back-office (maquette A01). */
export function AdminShell({
  email,
  onLogout,
  children,
}: {
  email?: string | null;
  onLogout: () => void;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count: supportUnread } = useSupportUnread("admin");
  const name = email ? email.split("@")[0] : "Admin";

  return (
    <div className="adm3">
      <nav className="sb" aria-label="Back-office">
        <Link to="/admin" className="logo" aria-label="MonInvit, vue d'ensemble">
          <img src="/media/logo-moninvit-blanc.png" alt="MonInvit" style={{ height: 24, width: "auto" }} />
        </Link>
        <div className="env">ADMIN · PRODUCTION</div>
        {groups(supportUnread).map((g) => (
          <div key={g.label} style={{ display: "contents" }}>
            <div className="grp">{g.label}</div>
            {g.items.map((it) => {
              const on = it.exact ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + "/");
              return (
                <Link key={it.to} to={it.to as "/admin"} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                  <it.Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  {it.label}
                  {it.badge ? <span className="n">{it.badge > 99 ? "99+" : it.badge}</span> : null}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="me">
          <Avatar name={name} />
          <Link
            to="/admin/settings"
            search={{ tab: "profil" }}
            title="Mon profil"
            style={{ minWidth: 0, flex: 1, display: "block", padding: 0, background: "transparent", height: "auto" }}
          >
            <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#fff" }}>{name}</span>
            <small>Mon profil</small>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            style={{ background: "transparent", border: 0, color: "#A39A95", cursor: "pointer", width: 44, height: 44, display: "grid", placeItems: "center" }}
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </nav>

      <main className="mn">
        <div className="tbar">
          <label className="srch">
            <Search size={16} aria-hidden="true" />
            <input type="search" placeholder="Rechercher un événement, une cliente, une référence…" aria-label="Rechercher" disabled title="Recherche bientôt disponible" />
          </label>
          <span style={{ flex: 1 }} />
          <Link to="/admin/support" className="ib" aria-label="Support">
            <Bell size={18} aria-hidden="true" />
            {supportUnread ? (
              <span style={{ position: "absolute", right: 9, top: 9, width: 8, height: 8, borderRadius: 9, background: "#E82050", border: "2px solid #fff" }} />
            ) : null}
          </Link>
        </div>
        {children}
      </main>
    </div>
  );
}
