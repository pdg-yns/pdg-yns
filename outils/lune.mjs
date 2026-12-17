// La lune en points, commune à la bannière (ciel.mjs) et aux cartes des projets (cartes.mjs).
// Texture (relief, mers, cratères), trame de points et teintes reprises de maquettes/e-lune/app.js
// (yanis-portfolio.com), pour que le profil GitHub et le site aient la même lune.

// ---------- Phase réelle ----------
// Angle de phase (Meeus, Astronomical Algorithms, ch. 48, version courte : ±0,5°).
// i = 0 : pleine lune ; i = π : nouvelle lune.
export const phaseLune = (date) => {
  const rad = Math.PI / 180;
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;
  const D = (297.8501921 + 445267.1114034 * T) % 360;
  const M = (357.5291092 + 35999.0502909 * T) % 360;
  const Mp = (134.9633964 + 477198.8675055 * T) % 360;
  const i = 180 - D
    - 6.289 * Math.sin(Mp * rad) + 2.1 * Math.sin(M * rad)
    - 1.274 * Math.sin((2 * D - Mp) * rad) - 0.658 * Math.sin(2 * D * rad)
    - 0.214 * Math.sin(2 * Mp * rad) - 0.11 * Math.sin(D * rad);
  const angle = (((i % 360) + 360) % 360);
  const iNorm = angle > 180 ? 360 - angle : angle;
  const croissante = (((D % 360) + 360) % 360) < 180;
  return { i: iNorm * rad, eclairee: (1 + Math.cos(iNorm * rad)) / 2, croissante };
};

export const nomPhase = ({ eclairee: k, croissante }) => {
  if (k < 0.02) return 'nouvelle lune';
  if (k > 0.98) return 'pleine lune';
  if (k > 0.47 && k < 0.53) return croissante ? 'premier quartier' : 'dernier quartier';
  if (k < 0.5) return croissante ? 'premier croissant' : 'dernier croissant';
  return croissante ? 'gibbeuse croissante' : 'gibbeuse décroissante';
};

