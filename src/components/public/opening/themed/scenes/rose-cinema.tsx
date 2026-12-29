import theme from "@/components/invitation-templates/v2/renewed/themes/rose-cinema";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, wide, type OpeningScene } from "../kit";

/** Rose Cinéma : la salle est noire, un trait de lumière s'étire, l'écran s'ouvre. */
const CUT = 422;
const SLOW = "cubic-bezier(.7,0,.16,1)";

const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => {
    const { bg, acc, eb, ink } = o.p;
    const half = (s: "t" | "b") => (
      <Draw free>
        <defs>
          <radialGradient
            id={`${o.id}-${s}`}
            gradientUnits="userSpaceOnUse"
            cx="195"
            cy={CUT}
            r="430"
          >
            <stop offset="0" stopColor={mix(bg, acc, 0.26)} />
            <stop offset=".55" stopColor={mix(bg, acc, 0.08)} />
            <stop offset="1" stopColor={bg} />
          </radialGradient>
        </defs>
        <path
          d={s === "t" ? wide(-500, 500 + CUT + 0.5) : wide(CUT - 0.5, 920)}
          fill={`url(#${o.id}-${s})`}
        />
      </Draw>
    );
    return (
      <>
        <Move to="translateY(-110%)" t={1.05} d={0.6} e={SLOW}>
          {half("t")}
        </Move>
        <Move to="translateY(110%)" t={1.05} d={0.6} e={SLOW}>
          {half("b")}
        </Move>
        {/* Le trait de lumière : court sous les prénoms, puis d'un bord à l'autre. */}
        <Move
          from="scaleX(.12)"
          to="scaleX(6)"
          t={0.75}
          e={SLOW}
          fade
          fadeT={0.3}
          fadeD={0.75}
          at={[0, CUT - 1, 390, 2]}
          style={{ background: eb }}
        />
        <Fade t={0.3}>
          <Text
            o={{ ...o, date: "" }}
            y={150}
            h={CUT - 150 - 34}
            fit={{ w: 336, max: 72, r: 0.53 }}
            tie
            color={ink}
            accent={eb}
            cue={false}
            style={{ justifyContent: "flex-end" }}
            names={{ marginBottom: 0, fontVariationSettings: '"opsz" 20' }}
          />
          <Text
            o={{ ...o, hello: "", a: "", b: "" }}
            y={CUT + 34}
            fit={{ w: 336, max: 72 }}
            color={ink}
            cue={eb}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
