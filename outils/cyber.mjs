// Panneau cybersécurité : mon profil TryHackMe et mon année d'entraînement, jour par jour, en points de lune.
// Les chiffres viennent de sources/tryhackme.json, relevés sur le profil public (le site bloque les robots :
// pas de relevé automatique, on met le fichier à jour à la main et la date du relevé est écrite sur l'image).
// Usage : node outils/cyber.mjs  →  images/cyber.svg (ordinateur) et images/cyber-mobile.svg (téléphone)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RACINE, bord, defsFond, echapper, etoiles, fond, nombre, polices, stylePolices, styleTextes } from './commun.mjs';

const T = JSON.parse(readFileSync(join(RACINE, 'sources', 'tryhackme.json'), 'utf8'));
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// Un mois tient dans moins de trois colonnes : on écrit son initiale, au début du mois.
const COURTS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const [a, m, j] = T.releve.split('-').map(Number);
const releve = `Relevé le ${j} ${MOIS[m - 1]} ${a}`;

// Grille de TryHackMe : 11 jours par colonne, colonne après colonne. Jour n → colonne n / 11, ligne n % 11.
const LIGNES = T.activite.length;
const COLONNES = Math.max(...T.activite.map((l) => l.length));
const debutMois = Array.from({ length: 12 }, (_, k) => {
  const jour = Math.round((Date.UTC(T.activite_annee, k, 1) - Date.UTC(T.activite_annee, 0, 1)) / 86400000);
  return Math.floor(jour / LIGNES);
});

// Un niveau d'activité = une taille et une teinte de point, de la poussière d'étoile au plein clair de lune.
const NIVEAUX = [
  { c: 1.6, f: 'rgb(169,200,255)', o: 0.16 },
  { c: 5, f: 'rgb(96,128,220)', o: 0.8 },
  { c: 7, f: 'rgb(130,165,245)', o: 0.9 },
  { c: 9, f: 'rgb(169,200,255)', o: 1 },
  { c: 11, f: 'rgb(220,232,255)', o: 1 },
];

const grille = (x0, y0, pas) => {
  const colonnes = [];
  for (let c = 0; c < COLONNES; c++) {
    const pts = [];
    for (let l = 0; l < LIGNES; l++) {
      const v = T.activite[l][c];
      if (v === undefined || v === ' ') continue;
      const n = NIVEAUX[Number(v)];
      const cx = x0 + c * pas + pas / 2; const cy = y0 + l * pas + pas / 2;
      pts.push(`<rect x="${(cx - n.c / 2).toFixed(1)}" y="${(cy - n.c / 2).toFixed(1)}" width="${n.c}" height="${n.c}" fill="${n.f}" fill-opacity="${n.o}"/>`);
    }
    // Les colonnes s'allument de janvier à décembre, une seule fois.
    colonnes.push(`<g class="col" style="animation-delay:${(0.3 + c * 0.05).toFixed(2)}s">${pts.join('')}</g>`);
  }
  return colonnes.join('\n    ');
};

const moisGrille = (x0, y, pas, taille) => debutMois
  .map((c, k) => `<text class="m discret" x="${x0 + c * pas}" y="${y}" font-size="${taille}">${COURTS[k]}</text>`)
  .join('');

const STATS = [
  [T.ligue, 'ligue la plus haute'],
  [`${T.serie} jours`, 'plus longue série'],
  [String(T.capacite), 'score de capacité'],
];

const FORMATS = {
  cyber: {
    L: 1200, H: 440,
    repere: [72, 84, 14], titre: [68, 178, 84], sous: [74, 218, 25],
    stats: { x: [74, 268, 452], yv: 292, yl: 320, tv: 34, tl: 13 },
    parcours: [[74, 380, 20, `Parcours en cours : ${T.parcours}`]],
    grille: { x0: 618, y0: 150, pas: 15, ymois: 134, tmois: 12 },
    legende: [[618, 352, 18, 'h moyen', `Mon année ${T.activite_annee} : ${nombre(T.evenements)} événements`], [618, 380, 12, 'm discret', releve.toUpperCase()]],
  },
  'cyber-mobile': {
    L: 600, H: 860,
    repere: [46, 72, 16], titre: [42, 162, 80], sous: [48, 204, 26],
    stats: { lignes: true, x: 48, xl: 250, y: [282, 330, 378], tv: 32, tl: 15 },
    parcours: [[48, 446, 24, 'Parcours en cours :'], [48, 478, 24, T.parcours]],
    grille: { x0: 45, y0: 560, pas: 15, ymois: 544, tmois: 13 },
    legende: [[48, 776, 22, 'h moyen', `Mon année ${T.activite_annee} : ${nombre(T.evenements)} événements`], [48, 810, 15, 'm discret', releve.toUpperCase()]],
  },
};

