import { mix } from "@/lib/link-card/color";
import { Mark, range, Tile, wedge } from "../art";
import { Art, Caption, Cta, defineTheme, Names, Photo, Scene, Stage, When } from "../kit";

/** Or Antique : une façade art déco, son soleil levant et ses gradins dorés. */
const STEPS =
  "polygon(0 20%,13% 20%,13% 10%,27% 10%,27% 0,73% 0,73% 10%,87% 10%,87% 20%,100% 20%,100% 100%,0 100%)";

const Fan = () => (
  <Mark w={76}>
    {range(9).map((i) => (
      <path key={i} d={wedge(38, 38, 12, i % 2 ? 28 : 36, -88 + i * 19.6, -72 + i * 19.6)} />
    ))}
    <path d={wedge(38, 38, 0, 9, -90, 90)} />
  </Mark>
);

export default defineTheme({
  slug: "or-antique",
  accent: "#A08234",
  colors: (acc) => ({
    bg: "#F8F1E0",
    ink: "#2B2112",
    acc,
    card: "#FFFBF0",
    band: "#2B2112",
    bink: "#F8E9C4",
  }),
  disp: "'Limelight',serif",
  body: "'Figtree',sans-serif",
  google: ["Limelight", "Figtree:wght@400;500;600;700"],
  R: 0,
  Rb: "0px",
  vars: "--h2:34px;--fbs:36px;--scrs:28px;",
  caption: "Nous vous invitons à célébrer",
  rsvp: "net",
  ornaments: {
    mark: <Fan />,
    band: (p) => (
      <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice" opacity="0.16">
        {range(15).map((i) => (
          <path key={i} d={wedge(195, 520, 120, 620, -90 + i * 12, -84 + i * 12)} fill={p.acc} />
        ))}
      </svg>
    ),
    strip: (p) => (
      <Tile id="mi-oa-s" w={78} h={92}>
        {range(7).map((i) => (
          <path key={i} d={wedge(39, 92, 16, 78, -81 + i * 24, -69 + i * 24)} fill={p.acc} />
        ))}
      </Tile>
    ),
  },
  hero: (h) => {
    const { acc, bg, ink } = h.p;
    const light = mix(acc, bg, 0.62);
    return (
      <Scene top={0} bg={bg} color={ink}>
        <Stage h={462}>
          <Art h={462}>
            {range(18).map((i) => (
              <path
                key={i}
                d={wedge(195, 462, 0, 540, -90 + i * 10, -85 + i * 10)}
                fill={i % 2 ? light : acc}
              />
            ))}
            <path d="M57 462V152H86V118H117V84H273V118H304V152H333V462Z" fill={ink} />
            <path d="M64 462V159H93V125H124V91H266V125H297V159H326V462Z" fill={acc} />
            <path d="M69 462V164H98V130H129V96H261V130H292V164H321V462Z" fill={bg} />
          </Art>
          <Photo
            h={h}
            at={[76, 103, 238, 359]}
            style={{ clipPath: STEPS }}
            tone={ink}
            ink={mix(acc, "#FFFFFF", 0.35)}
          />
          <Art h={462} z={1}>
            <path d="M0 450H390V462H0Z" fill={ink} />
            <path d="M0 442H390V446H0Z" fill={acc} />
          </Art>
        </Stage>
        <Caption h={h} color={h.p.eb} style={{ marginTop: 26 }} />
        <Names
          h={h}
          fit={{ w: 338, max: 62, r: 0.62, inlineMin: 40 }}
          ampColor={h.p.sig}
          style={{ margin: "10px 0 14px" }}
        />
        <When h={h} />
        <Cta h={h} bg={ink} ink={mix(acc, "#FFFFFF", 0.62)} style={{ marginTop: 22 }} />
      </Scene>
    );
  },
});
