import theme from "@/components/invitation-templates/v2/renewed/themes/bordeaux";
import { range } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Flip, Move, Part, Text, u, wide, type OpeningScene } from "../kit";

/** Bordeaux : le rideau est tombé. Trois coups, il s'ouvre. */
const GOLD = "#DDB36A";
/** Les plis d'un pan, jamais deux de même largeur. */
const FOLDS = [0, 26, 47, 82, 104, 139, 163, 195];

const swag = (x: number, w: number, y: number, d: number) =>
  `M${x} ${y}C${x + w * 0.16} ${y + d * 1.3} ${x + w * 0.84} ${y + d * 1.3} ${x + w} ${y}`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => {
    // Un velours toujours assez sombre pour l'or et l'ivoire des textes.
    const acc = legible(o.p.acc, "#FFFFFF", 8);
    const deep = mix(acc, "#120006", 0.68);
    const mid = mix(acc, "#120006", 0.2);
    const lit = mix(acc, "#FF8F8F", 0.14);
    return (
      <>
        <Part squeeze={0.5} t={1.45}>
          {(s) => (
            <Draw>
              <defs>
                <linearGradient id={`${o.id}-f${s}`}>
                  <stop offset="0" stopColor={deep} />
                  <stop offset=".3" stopColor={mid} />
                  <stop offset=".52" stopColor={lit} />
                  <stop offset=".74" stopColor={mid} />
                  <stop offset="1" stopColor={deep} />
                </linearGradient>
                <pattern
                  id={`${o.id}-p${s}`}
                  width="195"
                  height="844"
                  patternUnits="userSpaceOnUse"
                >
                  {FOLDS.slice(1).map((x, i) => (
                    <rect
                      key={x}
                      x={FOLDS[i]}
                      width={x - FOLDS[i] + 0.6}
                      height="844"
                      fill={`url(#${o.id}-f${s})`}
                    />
                  ))}
                </pattern>
                <linearGradient id={`${o.id}-s${s}`} x2="0" y2="1">
                  <stop offset="0" stopColor="#120006" stopOpacity=".62" />
                  <stop offset=".24" stopColor="#120006" stopOpacity=".1" />
                  <stop offset=".7" stopColor="#120006" stopOpacity=".05" />
                  <stop offset="1" stopColor="#120006" stopOpacity=".5" />
                </linearGradient>
              </defs>
              <Flip s={s}>
                <path d="M-1365 0H198V844H-1365Z" fill={`url(#${o.id}-p${s})`} />
                <path d="M-1365 0H198V844H-1365Z" fill={`url(#${o.id}-s${s})`} />
                {/* Le galon et la frange du bas. */}
                <path d="M-1365 792H198V798H-1365Z" fill={GOLD} />
                <path
                  d="M-1365 818H198"
                  stroke={GOLD}
                  strokeWidth="40"
                  strokeDasharray="2.4 1.8"
                  opacity=".9"
                />
              </Flip>
            </Draw>
          )}
        </Part>
        <Fade t={0.35}>
          {/* Un halo de projecteur, pour que les prénoms se lisent sur les plis. */}
          <div
            style={{
              position: "absolute",
              left: u(-40),
              top: u(200),
              width: u(470),
              height: u(420),
              background: `radial-gradient(closest-side,${mix(acc, "#1A0008", 0.62)} 40%,transparent)`,
              opacity: 0.86,
            }}
          />
          <Text
            o={o}
            y={210}
            h={400}
            middle
            fit={{ w: 320, max: 74, r: 0.52 }}
            color="#FFF1DC"
            accent={GOLD}
            cue={GOLD}
          />
        </Fade>
        <Move to={`translateY(${u(-240)})`} t={1.1} d={0.35}>
          <Draw>
            <path d={wide(-300, 366)} fill={mix(acc, "#120006", 0.3)} />
            <g>
              {range(23).map((i) => {
                const x = (i - 10) * 130;
                return (
                  <g key={i}>
                    <path
                      d={swag(x, 130, 72, 58)}
                      fill="none"
                      stroke={GOLD}
                      strokeWidth="15"
                      strokeDasharray="2.4 1.8"
                      transform="translate(0 6)"
                    />
                    <path d={`${swag(x, 130, 68, 58)}V60H${x}Z`} fill={deep} />
                    {[46, 31, 15].map((d, k) => (
                      <path
                        key={d}
                        d={swag(x + 4 + k * 3, 122 - k * 6, 64, d)}
                        fill="none"
                        stroke={k === 1 ? lit : mid}
                        strokeWidth={k === 1 ? 5 : 10}
                      />
                    ))}
                    <path d={swag(x, 130, 68, 58)} fill="none" stroke={GOLD} strokeWidth="2.8" />
                  </g>
                );
              })}
            </g>
            <path d={wide(62, 8)} fill={GOLD} />
          </Draw>
        </Move>
      </>
    );
  },
};
export default scene;
