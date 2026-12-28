import theme from "@/components/invitation-templates/v2/renewed/themes/or-antique";
import { range, wedge } from "@/components/invitation-templates/v2/renewed/art";
import { mix } from "@/lib/link-card/color";
import { Draw, Flip, Move, Part, Text, type OpeningScene } from "../kit";

/** Or Antique : les portes d'ascenseur d'un palace des années vingt. */
const step = (g: number) =>
  `M${42 + g} ${608 - g}V${236 + g}H${72 + g}V${204 + g}H${104 + g}V${172 + g}H${286 - g}V${204 + g}H${318 - g}V${236 + g}H${348 - g}V${608 - g}H${318 - g}V${640 - g}H${286 - g}V${672 - g}H${104 + g}V${640 - g}H${72 + g}V${608 - g}Z`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1650,
  scene: (o) => {
    const { acc, bg, ink } = o.p;
    const light = mix(acc, bg, 0.62);
    return (
      <>
        <Part d={0.3} t={1.2}>
          {(s) => (
            <Draw>
              <Flip s={s}>
                <path d="M-1400 -20H195V864H-1400Z" fill={ink} />
                {range(18).map((i) => (
                  <path
                    key={i}
                    d={wedge(195, 422, 0, i % 2 ? 1500 : 1560, 180 + i * 10, 190 + i * 10)}
                    fill={i % 2 ? light : acc}
                  />
                ))}
                <path d="M191 -20H195V864H191Z" fill={ink} />
                <path d="M186 -20H188.4V864H186Z" fill={bg} />
              </Flip>
            </Draw>
          )}
        </Part>
        <Move fade fadeT={0.35} fadeD={0.05} to="scale(.94)" t={0.6} origin="50% 50%">
          <Draw>
            <path d={step(0)} fill={ink} />
            <path d={step(6)} fill={acc} />
            <path d={step(11)} fill={ink} />
            <path d={step(17)} fill="none" stroke={mix(acc, "#FFFFFF", 0.35)} strokeWidth="1.6" />
          </Draw>
          <Text
            o={o}
            x={66}
            w={258}
            y={200}
            h={444}
            middle
            soft
            fit={{ w: 248, max: 56, r: 0.62 }}
            color="#F8E9C4"
            accent={mix(acc, "#FFFFFF", 0.42)}
          />
        </Move>
      </>
    );
  },
};
export default scene;
