// Rend README.md avec le moteur de GitHub (API /markdown, via gh), pour l'aperçu local.
// Ce que GitHub retire (style, script, iframe, svg écrit dans la page) disparaît donc aussi de l'aperçu.
// Écrit aussi une version figée (animations coupées) pour les captures d'écran : apercu/index.html?fige.
// Usage : node outils/apercu.mjs  →  apercu/readme.html, apercu/readme-fige.html, apercu/fige/*.svg
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const GH = process.env.GH || 'gh';
const texte = readFileSync(join(RACINE, 'README.md'), 'utf8');
const html = execFileSync(GH, ['api', '-X', 'POST', 'markdown', '-f', `text=${texte}`, '-f', 'mode=gfm'], { encoding: 'utf8' });
// Les images du dépôt sont servies depuis la racine du dépôt ; l'aperçu est un dossier plus bas.
const local = html.replace(/(src|srcset)="images\//g, '$1="../images/');
writeFileSync(join(RACINE, 'apercu', 'readme.html'), local, 'utf8');

const FIGE = '* { animation: none !important; } .balayage { opacity: 0; } .trait { stroke-dashoffset: 0 !important; }';
mkdirSync(join(RACINE, 'apercu', 'fige'), { recursive: true });
for (const f of readdirSync(join(RACINE, 'images'), { recursive: true }).filter((n) => n.endsWith('.svg'))) {
  const svg = readFileSync(join(RACINE, 'images', f), 'utf8');
  mkdirSync(dirname(join(RACINE, 'apercu', 'fige', f)), { recursive: true });
  writeFileSync(join(RACINE, 'apercu', 'fige', f), svg.includes('</style>') ? svg.replace('</style>', `${FIGE}</style>`) : svg, 'utf8');
}
writeFileSync(join(RACINE, 'apercu', 'readme-fige.html'), local.replace(/\.\.\/images\//g, 'fige/'), 'utf8');
console.log(`readme.html : ${html.length} caractères`);
