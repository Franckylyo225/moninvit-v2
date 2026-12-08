import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  X,
  Heart,
  Plus,
  TrendingUp,
  BookOpen,
  Eye,
  CreditCard,
  Bell,
  Smartphone,
  CircleHelp,
  LogOut,
  Settings2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnWeddingCounts } from "@/lib/dashboard.functions";
import { useWedding } from "@/lib/wedding-store";
import { useSupportUnread } from "@/hooks/use-support-unread";
import {
  getDeferredPrompt,
  getInstallState,
  subscribeInstallPrompt,
} from "@/components/pwa/pwa-install";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpen?: () => void;
  coupleLabel: string;
  email: string | null;
  initials: string;
  onSignOut: () => void;
  userId?: string | null;
}

export function SideDrawer({
  open,
  onClose,
  onOpen,
  coupleLabel,
  email,
  initials,
  onSignOut,
  userId,
}: SideDrawerProps) {
  const { couple, guests, events, eventId } = useWedding();
  const { count: supportUnread } = useSupportUnread("user", !!userId);
  const [guestbookCount, setGuestbookCount] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [confirmOut, setConfirmOut] = useState(false);
  const [installState, setInstallState] =
    useState<ReturnType<typeof getInstallState>>(getInstallState);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => subscribeInstallPrompt(() => setInstallState(getInstallState())), []);

  const onInstallClick = async () => {
    if (installState === "ios") {
      setIosGuideOpen(true);
      return;
    }
    const evt = getDeferredPrompt();
    if (evt) {
      await evt.prompt();
      await evt.userChoice;
      setInstallState(getInstallState());
    }
  };

  useEffect(() => {
    if (!open || !userId) return;
    let cancelled = false;
    supabase.auth.getUser().then(({ data }) => {
      if (cancelled) return;
      const m = data.user?.user_metadata as { avatar_url?: string; picture?: string; full_name?: string; name?: string } | undefined;
      setAvatarUrl(m?.avatar_url ?? m?.picture ?? null);
      setUserName(m?.full_name ?? m?.name ?? null);
    });
    return () => { cancelled = true; };
  }, [open, userId]);

  useEffect(() => {
    if (!open || !eventId || !couple.hasGuestbook) {
      setGuestbookCount(0);
      return;
    }
    let cancelled = false;
    getOwnWeddingCounts({ data: { eventId } })
      .then(({ guestbookApproved }) => {
        if (!cancelled) setGuestbookCount(guestbookApproved);
      })
      .catch(() => { if (!cancelled) setGuestbookCount(0); });
    return () => { cancelled = true; };
  }, [eventId, couple.hasGuestbook, open]);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      startX = t.clientX;
      startY = t.clientY;
      tracking = open ? startX < 320 : startX < 24;
    };
    const onEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dy > 60) return;
      if (!open && dx > 60) onOpen?.();
      if (open && dx < -60) onClose();
    };
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchend", onEnd);
    };
  }, [open, onOpen, onClose]);

  const isPublished = !!couple.isPublished;
  const tierLabel = "Standard";
  const eventDate = couple.eventDate
    ? new Date(couple.eventDate).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : null;
  const eventTypeLabels: Record<string, string> = { mariage: "Mariage", dot: "Dot", traditionnel: "Traditionnel", coutumier: "Coutumier", anniversaire: "Anniversaire", autre: "Événement" };
  const familyLabel = eventTypeLabels[couple.eventType ?? ""] ?? "Événement";

  const displayName = userName || (couple.partner1Name ? `${couple.partner1Name}${couple.partner2Name ? ` ${couple.partner2Name.charAt(0)}.` : ""}` : null) || email?.split("@")[0] || "Mon profil";

  return (
    <>
      <div onClick={onClose} aria-hidden className={"drawer-backdrop" + (open ? " open" : "")} />
      <nav
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-label="Menu"
        className={"drawer-panel" + (open ? " open" : "")}
      >
        {/* Header: logo + close */}
        <div className="drawer-header">
          <span className="drawer-logo">
            <Heart size={18} fill="#E82050" stroke="none" />
            MonInvit
          </span>
          <button type="button" onClick={onClose} aria-label="Fermer" className="drawer-close">
            <X size={22} strokeWidth={1.75} />
          </button>
        </div>

        {/* Active event card */}
        <div className="drawer-event-card">
          <span className="drawer-event-avatar">
            {initials.slice(0, 3)}
          </span>
          <div className="drawer-event-info">
            <span className="drawer-event-name">{coupleLabel}</span>
            <span className="drawer-event-meta">
              {familyLabel}{eventDate ? ` · ${eventDate}` : ""}
            </span>
            <div className="drawer-event-chips">
              <span className={`drawer-chip ${isPublished ? "drawer-chip--tier" : "drawer-chip--draft"}`}>
                {isPublished ? "En ligne" : "Brouillon"}
              </span>
              <span className="drawer-chip drawer-chip--tier">{tierLabel} choisi</span>
            </div>
          </div>
        </div>

        {/* Other events */}
        {events.length > 1 && (
          <div className="drawer-events-list">
            <Link to="/dashboard/events" onClick={onClose} className="drawer-event-row" style={{ color: "#5A4F52", fontWeight: 700 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, border: "1.5px dashed #CFC4C7", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                <Plus size={14} strokeWidth={2.2} />
              </span>
              Tous mes événements
            </Link>
          </div>
        )}

        <div className="drawer-sep" />

        {/* Cet événement */}
        <div className="drawer-section-label">Cet événement</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Link to="/dashboard/stats" onClick={onClose} className="drawer-item">
            <TrendingUp size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Statistiques des réponses</span>
          </Link>
          {couple.hasGuestbook && (
            <Link to="/app/guestbook" onClick={onClose} className="drawer-item">
              <BookOpen size={20} strokeWidth={1.75} />
              <span className="drawer-item-label">Livre d'or</span>
              <span className="drawer-item-badge">Premium</span>
            </Link>
          )}
          <Link to="/dashboard/billing" onClick={onClose} className="drawer-item">
            <CreditCard size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Mon offre</span>
          </Link>
          <Link to="/dashboard/share" onClick={onClose} className="drawer-item">
            <Eye size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Lien de relecture</span>
          </Link>
        </div>

        <div className="drawer-sep" />

        {/* Mon compte */}
        <div className="drawer-section-label">Mon compte</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Link to="/dashboard/billing" onClick={onClose} className="drawer-item">
            <CreditCard size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Facturation et reçus</span>
          </Link>
          <Link to="/app/profile" onClick={onClose} className="drawer-item">
            <Bell size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Notifications</span>
          </Link>
          {installState !== "unavailable" && (
            <button type="button" onClick={onInstallClick} className="drawer-item" disabled={installState === "installed"}>
              <Smartphone size={20} strokeWidth={1.75} />
              <span className="drawer-item-label">
                {installState === "installed" ? "Application installée" : "Installer l'app"}
              </span>
            </button>
          )}
          <Link to="/app/support" onClick={onClose} className="drawer-item">
            <CircleHelp size={20} strokeWidth={1.75} />
            <span className="drawer-item-label">Aide et support</span>
            {supportUnread > 0 && (
              <span style={{ width: 7, height: 7, borderRadius: 999, background: "#E82050" }} />
            )}
          </Link>
        </div>

        {/* Footer: profile + logout */}
        <div className="drawer-footer">
          <Link to="/app/profile" onClick={onClose} className="drawer-footer-profile">
            <span className="drawer-footer-avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="size-full rounded-full object-cover" />
              ) : (
                initials.slice(0, 2)
              )}
            </span>
            <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span className="drawer-footer-name">{displayName}</span>
              <span className="drawer-footer-sub">Mon profil</span>
            </span>
          </Link>
          <button type="button" onClick={() => setConfirmOut(true)} aria-label="Se déconnecter" className="drawer-signout">
            <LogOut size={20} strokeWidth={1.75} />
          </button>
        </div>
      </nav>

      <AlertDialog open={confirmOut} onOpenChange={setConfirmOut}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Voulez-vous vous déconnecter ?</AlertDialogTitle>
            <AlertDialogDescription>
              Vous devrez vous reconnecter pour accéder à votre espace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirmOut(false); onClose(); onSignOut(); }}>
              Se déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={iosGuideOpen} onOpenChange={setIosGuideOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ajouter MonInvit à l'écran d'accueil</AlertDialogTitle>
          </AlertDialogHeader>
          <ol className="space-y-3 text-left font-ui">
            <li className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-champ bg-framboise-500/10 text-framboise-500">1</span>
              <p className="text-[13px] leading-snug text-encre-500">
                Appuyez sur <span className="font-bold text-encre-900">Partager</span> (le carré avec la flèche vers le haut).
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-champ bg-framboise-500/10 text-framboise-500">2</span>
              <p className="text-[13px] leading-snug text-encre-500">
                Touchez <span className="font-bold text-encre-900">« Sur l'écran d'accueil »</span>.
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-champ bg-framboise-500/10 text-framboise-500">3</span>
              <p className="text-[13px] leading-snug text-encre-500">
                Appuyez sur <span className="font-bold text-encre-900">Ajouter</span> en haut à droite.
              </p>
            </li>
          </ol>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIosGuideOpen(false)}>
              J'ai compris
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
