# Trait de génie

Jeu de foot 3D pour téléphone : trace la trajectoire du ballon au doigt, marque, mène ta carrière de club.

## Contenu

- `jeu/` : le jeu complet, prêt à ouvrir (site statique).
- `sources/` : images reçues de ChatGPT, dans leur état d'origine.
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

1. **Décors** : le quartier est fait en haute définition. Remplacer plage (1), station (2), stade de nuit (3) et finale (4), encore issus de petites vignettes agrandies. Images attendues : paysage 1536 × 1024, sans joueur ni texte. Commande : `outils/images/decor.py`.
2. **Joueurs** : remplacer les corps et visages par un modèle 3D importé (`.glb` avec squelette). Il faudra relier son squelette aux animations de `avatar.js`, garder une version légère pour les joueurs éloignés et conserver maillots, numéros et teintes de peau réglables.
3. **Blasons** : 16 clubs sur 40 ont un blason dessiné en SVG. Une image les remplacerait : la poser dans `jeu/img/blasons/` et ajouter l'id dans `PIC`.
4. **Fluidité** : jamais mesurée sur un vrai téléphone. Les Réglages du jeu affichent les images par seconde.

Le niveau 23 « Labyrinthe » a été assoupli : le joueur automatique marque maintenant dans les 25 niveaux.

`sources/chatgpt-lot-1` est une planche unique : `outils/images/cut.py` en a tiré les blasons, icônes, coiffures, trophées et public. Son agrandissement ×4 (`plate4.png`, 27 Mo) n'est pas fourni ; `up.py` le refait avec le modèle Real-ESRGAN x4plus (ncnn).
