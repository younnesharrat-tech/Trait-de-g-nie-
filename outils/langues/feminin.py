"""Français au féminin (jeu/js/langues/frf.js) : quand on joue une femme, toutes les phrases où un joueur, un gardien ou un défenseur est nommé passent au féminin.
Les noms sont remplacés par règle (R) ; les phrases où « il », « lui » ou un accord suivent sont écrites à la main (M). À relancer après un changement dans cles.js : python3 outils/langues/feminin.py"""
import os, re
D = os.path.dirname(os.path.abspath(__file__)) + '/../../jeu/js/langues/'
K = [l.strip() for l in open(D + 'cles.js', encoding='utf8').read().split('`')[1].split('\n')]; K = [l for l in K if l and l[0] != '@']
N = [('coéquipier', 'coéquipière'), ('défenseur', 'défenseuse'), ('gardien', 'gardienne'), ('joueur', 'joueuse'), ('buteur', 'buteuse'), ('attaquant', 'attaquante'), ('passeur', 'passeuse'), ('receveur', 'receveuse'), ('tireur', 'tireuse'), ('marqueur', 'marqueuse'), ('rival', 'rivale')]
def regle(t):
    for m, f in N:
        for a, b in (('un ', 'une '), ('Un ', 'Une '), ('le ', 'la '), ('Le ', 'La '), ('du ', 'de la '), ('au ', 'à la '), ('Au ', 'À la '), ('ton ', 'ta '), ('Ton ', 'Ta '), ('son ', 'sa '), ('Son ', 'Sa '), ('mon ', 'ma '), ('Mon ', 'Ma '), ('un autre ', 'une autre '), ('un jeune ', 'une jeune '), ('meilleur ', 'meilleure '), ('Meilleur ', 'Meilleure ')): t = re.sub(r'\b' + a + m + r'\b', b + f, t)
        t = re.sub(r'\b' + m + r'(s?)\b', f + r'\1', t); t = re.sub(r'\b' + m.capitalize() + r'(s?)\b', f.capitalize() + r'\1', t)
    return t.replace('le meilleure', 'la meilleure').replace('Le meilleure', 'La meilleure').replace('Un jeune attaquante', 'Une jeune attaquante').replace('anciens joueuses', 'anciennes joueuses').replace('meilleurs joueuses', 'meilleures joueuses')
