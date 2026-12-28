import theme from "@/components/invitation-templates/v2/renewed/themes/papier-kraft";
import { Doors, Draw, Fade, Flip, HALF, Move, Text, u, wide, type OpeningScene } from "../kit";

/** Papier Kraft : le colis est ficelé. La ficelle tombe, le papier se déplie. */
const Twine = ({ d }: { d: string }) => (
  <>
    <path d={d} fill="none" stroke="#7B5530" strokeWidth="7" />
    <path d={d} fill="none" stroke="#F8EBD2" strokeWidth="4.4" strokeDasharray="7 2.4" />
  </>
);

const scene: OpeningScene = {
  look: theme.look,
  ms: 1750,
  scene: (o) => (
    <>
      <Doors d={0.35} t={1.2} turn={112}>
        {(s) => (
          <Draw>
            <defs>
              <pattern id={`${o.id}-k${s}`} width="46" height="38" patternUnits="userSpaceOnUse">
                <rect width="46" height="38" fill="#C89F6C" />
                <path
                  d="M4 8h9M26 4h6M14 22h13M36 28h7M2 32h6"
                  stroke="#8D6438"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity=".34"
                />
              </pattern>
              <linearGradient id={`${o.id}-f${s}`}>
                <stop offset="0" stopColor="#6B441C" stopOpacity="0" />
                <stop offset="1" stopColor="#6B441C" stopOpacity=".34" />
              </linearGradient>
            </defs>
            <Flip s={s}>
              <path d={HALF} fill={`url(#${o.id}-k${s})`} />
              <path d="M120 -20H195V864H120Z" fill={`url(#${o.id}-f${s})`} />
              <path
                d="M-1400 100H195M-1400 748H195"
                stroke="#8D6438"
                strokeWidth="1.6"
                opacity=".5"
              />
              <path d="M193 -20H195V864H193Z" fill="#8D6438" />
            </Flip>
          </Draw>
        )}
      </Doors>
      <Move to={`translateY(${u(1000)})`} t={0.8} d={0.12} e="cubic-bezier(.6,-.1,.9,.6)">
        <Draw free>
          <Twine d={wide(690, 0).replace("Z", "")} />
        </Draw>
      </Move>
      <Move to={`translateY(${u(1000)}) rotate(8deg)`} t={0.85} e="cubic-bezier(.6,-.1,.9,.6)">
        <Draw free>
          <Twine d="M195 -40V900" />
          {/* Le nœud. */}
          <Twine d="M195 690C150 640 108 656 122 690S176 706 195 690C240 640 282 656 268 690S214 706 195 690M195 690C184 730 160 744 150 772M195 690C206 734 226 742 244 766" />
          <circle cx="195" cy="690" r="10" fill="#F8EBD2" stroke="#7B5530" strokeWidth="2" />
        </Draw>
      </Move>
      <Move
        fade
        fadeT={0.35}
        fadeD={0.1}
        t={0.7}
        to={`translateY(${u(-40)}) rotate(-6deg)`}
        from="rotate(-1.6deg)"
      >
        <div
          style={{
            position: "absolute",
            left: u(28),
            top: u(178),
            width: u(334),
            height: u(430),
            background: "#FFFAF0",
            boxShadow: `0 ${u(12)} ${u(22)} ${u(-8)} rgba(44,29,17,.55)`,
          }}
        />
        <Draw>
          <path d="M40 190H350V596H40Z" fill="none" stroke={o.p.acc} strokeWidth="2.4" />
          <path d="M46 196H344V590H46Z" fill="none" stroke={o.p.acc} strokeWidth=".9" />
        </Draw>
        <Text
          o={o}
          x={56}
          w={278}
          y={190}
          h={406}
          middle
          fit={{ w: 270, max: 56, r: 0.62 }}
          color="#2C1D11"
          accent={o.p.eb}
          names={{ "--nl": 1.12, letterSpacing: "-.03em" } as React.CSSProperties}
        />
      </Move>
    </>
  ),
};
export default scene;
