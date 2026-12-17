"""Avatar GitHub : le « P lune » du site, redressé, avec de la profondeur.

Usage :
  python outils/avatar.py essais   → planche de comparaison des géométries (dossier de travail)
  python outils/avatar.py          → images/avatar.svg (le fichier à mettre en photo de profil)

Même fût, même cercle et mêmes couleurs que le logo du site yanis-portfolio.com.
La fonction croissant du kit suppose des pointes au milieu de la hauteur ; celle-ci accepte des pointes
en haut et en bas (panse d'un vrai P) en choisissant le bon arc.
"""
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent


def f(v):
    """Nombre court pour le SVG : deux décimales au plus, sans zéros inutiles."""
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s == '-0' else s

NUIT, TEXTE, BLEU = '#050507', '#eceff4', '#a9c8ff'

# Le fût du site : x 58 à 86, du haut 36 au bas 220. La panse (cercle R 60) dépasse le haut du fût de 2.
FUT = dict(g=58, w=28, haut=36, bas=220)
R = 60
CY = 94

# recul : distance entre les pointes et le centre du cercle. Grand recul = pointes vers le milieu
# (le croissant actuel) ; petit recul = pointes en haut et en bas, comme la panse d'un vrai P.
GEOMETRIES = {
    'actuel': dict(recul=37, T=31, ecart=12),
    'pointes hautes': dict(recul=18, T=34, ecart=10),
    'accroché': dict(recul=18, T=34, ecart=0),
    'pointes hautes, serré': dict(recul=12, T=35, ecart=6),
}


def croissant(x_fut, cy, R, T, recul, ecart):
    """Cercle R moins un cercle d'ombre décalé à gauche. Pointes à `recul` à gauche du centre,
    à `ecart` du fût ; épaisseur T au plus large (à droite). Renvoie (chemin, bord droit, cercles)."""
    import math
    xc = x_fut + ecart + recul
    s = (R * R - (R - T) ** 2) / (2 * (recul + R - T))   # décalage du cercle d'ombre
    Rs = R - T + s
    xs = xc - s
    xi, yi = xc - recul, math.sqrt(R * R - recul * recul)
    grand_ext = 1 if recul > 0 else 0          # arc extérieur par la droite
    grand_int = 1 if xi < xs else 0            # arc d'ombre par la droite
    chemin = (f'M{f(xi)} {f(cy - yi)}A{f(R)} {f(R)} 0 {grand_ext} 1 {f(xi)} {f(cy + yi)}'
              f'A{f(Rs)} {f(Rs)} 0 {grand_int} 0 {f(xi)} {f(cy - yi)}Z')
    return chemin, xc + R, dict(xc=xc, R=R, xs=xs, Rs=Rs, yi=yi, xi=xi)


def p(geo, c_fut=TEXTE, c_lune=BLEU):
    g, w, haut, bas = FUT['g'], FUT['w'], FUT['haut'], FUT['bas']
    chemin, droite, _ = croissant(g + w, CY, R, geo['T'], geo['recul'], geo['ecart'])
    dx = 128 - (g + droite) / 2
    return (f'<g transform="translate({f(dx)} 0)">'
            f'<rect x="{g}" y="{haut}" width="{w}" height="{bas - haut}" fill="{c_fut}"/>'
            f'<path d="{chemin}" fill="{c_lune}"/></g>')


def essais():
    cases = []
    for i, (nom, geo) in enumerate(GEOMETRIES.items()):
        x = i * 296
        cases.append(f'<g transform="translate({x + 20} 20)"><rect width="256" height="256" rx="128" fill="{NUIT}"/>'
                     f'{p(geo)}'
                     f'<line x1="0" y1="36" x2="256" y2="36" stroke="#ff9a9a" stroke-opacity=".35"/>'
                     f'<text x="128" y="300" fill="#8c93a0" font-family="Segoe UI, sans-serif" font-size="16" '
                     f'text-anchor="middle">{nom}</text></g>')
    l = 296 * len(GEOMETRIES) + 20
    sortie = ICI.parent / 'apercu' / 'essais-avatar.svg'
    sortie.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l} 340" width="{l}" height="340">'
                      f'<rect width="{l}" height="340" fill="#0d1117"/>{"".join(cases)}</svg>\n',
                      encoding='utf-8', newline='\n')
    print(sortie)


RETENUE = GEOMETRIES['pointes hautes']


