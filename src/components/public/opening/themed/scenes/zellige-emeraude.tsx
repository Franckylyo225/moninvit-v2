import theme, {
  EMERALD,
  khatim,
  Tiles,
} from "@/components/invitation-templates/v2/renewed/themes/zellige-emeraude";
import { Draw, Iris, Text, wide, type OpeningScene } from "../kit";

/** Zellige Émeraude : la plus grande étoile du mur se retire, et l'on passe au travers. */
const [CX, CY, R] = [195, 422, 212];

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const own = o.p.acc === EMERALD ? "#D9B16B" : o.p.acc;
    return (
      <Iris
        c={[CX, CY]}
        plugTo="rotate(45deg) scale(.7)"
        wall={
          <Draw>
            <defs>
              <pattern
                id={`${o.id}-t`}
                width="96"
                height="96"
                patternUnits="userSpaceOnUse"
                patternTransform="translate(0 3) scale(.8125)"
              >
                <Tiles c={["#F1E8D3", own, "#3C8C78", EMERALD]} />
              </pattern>
            </defs>
            <path
              d={`${wide(-20, 884)}${khatim(CX, CY, R)}`}
              fillRule="evenodd"
              fill={`url(#${o.id}-t)`}
            />
            <path d={khatim(CX, CY, R + 5)} fill="none" stroke={EMERALD} strokeWidth="22" />
            <path d={khatim(CX, CY, R + 5)} fill="none" stroke={own} strokeWidth="7" />
          </Draw>
        }
        plug={
          <>
            <Draw>
              <path d={khatim(CX, CY, R - 3)} fill="#F6EFDF" />
              <path d={khatim(CX, CY, R - 14)} fill="none" stroke={own} strokeWidth="2" />
            </Draw>
            <Text
              o={o}
              x={65}
              w={260}
              y={262}
              h={320}
              middle
              soft
              fit={{ w: 246, max: 54, r: 0.47 }}
              color={o.p.ink}
              accent={o.p.eb}
              gap={2}
              cueStyle={{ marginTop: "calc(var(--u) * 8)" }}
              names={{ "--nl": 1.04 } as React.CSSProperties}
            />
          </>
        }
      />
    );
  },
};
export default scene;
