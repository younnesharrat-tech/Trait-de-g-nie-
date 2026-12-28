# KickLine Soccer

(ancien nom : Trait de génie)

Jeu de foot 3D pour téléphone : trace la trajectoire du ballon au doigt, marque, mène ta carrière de club.

## Contenu

- `jeu/` : le jeu complet, prêt à ouvrir (site statique).
- `sources/` : images d'origine, reçues de ChatGPT (lots 1 à 3) ou créées avec Canva (lot 3), et base de la tête 3D (`tete/`).
- `outils/images/` : agrandissement, détourage, découpe, décors.
- `outils/modele/` : fabrication du corps 3D des joueurs.
- `tests/` : parties jouées automatiquement et captures d'écran.
- `CLAUDE.md` : consignes lues par Claude Code à chaque session.

## Mettre le jeu sur l'accueil du téléphone

1. Une seule fois, sur GitHub : Settings, Pages, « Deploy from a branch », choisir la branche du jeu et le dossier `/ (root)`, puis Save.
2. Ouvrir l'adresse donnée par GitHub dans Safari (iPhone) ou Chrome (Android) et suivre la carte affichée.
3. Pour emporter sa carrière : Réglages, « Emporter ma partie », puis « J'ai déjà une partie » dans l'appli.

Avant chaque envoi d'une nouvelle version : `python3 outils/appli.py`.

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

1. **Fluidité** : environ 50 images par seconde sur la vidéo d'une vraie partie (36 sur un corner) ; pas encore mesurée sur un téléphone plus modeste. Les Réglages du jeu affichent les images par seconde.
2. **Difficulté** : réglée sur des simulations (`tests/defi.js`), à confirmer par l'utilisateur en Division 1 et à l'étranger.
3. **Prise en main** : corrigée d'après cette vidéo (voir « Au doigt ») ; à revoir sur une nouvelle partie filmée, avec les vues automatiques près du but, les nouveaux lobs et les nouveaux duels.

4. **Langues** : 91 faites. Le féminin n'est accordé qu'en français. Traductions jamais relues par des personnes dont c’est la langue. Pas de kurde ni d'hébreu. Méthode : `outils/langues/LISEZ-MOI.md`.

## Fait

- **Appli** : icône, plein écran, jeu sans réseau, mises à jour toutes seules, partie emportée par un code. Essayée dans un navigateur qui imite l'iPhone et Android, pas encore sur un vrai téléphone.
- **Titres** : une cinématique pour chaque trophée (championnat, coupes, Europe, sélection, Coupe du monde), dix trophées en 3D ; le Trait d'or, remis au bout d'un tapis rouge.
- **Difficulté** : l'adversaire est plus ou moins fort selon sa place au classement ; le niveau monte de la Division 2 à la Division 1, puis aux cinq grands championnats ; ils marquent, et une occasion ratée se paie.
- **Hiérarchie des clubs** : une à cinq étoiles, on monte d'une marche à la fois, un club trop grand peut ne pas te garder.
- **Femmes** : on choisit homme ou femme au tout début ; avec une joueuse, toutes les équipes sont féminines, trois silhouettes, textes français accordés. Une petite étoile suit ton joueur. Le zoom à deux doigts s'apprend dans le tutoriel.
- **Langues** : tout le jeu (menus, tutoriel, commentaires, carrière) en 91 langues, choisies directement dans une liste alphabétique, sans lien avec la nation du joueur ; arabe de droite à gauche. Drapeaux : `flag-icons` de Panayiotis Lipiridis, licence MIT.
- **Gardiens et équipes** : six styles de gardien annoncés avant le match, écarts nets entre divisions, poteaux et barre qui rebondissent selon l'endroit touché, aide à la visée qui baisse contre les gros.
- **Progression** : un nombre maximum de points par saison, des niveaux de plus en plus chers, une réputation limitée par le niveau du club.

