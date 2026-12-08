import { useState, type ReactNode } from "react";
import { Bell, ChevronDown, ChevronLeft, Menu } from "lucide-react";
import { NotificationBell } from "./NotificationBell";

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  initial: string;
  avatarUrl?: string | null;
  onOpenDrawer: () => void;
  hasNotifications?: boolean;
  userId?: string | null;
  centerContent?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
}

export function AppHeader({
  title,
  subtitle,
  initial,
  avatarUrl,
  onOpenDrawer,
  hasNotifications,
  userId,
  centerContent,
  onBack,
  backLabel,
}: AppHeaderProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2.5 px-3 sm:px-5">
        {/* Left: hamburger or back */}
        {onBack ? (
          <button
            onClick={onBack}
            aria-label={backLabel ?? "Retour"}
            className="grid size-11 shrink-0 place-items-center rounded-bouton border border-encre-100 bg-white text-encre-900 transition active:scale-95"
          >
            <ChevronLeft size={20} strokeWidth={2} />
          </button>
        ) : (
          <button
            onClick={onOpenDrawer}
            aria-label="Ouvrir le menu"
            className="grid size-11 shrink-0 place-items-center rounded-bouton border border-encre-100 bg-white text-encre-900 transition active:scale-95"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>
        )}

        {/* Avatar square */}
        <span
          className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[#E6D8BE] bg-[#F6EFE3]"
        >
          {avatarUrl && !photoFailed ? (
            <img
              src={avatarUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="size-full rounded-[12px] object-cover"
            />
          ) : (
            <span className="font-titre text-[14px] font-semibold text-encre-700">{initial}</span>
          )}
        </span>

        {/* Center: couple name + subtitle, or custom content */}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          {centerContent ?? (
            <>
              <button
                type="button"
                onClick={onOpenDrawer}
                className="flex items-center gap-1 text-left"
              >
                <span className="truncate font-ui text-[16px] font-extrabold text-encre-900">
                  {title ?? ""}
                </span>
                <ChevronDown size={16} strokeWidth={2} className="shrink-0 text-encre-400" />
              </button>
              {subtitle ? (
                <p className="truncate text-[12px] text-[#7A6D70]">{subtitle}</p>
              ) : null}
            </>
          )}
        </div>

        {/* Right: notification bell */}
        {userId ? (
          <NotificationBell userId={userId} />
        ) : (
          <button
            aria-label="Notifications"
            className="relative grid size-11 shrink-0 place-items-center rounded-bouton text-encre-500 transition active:scale-95"
          >
            <Bell size={20} strokeWidth={1.75} />
            {hasNotifications ? (
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-framboise-500" />
            ) : null}
          </button>
        )}
      </div>
    </header>
  );
}
