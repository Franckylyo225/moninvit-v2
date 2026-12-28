import { Names, Photo, Scene, Stage, u } from "../kit";
import { Bloc, FORT, LARGE, PLEIN, SIDE, defineMode } from "./mode";

// Rose Rouge : deux couleurs qui se répondent, de grandes lettres italiques.
export default defineMode({
  slug: "anniv-rose",
  accent: "#B3123B",
  colors: (acc) => ({
    bg: "#F9CCD6",
    ink: "#7A0C2B",
    acc,
    card: "#FDEBEF",
    band: "#B3123B",
    bink: "#FDE3E9",
  }),
  disp: "'DM Serif Display',serif",
  body: "'Figtree',sans-serif",
  google: ["DM Serif Display:ital@1", "Figtree:wght@400;500;600;700"],
  vars: "--h2:44px;--fbs:56px;--scrs:32px;--nl:.94;--nt:-.03em;",
  css: PLEIN + FORT + "§ .r-names,§ .k-h2,§ .d-age,§ .k-sig,§ .k-fbig{font-style:italic}",
  caption: "On fête ça ensemble",
  hero: (h) => (
    <Scene top={30} side={0} min={844} bg="#F9CCD6">
      <div style={{ width: "100%", padding: "0 20px" }}>
        <Names h={h} fit={{ w: 350, max: 132, r: 0.5, lines: 2 }} color={h.p.eb} />
      </div>
      <Stage h={400} style={{ width: LARGE, marginTop: u(22) }}>
        <Photo h={h} focus="50% 26%" tone="#EFA5B6" ink="#7A0C2B" size={26} />
      </Stage>
      <Bloc
        h={h}
        fit={{ w: 340, max: 40 }}
        name={false}
        caption={false}
        lead={38}
        style={{ ...SIDE, paddingTop: 14 }}
      />
    </Scene>
  ),
});
