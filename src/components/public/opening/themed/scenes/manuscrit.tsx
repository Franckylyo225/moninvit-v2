import theme, { BARS, PLANE } from "@/components/invitation-templates/v2/renewed/themes/manuscrit";
import { Draw, Move, Text, u, wide, type OpeningScene } from "../kit";

/** Billet d'Envol : l'avion décolle, la pochette glisse et découvre la page. */
const NAVY = "#182238";
const ROUTE = "M-20 262C70 150 180 128 262 176S352 214 410 120";

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const gold = "#E4B873";
    const acc = o.p.acc;
    return (
      <>
        <Move to={`translateY(${u(980)})`} t={1.1} d={0.5} e="cubic-bezier(.6,0,.6,.9)">
          <Draw free>
            <path d={wide(-20, 1000)} fill={NAVY} />
            {/* Un ciel de carte : parallèles et méridiens. */}
            <path
              d="M-1400 330C-400 250 790 250 1790 330M-1400 140C-400 60 790 60 1790 140M60 -20C20 120 10 240 24 400M195 -20V400M330 -20C370 120 380 240 366 400"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              opacity=".13"
            />
            <path
              d={ROUTE}
              fill="none"
              stroke={gold}
              strokeWidth="3"
              strokeDasharray="3 9"
              strokeLinecap="round"
            />
            <circle cx="66" cy="180" r="7" fill={gold} />
          </Draw>
          {/* La carte d'embarquement. */}
          <Draw>
            <path
              d="M38 282H352A14 14 0 0 1 366 296V590A15 15 0 0 0 366 620V724A14 14 0 0 1 352 738H38A14 14 0 0 1 24 724V620A15 15 0 0 0 24 590V296A14 14 0 0 1 38 282Z"
              fill="#FFFDF7"
            />
            <path d="M24 318V296A14 14 0 0 1 38 282H352A14 14 0 0 1 366 296V318Z" fill={acc} />
            <path d="M46 605H344" stroke="#9AA0AD" strokeWidth="2" strokeDasharray="6 7" />
            <g fill={NAVY}>
              {BARS.map((b) => (
                <rect key={b.x} x={55 + b.x} y="676" width={b.w} height="42" />
              ))}
            </g>
          </Draw>
          <Text
            o={{ ...o, hello: "", date: "" }}
            x={46}
            w={298}
            y={318}
            h={276}
            align="left"
            fit={{ w: 296, max: 72, r: 0.4, caps: true }}
            color={NAVY}
            accent={acc}
            cue={false}
            names={{ margin: 0, "--nl": 0.98 } as React.CSSProperties}
            middle
          >
            <p className="ot-date" style={{ marginTop: u(12) }}>
              {o.date}
            </p>
            {o.hello ? (
              <p className="ot-date" style={{ marginTop: u(4), fontWeight: 500 }}>
                {o.hello}
              </p>
            ) : null}
          </Text>
          <Text
            o={{ ...o, a: "", b: "", hello: "", date: "" }}
            x={46}
            w={298}
            y={620}
            align="left"
            fit={{ w: 100, max: 20 }}
            color={NAVY}
            cueStyle={{ marginTop: 0 }}
          />
        </Move>
        <Move
          to={`translate(${u(260)},${u(-250)}) scale(1.5)`}
          t={0.95}
          e="cubic-bezier(.6,0,.9,.6)"
        >
          <Draw free>
            <g transform="translate(262 176) rotate(66) scale(2.1)" fill="#FFFDF7">
              <path d={PLANE} />
            </g>
          </Draw>
        </Move>
      </>
    );
  },
};
export default scene;
