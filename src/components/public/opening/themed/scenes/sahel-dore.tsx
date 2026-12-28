import theme from "@/components/invitation-templates/v2/renewed/themes/sahel-dore";
import { f, range, seeded } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Gate, Text, wide, type OpeningScene } from "../kit";

/** Sahel Doré : la porte de bois cloutée d'une maison de banco. */
const HOLE = "M78 864 84 462C84 444 92 436 108 436H282C298 436 306 444 306 462L312 864Z";
const rnd = seeded(23);
const HAND = range(60)
  .map(
    () =>
      `M${f(rnd() * 384)} ${f(150 + rnd() * 660)}q${f(5 + rnd() * 8)} -3 ${f(12 + rnd() * 12)} 0`,
  )
  .join("");
/** Le haut du mur : des pinacles arrondis, à perte de vue. */
const CREST = `M-1400 170${range(41)
  .map((i) => {
    const x = -1400 + i * 78;
    return `C${x + 16} 168 ${x + 22} ${i % 2 ? 96 : 74} ${x + 39} ${i % 2 ? 96 : 74}S${x + 62} 168 ${x + 78} 170`;
  })
  .join("")}V864H-1400Z`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1800,
  scene: (o) => {
    const { acc } = o.p;
    const wall = mix(acc, "#EDB878", 0.62);
    const lit = mix(wall, "#FFE9BE", 0.42);
    const shade = mix(acc, "#4A2408", 0.34);
    const wood = mix(acc, "#2C1204", 0.62);
    const plank = mix(acc, "#2C1204", 0.42);
    const iron = mix(acc, "#F6D08A", 0.62);
    return (
      <Gate
        hole={[74, 430, 242, 434]}
        eye={[195, 620]}
        leaf={() => (
          <>
            <rect width="121" height="470" fill={wood} />
            <path d="M12 0H38V470H12ZM42 0H76V470H42ZM80 0H118V470H80Z" fill={plank} />
            {[66, 190, 314].map((y) => (
              <g key={y}>
                <path d={`M8 ${y - 15}H121V${y + 15}H8Z`} fill={wood} />
                {range(5).map((i) => (
                  <path key={i} d={`M${20 + i * 22} ${y - 9}l9 9-9 9-9-9Z`} fill={iron} />
                ))}
              </g>
            ))}
            {[128, 252].flatMap((y) =>
              range(4).map((i) => (
                <circle key={`${y}${i}`} cx={25 + i * 25} cy={y} r="5" fill={iron} />
              )),
            )}
            <circle cx="104" cy="252" r="13" fill="none" stroke={iron} strokeWidth="4.6" />
          </>
        )}
        back={
          <Draw>
            <defs>
              <linearGradient id={`${o.id}-s`} x2="0" y2="1">
                <stop offset="0" stopColor="#FBE2AC" />
                <stop offset="1" stopColor="#F0A95E" />
              </linearGradient>
            </defs>
            <path d={wide(-20, 230)} fill={`url(#${o.id}-s)`} />
            <circle cx="304" cy="64" r="46" fill="#FFF3D2" />
            <path d={`${CREST}${HOLE}`} fillRule="evenodd" fill={wall} />
            <path d={HAND} fill="none" stroke={shade} strokeWidth="1.5" opacity=".18" />
            {range(23).map((i) => {
              const x = -1355 + i * 130;
              return (
                <g key={i}>
                  <rect
                    x={x - 8}
                    y="203"
                    width="9"
                    height="19"
                    rx="3.5"
                    fill={shade}
                    opacity=".28"
                  />
                  <rect x={x - 4.5} y="196" width="9" height="14" rx="3" fill={shade} />
                </g>
              );
            })}
            <path d={HOLE} fill="none" stroke={shade} strokeWidth="12" />
            <path
              d="M60 864 66 460C66 432 80 418 106 418H284C310 418 324 432 324 460L330 864"
              fill="none"
              stroke={lit}
              strokeWidth="14"
            />
          </Draw>
        }
      >
        <Fade t={0.35} d={0.35}>
          <Text
            o={o}
            y={236}
            to={408}
            x={30}
            w={330}
            fit={{ w: 320, max: 58, r: 0.5, inlineMin: 32 }}
            color={o.p.ink}
            accent={o.p.ink}
            gap={6}
            cueStyle={{ marginTop: "calc(var(--u) * 10)" }}
          />
        </Fade>
      </Gate>
    );
  },
};
export default scene;
