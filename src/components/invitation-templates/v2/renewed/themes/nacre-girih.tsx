import { legible, mix } from "@/lib/link-card/color";
import { f, Mark, ngon, polar, poly, range, star, Tile } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Nacre & Girih : un plateau de noyer incrusté de nacre, étoile à six branches et rubans tressés. */
export const WALNUT = "#2E1F16";
export const PEARL = ["#F6F1E6", "#DCE8E6", "#F0DFDC", "#E4E0EE", "#F3E9CF"];

/** Pavage : hexagrammes de nacre dans un réseau de rubans. */
export const Girih = ({
  line,
  tones,
  ground,
}: {
  line: string;
  tones: string[];
  ground: string;
}) => {
  const [w, h] = [104, 180];
  const at: Array<[number, number]> = [
    [52, 0],
    [52, 180],
    [0, 90],
    [104, 90],
  ];
  return (
    <>
      <rect width={w} height={h} fill={ground} />
      {at.map(([x, y], i) => (
        <g key={i}>
          {range(6).map((k) => (
            <path
              key={k}
              d={poly([
                [x, y],
                polar(x, y, 27, k * 60),
                polar(x, y, 47, k * 60 + 30),
                polar(x, y, 27, k * 60 + 60),
              ])}
              fill={tones[k % tones.length]}
            />
          ))}
          <path d={star(x, y, 6, 50, 28.9, 30)} fill="none" stroke={line} strokeWidth="3.4" />
          <path d={star(x, y, 6, 19, 11, 0)} fill={ground} stroke={line} strokeWidth="2.4" />
        </g>
      ))}
      {[
        [52, 60],
        [52, 120],
        [0, 30],
        [104, 30],
        [0, 150],
        [104, 150],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={ngon(x, y, 3, 17, i % 2 ? 180 : 0)}
          fill={tones[(i + 2) % tones.length]}
          stroke={line}
          strokeWidth="2.4"
        />
      ))}
    </>
  );
};

const HEX = `polygon(${range(6)
  .map(
    (i) =>
      `${f(50 + 57.74 * Math.sin((i * Math.PI) / 3) * 0.866)}% ${f(50 - 50 * Math.cos((i * Math.PI) / 3))}%`,
  )
  .join(",")})`;

export default defineTheme({
  slug: "nacre-girih",
  accent: "#B3934F",
  colors: (acc) => {
    const a = acc === "#B3934F" ? "#765820" : acc;
    return {
      bg: "#F4F0E7",
      ink: WALNUT,
      acc: a,
      card: "#FFFFFF",
      band: WALNUT,
      bink: "#F6F1E6",
      bmu: "#DEC48A",
    };
  },
  disp: "'Bellefair',serif",
  body: "'Figtree',sans-serif",
  google: ["Bellefair", "Figtree:wght@400;500;600;700"],
  R: 10,
  Rb: "10px",
  vars: "--h2:42px;--fbs:46px;--scrs:34px;",
  caption: "Nous vous invitons à célébrer",
  ornaments: {
    mark: (
      <Mark w={40}>
        <path d={ngon(20, 20, 6, 20)} />
        <path d={ngon(20, 20, 6, 14.5)} fill="var(--bg)" />
        <path d={ngon(20, 20, 6, 9)} />
      </Mark>
    ),
    band: () => (
      <Tile id="mi-ng-b" w={104} h={180} scale={0.9} opacity={0.12}>
        <Girih line="#DEC48A" tones={["#FFFFFF", "#DCE8E6"]} ground={WALNUT} />
      </Tile>
    ),
    strip: () => (
      <Tile id="mi-ng-s" w={104} h={180} scale={0.51}>
        <Girih line="#B3934F" tones={PEARL} ground={WALNUT} />
      </Tile>
    ),
  },
  hero: (h) => {
    const gold = h.p.acc === "#765820" ? "#C9A65C" : legible(h.p.acc, WALNUT, 3.2);
    const c: [number, number] = [195, 258];
    return (
      <Scene top={0} bg={WALNUT} color="#F6F1E6">
        <Stage h={516}>
          <div style={{ position: "absolute", inset: 0 }}>
            <Tile id={`${h.id}-t`} w={104} h={180} scale={0.75}>
              <Girih line={gold} tones={PEARL} ground={WALNUT} />
            </Tile>
          </div>
          <Art h={516}>
            <path d={ngon(...c, 6, 250)} fill={WALNUT} />
            <path d={ngon(...c, 6, 240)} fill={gold} />
            {/* La marqueterie : facettes de nacre taillées autour de la photo. */}
            {range(24).map((i) => {
              const edge = (r: number, a: number): [number, number] => {
                const m = ((a % 60) + 60) % 60;
                return polar(
                  ...c,
                  (r * Math.cos(Math.PI / 6)) / Math.cos(((m - 30) * Math.PI) / 180),
                  a,
                );
              };
              return (
                <path
                  key={i}
                  d={poly([
                    edge(235, i * 15),
                    edge(235, i * 15 + 15),
                    edge(203, i * 15 + 15),
                    edge(203, i * 15),
                  ])}
                  fill={PEARL[(i * 2 + Math.floor(i / 4)) % 5]}
                  stroke={WALNUT}
                  strokeWidth="2"
                />
              );
            })}
            <path d={ngon(...c, 6, 203)} fill={gold} />
            <path d="M0 498H390V516H0Z" fill={WALNUT} />
            <path d="M0 494H390V498H0Z" fill={gold} />
          </Art>
          <Photo
            h={h}
            at={[23.2, 59.6, 343.6, 396.8]}
            style={{ clipPath: HEX }}
            focus="50% 24%"
            tone="#DCE8E6"
            ink={WALNUT}
            size={30}
          />
        </Stage>
        <Caption h={h} color={legible(gold, WALNUT, 4.6)} style={{ marginTop: 18 }} />
        <Names
          h={h}
          fit={{ w: 340, max: 76, r: 0.46, inlineMin: 44 }}
          ampColor={gold}
          style={{ margin: "8px 0 10px" }}
        />
        <When h={h} />
        <Cta h={h} bg={gold} ink="#1C120B" style={{ marginTop: 20 }} />
      </Scene>
    );
  },
});
