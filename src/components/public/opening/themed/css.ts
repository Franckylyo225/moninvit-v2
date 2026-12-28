/**
 * Prénoms très longs, police choisie par l'organisateur, petit écran : on
 * mesure le texte une fois sa police chargée, puis on réduit les prénoms
 * jusqu'à ce qu'ils tiennent en largeur, sans couper un mot, et en hauteur.
 */
export function fitTexts(stage: HTMLElement) {
  const unit = stage.offsetWidth / 390;
  if (!unit) return;
  for (const box of stage.querySelectorAll<HTMLElement>(".ot-txt")) {
    const names = box.querySelector<HTMLElement>(".r-names");
    if (!names) continue;
    const set = (k: number) => names.style.setProperty("--k", k.toFixed(3));
    set(1);
    const range = document.createRange();
    range.selectNodeContents(names);
    const wide = range.getBoundingClientRect().width;
    // La mesure suit l'échelle d'une vignette ou d'un aperçu réduit.
    const scale = box.getBoundingClientRect().width / box.offsetWidth || 1;
    let k = Math.min(1, (Number(box.dataset.w) * unit * scale) / (wide || 1));
    set(k);
    const limit = Number(box.dataset.h) * unit;
    const height = () => {
      const first = box.firstElementChild as HTMLElement;
      const last = box.lastElementChild as HTMLElement;
      return last.offsetTop + last.offsetHeight - first.offsetTop;
    };
    while (k > 0.45 && height() > limit) set((k -= 0.05));
  }
}

/**
 * Styles des ouvertures assorties aux thèmes. --u vaut un pixel de la maquette
 * (390 × 844) : la scène couvre l'écran d'un téléphone et, sur un écran large,
 * garde sa hauteur ; ses murs et ses étoffes continuent alors sur les côtés.
 */
export const OPENING_CSS = `
.ot{--u:.1185vh;--mn:14px;position:relative;width:100%;height:100%;overflow:hidden;container-type:size;font-family:var(--body);-webkit-font-smoothing:antialiased}
.ot *{box-sizing:border-box}
.ot-s{position:absolute;left:50%;top:50%;width:calc(var(--u)*390);height:calc(var(--u)*844);margin:calc(var(--u)*-422) 0 0 calc(var(--u)*-195);--side:60vw}
@supports (width:1cqw){.ot-s{--u:calc(100cqh/844);--side:calc(50cqw + var(--u)*60)}
@container (max-aspect-ratio:3/5){.ot-s{--u:max(calc(100cqw/390),calc(100cqh/844))}}}
.ot-a{position:absolute;left:0;top:0;width:100%;height:auto;display:block;pointer-events:none;overflow:visible}
@container (max-aspect-ratio:3/5){.ot-a{overflow:hidden}}
.ot-a.is-free{overflow:visible}
.ot-m{transform:var(--x0,none);opacity:var(--o0,1);will-change:transform,opacity;backface-visibility:hidden;transition:transform var(--t) var(--e) var(--d),opacity var(--ot) linear var(--od)}
.ot.is-open .ot-m{transform:var(--x);opacity:var(--o)}
.ot-veil{position:absolute;inset:0 -60vw;transition:opacity var(--t) linear var(--d)}
.ot.is-open .ot-veil{opacity:0}
.ot.is-open .ot-s{opacity:0;transition:opacity .3s linear calc(var(--ms) - 320ms)}
.ot.is-thumb{--mn:0px}
.ot.is-thumb .ot-m{will-change:auto;transition:none}
.ot .r-names{margin:0;font-family:var(--disp);font-weight:var(--dw);font-size:calc(var(--u)*var(--fs)*var(--k,1));line-height:var(--nl,1);letter-spacing:-.01em;text-wrap:balance}
.ot .r-names>span{display:block}
.ot .r-names.is-inline{white-space:nowrap}
.ot .r-names.is-inline>span{display:inline}
.ot .r-amp{display:block;font-weight:400;font-size:.62em;line-height:1.15;letter-spacing:0;text-transform:none}
.ot .r-names.is-inline .r-amp{display:inline;font-size:.8em}
.ot p{margin:0}
.ot-cap{font-weight:600;font-size:max(var(--mn),calc(var(--u)*14.5));line-height:1.4;letter-spacing:.1em;text-transform:uppercase;text-wrap:balance}
.ot-cap.is-soft{max-width:max(calc(var(--mn)*10.5),calc(var(--u)*172));font-size:max(var(--mn),calc(var(--u)*16.5));font-weight:500;letter-spacing:0;text-transform:none}
.ot-date{font-weight:600;font-size:max(var(--mn),calc(var(--u)*17));line-height:1.35;text-wrap:balance}
.ot-cue{display:inline-flex;align-items:center;gap:.6em;font-weight:600;font-size:max(var(--mn),calc(var(--u)*15.5));line-height:1.3}
.ot-cue i{flex:none;width:.62em;height:.62em;border-radius:50%;background:currentColor;animation:ot-cue 2.2s ease-in-out infinite}
@keyframes ot-cue{0%,100%{transform:scale(.7);opacity:.55}50%{transform:scale(1.15);opacity:1}}
.ot.is-open .ot-cue i,.ot.is-thumb .ot-cue i{animation:none}
@media (prefers-reduced-motion:reduce){.ot-cue i{animation:none}.ot .ot-m{transition-duration:.01s;transition-delay:0s}}
`;
