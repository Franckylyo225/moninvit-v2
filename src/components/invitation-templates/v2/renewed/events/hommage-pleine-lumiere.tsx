import { Scene, u } from "../kit";
import { FLEURS_CSS, Fleurs, orneFleur, retombee } from "./fleurs";
import { Bloc, Fond, PLEIN, SIDE, Voile, defineMode } from "./mode";

// Pleine Lumière : la photo gagnée par la clarté, des roses qui retombent de chaque côté.
export default defineMode({
  slug: "hommage-pleine-lumiere",
  accent: "#7A5F33",
  colors: (acc) => ({
    bg: "#FCF8F0",
    ink: "#332A1C",
    acc,
    card: "#FFFFFF",
    band: "#EFE6D3",
    bink: "#332A1C",
  }),
  disp: "'Italiana',serif",
  body: "'Mulish',sans-serif",
  google: ["Italiana", "Mulish:wght@400;500;600;700"],
  vars: "--h2:42px;--fbs:48px;--scrs:32px;--nl:1;--nt:0em;",
  css: FLEURS_CSS + PLEIN + "§ .d-age{font-family:var(--body);font-weight:500}",
  caption: "En sa mémoire",
  ornaments: orneFleur("rose"),
  hero: (h) => {
    const c = {
      p: ["#FFFFFF", "#FFF6E6", "#F0D9B0"] as [string, string, string],
      trait: "#D9BE8C",
      f: ["#8E9A62", "#5F6E3C"] as [string, string],
      or: "#D3A24A",
    };
    return (
      <Scene top={0} bottom={34} side={0} min={844} bg="#FCF8F0">
        <Fond bg="#FCF8F0" h={h} focus="50% 22%" tone="#EADFC8" ink="#332A1C">
          <Voile bg="linear-gradient(rgba(252,248,240,0) 24%,rgba(252,248,240,.93) 46%,rgba(252,248,240,.98) 60%)" />
        </Fond>
        <Fleurs
          id={`${h.id}-g`}
          g={retombee("rose")}
          c={c}
          rond
          style={{ left: u(-22), top: u(-14), width: u(166) }}
          origin="20% 0%"
        />
        <Fleurs
          id={`${h.id}-d`}
          g={retombee("rose")}
          c={c}
          rond
          flip="x"
          style={{ right: u(-20), top: u(-22), width: u(136) }}
          origin="80% 0%"
        />
        <Bloc
          h={h}
          fit={{ w: 342, max: 82, r: 0.48 }}
          lead={22}
          line={{}}
          style={{ ...SIDE, marginTop: "auto", paddingTop: 410 }}
        />
      </Scene>
    );
  },
});
