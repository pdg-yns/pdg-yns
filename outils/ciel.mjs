// Bannière du profil GitHub : la nuit du site, et la lune en points telle qu'elle est ce soir.
// La phase est calculée pour la date donnée (aujourd'hui par défaut), à 22 h à Paris.
// Usage : node outils/ciel.mjs [AAAA-MM-JJ]  →  images/ciel.svg (ordinateur) et images/ciel-mobile.svg (téléphone)
//
// La lune (texture, trame de points, phase) est dans lune.mjs, partagée avec les cartes des projets.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const POLICES = JSON.parse(readFileSync(join(ICI, 'polices.json'), 'utf8'));
import { dessinerPoints, echapper, lumiere, melange, nomPhase, phaseLune } from './lune.mjs';

// ---------- Date et phase ----------
const argDate = process.argv[2];
const jour = argDate ? new Date(`${argDate}T21:00:00Z`) : (() => {
  const d = new Date(); d.setUTCHours(21, 0, 0, 0); return d;
})();

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const phase = phaseLune(jour);
const pourcent = Math.round(phase.eclairee * 100);
const dateTexte = `${jour.getUTCDate()} ${MOIS[jour.getUTCMonth()]} ${jour.getUTCFullYear()}`;

// ---------- Mise en page ----------
// Deux formats : large pour un écran d'ordinateur, vertical pour un téléphone.
// Le README choisit le bon avec <picture> et media="(max-width: 767px)", que GitHub conserve :
// sous 768 px de large, GitHub passe le profil sur une seule colonne.
const ARRONDI = 28; const PAS = 5; const POINT = 3;
const lignePhase = phase.eclairee < 0.02 || phase.eclairee > 0.98
  ? nomPhase(phase)
  : `${nomPhase(phase)}, lune éclairée à ${pourcent} %`;
const ligneDate = `Ciel du ${dateTexte}`;

const FORMATS = {
  ciel: {
    L: 1200, H: 420, lune: { cx: 962, cy: 210, R: 178 },
    calme: { x0: 0, x1: 640, y0: 70, y1: 360 }, // pas d'étoile derrière le texte
    tailles: { nom: 66, texte: 25, repere: 14 },
    textes: [
      ['nom', 72, 150, 'Yanis Pedregal', ''],
      ['texte', 74, 204, 'Conseiller en boutique télécom.', 'a2'],
      ['texte', 74, 240, 'Je fais des outils utiles, en télécom', 'a2'],
      ['texte', 74, 276, 'et en cybersécurité, et je les partage ici.', 'a2'],
      ['repere', 74, 362, `${ligneDate} : ${lignePhase}`, 'a3'],
    ],
  },
  'ciel-mobile': {
    L: 600, H: 780, lune: { cx: 300, cy: 225, R: 165 },
    calme: { x0: 0, x1: 600, y0: 420, y1: 750 },
    tailles: { nom: 56, texte: 28, repere: 17 },
    textes: [
      ['nom', 46, 482, 'Yanis Pedregal', ''],
      ['texte', 48, 536, 'Conseiller en boutique télécom.', 'a2'],
      ['texte', 48, 576, 'Je fais des outils utiles,', 'a2'],
      ['texte', 48, 616, 'en télécom et en cybersécurité,', 'a2'],
      ['texte', 48, 656, 'et je les partage ici.', 'a2'],
      ['repere', 48, 714, ligneDate, 'a3'],
      ['repere', 48, 742, lignePhase, 'a3'],
    ],
  },
};

// La lumière tourne autour de la lune comme sur le site : θ = 0 pleine lune, θ = ±π nouvelle lune,
// éclairée par la droite quand elle croît (vue de France).
const theta = phase.croissante ? phase.i : -phase.i;
// Sur le site, la lumière vient un peu d'en haut (0,28) : joli, mais la part éclairée ne correspond plus
// au pourcentage affiché. Ici, la lumière est dans le plan, pour que le dessin dise vrai.
const lum = lumiere(theta, 0);
const plein = phase.eclairee;
// Étoiles : toujours les mêmes pour un format (graine fixe), en trois groupes qui scintillent à des rythmes différents.
const dessinerEtoiles = ({ L, H, lune, calme }) => {
  const alea = melange(29);
  const groupes = [[], [], []];
  const nombre = Math.round((L * H) / 5600);
  for (let k = 0; k < nombre; k++) {
    const x = alea() * L; const y = alea() * H;
    const s = alea() < 0.12 ? 2.4 : 1.6; const a = 0.18 + alea() * 0.5;
    if (Math.hypot(x - lune.cx, y - lune.cy) < lune.R + 22) continue;
    if (x > calme.x0 && x < calme.x1 && y > calme.y0 && y < calme.y1) continue;
    groupes[k % 3].push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s}" height="${s}" fill-opacity="${a.toFixed(2)}"/>`);
  }
  return groupes.map((g, i) => `<g class="etoiles e${i + 1}">${g.join('')}</g>`).join('\n  ');
};


