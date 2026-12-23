# Trait de génie

Jeu de foot 3D pour téléphone : trace la trajectoire du ballon au doigt, marque, mène ta carrière de club.

## Contenu

- `jeu/` : le jeu complet, prêt à ouvrir (site statique).
- `sources/` : images d'origine, reçues de ChatGPT (lots 1 et 2) ou créées avec Canva (lot 3).
- `outils/images/` : agrandissement, détourage, découpe, décors.
- `outils/modele/` : fabrication du corps 3D des joueurs.
- `tests/` : parties jouées automatiquement et captures d'écran.
- `CLAUDE.md` : consignes lues par Claude Code à chaque session.

## Lancer le jeu sur un ordinateur

```bash
python3 tests/serve.py
```

Puis ouvrir http://127.0.0.1:8123. Ouvrir `index.html` directement ne marche pas : le navigateur bloque le chargement du corps 3D.

## Installer les tests

```bash
cd tests && npm install && pip install playwright pillow
python3 -m playwright install chromium
```

Si le téléchargement de Chromium est refusé, passer par npm :

```bash
npm install --no-save @sparticuz/chromium
export CHROMIUM=$(node -e "import('@sparticuz/chromium').then(async c=>console.log(await c.default.executablePath()))")
```

## Reste à faire

1. **Joueurs** : remplacer les corps et visages par un modèle 3D importé (`.glb` avec squelette). Le fichier reste à fournir, avec une licence qui permet de l'utiliser. Il faudra relier son squelette aux animations de `avatar.js`, garder une version légère pour les joueurs éloignés et conserver maillots, numéros et teintes de peau réglables.
2. **Fluidité** : jamais mesurée sur un vrai téléphone. Les Réglages du jeu affichent les images par seconde.

## Fait

- **Décors** : les cinq sont en haute définition. Commandes utilisées :

```bash
cd outils/images
python3 decor.py ../../sources/canva-lot-3/01-plage.jpg 1 --bas 1215 --gauche 1066 --largeur 1560
python3 decor.py ../../sources/canva-lot-3/02-station.jpg 2 --bas 1135
python3 decor.py ../../sources/canva-lot-3/03-stade-nuit.jpg 3 --bas 1200
python3 decor.py ../../sources/canva-lot-3/04-finale.jpg 4 --bas 1130
```

- **Blasons** : les 40 clubs ont une image. 24 viennent de la planche reçue, 16 de `outils/images/blasons.py`.

Le niveau 23 « Labyrinthe » a été assoupli : le joueur automatique marque maintenant dans les 25 niveaux.

`sources/chatgpt-lot-1` est une planche unique : `outils/images/cut.py` en a tiré les blasons, icônes, coiffures, trophées et public. Son agrandissement ×4 (`plate4.png`, 27 Mo) n'est pas fourni ; `up.py` le refait avec le modèle Real-ESRGAN x4plus (ncnn).
