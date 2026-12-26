// Sections communes et repères « toucher pour modifier » des thèmes V2.
//
// Une seule passe, sans effet si elle est rejouée, utilisée à la fois par
// convert-dc-theme.mjs (nouvelles maquettes) et par apply-dc-sections.mjs
// (thèmes déjà générés, dont les maquettes ne sont pas dans le dépôt).

/** Section affichée (v.show.*) → réglage ouvert quand on la touche dans l'éditeur. */
export const EDIT = {
  mot: "message",
  annonce: "message",
  hommage: "message",
  countdown: "countdown",
  storyStories: "story",
  story: "story",
  themeBlock: "themeblock",
  prog: "program",
  lieu: "date",
  dress: "dress",
  gifts: "registry",
  infos: "practical",
  contacts: "practical",
  gallery: "gallery",
  guestbook: "guestbook",
  spk: "speakers",
  perks: "perks",
  parts: "partners",
};

const DEAD = 'href="#" onClick={(e) => e.preventDefault()}';
const labelOf = (html) =>
  html
    .replace(/<svg.*?<\/svg>/gs, "")
    .replace(/style=\{sx\((?:"[^"]*"|`[^`]*`)\)\}/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
/** Bouton du haut de page qui promet une réponse : il mène au formulaire. */
const RSVP_LABEL = /je (viens|serai|confirme|réponds)|j'y serai|réserver/i;

function mark(jsx, open, key) {
  return jsx.replace(
    new RegExp(`(${open})(<section )(?!data-editable)`, "g"),
    `$1$2data-editable="${key}" `,
  );
}

export function commonSections(jsx) {
  let out = jsx;

  // ---------- Repères ----------
  for (const [show, key] of Object.entries(EDIT))
    out = mark(out, `\\{v\\.show\\.${show} \\? \\((?:<>)?`, key);
  out = mark(out, "\\{v\\.k\\.showStory \\? \\(<>", "story");
  out = mark(out, '\\{v\\.img\\("fig[123]"\\) \\? \\(', "gallery");
  out = out
    .replace(
      /\{v\.d\.hasDate \? \(<section className="k-band k-dt"/g,
      '{v.d.hasDate ? (<section data-editable="date" className="k-band k-dt"',
    )
    .replace(
      /<section className="k-sec"><div className="k-rsvp">/g,
      '<section data-editable="rsvp" className="k-sec"><div className="k-rsvp">',
    );

  // ---------- Cadeaux : le mot et toutes les boutiques ----------
  out = out.replace(
    /(<div className="k-card k-gift"><span className="k-ic">(?:(?!<\/span>).)*<\/span>)(?:(?!<\/div><\/section>).)*(<\/div><\/section>)/gs,
    "$1{v.slots.registry}$2",
  );
  out = out.replace(
    /(\{v\.show\.gifts \? \(<section (?:(?!<h2).)*<h2 className="k-h2">)([^<{]+)(<\/h2>)/gs,
    (_, a, t, c) => `${a}{v.registryTitle ?? ${JSON.stringify(t)}}${c}`,
  );

  // ---------- Compte à rebours : les unités choisies ----------
  out = out.replace(
    /(\{v\.units\.d \? \()?<div className="k-cdd"><b>\{v\.k\.cdD\}<\/b><span>\{v\.k\.cdDl\}<\/span><\/div>/g,
    (m, done) => (done ? m : `{v.units.d ? (${m}) : null}`),
  );
  out = out.replace(
    /<div className="k-cdr"><div><b>\{v\.k\.cdH\}<\/b><span>(\w+)<\/span><\/div><div><b>\{v\.k\.cdM\}<\/b><span>(\w+)<\/span><\/div><div><b>\{v\.k\.cdS\}<\/b><span>(\w+)<\/span><\/div><\/div>/g,
    (_, h, m, s) =>
      `{v.units.h || v.units.m || v.units.s ? (<div className="k-cdr">{v.units.h ? (<div><b>{v.k.cdH}</b><span>${h}</span></div>) : null}{v.units.m ? (<div><b>{v.k.cdM}</b><span>${m}</span></div>) : null}{v.units.s ? (<div><b>{v.k.cdS}</b><span>${s}</span></div>) : null}</div>) : null}`,
  );

  // ---------- Thèmes sans bloc « Infos pratiques » : elles sont dans le lieu ----------
  out = out.replace(
    /(\{\(v\.k\.infos \|\| \[\]\)\.map\(\(i, \w+\) => \(<React\.Fragment key=\{\w+\}><div )(className="k-row")/g,
    '$1data-editable="practical" $2',
  );

  // ---------- Date limite de réponse : rien quand il n'y en a pas ----------
  out = out.replace(
    /(\{v\.d\.(?:rsvpAvant|inscription\.avant) \? \()?<span className="k-eb">Réponse avant le \{v\.d\.(rsvpAvant|inscription\.avant)\}<\/span>/g,
    (m, done, key) => (done ? m : `{v.d.${key} ? (${m}) : null}`),
  );
  out = out.replace(
    /(\{v\.d\.inscription\.note \? \()?<p className="k-p">\{v\.d\.inscription\.note\}<\/p>/g,
    (m, done) => (done ? m : `{v.d.inscription.note ? (${m}) : null}`),
  );
  {
    const i = out.indexOf("Réponse souhaitée avant le {v.d.rsvpAvant}");
    if (i > 0) {
      const a = out.lastIndexOf("<div", i);
      const b = out.indexOf("</div>", i) + 6;
      if (!out.slice(0, a).endsWith("{v.d.rsvpAvant ? ("))
        out = `${out.slice(0, a)}{v.d.rsvpAvant ? (${out.slice(a, b)}) : null}${out.slice(b)}`;
    }
  }

  // ---------- Boutons du haut de page ----------
  out = out.replace(/<a ((?:(?!<\/a>).)*?)<\/a>/gs, (m) => {
    if (!m.includes(DEAD)) return m;
    if (RSVP_LABEL.test(labelOf(m)))
      return `{v.show.rsvp ? (${m.replace(DEAD, 'href="#reponse" data-editable="rsvp" onClick={v.goRsvp}')}) : null}`;
    return m.replace(DEAD, 'href="#suite" onClick={v.goNext}');
  });

  // ---------- Textes réels posés dans l'illustration de remplacement ----------
  // Prénom, initiale, organisation ou lieu : ils restent une fois la photo ajoutée.
  out = out.replace(
    /(\{v\.img\("hero"\) \? null : \(<>(?:(?!<div className="k-body).)*?)((?:<div style=\{sx\("[^"]*linear-gradient[^"]*"\)\}><\/div>)?)((?:\{v\.img\("hero"\) \? null : \((?:(?!\) : null\}|<\/span>\)\}).)*<\/span>\)\})?)(<(div|span) style=\{sx\("position:absolute[^"]*"\)\}>(?:<svg(?:(?!<\/svg>).)*<\/svg>)?\{v\.d\.[\w.]+\}<\/\5>)(<\/>\)\})/gs,
    (_, before, veil, tag, real, _t, end) => `${before}${tag}${end}${veil}${real}`,
  );

  // ---------- Musique : seulement si un morceau est choisi ----------
  out = out.replace(
    /<button type="button" aria-label="Lancer ou couper[^"]*" onClick=\{v\.toggle\}(?:(?!<\/button>).)*<\/button>/gs,
    (m) =>
      `{v.show.music ? (${m
        .replace("onClick={v.toggle}", 'data-editable="music" onClick={v.music.toggle}')
        .replaceAll("{v.paused ?", "{!v.music.on ?")
        .replaceAll("{v.playing ?", "{v.music.on ?")}) : null}`,
  );
  out = out.replaceAll("{v.playing ? (", "{v.show.music && v.music.on ? (");

  // ---------- Anniv Nuit Saphir : un programme d'exemple écrit en dur ----------
  out = out.replace(
    /(<div style=\{sx\("[^"]*"\)\}>)<span style=\{sx\(("[^"]*")\)\}>Cocktail<\/span>.*?Jusqu'à l'aube<\/span>(<\/div>)/s,
    (_, a, st, c) =>
      `{(v.d.programme || []).some((e) => e.titre) ? (${a}{(v.d.programme || []).filter((e) => e.titre).slice(0, 6).map((e, i) => (<span key={i} style={sx(${st})}>{e.titre}</span>))}${c}) : null}`,
  );

  // ---------- Hommage : pas de titre vide ----------
  out = out.replace(
    /(\{v\.d\.hommage\.titre \? \()?<h2 className="k-h2">\{v\.d\.hommage\.titre\}<\/h2>/g,
    (m, done) => (done ? m : `{v.d.hommage.titre ? (${m}) : null}`),
  );

  // ---------- Lieu et ville : jamais deux fois la même ----------
  // Sans lieu saisi, `lieu.nom` est la ville ; `lieu.adresse` est vide dès que le
  // nom suffit. Partout où la ville accompagne le lieu, c'est donc lui qui décide.
  const beside = "v.d.lieu.adresse";
  const only = (jsx) => `{${beside} ? (${jsx}) : null}`;
  out = out
    // Bloc du lieu : la ligne d'adresse entière, avec son épingle.
    .replace(
      /(\{v\.d\.lieu\.adresse \? \()?<div className="k-row"><svg(?:(?!<\/svg>).)*<\/svg><span>\{v\.d\.lieu\.adresse\}<\/span><\/div>/g,
      (m, done) => (done ? m : only(m)),
    )
    .replace(
      /\{v\.d\.lieu\.nom\}( · |, )\{v\.d\.(?:ville|lieu\.adresse)\}/g,
      (_, sep) => `{v.d.lieu.nom}{${beside} ? \`${sep}\${${beside}}\` : ""}`,
    )
    .replace(
      /(\{v\.d\.lieu\.adresse \? \((?:<>|<div className="k-row"><svg(?:(?!<\/svg>).)*<\/svg>)?)?((?:<br \/>\{v\.d\.lieu\.adresse\})|<span(?: style=\{sx\("[^"]*"\)\})?>\{v\.d\.lieu\.adresse\}<\/span>)/g,
      (m, done, el) => (done ? m : only(el.startsWith("<br") ? `<>${el}</>` : el)),
    )
    // Fête Carmin, Monogramme, Nikah, Chiffres Photo : la ville, puis le lieu dans un autre bloc.
    .replace(
      /(<span>(?:◉ )?)\{v\.d\.ville\}<\/span>(?=(?:<\/div><div style=\{sx\("[^"]*"\)\}>|<span>)\{v\.d\.lieu\.nom\})/g,
      (_, open) => only(`${open}{${beside}}</span>`),
    )
    // Baptême Initiale : « ville · heure », puis le lieu dessous.
    .replace(
      /<span>\{v\.d\.ville\}<\/span>(<span style=\{sx\("[^"]*"\)\}>·<\/span>)(?=<span>\{v\.d\.heureTxt\})/g,
      (_, dot) => only(`<><span>{${beside}}</span>${dot}</>`),
    )
    // Orange Vif : la ville en gras, le lieu en petit.
    .replace(
      /(<strong[^>]*>)\{v\.d\.ville\}(<\/strong>)(<span style=\{sx\("[^"]*"\)\}>\{v\.d\.lieu\.nom\}<\/span>)/g,
      (_, a, b, small) => `${a}{${beside} || v.d.lieu.nom}${b}${only(small)}`,
    )
    // Table Émeraude : la ville en bas de la photo, où le lieu est déjà écrit.
    .replace(
      /(<div style=\{sx\("position:absolute;left:0;right:0;bottom:26px;[^"]*"\)\}>)\{v\.d\.ville\}(?=<\/div><\/div><div className="k-body")/g,
      (_, open) => `${open}{${beside}}`,
    )
    // Hublot : pas de case « LIEU » vide.
    .replace(
      /(\{v\.d\.h\.venue \? \()?<div style=\{sx\("[^"]*"\)\}><span className="k" style=\{sx\("[^"]*"\)\}>LIEU<\/span><span className="v">\{v\.d\.h\.venue\}<\/span><\/div>/g,
      (m, done) => (done ? m : `{v.d.h.venue ? (${m}) : null}`),
    );

  // ---------- Bordeaux : le jeu ne prête pas de chatte au couple ----------
  out = out
    .replace(
      "Notre chatte Mimi veut venir au mariage, elle aussi !",
      "Cette petite chatte veut venir au mariage, elle aussi !",
    )
    .replace("Mimi est prête !", "Elle est prête !");
  return out;
}
