import theme, { khatam } from "@/components/invitation-templates/v2/renewed/themes/noor";
import { f, range, star } from "@/components/invitation-templates/v2/renewed/art";
import { legible, mix } from "@/lib/link-card/color";
import { Draw, Fade, Gate, Text, wide, type OpeningScene } from "../kit";

/** Noor : les volets ajourés sont clos, la lumière filtre déjà par leurs étoiles. */
const NIGHT = "#2B1029";
const [X, Y, W, H, C] = [66, 108, 258, 340, 34];
const pane = (g: number) =>
  `M${X + C - g * 0.4} ${Y - g}H${X + W - C + g * 0.4}L${X + W + g} ${Y + C - g * 0.4}V${Y + H - C + g * 0.4}L${X + W - C + g * 0.4} ${Y + H + g}H${X + C - g * 0.4}L${X - g} ${Y + H - C + g * 0.4}V${Y + C - g * 0.4}Z`;

const scene: OpeningScene = {
  look: theme.look,
  ms: 1800,
  scene: (o) => {
    const light = o.p.acc === "#6D2A5C" ? "#F0C27A" : legible(o.p.acc, NIGHT, 6);
    const pale = mix(light, "#FFFFFF", 0.62);
    const wood = "#5A2750";
    return (
      <Gate
        outward
        hole={[X, Y, W, H]}
        leaf={() => (
          <>
            <path d={`M${C} 0H129V${H}H${C}L0 ${H - C}V${C}Z`} fill={wood} />
            <path
              d={`M${C + 5} 11H119V${H - 11}H${C + 5}L11 ${H - C - 5}V${C + 5}Z`}
              fill="none"
              stroke={mix(wood, light, 0.4)}
              strokeWidth="1.8"
            />
            <path d={[74, 170, 266].map((y) => khatam(66, y, 33)).join("")} fill={light} />
            <path d={[74, 170, 266].map((y) => khatam(66, y, 18)).join("")} fill={wood} />
            <path d={[74, 170, 266].map((y) => khatam(66, y, 8)).join("")} fill={pale} />
            <path
              d={[26, 122, 218, 314]
                .flatMap((y) => [star(98, y, 4, 13, 5), star(38, y, 4, 13, 5)])
                .join("")}
              fill={light}
              opacity=".85"
            />
            <path d={`M127.6 0H129V${H}H127.6Z`} fill={pale} />
          </>
        )}
        back={
          <Draw>
            <defs>
              <linearGradient id={`${o.id}-w`} x2="0" y2="1">
                <stop offset="0" stopColor="#4A2045" />
                <stop offset="1" stopColor={NIGHT} />
              </linearGradient>
              <linearGradient id={`${o.id}-l`} x2="0" y2="1">
                <stop offset="0" stopColor={light} stopOpacity=".2" />
                <stop offset="1" stopColor={light} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${wide(-20, 884)}${pane(0)}`} fillRule="evenodd" fill={`url(#${o.id}-w)`} />
            <path d={`${pane(22)}${pane(0)}`} fillRule="evenodd" fill={light} opacity=".16" />
            <path d={`${pane(9)}${pane(0)}`} fillRule="evenodd" fill={light} />
            {/* La lumière qui passe sous les volets tombe sur les prénoms. */}
            {["M90 460H300L420 820H-30Z", "M104 460H286L370 820H20Z"].map((d) => (
              <path key={d} d={d} fill={`url(#${o.id}-l)`} />
            ))}
            <g fill={light}>
              {range(4).map((i) => (
                <path
                  key={i}
                  d={range(5 + i)
                    .map((c) =>
                      khatam(f(195 + (c - (4 + i) / 2) * (42 + i * 4)), 500 + i * 74, 15 + i * 3),
                    )
                    .join("")}
                  opacity={f((0.12 - i * 0.025) * 100) / 100}
                />
              ))}
            </g>
          </Draw>
        }
      >
        <Fade t={0.35} d={0.45}>
          <Text
            o={o}
            y={492}
            fit={{ w: 336, max: 72, r: 0.48, inlineMin: 42 }}
            color={pale}
            accent={light}
            cue={light}
            gap={12}
          />
        </Fade>
      </Gate>
    );
  },
};
export default scene;
