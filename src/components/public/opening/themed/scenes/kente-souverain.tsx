import theme, {
  threads,
} from "@/components/invitation-templates/v2/renewed/themes/kente-souverain";
import { polar, range, wedge } from "@/components/invitation-templates/v2/renewed/art";
import { KentePattern } from "@/components/invitation-templates/v2/renewed/kente";
import { Draw, Fade, Move, Text, Veil, type OpeningScene } from "../kit";

/** Kente Souverain : le parasol royal, vu d'en haut, tourne et s'élève. */
const GREEN = "#0F5132";
const [CX, CY] = [195, 422];
const N = 12;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const gold = o.p.acc === GREEN ? "#D4A017" : o.p.acc;
    const step = 360 / N;
    return (
      <>
        <Veil bg="#0A3D25" d={0.45} t={0.5} />
        <Move
          origin={`calc(var(--u) * ${CX}) calc(var(--u) * ${CY})`}
          to="rotate(80deg) scale(.42) translateY(calc(var(--u) * -2300))"
          t={1.5}
          d={0.15}
          e="cubic-bezier(.62,0,.6,.9)"
          fade
          fadeT={0.3}
          fadeD={1.2}
        >
          <Draw free>
            <defs>
              <KentePattern id={`${o.id}-k`} c={threads(gold)} scale={0.95} />
            </defs>
            <g transform={`rotate(15 ${CX} ${CY})`}>
              {range(N).map((i) => (
                <path
                  key={i}
                  d={wedge(CX, CY, 0, 382, i * step, (i + 1) * step)}
                  fill={i % 2 ? gold : GREEN}
                />
              ))}
              {[0, 180].map((a) => (
                <path key={a} d={wedge(CX, CY, 216, 292, a, a + 180)} fill={`url(#${o.id}-k)`} />
              ))}
              <g fill="none" stroke={gold} strokeWidth="4">
                <circle cx={CX} cy={CY} r="292" />
                <circle cx={CX} cy={CY} r="216" />
              </g>
              <path
                d={range(N)
                  .map((i) => `M${CX} ${CY}L${polar(CX, CY, 382, i * step).join(" ")}`)
                  .join("")}
                stroke="#14261B"
                strokeWidth="2.4"
              />
              {range(36).map((i) => {
                const [x, y] = polar(CX, CY, 392, i * 10);
                return <circle key={i} cx={x} cy={y} r="8" fill="#A83C25" />;
              })}
            </g>
            <circle cx={CX} cy={CY} r="181" fill="#A83C25" />
            <circle cx={CX} cy={CY} r="173" fill={gold} />
            <circle cx={CX} cy={CY} r="167" fill="#F9F4E6" />
          </Draw>
        </Move>
        <Fade t={0.3}>
          <Text
            o={o}
            x={60}
            w={270}
            y={262}
            h={320}
            middle
            soft
            fit={{ w: 256, max: 48, r: 0.62 }}
            color="#0A3D25"
            accent={o.p.eb}
            gap={8}
            cueStyle={{ marginTop: "calc(var(--u) * 14)" }}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
