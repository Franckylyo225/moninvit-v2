/**
 * Aperçus animés des affichages du dress code et du thème du mariage, faits
 * avec les couleurs et les photos de l'organisateur quand il en a.
 */

const SAMPLE_COLORS = ["#6B2338", "#C6A15B", "#F8F5F0", "#263B3A"];

function Dot({ c, size = 14, delay = 0 }: { c: string; size?: number; delay?: number }) {
  return (
    <span
      className="mi-st-anim block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: c,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)",
        animation: `mi-dc-in 3.2s ease-out ${delay}s infinite alternate`,
      }}
    />
  );
}

function Line({ w, o = 0.18 }: { w: string; o?: number }) {
  return <span className="block h-1 rounded-full bg-v3-ink" style={{ width: w, opacity: o }} />;
}

export function DressPalettePreview({ colors }: { colors: string[] }) {
  const cs = (colors.length ? colors : SAMPLE_COLORS).slice(0, 5);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-3">
      <span className="block h-1.5 w-12 rounded-full bg-v3-ink/45" />
      <span className="flex w-full flex-col items-center gap-1">
        <Line w="70%" />
        <Line w="52%" />
      </span>
      <span className="mt-1 flex gap-1.5">
        {cs.map((c, i) => (
          <Dot key={i} c={c} size={16} delay={i * 0.15} />
        ))}
      </span>
    </div>
  );
}

export function DressBoardPreview({ colors, images }: { colors: string[]; images: string[] }) {
  const cs = (colors.length ? colors : SAMPLE_COLORS).slice(0, 4);
  const tile = (src: string | undefined, h: number) => (
    <span
      className="block w-full rounded-[5px] bg-v3-ink/20 bg-cover bg-center"
      style={{ height: h, ...(src ? { backgroundImage: `url(${src})` } : {}) }}
    />
  );
  return (
    <div className="absolute inset-0 flex flex-col items-center px-4 pt-3">
      <span className="flex gap-1">
        {cs.map((c, i) => (
          <Dot key={i} c={c} size={10} delay={i * 0.15} />
        ))}
      </span>
      <span className="mt-2 grid w-full max-w-[96px] grid-cols-2 gap-1">
        <span className="flex flex-col gap-1">
          {tile(images[0], 38)}
          {tile(images[2], 30)}
        </span>
        <span className="flex flex-col gap-1 pt-3">
          {tile(images[1], 32)}
          {tile(images[3], 36)}
        </span>
      </span>
    </div>
  );
}

export function ThemeCardPreview({ accent }: { accent: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center px-3">
      <span className="flex w-full max-w-[118px] flex-col items-center rounded-[8px] border border-v3-ink/10 bg-white px-2 pt-1 pb-2.5">
        <span className="font-serif text-[26px] leading-[.9]" style={{ color: accent }}>
          “
        </span>
        <span className="block h-1.5 w-3/4 rounded-full bg-v3-ink/50" />
        <span className="mt-1.5 flex w-full flex-col items-center gap-1">
          <Line w="90%" />
          <Line w="70%" />
        </span>
        <span className="mt-2 block h-1 w-8 rounded-full" style={{ background: accent }} />
      </span>
    </div>
  );
}

export function ThemeBandPreview({ accent, on }: { accent: string; on: string }) {
  return (
    <div className="absolute inset-0 flex items-center">
      <span
        className="flex w-full flex-col items-center px-4 py-4"
        style={{ background: accent, color: on }}
      >
        <span className="block h-1 w-10 rounded-full bg-current opacity-60" />
        <span className="my-2 block h-px w-5 bg-current opacity-50" />
        <span className="block h-2 w-3/4 rounded-full bg-current opacity-90" />
        <span className="mt-1 block h-2 w-1/2 rounded-full bg-current opacity-90" />
        <span className="mt-2 flex w-full flex-col items-center gap-1">
          <span className="block h-1 w-4/5 rounded-full bg-current opacity-50" />
          <span className="block h-1 w-3/5 rounded-full bg-current opacity-50" />
        </span>
      </span>
    </div>
  );
}
