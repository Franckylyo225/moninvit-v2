import { Drawer } from "vaul";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useVisualViewport } from "@/hooks/use-visual-viewport";
import { HostedPanel, PanelBack, useSheetHost, type SheetHost } from "@/components/ui/sheet-host";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** Grise le bouton d'action (formulaire incomplet). */
  actionDisabled?: boolean;
  /** Retire le bouton d'action de l'en-tête (les actions sont dans `footer`). */
  hideAction?: boolean;
  /** Barre d'actions fixée sous le contenu défilant. */
  footer?: ReactNode;
}

/** La fenêtre de réglage, à sa place selon l'écran (voir `sheet-host`). */
export function BottomSheet(props: BottomSheetProps) {
  const host = useSheetHost();
  if (!host) return <DrawerSheet {...props} />;
  return props.open ? <PanelSheet host={host} {...props} /> : null;
}

function SheetAction({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-11 min-w-[64px] shrink-0 items-center justify-center rounded-pilule bg-v3-ink px-4 text-[14px] font-bold text-white transition active:scale-[0.97] disabled:opacity-35"
    >
      {label}
    </button>
  );
}

function PanelSheet({
  host,
  onOpenChange,
  title,
  children,
  actionLabel = "OK",
  onAction,
  actionDisabled = false,
  hideAction = false,
  footer,
}: BottomSheetProps & { host: SheetHost }) {
  const close = () => onOpenChange(false);
  return (
    // Sans bouton d'action, la fenêtre a sa propre barre d'enregistrement :
    // sa saisie serait perdue si on ouvrait un autre réglage.
    <HostedPanel host={host} label={title} draft={hideAction} onClose={close}>
      <header className="flex shrink-0 items-center gap-2 px-5 pt-3 pb-3">
        <PanelBack onClick={close} />
        <h2 className="min-w-0 flex-1 text-[19px] leading-tight font-bold tracking-tight">
          {title}
        </h2>
        {!hideAction && (
          <SheetAction
            label={actionLabel}
            disabled={actionDisabled}
            onClick={() => {
              onAction?.();
              close();
            }}
          />
        )}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-8">{children}</div>
      {footer ? (
        <div className="flex shrink-0 items-center gap-2.5 border-t border-v3-border bg-white px-5 py-3.5">
          {footer}
        </div>
      ) : null}
    </HostedPanel>
  );
}

function DrawerSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  actionLabel = "OK",
  onAction,
  actionDisabled = false,
  hideAction = false,
  footer,
}: BottomSheetProps) {
  const vv = useVisualViewport();

  // While the software keyboard is open, anchor the sheet just above it and
  // cap its height to the actually visible area (vh units ignore the keyboard).
  const keyboardStyle: CSSProperties | undefined = vv
    ? { bottom: vv.keyboardHeight, maxHeight: Math.max(vv.visibleHeight - 12, 240) }
    : undefined;

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-v3-ink/45" />
        <Drawer.Content
          style={keyboardStyle}
          aria-describedby={description ? undefined : undefined}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85vh] w-full max-w-xl flex-col rounded-t-[30px] bg-white font-site text-v3-ink shadow-[0_-18px_40px_rgba(22,17,15,.12)] outline-none",
          )}
        >
          <Drawer.Title className="sr-only">{title}</Drawer.Title>
          {description ? (
            <Drawer.Description className="sr-only">{description}</Drawer.Description>
          ) : null}

          <div className="flex items-center justify-center pt-3">
            <div className="h-[5px] w-10 rounded-[5px] bg-[#E0D8D2]" />
          </div>

          <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-3">
            <h2 className="min-w-0 font-site text-[20px] font-bold leading-tight tracking-tight">
              {title}
            </h2>
            {hideAction ? null : (
              <SheetAction
                label={actionLabel}
                disabled={actionDisabled}
                onClick={() => {
                  onAction?.();
                  onOpenChange(false);
                }}
              />
            )}
          </header>

          <div
            className="flex-1 overflow-y-auto px-5 pb-8 pt-2"
            onFocusCapture={(e) => {
              const el = e.target as HTMLElement;
              if (!el.matches("input, textarea, select")) return;
              setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 250);
            }}
          >
            {children}
          </div>
          {footer ? (
            <div
              className="flex items-center gap-2.5 border-t border-v3-border bg-white px-5 pt-3"
              style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))" }}
            >
              {footer}
            </div>
          ) : null}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