// ---------- Bruit et texture ----------
export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lisser = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const melange = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hacher = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
const bruit = (x, y, z) => {
  const xi = Math.floor(x); const yi = Math.floor(y); const zi = Math.floor(z);
  const xf = x - xi; const yf = y - yi; const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf); const v = yf * yf * (3 - 2 * yf); const w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hacher(xi, yi, zi), hacher(xi + 1, yi, zi), u), l(hacher(xi, yi + 1, zi), hacher(xi + 1, yi + 1, zi), u), v),
    l(l(hacher(xi, yi, zi + 1), hacher(xi + 1, yi, zi + 1), u), l(hacher(xi, yi + 1, zi + 1), hacher(xi + 1, yi + 1, zi + 1), u), v),
    w,
  );
};
const fbm = (x, y, z, octaves) => {
  let somme = 0; let amp = 0.5; let f = 1; let total = 0;
  for (let o = 0; o < octaves; o++) { somme += amp * bruit(x * f, y * f, z * f); total += amp; amp *= 0.5; f *= 2; }
  return somme / total;
};
const TW = 512; const TH = 256;
const fabriquerTexture = () => {
  const tex = new Float32Array(TW * TH);
  for (let j = 0; j < TH; j++) {
    const lat = (0.5 - (j + 0.5) / TH) * Math.PI;
    const cl = Math.cos(lat); const sl = Math.sin(lat);
    for (let i = 0; i < TW; i++) {
      const lon = ((i + 0.5) / TW - 0.5) * 2 * Math.PI;
      const x = cl * Math.sin(lon); const y = sl; const z = cl * Math.cos(lon);
      let a = 0.7 + 0.3 * (fbm(x * 3 + 11, y * 3 + 7, z * 3 + 3, 4) - 0.5);
      const mers = lisser(0.5, 0.6, fbm(x * 1.4 + 50, y * 1.4 + 20, z * 1.4 + 9, 3));
      a -= 0.32 * mers;
      tex[j * TW + i] = a;
    }
  }
  // Cratères : cuvette sombre et rebord clair.
  const alea = melange(11);
  for (let k = 0; k < 320; k++) {
    const r = 0.014 + 0.13 * Math.pow(alea(), 3.2);
    const lat0 = Math.asin(alea() * 2 - 1) * 0.92;
    const lon0 = (alea() * 2 - 1) * Math.PI;
    const c = [Math.cos(lat0) * Math.sin(lon0), Math.sin(lat0), Math.cos(lat0) * Math.cos(lon0)];
    const portee = r * 1.6;
    const j0 = Math.max(0, Math.floor((0.5 - (lat0 + portee) / Math.PI) * TH));
    const j1 = Math.min(TH - 1, Math.ceil((0.5 - (lat0 - portee) / Math.PI) * TH));
    for (let j = j0; j <= j1; j++) {
      const lat = (0.5 - (j + 0.5) / TH) * Math.PI;
      const cl = Math.cos(lat);
      const dl = portee / Math.max(0.12, cl);
      const i0 = Math.floor(((lon0 - dl) / (2 * Math.PI) + 0.5) * TW);
      const i1 = Math.ceil(((lon0 + dl) / (2 * Math.PI) + 0.5) * TW);
      for (let ii = i0; ii <= i1; ii++) {
        const i = ((ii % TW) + TW) % TW;
        const lon = ((i + 0.5) / TW - 0.5) * 2 * Math.PI;
        const p = [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
        const d = Math.acos(borne(p[0] * c[0] + p[1] * c[1] + p[2] * c[2], -1, 1));
        if (d > portee) continue;
        const q = d / r;
        let delta = 0.16 * Math.exp(-(((q - 1) / 0.18) ** 2));
        if (q < 1) delta -= 0.24 * (1 - q * q);
        tex[j * TW + i] += delta;
      }
    }
  }
  return tex;
};
let texturePrete = null;
const texture = () => texturePrete || (texturePrete = fabriquerTexture());

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const NIVEAUX = 16;
// Teintes par niveau de lumière : bleu profond dans l'ombre, presque blanc au soleil.
const teinte = (n) => {
  const k = n / (NIVEAUX - 1);
  return {
    rgb: `rgb(${Math.round(60 + 188 * k ** 1.2)},${Math.round(100 + 152 * k)},255)`,
    a: Math.min(1, 0.34 + 0.8 * k),
  };
};

// Direction de la lumière pour un angle θ (0 : pleine lune, ±π : nouvelle lune, > 0 : éclairée à droite).
// hauteur : la lumière vient un peu d'en haut sur le site (0,28) ; 0 pour que la part éclairée
// corresponde exactement à la phase annoncée (bannière du jour).
export const lumiere = (theta, hauteur = 0) => {
  const v = [Math.sin(theta), hauteur, Math.cos(theta)];
  const n = Math.hypot(...v);
  return v.map((c) => c / n);
};

// Points de la lune : un chemin par teinte, chaque point écrit en relatif depuis le précédent.
// o : { cx, cy, R, lum, pas, point, exposant (0,8 bannière, 1,25 site), decal (0..1), assombrir (niveaux en moins),
//       cendre : opacité des points du côté nuit (par défaut, la teinte la plus sombre) }
export const dessinerPoints = (o) => {
  const { cx, cy, R, lum, pas = 5, point = 3, exposant = 0.8, decal = 0.37, assombrir = 2, limites, cendre } = o;
  const tex = texture();
  const INCL = 0.2; const ct = Math.cos(INCL); const st = Math.sin(INCL);
  const dec = (decal % 1) * TW;
  const L = limites || { x0: -Infinity, y0: -Infinity, x1: Infinity, y1: Infinity };
  const parTeinte = new Map();
  for (let gy = Math.ceil(Math.max(cy - R, L.y0) / pas); gy * pas <= Math.min(cy + R, L.y1); gy++) {
    const y = gy * pas; const dy = (y - cy) / R;
    if (dy <= -1 || dy >= 1) continue;
    const demi = Math.sqrt(1 - dy * dy) * R;
    for (let gx = Math.ceil(Math.max(cx - demi, L.x0) / pas); gx * pas <= Math.min(cx + demi, L.x1); gx++) {
      const x = gx * pas; const dx = (x - cx) / R;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;
      const nz = Math.sqrt(1 - d2); const ny = -dy; const nx = dx;
      const yy1 = ny * ct - nz * st; const z1 = ny * st + nz * ct;
      const u = ((Math.atan2(nx, z1) / (2 * Math.PI) + 0.5) * TW + dec) % TW;
      const v = Math.min(TH - 1, ((0.5 - Math.asin(borne(yy1, -1, 1)) / Math.PI) * TH) | 0);
      const ecl = Math.max(0, nx * lum[0] + ny * lum[1] + nz * lum[2]) ** exposant;
      const k = 0.035 + 1.45 * ecl;
      const bord = (1 - nz) ** 3 * (0.15 + 0.6 * ecl);
      const b = tex[v * TW + (u | 0)] * k + bord;
      let niveau;
      // Côté nuit : un point sur seize, très pâle (la lumière cendrée laisse deviner le disque).
      if (b < 0.05) {
        if (BAYER[(gy & 3) * 4 + (gx & 3)] < 0.9) continue;
        if (cendre !== undefined) {
          if (!parTeinte.has(0)) parTeinte.set(0, []);
          parTeinte.get(0).push([x, y]);
          continue;
        }
        niveau = 1;
      } else if (b < 0.32) {
        if (b / 0.32 < BAYER[(gy & 3) * 4 + (gx & 3)]) continue;
        niveau = Math.max(1, Math.min(5, (b * 32) | 0));
      } else niveau = Math.min(NIVEAUX - 1, (b * NIVEAUX) | 0);
      const n = Math.max(1, niveau - assombrir);
      if (!parTeinte.has(n)) parTeinte.set(n, []);
      parTeinte.get(n).push([x, y]);
    }
  }
  const morceaux = [];
  let total = 0;
  const arrondi = (v) => Math.round(v * 100) / 100;
  for (const [n, pts] of [...parTeinte.entries()].sort((a, b) => a[0] - b[0])) {
    let d = ''; let px = 0; let py = 0; let premier = true;
    for (const [x, y] of pts) {
      const ox = arrondi(x - point / 2); const oy = arrondi(y - point / 2);
      d += premier ? `M${ox} ${oy}` : `m${arrondi(ox - px)} ${arrondi(oy - py)}`;
      d += `h${point}v${point}h-${point}z`;
      px = ox; py = oy; premier = false;
    }
    total += pts.length;
    const t = n === 0 ? { rgb: teinte(1).rgb, a: cendre } : teinte(n);
    morceaux.push(`<path fill="${t.rgb}" fill-opacity="${t.a.toFixed(2)}" d="${d}"/>`);
  }
  return { svg: morceaux.join('\n    '), total };
};

export const echapper = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
