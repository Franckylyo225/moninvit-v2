import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  CalendarHeart,
  Banknote,
  Mail,
  Activity,
  Settings,
  ArrowLeft,
  LifeBuoy,
  Newspaper,
  TrendingUp,
  Tag,
  Palette,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSupportUnread } from "@/hooks/use-support-unread";

type Item = { to: string; label: string; Icon: typeof Users; exact?: boolean; badge?: number };

const principal: Item[] = [
  { to: "/admin", label: "Tableau de bord", Icon: LayoutDashboard, exact: true },
  { to: "/admin/events", label: "Événements", Icon: CalendarHeart },
  { to: "/admin/users", label: "Utilisateurs", Icon: Users },
  { to: "/admin/payments", label: "Paiements", Icon: Banknote },
];
const v2Items: Item[] = [
  { to: "/admin/tarifs", label: "Tarifs V2", Icon: Tag },
  { to: "/admin/revenus", label: "Revenus V2", Icon: TrendingUp },
  { to: "/admin/themes", label: "Thèmes V2", Icon: Palette },
];
const content: Item[] = [
  { to: "/admin/emails", label: "E-mails V2", Icon: Mail },
  { to: "/admin/blog", label: "Blog", Icon: Newspaper },
];
const systemItems = (supportBadge: number): Item[] => [
  { to: "/admin/support", label: "Support", Icon: LifeBuoy, badge: supportBadge },
  { to: "/admin/activity", label: "Activité", Icon: Activity },
  { to: "/admin/settings", label: "Réglages", Icon: Settings },
];

function Section({ label, items, pathname }: { label: string; items: Item[]; pathname: string }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.16em] text-white/40">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((it) => {
            const active = it.exact
              ? pathname === it.to
              : pathname === it.to || pathname.startsWith(it.to + "/");
            return (
              <SidebarMenuItem key={it.to}>
                <SidebarMenuButton
                  asChild
                  isActive={active}
                  className="rounded-[10px] text-white/70 hover:bg-white/10 hover:text-white data-[active=true]:bg-framboise-500/20 data-[active=true]:text-framboise-400 data-[active=true]:font-bold"
                >
                  <Link to={it.to as "/admin"} className="flex items-center gap-2.5">
                    <it.Icon size={16} strokeWidth={active ? 2 : 1.6} />
                    <span className="text-[13px]">{it.label}</span>
                    {it.badge ? (
                      <span className="ml-auto grid min-w-[18px] place-items-center rounded-full bg-framboise-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white group-data-[collapsible=icon]:hidden">
                        {it.badge > 99 ? "99+" : it.badge}
                      </span>
                    ) : null}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AdminSidebar({ email }: { email?: string | null }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count: supportUnread } = useSupportUnread("admin");
  const system = systemItems(supportUnread);
  return (
    <Sidebar collapsible="icon" className="border-r-0 bg-[#201A1C] [&>div]:bg-[#201A1C]">
      <SidebarHeader className="border-b border-white/10">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-white">
            <img src="/media/d10bd409-logo-heart.png" alt="" className="size-6" />
          </span>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <img src="/media/logo-moninvit-blanc.png" alt="MonInvit" className="h-[18px] w-auto" />
            <p className="text-[10px] uppercase tracking-widest text-white/40">
              Administration
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-1">
        <Section label="Principal" items={principal} pathname={pathname} />
        <Section label="V2" items={v2Items} pathname={pathname} />
        <Section label="Contenu" items={content} pathname={pathname} />
        <Section label="Système" items={system} pathname={pathname} />
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10">
        <div className="space-y-2 px-2 pb-2 text-[11px] text-white/50 group-data-[collapsible=icon]:hidden">
          {email && <p className="truncate">{email}</p>}
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 rounded-[8px] px-2 py-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={12} /> Retour à l'app
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
