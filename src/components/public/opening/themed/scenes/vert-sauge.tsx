import theme, { Shutter } from "@/components/invitation-templates/v2/renewed/themes/vert-sauge";
import { Sprig } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Gate, Text, wide, type OpeningScene } from "../kit";

/** Vert Sauge : la fenêtre du Sud a ses volets clos ; on les pousse vers l'extérieur. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => {
    const { acc } = o.p;
    const shade = mix(acc, "#10160C", 0.34);
    const lit = mix(acc, "#FFFFFF", 0.3);
    return (
      <Gate
        outward
        hole={[84, 124, 222, 352]}
        leaf={() => (
          <>
            <g transform="translate(0 -96)">
              <Shutter x={0} w={111} c={acc} d={shade} l={lit} />
            </g>
            <path d="M109.4 0H111V352H109.4Z" fill={shade} />
            <circle cx="100" cy="190" r="4" fill="#E9DDBF" />
          </>
        )}
        back={
          <Draw>
            <path d={`${wide(-20, 884)}M84 124H306V476H84Z`} fillRule="evenodd" fill="#EFE6D2" />
            <path d="M-1400 -20H1790V70C300 96 90 46 -1400 90Z" fill="#F8F1E1" opacity=".7" />
            <path d="M70 110H320V488H70ZM84 124V476H306V124Z" fillRule="evenodd" fill="#FFFDF6" />
            <path d="M54 484H336V502H54Z" fill="#FFFDF6" />
            <path d="M54 502H336V509H54Z" fill="#CDBD9B" />
          </Draw>
        }
        front={
          <Draw>
            <Sprig
              x={404}
              y={48}
              len={380}
              deg={276}
              bend={-34}
              n={13}
              leafLen={56}
              leafW={17}
              spread={40}
              fill={mix(acc, "#1E2A14", 0.42)}
              stem="#6B5B3C"
              sw={3}
            />
          </Draw>
        }
      >
        <Fade t={0.35} d={0.4}>
          <Text
            o={o}
            y={530}
            fit={{ w: 340, max: 62, r: 0.5, inlineMin: 38 }}
            color={o.p.ink}
            accent={o.p.eb}
            gap={8}
            cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
          />
        </Fade>
      </Gate>
    );
  },
};
export default scene;