- **Carrière** : clubs inspirés des vrais (Royal Madrid, Paris Club, Olympus Massilia…), 194 nations, 116 championnats dont 3 proposés selon la nationalité, Europe obligatoire à 21 ans, Coupes d’Europe 1, 2 et 3, espoirs, tournoi continental et Coupe du monde avec tirage au sort animé.
- **Coupe du monde** : tous les quatre ans, de 20 à 36 ans ; un écran explique comment y arriver, étape par étape.
- **Coupes** : à égalité, prolongation puis tirs au but ; un penalty dans un match à élimination sur cinq, jamais en groupes.
- **Fin de carrière** : les qualités baissent dès 34 ans, retraite au plus tard à 40 ans.
- **Qualités** : chaque point se sent sur le terrain, mesuré (`tests/qualites.js`).
- **Vie de la carrière** : consigne du coach à chaque match, objectif du club sur la saison, journal après le match, prochains matchs, faits marquants, buteurs sur la feuille de match.
- **Hors du terrain** : 34 moments à choix avant les matchs, relations avec le coach, le vestiaire et les supporters, un rival qui te suit, derbys, brassard de capitaine, salaire, entourage et projets, cérémonie du Trait d'or, historique et records, anciens joueurs gardés en mémoire.
- **Ambiance** : matchs sous la pluie, en nocturne ou par temps normal, annoncés avant le coup d'envoi ; tribune qui chante, tape des mains et joue du tambour, rumeur qui monte près du but, vagues à la plage et vent à la station, réaction différente au but adverse à domicile et à l'extérieur.
- **Jeu** : tout se fait au trait (placée, puissante, enroulée, flottante, par-dessus). Frappes à vitesse réelle, gardien refait, plus de jauge, VAR coupée pour le moment, défenseurs plus rapides en match.
- **Matchs** : onze contre onze organisé (4-3-3 contre 4-4-2, blocs qui bougent avec le ballon) sur un terrain entier, 27 situations différentes (corner en quatre variantes, touche, deux contre un, centre en retrait, piège du hors-jeu, mêlée, changement d'aile…) sans répétition dans un match, attaquants parfois hors-jeu, corners et touches qui s'enchaînent, ballon perdu qu'on peut regagner aussitôt, fautes, coups francs variés, penaltys en match à élimination, passe possible à notre gardien.
- **Jeu en mouvement** : le receveur contrôle en avançant et part vers l'espace libre ; on peut tracer la suite pendant que la passe arrive pour jouer en une touche (passe ou reprise) ; un joueur serré dos au but remise seul quand un coéquipier est libre.
- **Explications** : chaque consigne en deux phrases (le geste, puis à quoi il sert), la vraie raison quand c'est raté, et une page « Comment jouer » en dessins depuis la pause et le tutoriel.
- **Gardiens** : le nôtre avance et dribble balle au pied ; celui d'en face s'efface d'un crochet, la cage reste vide.
- **Au doigt** : ramener le doigt sur le ballon annule le trait ; un tir tracé à côté d'un défenseur passe à côté ; les centres et les corners partent en l'air tout seuls ; le ballon part plus vite après le doigt ; l'image reste face au but au lieu de tourner à chaque passe ; plus aucun mot écrit sur la cage.
- **Balle levée progressive** : le ballon monte juste ce qu'il faut pour passer le défenseur, sans basculer d'un coup entre « au sol » et « en l'air ».
- **Frappes** : le joueur se place, pose son appui et touche vraiment le ballon ; 11 gestes (placée, puissante, enroulée, extérieur, piquée, volée, tête, talonnade, flottante, retourné, passe) et demi-tour quand il est dos au jeu.
- **Têtes** : un bon centre arrive sur la tête d'un coéquipier, le temps s'arrête, on trace de sa tête à la cage ; plus le centre est bon, plus la tête est forte. Cinquième action du tutoriel, et montrée au doigt les trois premières fois en match.
- **Toucher un coéquipier** : le jeu dit à quoi ça sert (le faire courir), montre le geste, puis rappelle de lui passer le ballon.
- **Nom du joueur** : choisi à la création, et demandé une fois à ceux qui avaient commencé avant.
- **Un seul geste à retenir** : tracer tout de suite = passe ou tir ; appui long (un anneau se remplit autour du ballon), puis tracer = dribble. Dans toutes les vues. Un trait rapide levé trop tôt continue tout seul jusqu'à la cage ou au coéquipier visé.
- **Dribble** : le joueur suit le trait avec le ballon ; crochet, double crochet, petit pont. Le jeu annonce avant de lâcher si ça passe ou si le défenseur prend le ballon ; on enchaîne passe, tir ou dribble sans attendre la fin. Feinte de frappe : trait vers la cage, puis retour sur le ballon.
- **Finesse du tir** : le gardien lit le début du trait ; une courbe qui change de côté, un tir masqué par un défenseur ou frappé à contre-pied le fait partir trop tard.
- **Clarté** : une consigne courte à chaque occasion, une croix rouge là où ton ballon serait coupé, une flèche sur le coéquipier le mieux placé si tu hésites, « Tu peux tirer ! » quand c'est ouvert. Réglable (« Avec les conseils »). Plus aucun joueur n'apparaît d'un coup à l'image.
- **Championnat** : jamais de penalty ni de tirs au but ; la compétition est écrite au-dessus du score.
- **Buts adverses** : racontés dans le fil du match. Le nombre d'occasions d'un match n'est jamais montré. Tu ne joues jamais le gardien. Si ton gardien perd le ballon, c'est but contre toi : l'adversaire part marquer dans ta cage vide.
- **Mouvements** : foulée calculée pied par pied (marche, trot, sprint, reculons, pas de côté), vrais appels des attaquants, défenseurs qui suivent leur homme sans lui marcher dessus, accélérations et freinages d'un vrai corps, chacun réagit à son rythme, faux appels, une-deux, coéquipiers libres qui lèvent le bras, gardiens vivants, gestes différents pour la passe, la frappe placée et la frappe puissante.
- **Animations** : raccord entre tous les gestes (plus de membre qui saute), 10 célébrations, coéquipiers qui viennent embrasser le buteur, réactions différentes après une occasion manquée.
- **Caméra** : vues télé, épaule et tactique, zoom à deux doigts ; elle voyage avec le ballon sur les passes et les tirs, sans à-coup ni zoom brusque ; face au but, elle se rapproche toute seule dès 28 m. Le jeu se joue debout, la vue paysage a été retirée.
- **Ralenti** : les beaux buts sont revus sous un ou deux angles (derrière le filet, au ras du sol, de côté, depuis le poteau) ; un toucher le passe, un réglage le coupe.
- **Entre les occasions** : les deux équipes jouent au milieu du terrain, au lieu d'un stade vide.
- **Précision du doigt** : un trait droit reste droit même si on part à côté du ballon, une passe tracée devant un joueur part vraiment devant lui (dosée pour qu'il arrive avec elle), lever le doigt ne décale plus le tir, deux fils dans la cage montrent l'endroit visé sous le pouce.
- **Caméra près du but** : aux abords de la surface, dans tous les modes, elle prend toute seule la meilleure vue selon la situation (juste derrière le joueur, plus haut s'il y a du monde, tournée vers la surface sur l'aile). Le bouton en haut à droite en change : vue auto, vue large, vue de dos. Leçon « La caméra » dans le tutoriel.
- **Lobs** : le ballon monte, plane et retombe comme un vrai, le receveur a le temps d'arriver dessous ; un gardien sorti se fait lober, ou revient claquer le ballon.
- **Changer d'avis** : une passe se remplace en traçant vers un autre joueur, tant que le pied n'a pas touché le ballon ; une relance (un coéquipier lancé dans la course) se remplace en lançant un autre joueur.
- **Prise en main** : un seul tutoriel de dix actions (dribble, passe, relance, une touche, par-dessus, tir, coup franc, penalty, effet, caméra), chacune précédée d'un exemple joué à l'écran, menus regroupés, points à répartir dans « Mon joueur » avec pastille rouge.
- **Coiffures** : 12 coupes refaites en vraies mèches (dreads, tresses, crête, mi-long, chignon…), afro et barbe en poils ; les vignettes de l'éditeur montrent la vraie coupe.
- **Têtes** : nouveau visage, d'après deux modèles CC-BY de Peter Charles (crédits dans `sources/tete/LISEZ-MOI.txt`).

- **Décors** : les cinq sont en haute définition. Commandes utilisées :

```bash
cd outils/images
python3 decor.py ../../sources/canva-lot-3/01-plage.jpg 1 --bas 1215 --gauche 1066 --largeur 1560
python3 decor.py ../../sources/canva-lot-3/02-station.jpg 2 --bas 1135
python3 decor.py ../../sources/canva-lot-3/03-stade-nuit.jpg 3 --bas 1200
python3 decor.py ../../sources/canva-lot-3/04-finale.jpg 4 --bas 1130
```

- **Blasons** : les 40 clubs ont une image. 24 viennent de la planche reçue, 16 de `outils/images/blasons.py`.

Les niveaux 23 « Labyrinthe » et 25 ont été assouplis : le joueur automatique marque maintenant dans les 25 niveaux.

`sources/chatgpt-lot-1` est une planche unique : `outils/images/cut.py` en a tiré les blasons, icônes, coiffures, trophées et public. Son agrandissement ×4 (`plate4.png`, 27 Mo) n'est pas fourni ; `up.py` le refait avec le modèle Real-ESRGAN x4plus (ncnn).
