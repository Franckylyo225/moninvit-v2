// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-26-Arche-Aquarelle.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o26",
 "css": "[data-op=\"o26\"] *{box-sizing:border-box}\n[data-op=\"o26\"] button{font:inherit}\n[data-op=\"o26\"] .o26-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o26\"] .o26-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o26\"] .o26-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o26\"] .o26-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o26\"] .o26-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o26-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o26\"] .o26-kb{animation:o26-kb 16s ease-in-out infinite alternate}\n@keyframes o26-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o26\"] .o26-up{animation:o26-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o26-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o26\"] .o26-pulse{animation:o26-pulse 2.4s ease-in-out infinite}\n@keyframes o26-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o26\"] .o26-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o26-ring 2.2s ease-out infinite}\n@keyframes o26-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o26\"] .o26-tw{animation:o26-tw 3.6s ease-in-out infinite}\n@keyframes o26-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o26\"] .o26-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Great+Vibes&family=Italiana&family=Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Playfair+Display:ital@0;1&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#111111",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;transform:scale(1.06);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "ann": {
   "html": "<div class=\"o26-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:{{d.paper}}\"></div>\n    <div class=\"o26-up\" style=\"position:absolute;left:0;right:0;top:86px;text-align:center;color:{{d.ink}}\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-size:14px;letter-spacing:.38em;text-transform:uppercase\">{{d.titre}}</div>\n      <div data-fit style=\"font-family:'Pinyon Script',cursive;font-size:46px;line-height:1.1;margin-top:2px\">{{d.prenom}}</div></div>\n    <div style=\"position:absolute;left:60px;top:196px;width:270px;height:370px\">\n      <div role=\"img\" aria-label=\"Photo\" style=\"position:absolute;inset:0;clip-path:path('M0 135A135 135 0 0 1 270 135V370H0Z');overflow:hidden;background:{{d.wash}}\"><div class=\"o26-kb\" style=\"position:absolute;inset:0;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:saturate(.85) brightness(1.05) contrast(.95)\"></div>\n        <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,{{d.washA}},rgba(255,255,255,0) 40%,rgba(255,255,255,0) 80%,rgba(255,255,255,.5))\"></div></div>\n      <svg aria-hidden=\"true\" width=\"270\" height=\"370\" viewBox=\"0 0 270 370\" style=\"position:absolute;inset:0;overflow:visible\"><defs><filter id=\"o26-rough26\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"120%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".045\" numOctaves=\"3\" seed=\"7\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"16\"></feDisplacementMap><feGaussianBlur stdDeviation=\".6\"></feGaussianBlur></filter></defs>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"{{d.paper}}\" stroke-width=\"22\" filter=\"url(#o26-rough26)\"></path>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"{{d.line}}\" stroke-width=\"2\" opacity=\".6\" filter=\"url(#o26-rough26)\" transform=\"translate(135 185) scale(.965) translate(-135 -185)\"></path></svg>\n    </div>\n    <div class=\"o26-up\" style=\"position:absolute;left:0;right:0;top:596px;text-align:center;color:{{d.ink}};animation-delay:.25s\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-style:italic;font-size:22px\">{{d.sous}}</div>\n      <div data-fit style=\"margin-top:6px;font-family:'Cormorant Garamond',serif;font-size:17px;letter-spacing:.24em\">{{d.dateCourte}}</div>\n      <div data-fit style=\"margin-top:10px;font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.22em;text-transform:uppercase\">{{d.lieu}}</div></div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:56px;transform:translateX(-50%);height:46px;padding:0 26px;border-radius:999px;border:1px solid {{d.line}};background:rgba(255,255,255,.6);color:{{d.ink}};font-family:Jost,sans-serif;font-size:11px;letter-spacing:.24em;cursor:pointer;white-space:nowrap\">OUVRIR L'INVITATION</button>\n  </div>",
   "sample": {
    "paper": "#FFF8F3",
    "ink": "#6B3F35",
    "titre": "Joyeux anniversaire",
    "prenom": "Awa",
    "wash": "#F6DCCF",
    "imgpos": "44% 30%",
    "washA": "rgba(246,200,180,.5)",
    "line": "#E7B7A2",
    "sous": "fête ses 30 ans",
    "dateCourte": "20 · 03 · 2027",
    "lieu": "Rooftop Lagune · Abidjan"
   },
   "sampleISO": "2027-03-20T19:00",
   "photo": "/media/e2b0906629b419dceac4ec5f3938d7d5.jpg"
  },
  "bap": {
   "html": "<div class=\"o26-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:{{d.paper}}\"></div>\n    <div class=\"o26-up\" style=\"position:absolute;left:0;right:0;top:86px;text-align:center;color:{{d.ink}}\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-size:14px;letter-spacing:.38em;text-transform:uppercase\">{{d.titre}}</div>\n      <div data-fit style=\"font-family:'Pinyon Script',cursive;font-size:46px;line-height:1.1;margin-top:2px\">{{d.prenom}}</div></div>\n    <div style=\"position:absolute;left:60px;top:196px;width:270px;height:370px\">\n      <div role=\"img\" aria-label=\"Photo\" style=\"position:absolute;inset:0;clip-path:path('M0 135A135 135 0 0 1 270 135V370H0Z');overflow:hidden;background:{{d.wash}}\"><div class=\"o26-kb\" style=\"position:absolute;inset:0;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:saturate(.85) brightness(1.05) contrast(.95)\"></div>\n        <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,{{d.washA}},rgba(255,255,255,0) 40%,rgba(255,255,255,0) 80%,rgba(255,255,255,.5))\"></div></div>\n      <svg aria-hidden=\"true\" width=\"270\" height=\"370\" viewBox=\"0 0 270 370\" style=\"position:absolute;inset:0;overflow:visible\"><defs><filter id=\"o26-rough26\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"120%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".045\" numOctaves=\"3\" seed=\"7\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"16\"></feDisplacementMap><feGaussianBlur stdDeviation=\".6\"></feGaussianBlur></filter></defs>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"{{d.paper}}\" stroke-width=\"22\" filter=\"url(#o26-rough26)\"></path>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"{{d.line}}\" stroke-width=\"2\" opacity=\".6\" filter=\"url(#o26-rough26)\" transform=\"translate(135 185) scale(.965) translate(-135 -185)\"></path></svg>\n    </div>\n    <div class=\"o26-up\" style=\"position:absolute;left:0;right:0;top:596px;text-align:center;color:{{d.ink}};animation-delay:.25s\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-style:italic;font-size:22px\">{{d.sous}}</div>\n      <div data-fit style=\"margin-top:6px;font-family:'Cormorant Garamond',serif;font-size:17px;letter-spacing:.24em\">{{d.dateCourte}}</div>\n      <div data-fit style=\"margin-top:10px;font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.22em;text-transform:uppercase\">{{d.lieu}}</div></div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:56px;transform:translateX(-50%);height:46px;padding:0 26px;border-radius:999px;border:1px solid {{d.line}};background:rgba(255,255,255,.6);color:{{d.ink}};font-family:Jost,sans-serif;font-size:11px;letter-spacing:.24em;cursor:pointer;white-space:nowrap\">OUVRIR L'INVITATION</button>\n  </div>",
   "sample": {
    "paper": "#F7FAFC",
    "ink": "#3B4A57",
    "titre": "Le baptême de",
    "prenom": "Léa",
    "wash": "#CFE0EE",
    "imgpos": "58% 40%",
    "washA": "rgba(190,218,240,.55)",
    "line": "#BCD4E8",
    "sous": "sera baptisée",
    "dateCourte": "04 · 04 · 2027",
    "lieu": "Église Saint-Pierre · Bingerville"
   },
   "sampleISO": "2027-04-04T10:00",
   "photo": "/media/0c40e2aecab5c061e0d0103f72d4a443.jpg"
  }
 }
};

export default model;
