# Trait de génie — consignes pour Claude Code

Jeu de foot 3D pour téléphone : on trace la trajectoire du ballon au doigt, façon Score! Hero, avec carrière de club et avatar.
Parler français à l'utilisateur, réponses courtes : il lit sur téléphone.

## Ce qui tourne

Site statique, sans étape de compilation. `jeu/index.html` charge `jeu/js/*` et `jeu/img/*`.
Three.js r160 (jsdelivr, secours unpkg) et Google Fonts (Kanit, Barlow, Barlow Condensed). Aucun autre serveur externe.

| Fichier | Rôle |
|---|---|
| `js/sim.js` | Moteur pur, sans rendu : ballon, défenseurs, gardien, solveur `T.solve`. Hasard uniquement par `T.rng(seed)` |
| `js/levels.js` | 25 niveaux, objectifs, mode sans fin `endless`, actions de match `action(h, seed, o)` |
| `js/ligues.js` | Données : 32 championnats (`LGD`), 3 championnats de départ par nationalité (`STARTS`), noms des tournois par continent (`CONT`) |
| `js/worker.js` | Calcule les actions de match hors du fil principal |
| `js/club.js` | 380 clubs : 40 dans `RAW` (id 0 à 39, blason en image), les autres dans `ligues.js` (id = 1000 + ligue × 30 + division × 10 + rang, blason SVG), inspirés des vrais par la ville, le surnom et les couleurs ; 49 nations `NRAW` (id = 200 + rang, ajouter à la fin seulement), espoirs `ESP` (300 + rang), blasons `crest(c)`, maillots, saisons `Car` |
| `js/vie.js` | Vie hors du terrain (`T.Vie`) : moments à choix, relations, rival, derbys, brassard, argent, entourage, projets, Trait d'or, historique. Aucun rendu |
| `js/avatar.js` | Joueurs 3D : squelette, animations, shaders du corps, coiffures `STYLES`, flocage |
| `js/world.js` | Stades (table `V`), décor panoramique `wall()`, public `people()`, sol, but, lumière, effets |
| `js/menus.js` | Accueil, carrière, éditeur d'avatar (dont la nationalité), réglages, feuilles de match |
| `js/game.js` | Boucle, caméra, tracé au doigt, paliers de qualité, ralenti, VAR |
| `js/joueur.json` | Corps 3D généré par `outils/modele/build.py`, puis tête par `outils/modele/tete.py`, puis cheveux par `outils/modele/cheveux.py`. Ne pas éditer à la main |

Tout est rangé dans l'objet global `TG` (`T` dans les fichiers). Sauvegarde : `localStorage`, clé `trait-de-genie-1`. Ne pas changer cette clé ni la forme des données sans migration : le joueur perdrait sa carrière.

## Images (`jeu/img/`)

- `decor-0..4.webp` : quartier, plage, station, stade de nuit, finale. Enroulées en miroir autour du terrain, `rep` doit rester pair ; la plage est répétée sans miroir (`bo: 1` dans `wall()`), son image passe par `python3 boucle.py <image> .13 <sortie>` pour que les bords se raccordent. Le haut de l'image se fond dans le ciel : accorder `V[i].sky` avec les couleurs affichées par l'outil.
- `sol-0..3.webp` : textures répétables ; leur couleur moyenne est `V[i].tm`.
- `public.webp` : 5 colonnes ; lignes 0-1 = personnes (calmes, bras levés), lignes 2-3 = masques (rouge = haut à teinter, vert = pantalon).
- `blasons/NN.webp` : les 40 blasons. 24 viennent de la planche, 16 de `outils/images/blasons.py` (relancer avec les numéros à refaire). NN est le numéro d'image, pas l'id du club. Les nations sont dessinées en SVG (`flag`).
- `tetes.webp` : 4 × 3 cases carrées, même ordre que `STYLES`, photographiées dans le jeu par `python3 outils/images/tetes.py` (à relancer après `cheveux.py`). `icones.webp` : 4 × 4, ordre dans `ic()` (`menus.js`).
- `peau.webp` : relief et couleur de la peau du visage, multiplié par la teinte choisie (voir `sources/tete/`).
- `cheveux.webp` : mèches (rouge = raides, vert = bouclées). `tatouages.webp` : rouge = vagues, vert = lion.
- `plis.webp` : plis du maillot (gauche = devant, droite = dos). `accueil`, `logo`, `carte-0..3`, `trophee-0..4` : menus.

