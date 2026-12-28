import theme from "@/components/invitation-templates/v2/renewed/themes/cadre-verre";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, u, Veil, type OpeningScene } from "../kit";

/** Cadre Verre : une plaque embuée devant la photo. La buée s'efface, la plaque se dévisse. */
const SMOKE = "#14181B";
const [X, Y, W, H] = [22, 100, 346, 640];

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const brass = o.p.acc === "#7A5A2C" ? "#D2B27A" : legible(o.p.acc, SMOKE, 4.6);
    const screws: Array<[number, number]> = [
      [X + 15, Y + 15],
      [X + W - 33, Y + 15],
      [X + 15, Y + H - 33],
      [X + W - 33, Y + H - 33],
    ];
    return (
      <>
        <Veil bg={`linear-gradient(170deg,#59666F,${SMOKE} 70%)`} d={0.15} t={0.7} />
        {/* La photo, brouillée par la buée. */}
        {o.photo ? (
          <Move fade fadeD={0.15} fadeT={0.75} to="scale(1.04)">
            <img
              src={o.photo}
              alt=""
              style={{
                position: "absolute",
                left: "calc(var(--side) * -1 + var(--u) * 195)",
                top: u(-30),
                width: "calc(var(--side) * 2)",
                maxWidth: "none",
                height: u(904),
                objectFit: "cover",
                objectPosition: "50% 24%",
                filter: `blur(${u(15)}) brightness(.62) saturate(.85)`,
              }}
            />
          </Move>
        ) : null}
        <div style={{ position: "absolute", inset: 0, perspective: u(1200) }}>
          <Move
            at={[X, Y, W, H]}
            origin="50% 100%"
            to={`translateY(${u(40)}) rotateX(-62deg)`}
            t={1}
            d={0.4}
            e="cubic-bezier(.6,0,.9,.5)"
            fade
            fadeT={0.35}
            fadeD={0.95}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                borderRadius: u(28),
                background:
                  "linear-gradient(160deg,rgba(255,255,255,.26),rgba(228,236,240,.12) 45%,rgba(20,24,27,.34))",
                boxShadow: `0 0 0 ${u(1.4)} rgba(255,255,255,.7),0 0 0 ${u(4)} rgba(255,255,255,.14),inset 0 0 ${u(34)} rgba(255,255,255,.2),0 ${u(24)} ${u(50)} rgba(0,0,0,.4)`,
              }}
            >
              <Draw w={W} h={H}>
                <path d="M-40 260 190 0H262L-40 342Z" fill="#FFF" opacity=".12" />
                <path d="M-40 380 296 0H310L-40 396Z" fill="#FFF" opacity=".16" />
              </Draw>
            </div>
            <Fade t={0.3} d={0.05}>
              <Text
                o={o}
                x={26}
                y={0}
                w={W - 52}
                h={H}
                middle
                fit={{ w: 286, max: 82, r: 0.47 }}
                color="#FFFFFF"
                accent="#FFFFFF"
                names={{ "--nl": 0.94 } as React.CSSProperties}
                style={{ textShadow: "0 1px 10px rgba(10,13,15,.45)" }}
              />
            </Fade>
          </Move>
        </div>
        {screws.map(([x, y], i) => (
          <Fade key={i} t={0.35} d={i * 0.06}>
            <Move
              at={[x, y, 18, 18]}
              to="rotate(200deg) scale(1.5)"
              t={0.5}
              d={i * 0.06}
              style={{
                borderRadius: "50%",
                background: `linear-gradient(135deg,transparent 45%,rgba(40,26,8,.75) 45% 55%,transparent 55%),radial-gradient(circle at 34% 30%,${mix(brass, "#FFFFFF", 0.75)},${brass} 45%,${mix(brass, "#20140A", 0.6)})`,
                boxShadow: `0 ${u(2)} ${u(5)} rgba(0,0,0,.45)`,
              }}
            />
          </Fade>
        ))}
      </>
    );
  },
};
export default scene;
