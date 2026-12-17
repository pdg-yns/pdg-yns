// Pièces communes aux panneaux du profil (cyber, outils) : polices réduites au texte du panneau,
// fond de nuit de la bannière, étoiles qui scintillent, cadre arrondi.
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { melange } from './lune.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, '..');
export const ARRONDI = 28;

// Chaque panneau n'embarque que les lettres qu'il affiche (quelques Ko au lieu de 20).
export const polices = (texte) => JSON.parse(execFileSync('python', [join(ICI, 'polices.py'), '--texte', texte], { encoding: 'utf8' }));

export const stylePolices = (f) => `
    @font-face { font-family: 'Hanken'; font-weight: 400; src: url(data:font/woff2;base64,${f['hanken-400']}) format('woff2'); }
    @font-face { font-family: 'Hanken'; font-weight: 600; src: url(data:font/woff2;base64,${f['hanken-600']}) format('woff2'); }
    @font-face { font-family: 'Martian'; font-weight: 400; src: url(data:font/woff2;base64,${f['martian-400']}) format('woff2'); }`;

// Mêmes classes de texte que la bannière.
export const styleTextes = `
    .h { font-family: 'Hanken', system-ui, sans-serif; }
    .m { font-family: 'Martian', ui-monospace, monospace; letter-spacing: 0.06em; }
    .clair { fill: #eceff4; } .moyen { fill: #8c93a0; } .discret { fill: #7a818d; }
    .e1 { animation: scintille 5s ease-in-out infinite alternate; }
    .e2 { animation: scintille 7s ease-in-out 1.5s infinite alternate; }
    .e3 { animation: scintille 9s ease-in-out 3s infinite alternate; }
    @keyframes scintille { to { opacity: .35; } }`;

export const defsFond = (L, H) => `
    <clipPath id="cadre"><rect width="${L}" height="${H}" rx="${ARRONDI}"/></clipPath>
    <radialGradient id="voute" cx="50%" cy="0" r="75%">
      <stop offset="0" stop-color="rgb(116,167,255)" stop-opacity=".1"/>
      <stop offset=".62" stop-color="rgb(116,167,255)" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nuit" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0d18"/>
      <stop offset=".84" stop-color="#05060a"/>
    </linearGradient>`;

export const fond = (L, H) => `<rect width="${L}" height="${H}" fill="url(#nuit)"/>
  <rect width="${L}" height="${H}" fill="url(#voute)"/>`;

export const bord = (L, H) => `<rect x="0.5" y="0.5" width="${L - 1}" height="${H - 1}" rx="${ARRONDI - 0.5}" fill="none" stroke="rgb(169,200,255)" stroke-opacity=".15"/>`;

// Étoiles semées au hasard (graine fixe : même ciel à chaque passage), sauf là où libre(x, y) est faux.
export const etoiles = (L, H, graine, libre) => {
  const alea = melange(graine);
  const groupes = [[], [], []];
  const n = Math.round((L * H) / 5200);
  for (let k = 0; k < n; k++) {
    const x = alea() * L; const y = alea() * H; const s = alea() < 0.12 ? 1.6 : 1; const a = 0.18 + alea() * 0.5;
    const g = (alea() * 3) | 0;
    if (x < 14 || y < 14 || x > L - 14 || y > H - 14 || !libre(x, y)) continue;
    groupes[g].push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s}" height="${s}" fill-opacity="${a.toFixed(2)}"/>`);
  }
  return `<g fill="rgb(220,232,255)">${groupes.map((g, i) => `<g class="e${i + 1}">${g.join('')}</g>`).join('')}</g>`;
};

export const echapper = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const nombre = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); // 5597 → 5 597 (espace fine)
