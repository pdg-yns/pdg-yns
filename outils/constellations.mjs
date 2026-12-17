// Panneau des outils : trois constellations (cyber, réseau, code et système). Chaque outil est une étoile,
// son logo dans un petit disque de nuit, reliée aux autres par un trait fin qui se dessine à l'arrivée.
// Logos : Simple Icons (CC0), seul le tracé est repris (voir sources/logos/LISEZMOI.txt).
// Usage : node outils/constellations.mjs  →  images/outils.svg (ordinateur) et images/outils-mobile.svg (téléphone)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RACINE, bord, defsFond, echapper, etoiles, fond, polices, stylePolices, styleTextes } from './commun.mjs';

// x, y : position dans un tiers de panneau de 400 × 460 (ordinateur). liens : indices des étoiles reliées.
const CONSTELLATIONS = [
  {
    nom: 'Cyber',
    etoiles: [
      ['parrotsecurity', 'Parrot OS', 90, 140], ['nmap', 'Nmap', 215, 118], ['burpsuite', 'Burp Suite', 330, 170],
      ['metasploit', 'Metasploit', 290, 288], ['hashcat', 'Hashcat', 160, 268], ['splunk', 'Splunk', 75, 372],
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5]],
  },
  {
    nom: 'Réseau',
    etoiles: [
      ['wireshark', 'Wireshark', 90, 160], ['cisco', 'Cisco', 215, 125], ['cloudflare', 'Cloudflare', 330, 215],
      ['nginx', 'nginx', 232, 308], ['wireguard', 'WireGuard', 100, 335],
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    nom: 'Code et système',
    etoiles: [
      ['linux', 'Linux', 90, 135], ['python', 'Python', 210, 165], ['javascript', 'JavaScript', 330, 125],
      ['nodedotjs', 'Node.js', 325, 268], ['git', 'Git', 205, 285], ['gnubash', 'Bash', 85, 262], ['docker', 'Docker', 140, 388],
    ],
    liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6]],
  },
];

// Tracé du logo (viewBox 24 × 24). Pas de logo libre pour Nmap : une étoile à quatre branches à la place.
const trace = (slug) => {
  const f = join(RACINE, 'sources', 'logos', `${slug}.svg`);
  if (!existsSync(f)) return null;
  const d = readFileSync(f, 'utf8').match(/<path[^>]*\sd="([^"]+)"/);
  if (!d || /[^MmLlHhVvCcSsQqTtAaZz0-9.,\s-]/.test(d[1])) throw new Error(`tracé inattendu : ${slug}`);
  return d[1];
};
// Logos en mot (plus larges que hauts) : un peu plus grands pour rester lisibles.
const ZOOM = { splunk: 1.35, cisco: 1.3 };
const ETOILE4 = 'M12 1.5 13.9 10.1 22.5 12 13.9 13.9 12 22.5 10.1 13.9 1.5 12 10.1 10.1Z';

const FORMATS = {
  outils: {
    L: 1200, H: 460, place: (k, x, y) => [k * 400 + x, y], titre: (k) => [k * 400 + 200, 64],
    r: 25, logo: 26, police: 16, nomTaille: 14, ecart: 48,
  },
  'outils-mobile': {
    L: 600, H: 1420, place: (k, x, y) => [40 + x * 1.3, 20 + k * 466 + 70 + (y - 110) * 1.05], titre: (k) => [300, 20 + k * 466 + 34],
    r: 32, logo: 32, police: 22, nomTaille: 17, ecart: 60,
  },
};

for (const [nom, F] of Object.entries(FORMATS)) {
  const { L, H } = F;
  const textes = CONSTELLATIONS.flatMap((c) => [c.nom.toUpperCase(), ...c.etoiles.map((e) => e[1])]).join('');
  const f = polices(textes);
  const positions = CONSTELLATIONS.map((c, k) => c.etoiles.map(([, , x, y]) => F.place(k, x, y)));
  const libre = (x, y) => positions.flat().every(([px, py]) => Math.hypot(x - px, y - py) > F.r + 40);

  let n = 0;
  const traits = CONSTELLATIONS.flatMap((c, k) => c.liens.map(([i, j]) => {
    const [x1, y1] = positions[k][i]; const [x2, y2] = positions[k][j];
    const long = Math.hypot(x2 - x1, y2 - y1).toFixed(1);
    return `<line class="trait" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-dasharray="${long}" stroke-dashoffset="${long}" style="animation-delay:${(0.4 + 0.12 * n++).toFixed(2)}s"/>`;
  }));
  let m = 0;
  const astres = CONSTELLATIONS.flatMap((c, k) => c.etoiles.map(([slug, libelle], i) => {
    const [x, y] = positions[k][i];
    const d = trace(slug) || ETOILE4;
    const t = F.logo * (ZOOM[slug] || 1); const s = t / 24;
    return `<g class="astre" style="animation-delay:${(0.2 + 0.06 * m++).toFixed(2)}s">`
      + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${F.r * 1.9}" fill="url(#lueur)"/>`
      + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${F.r}" fill="#0b1020" stroke="rgb(169,200,255)" stroke-opacity=".35"/>`
      + `<path transform="translate(${(x - t / 2).toFixed(1)} ${(y - t / 2).toFixed(1)}) scale(${s.toFixed(4)})" d="${d}" fill="rgb(220,232,255)"/>`
      + `<text class="h libelle" x="${x.toFixed(1)}" y="${(y + F.ecart).toFixed(1)}" text-anchor="middle" font-size="${F.police}">${echapper(libelle)}</text></g>`;
  }));
  const noms = CONSTELLATIONS.map((c, k) => {
    const [x, y] = F.titre(k);
    return `<text class="m discret" x="${x}" y="${y}" text-anchor="middle" font-size="${F.nomTaille}">${echapper(c.nom.toUpperCase())}</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" role="img" aria-labelledby="titre desc">
  <title id="titre">Les outils que j'utilise</title>
  <desc id="desc">${echapper(CONSTELLATIONS.map((c) => `${c.nom} : ${c.etoiles.map((e) => e[1]).join(', ')}.`).join(' '))}</desc>
  <style>${stylePolices(f)}${styleTextes}
    .libelle { fill: #c4ccd8; }
    .trait { stroke: rgb(169,200,255); stroke-opacity: .28; stroke-width: 1.2; animation: trace 1.1s cubic-bezier(.4, 0, .2, 1) both; }
    @keyframes trace { to { stroke-dashoffset: 0; } }
    .astre { animation: apparait 1s ease-out both; }
    @keyframes apparait { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .trait { stroke-dashoffset: 0; } }
  </style>
  <defs>${defsFond(L, H)}
    <radialGradient id="lueur">
      <stop offset=".5" stop-color="rgb(110,160,255)" stop-opacity=".16"/>
      <stop offset="1" stop-color="rgb(60,90,255)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#cadre)">
  ${fond(L, H)}
  ${etoiles(L, H, 53, libre)}
  ${noms.join('\n  ')}
  ${traits.join('\n  ')}
  ${astres.join('\n  ')}
  ${bord(L, H)}
  </g>
</svg>
`;
  writeFileSync(join(RACINE, 'images', `${nom}.svg`), svg, 'utf8');
  console.log(`${nom}.svg : ${Math.round(Buffer.byteLength(svg) / 1024)} Ko`);
}
