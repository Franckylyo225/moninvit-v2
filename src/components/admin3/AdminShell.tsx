import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Filter,
  Grid3x3,
  Heart,
  Home,
  LogOut,
  Mail,
  MailOpen,
  Megaphone,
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
/** Un menu père : il ne mène nulle part, il déplie ses pages. */
type Parent = { id: string; label: string; Icon: typeof Home; children: Item[] };

const isOn = (it: Item, pathname: string) =>
  pathname === it.to || (!it.exact && pathname.startsWith(it.to + "/"));

function groups(support: number): { label?: string; items: (Item | Parent)[] }[] {
  return [
    {
      label: "PILOTAGE",
      items: [
        { to: "/admin", label: "Vue d'ensemble", Icon: Home, exact: true },
        {
          id: "analyse",
          label: "Analyse",
          Icon: ChartColumn,
          children: [
            { to: "/admin/acquisition", label: "Acquisition", Icon: Filter },
            { to: "/admin/cohortes", label: "Cohortes et fidélité", Icon: Grid3x3 },
            { to: "/admin/revenus", label: "Revenus", Icon: CircleDollarSign },
            { to: "/admin/engagement", label: "Engagement invités", Icon: Heart },
          ],
        },
      ],
    },
    {
      label: "PRODUIT",
      items: [
        { to: "/admin/weddings", label: "Événements", Icon: CalendarDays },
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
      // Sans titre : il répéterait le nom du menu.
      items: [
        {
          id: "marketing",
          label: "Marketing",
          Icon: Megaphone,
          children: [
            { to: "/admin/emails", label: "E-mails", Icon: Mail },
            { to: "/admin/campaigns", label: "Campagnes", Icon: Send },
            { to: "/admin/automatisations", label: "Automatisations", Icon: Zap },
            { to: "/admin/blog", label: "Blog et Guide", Icon: PenLine },
            { to: "/admin/temoignages", label: "Témoignages", Icon: Quote },
          ],
        },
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

function NavLink({ item, pathname }: { item: Item; pathname: string }) {
  const on = isOn(item, pathname);
  return (
    <Link
      to={item.to as "/admin"}
      activeOptions={{ exact: !!item.exact }}
      className={on ? "on" : ""}
      aria-current={on ? "page" : undefined}
    >
      <item.Icon size={16} strokeWidth={1.8} aria-hidden="true" />
      {item.label}
      {item.badge ? <span className="n">{item.badge > 99 ? "99+" : item.badge}</span> : null}
    </Link>
  );
}

function NavParent({ parent, pathname }: { parent: Parent; pathname: string }) {
  const inside = parent.children.some((it) => isOn(it, pathname));
  // Ouvert ou fermé à la main ; sinon, ouvert quand on est sur une de ses pages.
  const [choice, setChoice] = useState<boolean | null>(null);
  const open = choice ?? inside;
  // En arrivant sur une de ses pages, un menu refermé se rouvre.
  useEffect(() => {
    if (inside) setChoice(null);
  }, [inside, pathname]);
  const panel = `adm-menu-${parent.id}`;
  return (
    <>
      <button
        type="button"
        className={`par${inside ? " in" : ""}`}
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setChoice(!open)}
      >
        <parent.Icon size={16} strokeWidth={1.8} aria-hidden="true" />
        {parent.label}
        <ChevronDown className="chev" size={15} strokeWidth={2} aria-hidden="true" />
      </button>
      <div id={panel} className="sub" hidden={!open}>
        {parent.children.map((it) => (
          <NavLink key={it.to} item={it} pathname={pathname} />
        ))}
      </div>
    </>
  );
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
        <Link
          to="/admin"
          activeOptions={{ exact: true }}
          className="logo"
          aria-label="MonInvit, vue d'ensemble"
        >
          <img src="/media/logo-moninvit-blanc.png" alt="MonInvit" style={{ height: 24, width: "auto" }} />
        </Link>
        <div className="env">ADMIN · PRODUCTION</div>
        {groups(supportUnread).map((g, i) => (
          <div key={g.label ?? i} style={{ display: "contents" }}>
            {g.label ? <div className="grp">{g.label}</div> : <div className="gap" />}
            {g.items.map((it) =>
              "children" in it ? (
                <NavParent key={it.id} parent={it} pathname={pathname} />
              ) : (
                <NavLink key={it.to} item={it} pathname={pathname} />
              ),
            )}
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
