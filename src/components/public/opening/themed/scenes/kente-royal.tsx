import theme, { threads } from "@/components/invitation-templates/v2/renewed/themes/kente-royal";
import { fringe, KentePattern } from "@/components/invitation-templates/v2/renewed/kente";
import { legible } from "@/lib/link-card/color";
import { Draw, Fade, Flip, Part, Text, u, type OpeningScene } from "../kit";

/** Kente Royal : deux étoles de cérémonie, jointes devant la page, que l'on écarte. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1700,
  scene: (o) => {
    const own = o.p.acc === "#E2AE3A";
    const gold = own ? "#E2AE3A" : legible(o.p.acc, o.p.bg, 6);
    const red = own ? "#A32B45" : o.p.acc;
    return (
      <>
        <Part d={0.2} t={1.3} tilt={4}>
          {(s) => (
            <Draw>
              <defs>
                <KentePattern id={`${o.id}-k${s}`} c={threads(red)} scale={1.5234} />
              </defs>
              <Flip s={s}>
                <path d="M-1400 -20H195V784H-1400Z" fill={`url(#${o.id}-k${s})`} />
                <path
                  d="M48.7 -20V784M97.5 -20V784M146.2 -20V784"
                  stroke="#1A0D14"
                  strokeWidth="3"
                />
                <path d="M191.5 -20H195V784H191.5Z" fill="#1A0D14" />
                <path d="M-1400 780H195V792H-1400Z" fill="#E2AE3A" />
                <path
                  d={fringe(-1400, 790, 1592, 60)}
                  stroke="#E2AE3A"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </Flip>
            </Draw>
          )}
        </Part>
        <Fade t={0.35}>
          <div
            style={{
              position: "absolute",
              left: "calc(var(--side) * -1 + var(--u) * 195)",
              right: "calc(var(--side) * -1 + var(--u) * 195)",
              top: u(236),
              height: u(372),
              background: o.p.bg,
              borderTop: `${u(5)} solid #E2AE3A`,
              borderBottom: `${u(5)} solid #E2AE3A`,
              boxShadow: `0 ${u(6)} ${u(24)} rgba(0,0,0,.5)`,
            }}
          />
          <Text
            o={o}
            y={236}
            h={372}
            middle
            fit={{ w: 330, max: 58, r: 0.6, caps: true }}
            color={o.p.ink}
            accent={gold}
            cue={gold}
          />
        </Fade>
      </>
    );
  },
};
export default scene;