Ajouter un décor : `cd outils/images && python3 decor.py ../../sources/…/image.png 1 --bas 780` (`--bas` = hauteur où commence le sol dans l'image ; `--gauche` = colonnes retirées, à compenser par un `rep` plus grand dans `world.js`).
Refaire le corps : `python3 outils/modele/build.py`, puis toujours `python3 outils/modele/tete.py`, puis `python3 outils/modele/cheveux.py` (gcc, numpy, scipy, scikit-image, fast-simplification, trimesh, embreex ; environ 35 s). La ligne de cheveux est écrite à trois endroits identiques : `hl` (`sdf.c`), `HLN` (`avatar.js`), `hln` (`tete.py`).

## Règles

- Fluidité d'abord : téléphone moyen, 30 000 à 70 000 triangles et une centaine d'appels de dessin par stade. Pas d'allocation dans la boucle.
- Paliers de qualité 0/1/2 dans `game.js` ; tout effet coûteux doit s'éteindre au palier 0.
- Joueurs : trois finesses, `hi` (moins de 13 m), `lo`, `xs` (plus de 21 m, calculée au chargement par `far` dans `avatar.js`). Ombre portée seulement près du ballon.
- `world.ql` est la qualité, jamais `world.q` (collision avec un quaternion).
- Tout niveau modifié doit rester gagnable : `node tests/niveaux_gagnables.js`.
- Ne pas copier d'écusson, de joueur, de logo ou de personnage réel. Un blason avec la tour Eiffel a été écarté pour cette raison.
- Texte du jeu en français, boutons d'au moins 44 px, écran de 360 px de large minimum, portrait et paysage.

## Difficulté

- La carrière commence à 17 ans, dans un des trois championnats de `STARTS`. Europe obligatoire à 21 ans (`EUR`), Amérique du Nord ou Golfe à 33 ans (`FIN`), retraite possible à 36 ans (`STOP`). Pas de création de club ; l'id 99 reste lu pour les anciennes parties.
- Une saison : championnat, coupe nationale, Coupe d'Europe 1, 2 ou 3 selon le rang (`lvOf`), puis sélection si la réputation suffit (`need`) : espoirs jusqu'à 21 ans, tournoi continental les saisons impaires, Coupe du monde les saisons paires. Tirage au sort animé : `tirage()` dans `menus.js`.
- Sauvegarde de carrière `v: 2` ; `Car.migrate` convertit les parties v1 (copie de secours sous la clé `…-v1`).
- VAR coupée à la demande de l'utilisateur : `T.VAR` dans `game.js`. Ne pas la remettre sans qu'il le demande.
- Les défenseurs des matchs se placent mieux (`cover`) ; les 25 niveaux gardent l'ancien placement, sinon l'objectif du niveau 19 devient impossible.
- Le type de frappe se lit dans le trait (`geste()` dans `sim.js`) : sur un défenseur = ballon levé, doigt vif (`pw` > .6) = puissant et au sol, courbe = enroulé, trait tremblé = flottante. Pas de bouton Lobé, pas de jauge ni de limite d'encre : ne pas les remettre.
- Le vol d'un tir se joue presque à vitesse réelle (`ts` dans `stepPlay`) ; ralenti seulement quand le doigt donne de l'effet.
- Pas d'aperçu de la cage pendant la visée : ne pas le remettre. Le gardien bouge en temps réel pendant qu'on vise (`keeperLive`), même quand le temps du jeu est arrêté.
- Un match = 2 à 7 occasions (au hasard), et tous nos buts s'y jouent. Les buts adverses sont écrits d'avance dans `plan` (`club.js`, `k: 'them'`, environ 1 par match à force égale) et racontés dans le fil du match : au plus un avant chaque occasion, 4 au maximum, toujours moins que d'occasions, donc il reste toujours une occasion pour répondre. Le fil rappelle ce qu'il reste (« Il te reste 2 occasions pour revenir »), les pastilles sous le score (`board`, `M.oc`) montrent les occasions réussies, ratées et à venir.
- **Aucune scène où le joueur dirige le gardien** : ni contre à arrêter, ni penalty à défendre, ni plongeon à tracer, ni leçon là-dessus. Refusé par l'utilisateur, ne pas le remettre.
- Notre gardien = `squadOf(club)[0]` : un nom, dans l'onglet Club et pendant les tirs au but racontés.
- Terrain entier : 60 × 88 m (`LZ`), leur ligne à z = 0, la nôtre à z = 88, milieu à 44. Deux surfaces, deux cages (`goalB` = la nôtre). Le sol est une demi-image posée deux fois (`ground` dans `world.js`).
- Situations de match (`SIT`, `NOM`, `tirer` dans `levels.js`) : attaque placée, défense haute, bloc bas, longue action, relance du gardien, débordement, contre, coup franc, coup franc excentré, corner, centre, face-à-face, dos au but, ballon volé, second ballon, frappe de loin, penalty. `plan` tire une situation différente pour chaque occasion et évite celles du match d'avant (`C.km`). Une situation = `action(h, seed, { kind })`, sa phrase d'annonce est dans `L.txt`. Les occasions trop semblables ont été reprochées par l'utilisateur : en ajouter, ne pas en retirer.
- Certaines situations commencent en plein jeu (`ouv`, `ouvre` dans `sim.js` : centre en l'air, passe en route, ballon qui traîne) : la partie démarre en phase `fly` ou `loose`. Dans un script, appeler `T.runOut` avant de chercher un tir.
- Notre gardien est le onzième joueur (`p.g`, ligne 0) : on peut lui repasser le ballon (pastille `#gb` quand il est hors de l'image, `retrait` dans `game.js`), il relance au pied et avance derrière sa défense. Il ne fait jamais d'arrêt.
- Faute : un tacle en retard peut donner un coup franc au même endroit (`L.faute`, `coupFranc` dans `game.js`), ou un penalty dans la surface, jamais en championnat. L'occasion continue, elle n'est pas comptée ratée.
- Coup franc direct : distance, mur (2 à 6 joueurs) et côté du gardien changent à chaque fois ; aucune recette ne doit marcher plus d'une fois sur deux.
- Penalty : le gardien parie sur un côté (`pari` dans `kick`), il se trompe plus d'une fois sur deux. Au ras du poteau, environ 60 à 90 % ; ailleurs, 50 à 70 %.
- Aucun penalty en championnat. En coupe, Europe et sélection : un penalty dans un match sur deux environ (`kind: 'pen'`, gardien placé différemment selon `kp`). Tirs au but (`pens` dans `menus.js`) : on tire, le tir adverse est raconté. `so: 1` = pas de rebond.
- Onze contre onze organisé dans les actions générées (`tac: 1`) : nous en 4-3-3, eux en 4-4-2. Chaque joueur a un poste `sl = { l: ligne, u: couloir }` ; `placeAtt` et `placeDef` (`sim.js`) donnent sa place selon le ballon, au départ comme pendant l'action. `brief` lit le jeu une fois par pas, `block` = défense, `support` = attaque. Un seul défenseur sort (`press`), il ferme un côté et tacle si on garde le ballon trop longtemps (`hot`). Ne jamais remettre de joueurs placés au hasard, immobiles ou qui font des rondes : reproché par l'utilisateur.
- `a`/`d` = joueurs qui comptent (cercles), `xa`/`xd` = le reste (`bg`). Les 25 niveaux gardent leurs effectifs et l'ancien placement. La phrase d'annonce (`recit` dans `menus.js`) décrit la vraie situation.
- Déplacements (onze contre onze seulement, les 25 niveaux gardent `move`) : `va` dans `sim.js` donne l'élan (démarrage progressif, virages arrondis, freinage, arrêt net une fois en place, écart entre joueurs) ; `appel` choisit la course de chaque attaquant pour une à deux secondes (`ak` : 1 décrocher, 2 plonger dans l'espace libre, 3 se projeter, 4 dédoubler), `support` la joue, toujours en jeu ; sur un tir, ils suivent la frappe. Un défenseur anticipe la course de l'attaquant qu'il prend. `coude` = deux corps ne se traversent pas. `elan` = personne ne se fige quand un contrôle coupe le pas. `regard` : lent = face au ballon, de trois quarts, puis de face dans la course.
- Foulée (`avatar.js`) : pas de courbes toutes faites. `allure` règle la foulée selon la vitesse et le sens (`q` : devant, à reculons, de côté), `pied` donne le trajet du pied, `jambes` plie la jambe pour l'atteindre et cloue le pied posé au sol (`h.lk`). Le cycle avance avec la distance parcourue. Mesure : `courses.py`, glissement d'un pied posé sous .1 en moyenne (avant : .3 à .5).
- Ballon perdu : le voleur repart avec, les deux équipes basculent (`win`, `failStep`).
- Hors-jeu (`off: 1`, `offLine`) seulement dans les actions générées. Ballon contré ou repoussé : le jeu continue si un coéquipier le récupère.
- Cage 7,8 × 2,6 m (`GW`, `GH`), rayon du ballon `BR` .15. `Sim.clone` partage les trajets : ne jamais les modifier sur place.
- Caméra : trois vues (`VUES` dans `game.js` : télé, épaule, tactique), bouton `#bCam`, zoom à deux doigts (`zoomed`, `pinchDown`). Dans les 27 derniers mètres, la caméra se rapproche seule (`zf` dans `aimCam`) : ballon et cage toujours entiers. Choix gardés dans `save.vue` et `save.zm`. Un joueur entre dans le cadrage progressivement (poids `w`, `kl` dans `aimCam`), jamais d'un coup.
- Coup de pied arrêté et corner : la caméra se place derrière le tireur et montre toute la surface (`arr`, `wide` dans `aimCam`). Hors du terrain, la tribune devant l'objectif n'est pas dessinée (`cam.near` dans `applyCam`). Loin du but, la distance reste presque fixe (pas de zoom avant puis arrière). Pendant une longue passe, ballon et receveur restent à l'image (`G.cm`).
- La caméra suit l'action (`camera` dans `game.js`) : ressort sans à-coup (`moveCam`), image fixe pendant qu'on trace (`freeze`), voyage avec le ballon jusqu'au receveur ou jusqu'à la cage (`depart` au moment de l'impact, `cageCam`), ballon repoussé (`looseCam`), puis le buteur. `suivre` garde toujours le ballon dans l'image. Ne jamais poser `G.cp`/`G.cl` à la main pendant une action, sauf pour une vraie coupe. Mesure : `suivi.py`.
- Entre deux occasions, le match continue au milieu du terrain (`Sim.vie`, `vie` dans `game.js`, composition de départ `decor` dans `levels.js`) : du décor, rien ne s'y décide. Pas pendant les tirs au but.
- Raccord entre deux gestes : `raccord` dans `avatar.js` garde l'écart avec la pose d'avant et le fait fondre ; personne ne tourne plus vite que 17 rad/s à l'écran. Mesure : `anomalies.py`, presque aucun saut de membre, aucune téléportation, aucun pied sous le sol.
- Fête de but (`goalStep` dans `sim.js`) : le buteur finit son geste, court, fête (10 célébrations, `CELEB`) ; les quatre plus proches viennent l'embrasser (`acc`), quatre autres accourent, le reste fête sur place.
- Un commentaire `//` au milieu d'une longue ligne avale la suite : toujours `node --check` avant de lancer un test.
- Cheveux (`cheveux.py`) : les coupes longues sont de vraies mèches en tubes aplatis posées sur une calotte (`coupes()`, une entrée par style : 2 court, 5 mèche, 6 crête, 7 dreads, 8 chignon, 9 mi-long, 10 tresses ; `cheveux.py 5 6` = ces styles seulement) ; dégradé, bouclé, afro et barbe sont des volumes sculptés (`sdf.c`). Attribut `lk` = angle autour de la mèche, avancée, numéro (0 = calotte). `duvet` empile six couches de poils sur l'afro et la barbe, seulement à moins de 4,5 m et jamais au palier 0 (`setLod(t, p)`). `gH` règle les reflets selon les brins : sans lui, les cheveux noirs brillent comme du plastique. Boucles en ressort essayées, refusées : elles font « tentacules ».
- Poses recyclées dans `avatar.js` (`neuf`, `zero`, `copie`) : une pose gardée d'une image à l'autre doit être copiée avec `.slice()`. `hyp` ne prend que deux valeurs.
- Le nom du geste s'efface une demi-seconde après la frappe (`G.gt`) ; un seul mot à la fois par événement.
- Vie de la carrière (`club.js`, « Vie de la carrière ») : `consigne` du coach avant chaque match (table `CONS`, toujours possible avec les occasions tirées par `plan`), quatre réussies (`C.cf`) = 1 point et 2 de réputation ; `objectif` du club sur la saison (tenu = 2 points et 2 de réputation) ; `suite` = prochains matchs ; `jalons` = faits marquants (`C.jal`) ; `une` = titre du journal après chaque match. Tous ces champs de sauvegarde sont facultatifs : une ancienne partie marche sans eux. Onglet Match : `journal`, `but`, `avenir` dans `menus.js`. Fin de match : buteurs avec minutes (`M.gl`, `M.tb`), sur deux colonnes en paysage (`.g2`), sans avoir à défiler.
- Vie hors du terrain (`vie.js`), tout dans `C.vi`, créé au besoin par `vie(C)` : une ancienne partie marche sans lui. `MOM` = 37 moments à choix avant un match (environ trois matchs sur quatre, jamais obligatoires : « Jouer » les ignore), un choix peut être risqué, l'effet `bo` ne dure qu'un match, `pa` = promesse à tenir. Trois relations de 0 à 100 (`co`, `ve`, `su`) : vestiaire à 65 = coéquipiers plus rapides, supporters à 65 = +20 % de salaire, coach à 72 et 18 matchs au club = capitaine (brassard sur la manche gauche, `tenue` dans `game.js`). Le joueur n'est jamais privé de match.
- Rival (`rival`) : un buteur marqué `r: 1` dans `C.sc`, toujours dans le championnat du joueur, dont les buts suivent ceux du joueur pour que le duel reste serré. Quand il est en face, une partie des buts adverses est de lui (`dresse`). Derbys : `DER` (voisins connus) ou même ville.
- Argent en milliers d'euros : salaire selon le club (`salaire`), proposé avec chaque offre (`f.sa`). `ENT` = quatre personnes à trois niveaux (Frappe, Vitesse, Vision +1 par niveau, agent), `PRO` = projets de vie sans effet sur le jeu. Pastille rouge de l'onglet Club : seulement pour l'entourage. Trait d'or (`traitdor`) : les dix meilleurs du monde en fin de saison, cérémonie `gala` dans `menus.js`. Mesure : `node tests/vie.js` (repère pour un bon joueur : 3 à 5 Traits d'or, devant le rival 3 saisons sur 4).
- Onglet Club : résumé, relations, puis trois cartes (`KV` : argent, carrière, effectif). Ne pas ajouter d'onglet : « trop de section », reproché par l'utilisateur.
- Chaque club est dans un seul championnat (`#NN` dans `ligues.js` = id du club, pas numéro d'image) ; `repare` remet en place Londres, Naples et Munich dans les parties d'avant décembre 2026.
- Temps du match (`meteo` dans `club.js` : tiré de la graine, du jour et du stade ; `M.mt`) : 0 normal, 1 pluie, 2 nocturne (stades de jour). `world.meteo(k)` règle lumière, brouillard, ciel, décor (`gt`, `gr`), sol mouillé (`wet`), pluie (`pluie`) et projecteurs (`projos`) ; tout est dans les shaders, moins de gouttes au palier 0. Affiché avant le match. Aucun effet sur le ballon : la difficulté est mesurée sans. Hors match, toujours 0.
- Tribunes des grands stades : `world.side` (gauche, droite, derrière notre but), chacune cachée quand la caméra est derrière elle (`applyCam`).
- Son (`audio.js`) : tout est synthétisé. Six ambiances de tribune (`CH` : trois chants originaux, mains, tambour, « oh » du but) calculées une fois en tâche de fond (`rend`, `foule`), jouées par `snd.vie(stade, temps, danger, jeu)` trois fois par seconde : la rumeur monte quand le ballon approche du but, les chants baissent pendant qu'on joue. But adverse : `play('contre', à domicile)`. Ne pas reprendre un air existant.
- Menus : accueil = Carrière, Mon joueur, Entraînement (niveaux, sans fin, défi, gestes, vestiaire), Tutoriel, Réglages. Les points se placent dans l'éditeur (onglet Qualités) ; la pastille rouge `badge()` y mène. Le championnat est dans Compétitions.
- Tutoriel : 15 leçons (`TUTO` dans `levels.js`, `startTuto` dans `game.js`) : passe, tirs, effet en vol, zoom, vues, coup franc, reprise d'un centre, talonnade, passe au gardien, penalty, vraie action. `dq` = le geste montré est cherché par le moteur (`montrer` dans `game.js`), `gk` = le doigt montre la pastille « Gardien ». Il doit tout apprendre : un geste ajouté au jeu a sa leçon. Proposé au premier match (`save.seen.tuto`), liste des leçons (`tutoList`) depuis l'accueil, leçons réussies dans `save.seen.tl` (un bit par leçon, `b` quand ce n'est pas son rang). `cam` = leçon de caméra (`tutoCam`), `mk` = situation fabriquée avec une graine choisie : la remesurer si le moteur change. Le geste montré doit réussir à tout moment ; après trois ratés, on passe à la suite.
- But filmé : toute la cage et le gardien battu restent à l'image (`cageCam`), puis le buteur de face avec la cage et le gardien derrière lui. Jamais de zoom dans un filet vide : reproché par l'utilisateur.
- Ralenti d'un beau but en match (`beau`, `ralenti`, `stepRalenti` dans `game.js`) : pas deux de suite, pas pendant les tirs au but, un toucher le passe, réglable (`save.ral`). Quatre angles : 0 derrière le filet, 1 au ras du sol derrière le tireur, 2 de côté avec le ballon, 3 depuis le poteau (toujours pris pour un tir parallèle à la ligne). À la fin, le ballon ET le gardien battu sont à l'image. `T.api.angles([v])` impose un angle dans un test. Les images de la partie sont gardées dans un anneau de 450 cases réutilisées (`record`). Mesure : `ralenti.py`.
- La fête change à chaque but : trois cadrages (`s.vf` dans `deFace`), célébration signature un but sur deux, une autre sinon. `squad.clair` cache les adversaires entre la caméra et le buteur, `squad.pres` ceux qui collent à l'objectif, `squad.saut()` repart d'une pose propre à chaque coupe.
- Tir presque parallèle à la ligne (de l'aile, du corner) : `keeperLat` dans `sim.js`, le gardien va fermer son premier poteau. Mesure : `node angles.js 12 .4` (part de buts par situation et par distance).
- Maillots : `clash` dans `club.js` compare les couleurs (motifs compris), l'adversaire passe en tenue extérieure si on les confond.
- Fil du match : phrases `VIE` (`club.js`) sans répétition dans un match, `manque()` (`menus.js`) raconte ce qui s'est vraiment passé avec les noms, mi-temps avec un mot du coach.
- Occasion manquée : chacun réagit à son moment (`rate` dans `sim.js`) ; sur un tir à côté, la caméra revient sur le tireur de face qui se prend la tête (`deFace` dans `game.js`), jamais sur un coin vide. Un gardien battu se relève tout de suite.
- Gardien : il part juste à temps et ses mains arrivent sur le ballon à `k.T` (`keeperShot`, `keeperBody`). Vérifier avec `film.py` qu'il plonge du bon côté. Il vit entre les frappes (`keeperLive` : petits pas de côté, gestes, garde quand on vise), se relève et relance à la main (`relance`). Ne pas le laisser en statue ni couché : « trop bot », reproché par l'utilisateur.
- Frappe : au lâcher du doigt, le joueur se place vraiment (`strike`, `elanStep`, table `TK` dans `sim.js`) : il s'oriente, pose le pied d'appui, frappe ; le ballon part à l'impact (`G.pend`, `impact` dans `game.js`). On ne tire jamais dans le dos sans se tourner : demi-tour, talonnade, extérieur ou pied faible selon l'angle (`technique`). Gestes : 0 passe, 1 puissante, 2 placée, 3 enroulée, 4 extérieur, 5 piquée, 6 volée, 7 tête, 8 talonnade, 9 flottante, 10 retourné.
- Dans `avatar.js`, `frappe` cloue le pied d'appui et met le pied de frappe exactement sur le ballon (`kx`, `kz`, `kd` donnés par `sim.js`) ; `versBallon` fait pareil pour les contrôles. Mesure : `frappes.py`, pied à moins de 30 cm du centre du ballon à l'impact, appui qui glisse de moins de 7 cm. Le reste du temps, la foulée suit le vrai déplacement.
- Le ballon ne prend qu'une courbe, limitée par `arc()` dans `sim.js` ; elle peut tourner plus tôt ou plus tard, comme le trait. Placée = petite cloche qui retombe, puissante = tendue. Un défenseur à moins de 5 m ne peut pas être lobé par un tir : le mot « Bouché » prévient. Gardien : `read`, `dive`, `reach`, `fast`, `hand`, `slip` (erreur), `fix` (correction en vol).
- `node tests/difficulte.js 30 1.5` (1.5 = secondes de visée) donne la part de tirs qui rentrent. Repère en Division 2 : environ 45 % dans les coins, 15 % ailleurs. Le penalty n'y est pas représentatif (tir calculé, sans pari).
- `node tests/doigt.js 40 .1,.9` imite un vrai doigt, imprécis : c'est la mesure à suivre. Repère à mi-distance (14 à 20 m) : une frappe sur deux en Division 2, une sur quatre contre les meilleurs ; de près (moins de 14 m) 85 % et 65 %. Construire et s'approcher doit toujours payer. Les frappes trop dures ont été reprochées par l'utilisateur, les frappes trop faciles aussi.
- Aide à la visée : `viser()` dans `sim.js` ramène dans la cage un trait qui finit juste à côté ; un trait lâché juste devant la cage compte comme une frappe (`preview` dans `game.js`).

## Tests

```bash
cd tests && npm install && pip install playwright pillow
python3 -m playwright install chromium   # si le téléchargement est refusé : voir README
python3 stades.py                         # 5 stades + une action jouée
python3 match.py                          # match de club complet
python3 niveaux.py                        # les 25 niveaux ; `niveaux.py 1 7` pour en lancer des morceaux en parallèle
```

Les tests Python servent `jeu/` eux-mêmes (`servir` dans `shot.py`) ; `serve.py` ne sert qu'à jouer dans un navigateur.

Autres : `feuille.py` (début et fin de match), `meteo.py` (pluie et nocturne dans les cinq stades ; `meteo.py 800 390`, `meteo.py 390 800 0` = qualité « Fluide »), `son.py` (chants fabriqués, niveaux sains), `ralenti.py` (les ralentis, et le bouton « Revoir » des niveaux ; `ralenti.py 800 390 duel loin` = paysage, deux situations), `angles.js`, `menus.py`, `tuto.py` (les 15 leçons, liste, points à placer ; `tuto.py 780 360 7 10` = paysage, leçons 7 à 10 ; trois morceaux en parallèle : `1 5`, `6 10`, `11 15`), `anomalies.py` (chasse aux bugs d'animation sur toutes les situations ; `anomalies.py corner vol graines=4`), `fetes.py` (les célébrations filmées), `rates.py` (occasions manquées filmées), `camera.py` (vues et zoom), `suivi.py` (la caméra mesurée sur 15 actions : ballon, receveur et gardien pendant un but hors de l'image 0 %, secousse sous .8 ; `suivi.py 780 360`, `suivi.py 360 740 1` = vue épaule, où 3 % des images de tir sont permis ; `suivi.py 360 740 0 corner centre` = autres situations, où le receveur peut être hors de l'image au tout début d'une passe calculée), `action.py` (une action entière filmée, passe et tir, par situation ; `action.py 780 360 corner relance` = paysage, deux situations, `force=.4 graine=60` en option), `frappes.py` (les 14 gestes de frappe image par image, contact et appui mesurés ; `frappes.py 1 7 g` = puissante et tête, gaucher), `faute.py` (faute, coup franc, penalty qui s'enchaînent), `jeu_collectif.py` (actions filmées : construction, zoom, frappe, ballon perdu), `onze.py` (actions à onze, hors-jeu, penaltys), `scenario.py` (buts adverses racontés, occasions restantes ; `scenario.py 780 360` = paysage), `courses.py` (joueurs suivis de très près, foulée par foulée, et glissement des pieds ; `courses.py 60 2 13` = action 60, joueurs 2 et 13), `tournois.py` (championnats, tirages, départs imposés, ancienne partie), `var_editeur.py`, `tirs_au_but.py`, `gros_plans.py`, `parcours_reglages.py`, `stades_au_sol.py`, `blasons.py`, `palier_bas.py` (qualité « Fluide »), `visages.py` (planche de têtes), `film.py` (tirs filmés image par image, à regarder après tout changement de jeu), `geste.py` (vitesse du doigt), `viseur.py` (aide à la visée), `difficulte.js`, `doigt.js`, `saison.js` (carrières entières ; donne aussi les buts adverses par match), `vie.js` (moments, relations, rival, argent, Trait d'or, ancienne partie), `carriere.py` (écrans de la vie de carrière, cérémonie, retraite ; `carriere.py 800 390` = paysage). Chaque test écrit des captures PNG dans `tests/` : les regarder, pas seulement lire la sortie. Rendu logiciel : lent, les images par seconde n'y veulent rien dire.

## Mettre en ligne

Le jeu est un artifact claude.ai privé : https://claude.ai/artifact/6MEo4HUVxUfry9W16cG8wJ
Mettre à jour ce même artifact (ne pas en créer un second), avec `jeu/` comme racine : `index.html`, `js/…`, `img/…`. Relire la version en ligne avant d'écraser.

## État et suite

Voir `README.md`, section « Reste à faire ».