const fabriquer = (nom, f) => {
  const { L, H, lune, tailles, textes } = f;
  const points = dessinerPoints({ ...lune, lum, pas: PAS, point: POINT });
  const hx = lune.cx + lum[0] * lune.R * 0.12; const hy = lune.cy - lum[1] * lune.R * 0.12;
  const course = 2 * lune.R + 40;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" role="img" aria-labelledby="titre desc">
  <title id="titre">Yanis Pedregal</title>
  <desc id="desc">Conseiller en boutique télécom. Je fais des outils utiles, en télécom et en cybersécurité, et je les partage ici. Dessin : la lune en points, telle qu'elle est le ${echapper(dateTexte)} (${echapper(lignePhase)}).</desc>
  <style>
    @font-face { font-family: 'Hanken'; font-weight: 400; src: url(data:font/woff2;base64,${POLICES['hanken-400']}) format('woff2'); }
    @font-face { font-family: 'Hanken'; font-weight: 600; src: url(data:font/woff2;base64,${POLICES['hanken-600']}) format('woff2'); }
    @font-face { font-family: 'Martian'; font-weight: 400; src: url(data:font/woff2;base64,${POLICES['martian-400']}) format('woff2'); }
    .nom { font: 600 ${tailles.nom}px 'Hanken', system-ui, sans-serif; letter-spacing: -0.02em; fill: #eceff4; }
    .texte { font: 400 ${tailles.texte}px 'Hanken', system-ui, sans-serif; fill: #8c93a0; }
    .repere { font: 400 ${tailles.repere}px 'Martian', ui-monospace, monospace; letter-spacing: 0.06em; text-transform: uppercase; fill: #7a818d; }
    .etoiles { fill: rgb(220, 232, 255); }
    .apparait { animation: apparait 1.4s cubic-bezier(.2, .7, .2, 1) both; }
    .a2 { animation-delay: .35s; } .a3 { animation-delay: .7s; }
    @keyframes apparait { from { opacity: 0; transform: translateY(10px); } }
    /* La lune arrive en points, balayée de haut en bas comme le portrait du site, puis le balayage repasse lentement. */
    .devoile { transform-box: fill-box; transform-origin: 50% 0; animation: devoile 2.6s cubic-bezier(.4, 0, .2, 1) .2s both; }
    @keyframes devoile { from { transform: scaleY(0); } }
    .balayage { animation: entree 2.6s cubic-bezier(.4, 0, .2, 1) .2s both, ronde 11s linear 3.4s infinite; }
    @keyframes entree { from { transform: translateY(0); opacity: 1; } to { transform: translateY(${course}px); opacity: 0; } }
    @keyframes ronde { 0% { transform: translateY(0); opacity: 0; } 8% { opacity: 1; } 55% { transform: translateY(${course}px); opacity: 0; } 100% { transform: translateY(${course}px); opacity: 0; } }
    .e1 { animation: scintille 5s ease-in-out infinite alternate; }
    .e2 { animation: scintille 7s ease-in-out 1.5s infinite alternate; }
    .e3 { animation: scintille 9s ease-in-out 3s infinite alternate; }
    @keyframes scintille { to { opacity: .35; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .balayage { opacity: 0; } }
  </style>
  <defs>
    <clipPath id="cadre"><rect width="${L}" height="${H}" rx="${ARRONDI}"/></clipPath>
    <radialGradient id="voute" cx="50%" cy="0" r="75%">
      <stop offset="0" stop-color="rgb(116,167,255)" stop-opacity=".1"/>
      <stop offset=".62" stop-color="rgb(116,167,255)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nuit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0d18"/>
      <stop offset=".84" stop-color="#05060a"/>
    </linearGradient>
    <radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(lune.R * 1.9).toFixed(1)}">
      <stop offset=".42" stop-color="rgb(110,160,255)" stop-opacity="0"/>
      <stop offset=".5" stop-color="rgb(110,160,255)" stop-opacity="${(0.07 + 0.13 * plein).toFixed(3)}"/>
      <stop offset=".74" stop-color="rgb(80,120,255)" stop-opacity="${(0.03 + 0.06 * plein).toFixed(3)}"/>
      <stop offset="1" stop-color="rgb(60,90,255)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="faisceau" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgb(169,200,255)" stop-opacity="0"/>
      <stop offset=".5" stop-color="rgb(169,200,255)" stop-opacity=".22"/>
      <stop offset="1" stop-color="rgb(169,200,255)" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="disque"><circle cx="${lune.cx}" cy="${lune.cy}" r="${lune.R + 3}"/></clipPath>
    <mask id="revele"><rect class="devoile" x="${lune.cx - lune.R - 10}" y="${lune.cy - lune.R - 10}" width="${2 * lune.R + 20}" height="${2 * lune.R + 20}" fill="#fff"/></mask>
  </defs>
  <g clip-path="url(#cadre)">
  <rect width="${L}" height="${H}" fill="url(#nuit)"/>
  <rect width="${L}" height="${H}" fill="url(#voute)"/>
  <rect width="${L}" height="${H}" fill="url(#halo)"/>
  ${dessinerEtoiles(f)}
  <circle cx="${lune.cx}" cy="${lune.cy}" r="${lune.R + 1}" fill="#06070c"/>
  <g mask="url(#revele)">
    ${points.svg}
  </g>
  <g clip-path="url(#disque)"><rect class="balayage" x="${lune.cx - lune.R - 10}" y="${lune.cy - lune.R - 40}" width="${2 * lune.R + 20}" height="40" fill="url(#faisceau)"/></g>
  ${textes.map(([cls, x, y, t, a]) => `<text class="${cls} apparait${a ? ` ${a}` : ''}" x="${x}" y="${y}">${echapper(t)}</text>`).join('\n  ')}
  <rect x="0.5" y="0.5" width="${L - 1}" height="${H - 1}" rx="${ARRONDI - 0.5}" fill="none" stroke="rgb(169,200,255)" stroke-opacity=".15"/>
  </g>
</svg>
`;
  writeFileSync(join(RACINE, 'images', `${nom}.svg`), svg, 'utf8');
  console.log(`${nom}.svg : ${points.total} points ; ${Math.round(Buffer.byteLength(svg) / 1024)} Ko`);
};

console.log(`${dateTexte} : ${lignePhase}`);
for (const [nom, f] of Object.entries(FORMATS)) fabriquer(nom, f);
