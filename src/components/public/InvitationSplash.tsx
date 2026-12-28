import { legible } from "@/lib/link-card/color";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ResolvedTheme } from "@/lib/wedding-theme";
import "./invitation-splash.css";

type Phase = "enter" | "names" | "expand" | "ready" | "opening";

interface SplashColors {
  bgGradient: string;
  accent: string;
  accentSoft: string;
  text: string;
  textSoft: string;
  gold: string;
  fontHeading: string;
  fontBody: string;
}

function isDarkHex(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

function shiftColor(hex: string, amount: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((n >> 16) & 255) + amount);
  const g = clamp(((n >> 8) & 255) + amount);
  const b = clamp((n & 255) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function splashColors(theme: ResolvedTheme): SplashColors {
  const dark = isDarkHex(theme.bg);
  return {
    bgGradient: dark
      ? `linear-gradient(160deg, ${theme.bg} 0%, ${shiftColor(theme.bg, 18)} 100%)`
      : `linear-gradient(160deg, ${theme.bg} 0%, ${shiftColor(theme.bg, -10)} 100%)`,
    // Une couleur pâle choisie par l'organisateur doit rester lisible.
    accent: legible(theme.accent, theme.bg, 4.5),
    accentSoft: `${theme.accent}20`,
    text: dark ? "#F7F3EE" : theme.textPrimary,
    textSoft: dark ? "rgba(247,243,238,0.78)" : theme.textSecondary,
    gold: "#C6A15B",
    fontHeading: theme.fontHeading,
    fontBody: theme.fontBody,
  };
}

const HeartIcon = ({ color, size = 52 }: { color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 20.5s-7.5-4.7-7.5-10a4.3 4.3 0 0 1 7.5-2.8A4.3 4.3 0 0 1 19.5 10.5c0 5.3-7.5 10-7.5 10Z"
      fill={color}
      fillOpacity="0.14"
      stroke={color}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
  </svg>
);

const FloralOrnament = ({
  color,
  position,
  visible,
  rotate = false,
}: {
  color: string;
  position: string;
  visible: boolean;
  rotate?: boolean;
}) => (
  <div
    className={`floral-ornament floral-${position}${visible ? " visible" : ""}`}
    style={{ transform: rotate ? "rotate(180deg)" : undefined }}
    aria-hidden="true"
  >
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="4" fill={color} fillOpacity="0.5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 40 + 6 * Math.cos(rad);
        const y1 = 40 + 6 * Math.sin(rad);
        const x2 = 40 + 22 * Math.cos(rad);
        const y2 = 40 + 22 * Math.sin(rad);
        return (
          <g key={angle}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth="0.8"
              strokeOpacity="0.5"
            />
            <circle cx={x2} cy={y2} r="2.2" fill={color} fillOpacity="0.35" />
          </g>
        );
      })}
    </svg>
  </div>
);

const DiamondDivider = ({ color }: { color: string }) => (
  <svg width="70" height="8" viewBox="0 0 70 8" fill="none" aria-hidden="true">
    <line x1="0" y1="4" x2="27" y2="4" stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
    <rect
      x="31.5"
      y="0.5"
      width="7"
      height="7"
      transform="rotate(45 35 4)"
      stroke={color}
      strokeWidth="0.7"
    />
    <line x1="43" y1="4" x2="70" y2="4" stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
  </svg>
);

