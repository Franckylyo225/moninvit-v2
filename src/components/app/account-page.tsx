import type { ReactNode } from "react";
import { AccountSidebar } from "@/components/app/AccountSidebar";
import { BackButton } from "@/components/app/account-ui";

/** Une page du compte : retour et titre sur mobile, menu de gauche sur ordinateur. */
export function AccountPage({
  title,
  subtitle,
  aside,
  action,
  fallback,
  onBack,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  /** Dans la barre du haut, sur mobile. */
  aside?: ReactNode;
  /** À droite du titre, sur ordinateur. */
  action?: ReactNode;
  fallback?: string;
  /** Remplace le retour arrière (ex. : revenir à une liste dans la même page). */
  onBack?: () => void;
  children: ReactNode;
}) {
  return (
    <AccountShell>
      <header
        className="sticky top-0 z-30 bg-v3-bg/95 backdrop-blur lg:hidden"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex h-16 max-w-xl items-center gap-3 px-5">
          <BackButton fallback={fallback} onBack={onBack} />
          <span className="flex-1" />
          {aside}
        </div>
      </header>
      <main
        className="mx-auto w-full max-w-xl px-5 lg:max-w-[1240px] lg:px-8 lg:pt-7 xl:px-10"
        style={{ paddingBottom: "max(40px, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-4">
          {/* Sur ordinateur, le menu remplace le retour, sauf à l'intérieur d'une page. */}
          {onBack && (
            <span className="hidden lg:block">
              <BackButton onBack={onBack} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="mt-1 text-[28px] leading-[34px] font-bold tracking-tight lg:mt-0 lg:text-[30px]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-[15px] leading-[1.45] text-v3-muted lg:mt-1">{subtitle}</p>
            )}
          </div>
          {action && <div className="hidden shrink-0 lg:block">{action}</div>}
        </div>
        {children}
      </main>
    </AccountShell>
  );
}

/** Le cadre des pages du compte : le menu de gauche, sur ordinateur, puis la page. */
export function AccountShell({ children }: { children: ReactNode }) {
  return (
    <div className="v3-app min-h-dvh bg-v3-bg font-site text-v3-ink lg:flex">
      <AccountSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/**
 * Sur ordinateur, le contenu à gauche et une colonne d'appui à droite. Sur
 * mobile, les blocs se suivent dans l'ordre où ils sont écrits : `SideTop`
 * avant le contenu, `SideBottom` après.
 */
export function Split({ children }: { children: ReactNode }) {
  return (
    <div className="lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_272px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-4 xl:grid-cols-[minmax(0,1fr)_330px] xl:gap-x-5">
      {children}
    </div>
  );
}

export function SplitMain({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:[&>:first-child]:mt-0">
      {children}
    </div>
  );
}

export function SideTop({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:[&>:first-child]:mt-0">{children}</div>
  );
}

export function SideBottom({ children }: { children: ReactNode }) {
  return <div className="min-w-0 lg:col-start-2 lg:row-start-2">{children}</div>;
}
