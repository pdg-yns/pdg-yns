"""Réduit les deux polices du site (Hanken Grotesk, Martian Mono) aux caractères du français,
fige les graisses utilisées, puis les écrit en base64 dans polices.json.

Une image SVG affichée par GitHub ne peut charger aucune police externe : la police doit être
dans le fichier. Figée et réduite au français, chaque police pèse une dizaine de kilo-octets au lieu de 35.
À relancer seulement si les polices du site changent.

  python outils/polices.py                    → polices.json (tout le français, pour la bannière du jour)
  python outils/polices.py --texte "Abc…"     → JSON sur la sortie, réduit aux seuls caractères donnés
                                                (cartes des projets : quelques Ko par carte)
"""
import base64
import io
import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ICI = Path(__file__).resolve().parent
SOURCES = ICI.parent / 'sources' / 'polices'  # polices du site, licence OFL (sources/polices/OFL.txt)
# Une instance fixe par graisse utilisée : bien plus léger que la police variable entière.
# Martian est pris à 87,5 % de largeur, comme les libellés du site (font-stretch: 87.5%).
HANKEN = SOURCES / 'hanken-grotesk-latin-wght-normal.woff2'
MARTIAN = SOURCES / 'martian-mono-latin-standard-normal.woff2'
POLICES = {
    'hanken-400': (HANKEN, {'wght': 400}),
    'hanken-600': (HANKEN, {'wght': 600}),
    'martian-400': (MARTIAN, {'wght': 400, 'wdth': 87.5}),
}

# ASCII imprimable, lettres accentuées du français, ponctuation typographique,
# espaces insécables (U+00A0, U+202F), symboles utiles (%, €, °, flèches simples).
CARACTERES = (
    ''.join(chr(c) for c in range(0x20, 0x7F))
    + 'àâäçéèêëîïôöùûüÿœæÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ'
    + '’‘“”«»–—…•·°€  →←↗'
)


def reduire(chemin: Path, axes: dict, texte: str = CARACTERES) -> bytes:
    police = instancer.instantiateVariableFont(TTFont(chemin), axes)
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['kern', 'liga', 'calt', 'tnum', 'lnum']
    options.name_IDs = []
    options.notdef_outline = True
    sous = subset.Subsetter(options)
    sous.populate(text=texte)
    sous.subset(police)
    sortie = io.BytesIO()
    police.flavor = 'woff2'
    police.recalcTimestamp = False  # garde la date de la police d'origine : même entrée, mêmes octets
    police.save(sortie)
    return sortie.getvalue()


def main() -> None:
    resultat = {}
    for nom, (chemin, axes) in POLICES.items():
        donnees = reduire(chemin, axes)
        resultat[nom] = base64.b64encode(donnees).decode('ascii')
        print(f'{nom}: {chemin.stat().st_size // 1024} Ko -> {len(donnees) // 1024} Ko')
    (ICI / 'polices.json').write_text(json.dumps(resultat), encoding='utf-8', newline='\n')


if __name__ == '__main__':
    import sys
    if len(sys.argv) == 3 and sys.argv[1] == '--texte':
        texte = sys.argv[2] + ' '
        sys.stdout.write(json.dumps({nom: base64.b64encode(reduire(chemin, axes, texte)).decode('ascii')
                                     for nom, (chemin, axes) in POLICES.items()}))
    else:
        main()