function formatWeddingDate(date?: string | null): string {
  if (!date) return "";
  // Le jour tel quel : lu en temps universel, il reculerait d'un jour en Amérique.
  const d = new Date(`${date.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export interface SplashCustomization {
  bgMode?: "theme" | "color" | "image";
  bgColor?: string | null;
  bgImageUrl?: string | null;
  kicker?: string | null;
  tapLabel?: string | null;
  showDate?: boolean;
}

interface InvitationSplashProps extends SplashCustomization {
  partner1Name: string;
  partner2Name: string;
  eventDate?: string | null;
  city?: string | null;
  theme: ResolvedTheme;
  onDone: () => void;
  onOpenStart?: () => void;
  /** Effet d'ouverture choisi (toucher par défaut, comme historiquement). */
  effect?: "tap" | "swipe_up" | "swipe_down";
  /** « Bonjour {prénom} » quand l'invité arrive via son lien personnel. */
  greeting?: string | null;
  /** Rend statique et contenu dans une miniature de la galerie. */
  compact?: boolean;
}

export function InvitationSplash({
  partner1Name,
  partner2Name,
  eventDate,
  city,
  theme,
  onDone,
  onOpenStart,
  bgMode = "theme",
  bgColor,
  bgImageUrl,
  kicker,
  tapLabel,
  showDate = true,
  effect = "tap",
  greeting,
  compact = false,
}: InvitationSplashProps) {
  const [phase, setPhase] = useState<Phase>(compact ? "ready" : "enter");
  const startYRef = useRef<number | null>(null);
  const useImage = bgMode === "image" && !!bgImageUrl;
  const baseBg =
    bgMode === "color" && bgColor && /^#([0-9a-f]{6})$/i.test(bgColor.trim())
      ? bgColor.trim()
      : theme.bg;
  const base = splashColors({ ...theme, bg: baseBg });
  const t: SplashColors = useImage
    ? {
        ...base,
        accent: legible(theme.accent, "#3A3A3A", 4.5),
        text: "#F7F3EE",
        textSoft: "rgba(247,243,238,0.86)",
      }
    : base;

  useEffect(() => {
    if (compact) return;
    const timers = [
      setTimeout(() => setPhase((p) => (p === "enter" ? "names" : p)), 700),
      setTimeout(() => setPhase((p) => (p === "names" ? "expand" : p)), 1600),
      setTimeout(() => setPhase((p) => (p === "expand" ? "ready" : p)), 2300),
    ];
    return () => timers.forEach(clearTimeout);
  }, [compact]);

  const open = useCallback(() => {
    setPhase((p) => {
      if (p === "opening") return p;
      onOpenStart?.();
      setTimeout(onDone, 1150);
      return "opening";
    });
  }, [onDone, onOpenStart]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const namesIn = phase !== "enter";
  const detailsIn = phase === "expand" || phase === "ready" || phase === "opening";
  const ornamentsIn = detailsIn;
  const opening = phase === "opening";
  const dateLine = showDate ? [formatWeddingDate(eventDate), city].filter(Boolean).join(" · ") : "";
  const kickerText = (kicker ?? "").trim() || "Vous êtes invité(e)";
  // Le texte suit l'effet réellement actif ; le texte libre ne vaut que pour « toucher ».
  const tapText =
    effect === "swipe_up"
      ? "Glissez vers le haut"
      : effect === "swipe_down"
        ? "Glissez vers le bas"
        : (tapLabel ?? "").trim() || "Tapez pour ouvrir";

  const visual = (
    <>
      <div
        className={`splash-bg${ornamentsIn ? " expanded" : ""}`}
        style={
          useImage
            ? {
                backgroundImage: `url(${bgImageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : { background: t.bgGradient }
        }
      />
      {useImage ? (
        <div
          className="splash-bg"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.65) 100%)",
          }}
        />
      ) : null}

      <FloralOrnament color={t.gold} position="top-left" visible={ornamentsIn} />
      <FloralOrnament color={t.gold} position="top-right" visible={ornamentsIn} />
      <FloralOrnament color={t.gold} position="bottom-left" visible={ornamentsIn} />
      <FloralOrnament color={t.gold} position="bottom-right" visible={ornamentsIn} rotate />

      <div className="splash-content">
        <div className="splash-heart visible">
          <HeartIcon color={t.accent} />
        </div>

        <p className={`splash-kicker${detailsIn ? " visible" : ""}`} style={{ color: t.accent }}>
          {kickerText}
        </p>

        <p
          className={`splash-name${namesIn ? " visible" : ""}`}
          style={{ fontFamily: t.fontHeading, ["--delay" as string]: "0s" }}
        >
          {partner1Name}
        </p>

        {partner2Name.trim() ? (
          <>
            <div className={`splash-divider${namesIn ? " visible" : ""}`}>
              <DiamondDivider color={t.gold} />
              <span
                className="splash-ampersand"
                style={{ fontFamily: t.fontHeading, color: t.accent }}
              >
                &amp;
              </span>
              <DiamondDivider color={t.gold} />
            </div>

            <p
              className={`splash-name${namesIn ? " visible" : ""}`}
              style={{ fontFamily: t.fontHeading, ["--delay" as string]: "0.22s" }}
            >
              {partner2Name}
            </p>
          </>
        ) : null}

        {dateLine ? (
          <p className={`splash-date${detailsIn ? " visible" : ""}`} style={{ color: t.textSoft }}>
            {dateLine}
          </p>
        ) : null}
      </div>

      <div
        className={`splash-tap${phase === "ready" ? " visible" : ""}`}
        style={{ color: t.textSoft }}
      >
        <span className="splash-tap-ring" style={{ borderColor: t.accent }}>
          <span className="splash-tap-dot" style={{ background: t.accent }} />
        </span>
        {greeting ? <span className="splash-tap-label">{greeting}</span> : null}
        <span className="splash-tap-label">{tapText}</span>
      </div>
    </>
  );

  const gesture =
    effect === "tap"
      ? { onClick: open }
      : {
          onPointerDown: (e: React.PointerEvent) => {
            startYRef.current = e.clientY;
          },
          onPointerUp: (e: React.PointerEvent) => {
            const from = startYRef.current;
            startYRef.current = null;
            if (from == null) return;
            const delta = e.clientY - from;
            if (Math.abs(delta) < 6) return open();
            if (effect === "swipe_up" && delta < -50) open();
            if (effect === "swipe_down" && delta > 50) open();
          },
        };

  return (
    <div
      className={`invitation-splash${compact ? " invitation-splash-compact" : ""}${opening ? " opening" : ""}`}
      style={{ fontFamily: t.fontBody, color: t.text }}
      role="button"
      tabIndex={compact ? -1 : 0}
      {...(compact ? {} : gesture)}
      aria-label="Ouvrir l'invitation"
    >
      <div className="splash-half splash-half-left" aria-hidden={opening ? "true" : undefined}>
        <div className="splash-half-inner">{visual}</div>
      </div>
      <div className="splash-half splash-half-right" aria-hidden="true">
        <div className="splash-half-inner">{visual}</div>
      </div>
      <div className="splash-seam" style={{ background: t.gold }} />
    </div>
  );
}

export default InvitationSplash;
