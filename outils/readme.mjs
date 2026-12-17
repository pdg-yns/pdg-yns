// Écrit README.md : la bannière du jour, le panneau cyber, les constellations d'outils, une ligne de fin.
// Usage : node outils/readme.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://yanis-portfolio.com';

const banniere = '<a href="' + SITE + '"><picture>'
  + '<source media="(max-width: 767px)" srcset="images/ciel-mobile.svg">'
  + '<img src="images/ciel.svg" width="100%" alt="Yanis Pedregal. Conseiller en boutique télécom. '
  + 'Je fais des outils utiles, en télécom et en cybersécurité, et je les partage ici. '
  + 'Dessin : la lune de ce soir, en points."></picture></a>';

// Une image par panneau, avec sa version téléphone (GitHub passe sur une seule colonne sous 768 px).
const panneau = (lien, nom, alt) => `<a href="${lien}"><picture>`
  + `<source media="(max-width: 767px)" srcset="images/${nom}-mobile.svg">`
  + `<img src="images/${nom}.svg" width="100%" alt="${alt}"></picture></a>`;

const cyber = panneau('https://tryhackme.com/p/pdg.yns', 'cyber',
  'Cybersécurité : top 1 % du classement TryHackMe, ligue la plus haute Diamond, plus longue série de 92 jours, '
  + 'parcours Jr Penetration Tester en cours. Mon année 2026 dessinée jour par jour en points.');
const outils = '<picture><source media="(max-width: 767px)" srcset="images/outils-mobile.svg">'
  + '<img src="images/outils.svg" width="100%" alt="Les outils que j\'utilise. Cyber : Kali Linux, Nmap, Burp Suite, Metasploit, Hashcat, Splunk. '
  + 'Réseau : Wireshark, Cisco, Cloudflare, nginx, WireGuard. Code et système : Linux, Python, JavaScript, Node.js, Git, Bash, Docker."></picture>';

// Pas de ligne vide à l'intérieur d'un bloc HTML : GitHub y reprendrait le Markdown.
const texte = `${banniere}

${cyber}

${outils}

<p>Mes outils seront publiés ici, chacun dans son dépôt : cyber, télécom, réseau.</p>

<p><sub>Mon portfolio : <a href="${SITE}">yanis-portfolio.com</a>. La lune de la bannière est dessinée en points d'après sa phase réelle. Le code des images est dans <a href="outils">outils</a>.</sub></p>
`;

writeFileSync(join(RACINE, 'README.md'), texte, 'utf8');
console.log(`README.md : ${Buffer.byteLength(texte)} octets`);