M = dict(l.split('|') for l in '''
Vous êtes qualifiés. Le tirage au sort arrive avant votre premier match.|Vous êtes qualifiées. Le tirage au sort arrive avant votre premier match.
Ton rival te suit : il signe à {x}|Ta rivale te suit : elle signe à {x}
Ils se démarquent moins pour toi|Elles se démarquent moins pour toi
Tu es son capitaine|Tu es sa capitaine
Le coach : « Jouez dans leur dos, ils fatiguent. »|Le coach : « Jouez dans leur dos, elles fatiguent. »
But de {x} ({x}) : il prend le ballon à {x}, notre gardien, et marque dans la cage vide.|But de {x} ({x}) : elle prend le ballon à {x}, notre gardienne, et marque dans la cage vide.
Champions du monde !|Championnes du monde !
Champions !|Championnes !
homme du match|joueuse du match
Sélectionné, en fin de saison|Sélectionnée, en fin de saison
Il finit devant toi|Elle finit devant toi
Il court le long du trait pour recevoir ta passe.|Elle court le long du trait pour recevoir ta passe.
Le ballon roule encore ? Trace la suite depuis celui qui va recevoir.|Le ballon roule encore ? Trace la suite depuis celle qui va recevoir.
Le ballon se lève et passe au-dessus de lui.|Le ballon se lève et passe au-dessus d’elle.
Reviens sur le ballon et lâche. Joueur déjà lancé : lances-en un autre.|Reviens sur le ballon et lâche. Joueuse déjà lancée : lances-en une autre.
Cercle : il vient sur toi. Croix : tu perdrais le ballon là.|Cercle : elle vient sur toi. Croix : tu perdrais le ballon là.
Un coéquipier plus loin : touche-le, il reçoit la passe.|Une coéquipière plus loin : touche-la, elle reçoit la passe.
Joue vite : s’il la perd, c’est but contre toi.|Joue vite : si elle le perd, c’est but contre toi.
Joue vite : s’il la perd, c’est but contre toi|Joue vite : si elle le perd, c’est but contre toi
Il te prend le ballon|Elle te prend le ballon
il s’ouvre|elle s’ouvre
il se retourne|elle se retourne
il laisse filer|elle laisse filer
il remise|elle remise
Il remise|Elle remise
Un ballon qui passe pile entre les jambes d’un défenseur immobile, c’est un petit pont. À un mètre de lui, il est frôlé.|Un ballon qui passe pile entre les jambes d’une défenseuse immobile, c’est un petit pont. À un mètre d’elle, elle est frôlée.
La passe est en route ? Trace déjà la suite depuis le receveur : il joue sans contrôle.|La passe est en route ? Trace déjà la suite depuis la receveuse : elle joue sans contrôle.
Trace depuis un coéquipier. Son marqueur le suit.|Trace depuis une coéquipière. Sa marqueuse la suit.
Glisse depuis un coéquipier : il part en course. Passe-lui devant.|Glisse depuis une coéquipière : elle part en course. Passe-lui devant.
Anneau plein : il suit ton trait, jusqu’au cercle.|Anneau plein : elle suit ton trait, jusqu’au cercle.
Attends l’anneau plein, puis passe plus loin de lui.|Attends l’anneau plein, puis passe plus loin d’elle.
Il suit ton trait, ballon au pied|Elle suit ton trait, ballon au pied
Garde le doigt sur lui, trace son chemin et lâche. Ensuite, passe-lui le ballon.|Garde le doigt sur elle, trace son chemin et lâche. Ensuite, passe-lui le ballon.
Relance : fais-le courir|Relance : fais-la courir
Personne n’est libre : envoie-le dans l’espace vide.|Personne n’est libre : envoie-la dans l’espace vide.
Il court ! Maintenant, passe-lui le ballon.|Elle court ! Maintenant, passe-lui le ballon.
Changé d’avis ? Lance un autre joueur : le premier s’arrête.|Changé d’avis ? Lance une autre joueuse : la première s’arrête.
Aucun coéquipier n’est libre|Aucune coéquipière n’est libre
Il est libre : passe-lui le ballon|Elle est libre : passe-lui le ballon
Il court se démarquer|Elle court se démarquer
Il la reçoit dans sa course|Elle la reçoit dans sa course
Pars de celui qui va recevoir : il rejoue sans attendre.|Pars de celle qui va recevoir : elle rejoue sans attendre.
Le ballon roule : trace la suite, depuis celui qui le reçoit|Le ballon roule : trace la suite, depuis celle qui le reçoit
Le ballon roule : appuie sur celui qui le reçoit|Le ballon roule : appuie sur celle qui le reçoit
Il rejoue sans attendre|Elle rejoue sans attendre
Tu lèves le doigt : il tire|Tu lèves le doigt : elle tire
Gardien avancé|Gardienne avancée
Ils sont tous derrière. Il faut trouver le trou.|Elles sont toutes derrière. Il faut trouver le trou.
Tu files seul au but, le gardien sort !|Tu files seule au but, la gardienne sort !
Ballon volé haut ! Ils ne sont pas en place.|Ballon volé haut ! Elles ne sont pas en place.
Deux contre un ! Fixe le défenseur, puis donne au bon moment.|Deux contre une ! Fixe la défenseuse, puis donne au bon moment.
Un seul défenseur pour deux. Passe, ou garde.|Une seule défenseuse pour deux. Passe, ou garde.
Ils jouent le hors-jeu, très haut. Attends que ton avant soit revenu, puis lance-le.|Elles jouent le hors-jeu, très haut. Attends que ton avant soit revenue, puis lance-la.
Leur gardien est loin de sa cage. Un ballon par-dessus ?|Leur gardienne est loin de sa cage. Un ballon par-dessus ?
Le gardien est sorti trop haut !|La gardienne est sortie trop haut !
Tu es au bord de la ligne, côté {g}. Ça arrive lancé : centre en retrait ?|Tu es au bord de la ligne, côté {g}. Ça arrive vite : centre en retrait ?
Ils sont tous venus côté {g}. À l’opposé, il y a un homme seul.|Elles sont toutes venues côté {g}. À l’opposé, il y a une joueuse seule.
Faute sifflée, ils discutent avec l’arbitre. Joue vite !|Faute sifflée, elles discutent avec l’arbitre. Joue vite !
Coup franc joué tout de suite, ils tournent le dos !|Coup franc joué tout de suite, elles tournent le dos !
Ton latéral te dédouble côté {g}. Donne-lui dans la course, ou rentre.|Ta latérale te dédouble côté {g}. Donne-lui dans la course, ou rentre.
Ils dégagent en touche. Elle est pour nous.|Elles dégagent en touche, et elle est pour nous.
Remplaçant|Remplaçante
Ton gardien a perdu le ballon près de sa cage. Avec lui, joue vite et court.|Ta gardienne a perdu le ballon près de sa cage. Avec elle, joue vite et court.
Un défenseur a coupé la trajectoire. Passe plus loin de lui, ou au-dessus.|Une défenseuse a coupé la trajectoire. Passe plus loin d’elle, ou au-dessus.
La passe est passée trop près de lui.|La passe est passée trop près d’elle.
Ton coéquipier était derrière le dernier défenseur au départ de la passe.|Ta coéquipière était derrière la dernière défenseuse au départ de la passe.
Seul face au gardien : tire, ou dribble-le|Seule face à la gardienne : tire, ou dribble-la
Attaque vite, ils sont mal placés|Attaque vite, elles sont mal placées
Le gardien est sorti : tire par-dessus !|La gardienne est sortie : tire par-dessus !
Passe à celui qui est le plus libre|Passe à celle qui est la plus libre
Passe de l’autre côté : il est seul|Passe de l’autre côté : elle est seule
Passe à celui qui court sur l’aile|Passe à celle qui court sur l’aile
Il était hors-jeu : son cercle était jaune|Elle était hors-jeu : son cercle était jaune
Un défenseur a eu le ballon en premier|Une défenseuse a eu le ballon en premier
Contre-attaque ! Ils ne sont plus que deux derrière.|Contre-attaque ! Elles ne sont plus que deux derrière.
Contre-attaque ! Ils ne sont plus que trois derrière.|Contre-attaque ! Elles ne sont plus que trois derrière.
{x} intenable : {n} buts à lui seul|{x} intenable : {n} buts à elle seule
{x}, le passeur décisif|{x}, la passeuse décisive
{x} bien seul face à {x}|{x} bien seule face à {x}
Cette fois, {x} rit le dernier|Cette fois, {x} rit la dernière
Victoire de {x}, {x} discret|Victoire de {x}, {x} discrète
{x} trop fort|{x} trop forte
Champion|Championne
Un honnête joueur|Une honnête joueuse
Un bon joueur|Une bonne joueuse
Un grand joueur|Une grande joueuse
Premier jour. Dans le vestiaire, les anciens te demandent un discours.|Premier jour. Dans le vestiaire, les anciennes te demandent un discours.
Tout le monde rit. Tu es adopté.|Tout le monde rit. Tu es adoptée.
Rester discret|Rester discrète
Un micro se tend : « {n} buts, c’est toi le patron ? »|Un micro se tend : « {n} buts, c’est toi la patronne ? »
Lui, il le mérite|Elle, elle le mérite
Il te doit un café. Ou dix.|Elle te doit un café. Ou dix.
Un jeune du centre tremble avant ses débuts.|Une jeune du centre tremble avant ses débuts.
Il entre, il réussit tout.|Elle entre, elle réussit tout.
Il court. Beaucoup.|Elle court. Beaucoup.
{x} déclare : « On va voir qui est le meilleur de nous deux. »|{x} déclare : « On va voir qui est la meilleure de nous deux. »
Deux coéquipiers se disputent. Tu es le capitaine.|Deux coéquipières se disputent. Tu es la capitaine.
Ils finissent par rire ensemble.|Elles finissent par rire ensemble.
Ils t’en veulent tous les deux.|Elles t’en veulent toutes les deux.
Le vestiaire veut une meilleure prime de victoire. Tu es le capitaine.|Le vestiaire veut une meilleure prime de victoire. Tu es la capitaine.
Te concentrer seul|Te concentrer seule
Il t’appelle déjà « professeur ».|Elle t’appelle déjà « professeure ».
Grand : il prend les lucarnes, vise en bas.|Grande : elle prend les lucarnes, vise en bas.
Très vif au sol : vise en hauteur.|Très vive au sol : vise en hauteur.
Il sort beaucoup : pense au ballon piqué.|Elle sort beaucoup : pense au ballon piqué.
Il part tôt : un tir enroulé ou une feinte le trompe.|Elle part tôt : un tir enroulé ou une feinte la trompe.
Il relâche le ballon : un coéquipier peut suivre.|Elle relâche le ballon : une coéquipière peut suivre.
Être champion|Être championne
{x} a lu l’article. Il sourit.|{x} a lu l’article. Elle sourit.
Le club a recruté un autre attaquant. La presse annonce un duel.|Le club a recruté une autre attaquante. La presse annonce un duel.
« Que le meilleur joue »|« Que la meilleure joue »
Promesse : être champion|Promesse : être championne
{x} t’a sélectionné|{x} t’a sélectionnée
Il est gêné !|Elle est gênée !
'''.strip().split('\n') if l)
mort = [k for k in M if k not in K]; out = []
for k in K:
    v = M.get(k) or regle(k)
    if v != k: out.append(k + '|' + v)
open(D + 'frf.js', 'w', encoding='utf8').write("// KickLine Soccer — français au féminin (on joue une femme) : « phrase|phrase au féminin ». Fabriqué par outils/langues/feminin.py\n(window.TG = window.TG || {}).LX = Object.assign(window.TG.LX || {}, { frf: String.raw`\n" + '\n'.join(out) + '\n` });\n')
if __name__ == '__main__': print(len(out), 'phrases au féminin'); print('écrites à la main mais inconnues de cles.js :', mort); print('\n'.join(o.split('|')[1] for o in out if o.split('|')[0] not in M))