for (const [nom, F] of Object.entries(FORMATS)) {
  const { L, H } = F;
  const textes = [
    `TRYHACKME : ${T.pseudo.toUpperCase()}`, T.classement, 'du classement TryHackMe',
    ...STATS.flat(), ...F.parcours.map((p) => p[3]), ...F.legende.map((l) => l[4]), ...COURTS,
  ];
  const f = polices(textes.join(''));
  const G = F.grille;
  const largeurGrille = COLONNES * G.pas; const hauteurGrille = LIGNES * G.pas;
  const libre = (x, y) => (nom === 'cyber' ? x > 600 && (y < G.ymois - 24 || y > 400) : y < 40 || (x > 420 && y > 90 && y < 230));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" role="img" aria-labelledby="titre desc">
  <title id="titre">Cybersécurité : mon profil TryHackMe</title>
  <desc id="desc">${echapper(`${T.classement} du classement TryHackMe (profil ${T.pseudo}). Ligue la plus haute : ${T.ligue}. Plus longue série : ${T.serie} jours. Score de capacité : ${T.capacite}. Parcours en cours : ${T.parcours}. Mon année ${T.activite_annee} : ${T.evenements} événements, dessinés jour par jour en points. ${releve}.`)}</desc>
  <style>${stylePolices(f)}${styleTextes}
    .apparait { animation: apparait 1.4s cubic-bezier(.2, .7, .2, 1) both; }
    @keyframes apparait { from { opacity: 0; transform: translateY(10px); } }
    .col { animation: allume .6s ease-out both; }
    @keyframes allume { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  </style>
  <defs>${defsFond(L, H)}
    <radialGradient id="lueur" gradientUnits="userSpaceOnUse" cx="${G.x0 + largeurGrille * 0.72}" cy="${G.y0 + hauteurGrille / 2}" r="${largeurGrille * 0.55}">
      <stop offset="0" stop-color="rgb(110,160,255)" stop-opacity=".12"/>
      <stop offset="1" stop-color="rgb(60,90,255)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#cadre)">
  ${fond(L, H)}
  <rect width="${L}" height="${H}" fill="url(#lueur)"/>
  ${etoiles(L, H, 41, libre)}
  <text class="m discret apparait" x="${F.repere[0]}" y="${F.repere[1]}" font-size="${F.repere[2]}">${echapper(`TRYHACKME : ${T.pseudo.toUpperCase()}`)}</text>
  <text class="h clair apparait" x="${F.titre[0]}" y="${F.titre[1]}" font-size="${F.titre[2]}" font-weight="600" letter-spacing="-0.02em">${echapper(T.classement)}</text>
  <text class="h moyen apparait" x="${F.sous[0]}" y="${F.sous[1]}" font-size="${F.sous[2]}">du classement TryHackMe</text>
  ${STATS.map(([v, l], i) => {
    const S = F.stats;
    const [xv, yv, xl, yl] = S.lignes ? [S.x, S.y[i], S.xl, S.y[i] - 4] : [S.x[i], S.yv, S.x[i], S.yl];
    return `<text class="h clair apparait" x="${xv}" y="${yv}" font-size="${S.tv}" font-weight="600">${echapper(v)}</text><text class="m discret apparait" x="${xl}" y="${yl}" font-size="${S.tl}">${echapper(l)}</text>`;
  }).join('\n  ')}
  ${F.parcours.map(([x, y, t, s]) => `<text class="h moyen apparait" x="${x}" y="${y}" font-size="${t}">${echapper(s)}</text>`).join('\n  ')}
  ${moisGrille(G.x0, G.ymois, G.pas, G.tmois)}
  <g>
    ${grille(G.x0, G.y0, G.pas)}
  </g>
  ${F.legende.map(([x, y, t, c, s]) => `<text class="${c}" x="${x}" y="${y}" font-size="${t}">${echapper(s)}</text>`).join('\n  ')}
  ${bord(L, H)}
  </g>
</svg>
`;
  writeFileSync(join(RACINE, 'images', `${nom}.svg`), svg, 'utf8');
  console.log(`${nom}.svg : ${Math.round(Buffer.byteLength(svg) / 1024)} Ko`);
}
