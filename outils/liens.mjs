// Boutons de liens sous la bannière : LinkedIn, portfolio, TryHackMe, contact. Un bouton = une image,
// car sur GitHub une image ne peut porter qu'un seul lien. Même nuit, même bord bleuté que les panneaux.
// Usage : node outils/liens.mjs  →  images/liens/<nom>.svg
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RACINE, echapper, polices, stylePolices } from './commun.mjs';

// Le « P lune » du site, en petit : fût et croissant (même dessin que outils/avatar.py, pointes en haut).
const pLune = () => {
  const R = 60; const T = 34; const recul = 18; const ecart = 10; const cy = 94; const g = 58; const w = 28;
  const xc = g + w + ecart + recul;
  const s = (R * R - (R - T) ** 2) / (2 * (recul + R - T)); const Rs = R - T + s; const xs = xc - s;
  const xi = xc - recul; const yi = Math.sqrt(R * R - recul * recul);
  const f = (v) => Number(v.toFixed(2));
  const grandInt = xi < xs ? 1 : 0;
  const lune = `M${f(xi)} ${f(cy - yi)}A${R} ${R} 0 1 1 ${f(xi)} ${f(cy + yi)}A${f(Rs)} ${f(Rs)} 0 ${grandInt} 0 ${f(xi)} ${f(cy - yi)}Z`;
  const dx = 128 - (g + xc + R) / 2;
  return `<g transform="scale(${(24 / 256).toFixed(4)}) translate(${f(dx)} 0)"><rect x="${g}" y="36" width="${w}" height="184" fill="#eceff4"/><path d="${lune}" fill="#a9c8ff"/></g>`;
};

const logo = (slug) => {
  const d = readFileSync(join(RACINE, 'sources', 'logos', `${slug}.svg`), 'utf8').match(/<path[^>]*\sd="([^"]+)"/)[1];
  if (/[^MmLlHhVvCcSsQqTtAaZz0-9.,\s-]/.test(d)) throw new Error(`tracé inattendu : ${slug}`);
  return `<path d="${d}" fill="rgb(220,232,255)"/>`;
};

// Icônes dessinées ici : « in » dans un carré arrondi (pas de logo LinkedIn libre), enveloppe pour le contact.
const ICONES = {
  linkedin: '<rect x="1" y="1" width="22" height="22" rx="4.5" fill="rgb(220,232,255)"/>'
    + '<text x="12" y="17.6" text-anchor="middle" class="h" font-weight="600" font-size="15.5" fill="#0b1020">in</text>',
  portfolio: pLune(),
  tryhackme: logo('tryhackme'),
  contact: '<rect x="1.5" y="4.5" width="21" height="15" rx="2.5" fill="none" stroke="rgb(220,232,255)" stroke-width="1.8"/>'
    + '<path d="M2.5 6 12 13.2 21.5 6" fill="none" stroke="rgb(169,200,255)" stroke-width="1.8" stroke-linejoin="round"/>',
};

export const LIENS = [
  { nom: 'linkedin', libelle: 'LinkedIn', url: 'https://www.linkedin.com/in/yanis-pdg/' },
  { nom: 'portfolio', libelle: 'Portfolio', url: 'https://yanis-portfolio.com' },
  { nom: 'tryhackme', libelle: 'TryHackMe', url: 'https://tryhackme.com/p/pdg.yns' },
  { nom: 'contact', libelle: 'Contact', url: 'mailto:contact@yanis-portfolio.com' },
];

const L = 180; const H = 56;

if (process.argv[1] && process.argv[1].endsWith('liens.mjs')) {
  mkdirSync(join(RACINE, 'images', 'liens'), { recursive: true });
  const f = polices(LIENS.map((l) => l.libelle).join('') + 'in');
  for (const l of LIENS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" role="img" aria-label="${echapper(l.libelle)}">
  <style>${stylePolices(f)}
    .h { font-family: 'Hanken', system-ui, sans-serif; }
  </style>
  <defs>
    <linearGradient id="nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1222"/><stop offset="1" stop-color="#06070c"/></linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${L - 1}" height="${H - 1}" rx="${(H - 1) / 2}" fill="url(#nuit)" stroke="rgb(169,200,255)" stroke-opacity=".28"/>
  <g transform="translate(22 ${(H - 24) / 2})">${ICONES[l.nom]}</g>
  <text x="58" y="${H / 2 + 7}" class="h" font-weight="600" font-size="20" fill="#eceff4">${echapper(l.libelle)}</text>
</svg>
`;
    writeFileSync(join(RACINE, 'images', 'liens', `${l.nom}.svg`), svg, 'utf8');
  }
  console.log(`${LIENS.length} boutons`);
}
