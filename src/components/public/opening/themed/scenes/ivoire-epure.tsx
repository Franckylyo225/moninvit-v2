import theme from "@/components/invitation-templates/v2/renewed/themes/ivoire-epure";
import { mix } from "@/lib/link-card/color";
import { Draw, Fade, Move, Text, u, wide, type OpeningScene } from "../kit";

/** Ivoire Épuré : une grande enveloppe de vélin. Le rabat se lève, l'enveloppe glisse. */
const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const { ink } = o.p;
    const paper = "#F7F3EA";
    const shade = "#E6DDCB";
    const line = "#CFC3AB";
    return (
      <Move to={`translateY(${u(980)})`} t={1.05} d={0.55} e="cubic-bezier(.6,0,.7,.7)">
        <Draw free>
          <path d={wide(-20, 900)} fill={paper} />
          {/* L'intérieur, qu'on voit quand le rabat se lève. */}
          <path d="M-10 -20H400L195 404Z" fill={mix(ink, "#FFFFFF", 0.1)} />
          <path d="M-10 -20 195 404 400 -20" fill="none" stroke={line} strokeWidth="1.6" />
          <path d="M-10 880 195 404 400 880" fill={shade} opacity=".35" />
        </Draw>
        <div
          style={{
            position: "absolute",
            inset: 0,
            perspective: u(1300),
            perspectiveOrigin: "50% 0",
          }}
        >
          <Move to="rotateX(168deg)" origin="50% 0" t={0.85} d={0.05} e="cubic-bezier(.5,0,.4,1)">
            <Draw free>
              <path
                d="M-10 -20 184 404Q195 420 206 404L400 -20"
                fill={shade}
                stroke={line}
                strokeWidth="1.8"
              />
            </Draw>
          </Move>
        </div>
        <Fade t={0.25}>
          <Draw>
            <circle cx="195" cy="392" r="42" fill={ink} />
            <circle cx="195" cy="392" r="35" fill="none" stroke={paper} strokeWidth="1.4" />
            <text
              x="195"
              y="394"
              dominantBaseline="central"
              textAnchor="middle"
              fill={paper}
              style={{ fontFamily: "var(--disp)", fontStyle: "italic", fontSize: 27 }}
            >
              {o.initials}
            </text>
          </Draw>
        </Fade>
        <Text
          o={o}
          y={452}
          fit={{ w: 330, max: 92, r: 0.4, inlineMin: 56 }}
          amp={o.couple ? "et" : "&"}
          color={ink}
          accent={ink}
          gap={6}
          names={{ "--nl": 0.92 } as React.CSSProperties}
        />
      </Move>
    );
  },
};
export default scene;