def avatar(taille=460):
    """Le P droit devant sa lune : disque entier en points très pâles (lumière cendrée) derrière le fût,
    croissant éclairé en dégradé, halo bleuté, quelques étoiles. Pensé pour le rond de GitHub."""
    import math
    import random
    g, w, haut, bas = FUT['g'], FUT['w'], FUT['haut'], FUT['bas']
    geo = RETENUE
    chemin, droite, c = croissant(g + w, CY, R, geo['T'], geo['recul'], geo['ecart'])
    dx = 128 - (g + droite) / 2
    xc, xs, Rs = c['xc'] + dx, c['xs'] + dx, c['Rs']

    # Lumière cendrée : grille de points dans le disque, hors croissant, plus visibles vers le bord.
    pas = 3.2
    points = []
    y = CY - R + pas / 2
    while y < CY + R:
        x = xc - R + pas / 2
        while x < xc + R:
            d2 = ((x - xc) ** 2 + (y - CY) ** 2) / (R * R)
            dans_ombre = (x - xs) ** 2 + (y - CY) ** 2 < (Rs - 1.2) ** 2
            if d2 < 0.985 and dans_ombre:
                nz = math.sqrt(1 - d2)
                a = 0.10 + 0.32 * (1 - nz) ** 2
                points.append(f'<rect x="{f(x - 0.8)}" y="{f(y - 0.8)}" width="1.6" height="1.6" fill-opacity="{f(a)}"/>')
            x += pas
        y += pas

    alea = random.Random(7)
    etoiles = []
    for _ in range(60):
        x, y = alea.uniform(8, 248), alea.uniform(8, 248)
        if (x - 128) ** 2 + (y - 128) ** 2 > 122 ** 2:
            continue  # hors du rond de l'avatar
        if (x - xc) ** 2 + (y - CY) ** 2 < (R + 16) ** 2 or (g + dx - 10 < x < g + w + dx + 10 and haut - 10 < y < bas + 10):
            continue
        s = 1.1 if alea.random() < 0.15 else 0.7
        etoiles.append(f'<rect x="{f(x)}" y="{f(y)}" width="{s}" height="{s}" fill-opacity="{f(alea.uniform(0.2, 0.7))}"/>')

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="{taille}" height="{taille}" role="img">
<title>Yanis Pedregal</title>
<defs>
  <radialGradient id="ciel" cx="{f((xc + 10) / 256)}" cy="{f((CY - 6) / 256)}" r=".85">
    <stop offset="0" stop-color="#141c36"/><stop offset=".45" stop-color="#0a0d18"/><stop offset="1" stop-color="{NUIT}"/>
  </radialGradient>
  <radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="{f(xc + 8)}" cy="{f(CY)}" r="{f(R * 1.9)}">
    <stop offset=".45" stop-color="#6ea0ff" stop-opacity="0"/>
    <stop offset=".54" stop-color="#6ea0ff" stop-opacity=".16"/>
    <stop offset=".75" stop-color="#5078ff" stop-opacity=".05"/>
    <stop offset="1" stop-color="#3c5aff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="eclat" gradientUnits="userSpaceOnUse" cx="{f(c['xc'] + R * 0.55)}" cy="{f(CY - R * 0.35)}" r="{f(R * 1.25)}">
    <stop offset="0" stop-color="#eef3ff"/><stop offset=".45" stop-color="{BLEU}"/><stop offset="1" stop-color="#7d9ff0"/>
  </radialGradient>
  <linearGradient id="fut" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f6f8fb"/><stop offset="1" stop-color="#d9dee8"/>
  </linearGradient>
</defs>
<rect width="256" height="256" fill="url(#ciel)"/>
<g fill="#dce8ff">{''.join(etoiles)}</g>
<rect width="256" height="256" fill="url(#halo)"/>
<circle cx="{f(xc)}" cy="{CY}" r="{R}" fill="#070a14"/>
<g fill="#a9c8ff">{''.join(points)}</g>
<path d="{chemin}" fill="url(#eclat)" transform="translate({f(dx)} 0)"/>
<rect x="{f(g + dx)}" y="{haut}" width="{w}" height="{bas - haut}" fill="url(#fut)"/>
</svg>
'''


if __name__ == '__main__':
    if sys.argv[1:] == ['essais']:
        essais()
    else:
        sortie = ICI.parent / 'images' / 'avatar.svg'
        sortie.write_text(avatar(), encoding='utf-8', newline='\n')
        print(sortie, round(sortie.stat().st_size / 1024), 'Ko')
