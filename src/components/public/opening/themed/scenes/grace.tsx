import theme from "@/components/invitation-templates/v2/renewed/themes/grace";
import { mix } from "@/lib/link-card/color";
import { box, Draw, Fade, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Grâce : l'écrin de laque est fermé ; son fermoir saute et le couvercle se lève. */
const LACQUER = "#12100E";
const [X, Y, W, H] = [16, 104, 358, 604];

const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const gold = o.p.bmu;
    const pale = mix(gold, "#FFFFFF", 0.5);
    const deep = mix(gold, "#2A1C04", 0.4);
    const metal = `linear-gradient(180deg,${pale},${gold} 40%,${deep})`;
    return (
      <>
        <Veil bg="radial-gradient(120% 70% at 50% 40%,#2A241D,#0B0908 70%)" d={0.5} t={0.6} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            perspective: u(1500),
            perspectiveOrigin: "50% 30%",
          }}
        >
          {/* Le corps de l'écrin, qui dépasse sous le couvercle. */}
          <Move
            at={[X + 3, Y + 20, W - 6, H + 4]}
            fade
            fadeD={0.5}
            fadeT={0.5}
            to="scale(1.06)"
            d={0.4}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: u(24),
                background: "linear-gradient(180deg,#0E0C0A 94%,#2E2821 96.5%,#090807)",
                boxShadow: `0 ${u(26)} ${u(44)} rgba(0,0,0,.75)`,
              }}
            />
          </Move>
          <Move
            at={[X, Y, W, H]}
            origin="50% 0"
            to="rotateX(104deg)"
            t={1.25}
            d={0.22}
            fade
            fadeD={1.05}
            fadeT={0.3}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                borderRadius: u(24),
                background: `linear-gradient(116deg,#2B2620 0%,#15120F 24%,#100E0C 40%,#3B342B 40.4%,#221E19 50%,#13110E 50.4%,${LACQUER} 78%,#231F1A)`,
                boxShadow: `inset 0 ${u(1.5)} 0 rgba(255,255,255,.28),inset 0 ${u(-2)} ${u(5)} #000`,
              }}
            />
            <Draw w={W} h={H}>
              <g fill="none" stroke={gold}>
                <rect x="15" y="15" width={W - 30} height={H - 30} rx="13" strokeWidth="1.8" />
                <rect
                  x="21"
                  y="21"
                  width={W - 42}
                  height={H - 42}
                  rx="8"
                  strokeWidth=".9"
                  opacity=".7"
                />
              </g>
            </Draw>
            <Text
              o={o}
              x={30}
              y={0}
              w={W - 60}
              h={H - 40}
              middle
              fit={{ w: 280, max: 76, r: 0.48 }}
              color="#F6EFE1"
              accent={gold}
              cue={gold}
              cueStyle={{ position: "absolute", bottom: u(24) }}
              names={
                {
                  fontStyle: "italic",
                  fontVariationSettings: '"opsz" 14',
                  "--nl": 1.06,
                  color: gold,
                } as React.CSSProperties
              }
            />
          </Move>
        </div>
        {/* Le fermoir. */}
        <Fade t={0.3} to={`translateY(${u(26)})`}>
          <div style={{ ...box(163, Y + H - 34, 64, 66) }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: `${u(8)} ${u(8)} ${u(22)} ${u(22)}`,
                background: metal,
                boxShadow: `0 ${u(4)} ${u(10)} rgba(0,0,0,.6),inset 0 0 0 ${u(1.2)} ${pale}`,
              }}
            />
            <div
              style={{
                ...box(21, 26, 22, 22),
                borderRadius: "50%",
                background: `radial-gradient(circle at 35% 30%,${pale},${gold} 45%,${deep})`,
                boxShadow: `0 0 0 ${u(1.5)} ${deep}`,
              }}
            />
          </div>
        </Fade>
      </>
    );
  },
};
export default scene;
