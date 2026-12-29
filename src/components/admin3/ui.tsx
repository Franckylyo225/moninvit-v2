import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

/* ------------------------------------------------------------ formats --- */

const nf = new Intl.NumberFormat("fr-FR");
export const fmtN = (n: number | null | undefined) => (n == null ? "—" : nf.format(Math.round(n)));
export const fmtF = (n: number | null | undefined) => (n == null ? "—" : `${nf.format(Math.round(n))} F`);
export const fmtPct = (n: number | null | undefined, digits = 1) =>
  n == null || !Number.isFinite(n)
    ? "—"
    : `${n.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;
/** 2 553 000 → « 2,55 M », 186 400 → « 186 k ». */
export const fmtCompact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} M`
    : n >= 1000
      ? `${Math.round(n / 1000)} k`
      : String(Math.round(n));

export function initials(name: string) {
  const parts = name.replace(/[&·,]/g, " ").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

const AV_COLORS = ["#16110F", "#4A423E", "#E82050", "#F3A9BB", "#C7A15B", "#6B625E"];
export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const bg = AV_COLORS[h % AV_COLORS.length];
  const light = bg === "#F3A9BB" || bg === "#C7A15B";
  return (
    <span
      className="av"
      style={{ width: size, height: size, background: bg, color: light ? "#16110F" : "#fff" }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

/* ------------------------------------------------------------ en-têtes --- */

export function PageHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="hd">
      <div style={{ flex: 1, minWidth: 220 }}>
        {eyebrow ? <div className="eb">{eyebrow}</div> : null}
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Seg<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          className={o.value === value ? "on" : ""}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const PERIODS = [
  { value: 7, label: "7 j" },
  { value: 30, label: "30 j" },
  { value: 90, label: "90 j" },
  { value: 365, label: "12 mois" },
] as const;
export type PeriodDays = (typeof PERIODS)[number]["value"];

export function PeriodSeg({ value, onChange }: { value: number; onChange: (v: PeriodDays) => void }) {
  return (
    <Seg
      label="Période"
      options={PERIODS.map((p) => ({ value: p.value as PeriodDays, label: p.label }))}
      value={value as PeriodDays}
      onChange={onChange}
    />
  );
}

/* ------------------------------------------------------------ cartes --- */

export function Card({
  title,
  sub,
  right,
  className = "",
  children,
  style,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  className?: string;
  children?: ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <section className={`card ${className}`} style={style}>
      {title ? (
        <div className="ct">
          <h3>{title}</h3>
          {sub ? <span className="sub">{sub}</span> : null}
          <span className="sp" />
          {right}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Écart en % (ou en points) par rapport à la période précédente. */
export function Delta({ value, unit = "%" }: { value: number | null | undefined; unit?: "%" | "pts" }) {
  if (value == null || !Number.isFinite(value)) return null;
  const v = Math.round(value * 10) / 10;
  const cls = v > 0 ? "up" : v < 0 ? "dn" : "nt";
  return (
    <span className={`dl ${cls}`}>
      {v > 0 ? <ArrowUp size={11} aria-hidden="true" /> : v < 0 ? <ArrowDown size={11} aria-hidden="true" /> : null}
      {Math.abs(v).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}
      {unit === "%" ? " %" : " pt"}
    </span>
  );
}

export function Kpi({
  label,
  icon,
  value,
  delta,
  deltaUnit,
  foot,
  spark,
  sparkColor = "#E82050",
}: {
  label: string;
  icon?: ReactNode;
  value: ReactNode;
  delta?: number | null;
  deltaUnit?: "%" | "pts";
  foot?: ReactNode;
  spark?: number[];
  sparkColor?: string;
}) {
  return (
    <section className="card kpi">
      <span className="l">
        {icon}
        {label}
      </span>
      <span className="v">{value}</span>
      <span className="f">
        <Delta value={delta} unit={deltaUnit} />
        {foot}
      </span>
      {spark && spark.length > 1 ? <Spark values={spark} color={sparkColor} /> : null}
    </section>
  );
}

export function Pill({
  tone = "gy",
  dot,
  children,
}: {
  tone?: "gr" | "am" | "rd" | "gy" | "pk" | "ink" | "bl";
  dot?: boolean;
  children: ReactNode;
}) {
  return (
    <span className={`pl ${tone}`}>
      {dot ? <i /> : null}
      {children}
    </span>
  );
}

export function Soon({ children = "Bientôt" }: { children?: ReactNode }) {
  return <span className="soon">{children}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function BarRow({
  label,
  sub,
  value,
  max,
  color = "#16110F",
  right,
}: {
  label: ReactNode;
  sub?: ReactNode;
  value: number;
  max: number;
  color?: string;
  right?: ReactNode;
}) {
  const w = max > 0 && value > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="row" style={{ padding: "7px 0" }}>
      <div style={{ width: "38%", minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{label}</div>
        {sub ? <div className="mut" style={{ fontSize: 12 }}>{sub}</div> : null}
      </div>
      <div className="bar" style={{ flex: 1 }}>
        <i style={{ width: `${w}%`, background: color }} />
      </div>
      <div className="num" style={{ width: 64, textAlign: "right", fontWeight: 700, fontSize: 13 }}>
        {right ?? fmtN(value)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ graphiques --- */

export function Spark({ values, color = "#E82050", height = 40 }: { values: number[]; color?: string; height?: number }) {
  const w = 160;
  const max = Math.max(1, ...values);
  const step = w / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, height - 4 - (v / max) * (height - 8)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true" style={{ marginTop: 6 }}>
      <path d={`${line} L${w} ${height} L0 ${height} Z`} fill={color} opacity={0.12} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Un graphique se dessine à la largeur réelle de sa carte : sinon il flotte au
 * milieu sur ordinateur et ses dates deviennent illisibles sur téléphone.
 */
function useWidth() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(700);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [box, width] as const;
}

export function LineChart({
  series,
  labels,
  height = 220,
  yFormat = fmtCompact,
  area = true,
}: {
  series: { values: number[]; color: string; dashed?: boolean; name: string }[];
  labels: string[];
  height?: number;
  yFormat?: (n: number) => string;
  area?: boolean;
}) {
  const [box, W] = useWidth();
  const H = height;
  const pad = { l: 44, r: 20, t: 10, b: 24 };
  const n = Math.max(2, ...series.map((s) => s.values.length));
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / (n - 1);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const last = labels.length - 1;
  const every = Math.max(
    1,
    Math.ceil(labels.length / Math.min(7, Math.max(2, Math.floor(W / 80)))),
  );
  return (
    <div ref={box}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        style={{ display: "block" }}
        role="img"
        aria-label={series.map((s) => s.name).join(", ")}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#F1ECE8" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#8A807B">
              {yFormat(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i === last || (i % every === 0 && x(last) - x(i) > 56) ? (
            <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#8A807B">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s, si) => {
          const d = s.values
            .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
            .join(" ");
          return (
            <g key={si}>
              {area && !s.dashed ? (
                <path
                  d={`${d} L${x(s.values.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`}
                  fill={s.color}
                  opacity={0.1}
                />
              ) : null}
              <path
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth={s.dashed ? 1.5 : 2.2}
                strokeDasharray={s.dashed ? "4 4" : undefined}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Bars({
  values,
  labels,
  height = 200,
  color = "#E82050",
  yFormat = fmtCompact,
}: {
  values: number[];
  labels: string[];
  height?: number;
  color?: string;
  yFormat?: (n: number) => string;
}) {
  const [box, W] = useWidth();
  const H = height;
  const pad = { l: 44, r: 8, t: 10, b: 24 };
  const max = Math.max(1, ...values);
  const bw = (W - pad.l - pad.r) / Math.max(1, values.length);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const every = Math.max(1, Math.ceil(labels.length / Math.min(8, Math.max(2, Math.floor(W / 48)))));
  return (
    <div ref={box}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: "block" }} role="img" aria-label="Histogramme">
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t * max)} y2={y(t * max)} stroke="#F1ECE8" />
          <text x={pad.l - 6} y={y(t * max) + 4} textAnchor="end" fontSize="10" fill="#8A807B">
            {yFormat(t * max)}
          </text>
        </g>
      ))}
      {values.map((v, i) => (
        <g key={i}>
          <rect x={pad.l + i * bw + bw * 0.18} y={y(v)} width={bw * 0.64} height={Math.max(0, y(0) - y(v))} rx={4} fill={color} />
          {i % every === 0 ? (
            <text x={pad.l + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#8A807B">
              {labels[i]}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
    </div>
  );
}

export function Donut({
  parts,
  center,
  sub,
  size = 150,
}: {
  parts: { label: string; value: number; color: string }[];
  center: ReactNode;
  sub?: ReactNode;
  size?: number;
}) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 15.9155;
  let acc = 0;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 42 42" width={size} height={size} aria-hidden="true">
        <circle cx="21" cy="21" r={r} fill="none" stroke="#F1ECE8" strokeWidth="6" />
        {total > 0
          ? parts.map((p) => {
              const pct = (p.value / total) * 100;
              const el = (
                <circle
                  key={p.label}
                  cx="21"
                  cy="21"
                  r={r}
                  fill="none"
                  stroke={p.color}
                  strokeWidth="6"
                  strokeDasharray={`${pct} ${100 - pct}`}
                  strokeDashoffset={25 - acc}
                />
              );
              acc += pct;
              return el;
            })
          : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-.02em" }}>{center}</div>
          {sub ? <div className="mut" style={{ fontSize: 11 }}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );
}

/** Grille jours × créneaux, du plus clair au plus foncé. */
export function Heatmap({ rows, cols, values }: { rows: string[]; cols: string[]; values: number[][] }) {
  const max = Math.max(1, ...values.flat());
  const shade = (v: number) => {
    if (v <= 0) return "#FBEFF2";
    const t = v / max;
    return t > 0.75 ? "#E82050" : t > 0.5 ? "#EE5378" : t > 0.25 ? "#F38AA4" : "#F7BCCB";
  };
  return (
    <div style={{ display: "grid", gridTemplateColumns: `40px repeat(${cols.length}, 1fr)`, gap: 4, fontSize: 11 }}>
      <span />
      {cols.map((c) => (
        <span key={c} className="mut" style={{ textAlign: "center" }}>
          {c}
        </span>
      ))}
      {rows.map((r, ri) => (
        <div key={r} style={{ display: "contents" }}>
          <span className="mut" style={{ alignSelf: "center" }}>
            {r}
          </span>
          {cols.map((c, ci) => (
            <span
              key={c}
              title={`${r} ${c} : ${values[ri]?.[ci] ?? 0}`}
              style={{ height: 18, borderRadius: 4, background: shade(values[ri]?.[ci] ?? 0) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ utilitaires --- */

/** Télécharge un CSV (séparateur « ; », lisible par Excel en français). */
export function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const s = v == null ? "" : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(esc).join(";")).join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const fmtDate = (d: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("fr-FR", opts) : "—";

/** Pagination simple, 10 à 25 lignes par page. */
export function Pager({ page, pages, total, from, to, onPage }: { page: number; pages: number; total: number; from: number; to: number; onPage: (p: number) => void }) {
  if (total === 0) return null;
  return (
    <div className="row" style={{ marginTop: 14 }}>
      <span className="mut" style={{ fontSize: 13 }}>
        {from} à {to} sur {fmtN(total)}
      </span>
      <span style={{ flex: 1 }} />
      <button type="button" className="bt sm" disabled={page <= 0} onClick={() => onPage(page - 1)}>
        Précédent
      </button>
      <button type="button" className="bt sm" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>
        Suivant
      </button>
    </div>
  );
}
