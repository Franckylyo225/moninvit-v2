import theme from "@/components/invitation-templates/v2/renewed/themes/orientale";
import {
  BractSymbol,
  f,
  leaf,
  polar,
  range,
  seeded,
  star,
  Use,
} from "@/components/invitation-templates/v2/renewed/art";
import { isDark, mix } from "@/lib/link-card/color";
import { Draw, Fade, Gate, Text, wide, type OpeningScene } from "../kit";

/** Orientale : la porte du riad, ses clous de laiton et son heurtoir. */
/** L'arc du thème (cadre de 340 × 446), posé sur la porte. */
const ARCH =
  "V178C-6 166 -4 128 12 108C38 74 82 62 124 40C144 29 158 14 170 0C182 14 196 29 216 40C258 62 302 74 328 108C344 128 346 166 328 178V500H12Z";
const [KX, KY, OX, OY] = [0.86, 1.02, 49, 352];
const arc = (grow: number) => (
  <path
    d={`M12 500${ARCH}`}
    transform={`translate(${f(OX - grow * 0.5)} ${f(OY - grow * 0.9)}) scale(${f(KX * 1000 + (grow / 340) * 1000) / 1000} ${f(KY * 1000 + (grow / 400) * 1000) / 1000})`}
  />
);
const DOOR: [number, number, number, number] = [55, 350, 280, 520];

const rnd = seeded(17);
const FLOWERS = range(17).map((i) => ({
  x: f(386 - (i % 3) * 15 + rnd() * 14),
  y: f(300 + i * 25 + rnd() * 10),
  s: f(34 + rnd() * 16),
  r: f(rnd() * 120),
}));
const LEAVES = range(14)
  .map((i) => leaf(f(372 - (i % 2) * 12), f(312 + i * 30), 32, 15, i % 2 ? 250 : 140))
  .join("");

const scene: OpeningScene = {
  look: theme.look,
  ms: 1800,
  scene: (o) => {
    const { acc } = o.p;
    const wood = "#1F5A55";
    const brass = "#D9A94E";
    const id = o.id;
    return (
      <Gate
        hole={DOOR}
        eye={[195, 560]}
        leaf={() => (
          <>
            <rect width="140" height="520" fill={wood} />
            <path d="M46 0V520M93 0V520" stroke="#143F3B" strokeWidth="2" />
            {/* Clous en étoile, en losange, puis le heurtoir. */}
            <g fill={brass}>
              {[150, 262, 374, 486].map((y) => (
                <g key={y}>
                  {range(12).map((i) => {
                    const [cx, cy] = polar(68, y, i % 2 ? 44 : 32, i * 30);
                    return <circle key={i} cx={cx} cy={cy} r="4.2" />;
                  })}
                  <path d={star(68, y, 8, 17, 9)} />
                </g>
              ))}
              {range(21).map((i) => (
                <circle key={i} cx="128" cy={8 + i * 25} r="3.2" />
              ))}
            </g>
            <path d="M138 0H140V520H138Z" fill="#0F302D" />
            <g fill="none" stroke={brass}>
              <circle cx="112" cy="318" r="15" strokeWidth="5" />
            </g>
            <circle cx="112" cy="302" r="8" fill="#F4D58C" />
          </>
        )}
        back={
          <Draw>
            <defs>
              <linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FBF1DF" />
                <stop offset="1" stopColor="#EAD5B4" />
              </linearGradient>
              <mask
                id={`${id}-m`}
                maskUnits="userSpaceOnUse"
                x="-1400"
                y="-20"
                width="3190"
                height="900"
              >
                <path d={wide(-20, 900)} fill="#FFF" />
                <g fill="#000">{arc(0)}</g>
              </mask>
              <pattern id={`${id}-t`} width="39" height="39" patternUnits="userSpaceOnUse">
                <rect width="39" height="39" fill={wood} />
                <path d={star(19.5, 19.5, 8, 15.5, 11)} fill="#F8EFE0" />
                {[0, 39].flatMap((x) =>
                  [0, 39].map((y) => (
                    <path
                      key={`${x}${y}`}
                      d={star(x, y, 4, 9, 5)}
                      fill={mix(acc, "#FFFFFF", 0.12)}
                    />
                  )),
                )}
              </pattern>
            </defs>
            <g mask={`url(#${id}-m)`}>
              <path d={wide()} fill={`url(#${id}-w)`} />
              <path d={wide(728, 116)} fill={`url(#${id}-t)`} />
              <path d={wide(722, 7)} fill="#C9A978" />
              <g fill="#C9A978">{arc(34)}</g>
              <g fill="#F6E9D2">{arc(27)}</g>
              <g fill="#A98455">{arc(8)}</g>
            </g>
          </Draw>
        }
        front={
          <Draw>
            <defs>
              <BractSymbol
                id={`${id}-b`}
                c={[acc, mix(acc, "#FFFFFF", isDark(acc) ? 0.24 : 0.4), mix(acc, "#FF8FBE", 0.36)]}
                d={mix(acc, "#2A0418", 0.4)}
              />
            </defs>
            <path
              d="M396 270C376 380 396 520 380 720"
              fill="none"
              stroke="#7A5A3E"
              strokeWidth="4.6"
            />
            <path d={LEAVES} fill="#4E7048" />
            {FLOWERS.map((v, i) => (
              <Use key={i} id={`${id}-b`} {...v} />
            ))}
          </Draw>
        }
      >
        <Fade t={0.35} d={0.35}>
          <Text
            o={o}
            y={104}
            to={338}
            fit={{ w: 330, max: 66, r: 0.47, inlineMin: 40 }}
            color={o.p.ink}
            accent={o.p.eb}
            cue={o.p.ink}
            names={{ fontStyle: "italic" }}
            gap={10}
          />
        </Fade>
      </Gate>
    );
  },
};
export default scene;
