import theme from "@/components/invitation-templates/v2/renewed/themes/monochrome";
import { Draw, Move, Text, u, wide, type OpeningScene } from "../kit";

/** Monochrome : une affiche en deux aplats ; le noir monte, le blanc descend. */
const CUT = 422;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1450,
  scene: (o) => {
    const fit = { w: 346, max: 118, r: 0.62, caps: true };
    const flat = { "--nl": 0.92, letterSpacing: "-.05em", margin: 0 } as React.CSSProperties;
    const none = { hello: "", date: "" };
    return (
      <>
        <Move to={`translateY(${u(-900)})`} t={1.25} d={0.08} e="cubic-bezier(.75,0,.2,1)">
          <Draw free>
            <path d={wide(-500, 500 + CUT + 1)} fill="#111111" />
          </Draw>
          <div
            style={{
              position: "absolute",
              left: u(22),
              right: u(22),
              top: u(104),
              color: "#FFFFFF",
            }}
          >
            {o.hello ? (
              <p className="ot-date" style={{ fontWeight: 500 }}>
                {o.hello}
              </p>
            ) : null}
          </div>
          <Text
            o={{ ...o, ...none, b: "" }}
            x={22}
            w={346}
            y={150}
            h={CUT - 166}
            align="left"
            fit={fit}
            color="#FFFFFF"
            cue={false}
            names={flat}
            style={{ justifyContent: "flex-end" }}
          />
        </Move>
        <Move to={`translateY(${u(900)})`} t={1.25} d={0.08} e="cubic-bezier(.75,0,.2,1)">
          <Draw free>
            <path d={wide(CUT, 900)} fill="#FFFFFF" />
          </Draw>
          <Text
            o={{ ...o, ...none, a: o.b, b: "" }}
            x={22}
            w={346}
            y={CUT + 16}
            align="left"
            fit={fit}
            color="#111111"
            names={flat}
            cueStyle={{ marginTop: u(26) }}
          >
            {o.date ? (
              <p
                className="ot-date"
                style={{
                  marginTop: u(o.b ? 22 : 6),
                  paddingTop: u(14),
                  borderTop: "3px solid #111111",
                  alignSelf: "stretch",
                }}
              >
                {o.date}
              </p>
            ) : null}
          </Text>
        </Move>
      </>
    );
  },
};
export default scene;
