// Trait de génie — stades, niveaux de carrière, objectifs et générateur du mode sans fin.
(function (root) {
'use strict';
const T = root.TG, { Sim, solve, rng, clamp, GW, GH, LZ } = T;

const VENUES = [
  { n: 'Le quartier', s: 'Les immeubles regardent' },
  { n: 'La plage', s: 'Pieds nus, marée basse' },
  { n: 'La station', s: 'Il a neigé toute la nuit' },
  { n: 'Le grand stade', s: 'Sous les projecteurs' },
  { n: 'La finale', s: 'Un seul trait suffit' }
];

// Objectif bonus de chaque niveau : clé → [texte, test]
const GOALS = {
  side: ['Marque près d’un poteau', s => Math.abs(s.ex) > GW - 1.5],
  lucarne: ['Marque en pleine lucarne', s => Math.abs(s.ex) > GW - 1.5 && s.ey > GH - 1.05],
  pass1: ['Marque après une passe', s => s.passes >= 1],
  pass2: ['Marque après 2 passes', s => s.passes >= 2],
  pass3: ['Marque après 3 passes', s => s.passes >= 3],
  direct: ['Marque sans faire de passe', s => s.passes === 0],
  one: ['Marque en une seule passe', s => s.passes === 1],
  vol: ['Marque d’une reprise de volée', s => s.volley],
  graze: ['Frôle un défenseur', s => s.graze >= 1],
  graze2: ['Frôle 2 défenseurs', s => s.graze >= 2],
  graze3: ['Frôle 3 défenseurs', s => s.graze >= 3],
  run: ['Marque après un appel', s => s.runs >= 1 && s.passes >= 1],
  bend: ['Donne de l’effet en plein vol', s => s.bend > .7],
  curve: ['Marque d’un tir enroulé', s => s.curve > 1.5],
  loft: ['Marque par-dessus un défenseur', s => s.high],
  far: ['Marque de plus de 22 m', s => s.dist >= 22],
  ground: ['Marque sans passe lobée', s => s.lobs === 0],
  somb: ['Fais un coup du sombrero', s => s.sombrero >= 1]
};

/* a : coéquipiers [x, z, [appel automatique]] · c : porteur du ballon
   d : défenseurs [x, z, type…]  s = zone, m = marquage (n° du joueur), r = ronde (x2, z2), p = pressing (vitesse), w = mur
   slow : vitesse du temps pendant que tu dessines (0 = temps arrêté) */
const LEVELS = [
  // ---- Le quartier
  { v: 0, n: 'Premier trait', a: [[0, 17]], d: [], k: { read: .3, dive: 3.6, reach: 1.7 }, slow: 0, o: 'side',
    tip: 'Pose le doigt sur le ballon et trace jusqu’au but.', demo: { from: 'ball', pts: [[.4, 12], [1.6, 6]], goal: [3.2, .8] } },
  { v: 0, n: 'À deux', a: [[-5, 23], [5.5, 14]], d: [[-2.6, 13.5, 's'], [-.8, 10, 's']], k: { read: .34, dive: 4 }, slow: 0, o: 'pass1',
    tip: 'La voie est fermée. Trace vers ton coéquipier, puis tire.', demo: { from: 'ball', pts: [[0, 20], [5.2, 14.4]] } },
  { v: 0, n: 'Par-dessus', a: [[0, 27], [1, 11]], d: [[-2.6, 19, 's'], [0, 18.4, 's'], [2.6, 19, 's']], k: { read: .34, dive: 4 }, slow: 0, o: 'vol',
    tip: 'Trace par-dessus le mur, sans te presser : le ballon se lève. Puis frappe avant le rebond.', demo: { from: 'lob', pts: [[.6, 19], [1, 12]] } },
  { v: 0, n: 'Le détour', a: [[0, 20]], d: [[-.8, 12.5, 's'], [1.3, 12.5, 's']], react: .5, k: { read: .34, dive: 4 }, slow: 0, o: 'graze',
    tip: 'Le ballon suit ta courbe. Contourne-les.', demo: { from: 'ball', pts: [[3.4, 17], [5.6, 12.5], [5, 6]], goal: [2.8, .9] } },
  { v: 0, n: 'L’appel', a: [[4, 25], [-6.5, 22]], d: [[1.8, 17, 's'], [-3.4, 15.5, 'm', 1]], dsp: 4.5, k: { read: .36, dive: 4.2 }, slow: 0, o: 'run',
    tip: 'Glisse depuis un coéquipier : il part en course. Passe-lui devant.', demo: { from: 1, pts: [[-8.5, 17], [-7, 10.5]] } },

  // ---- La plage
  { v: 1, n: 'Effet retard', a: [[-3, 19]], d: [[-1.6, 11, 's']], k: { read: .5, dive: 6.4 }, slow: 0, o: 'bend',
    tip: 'Pendant le vol, glisse le doigt de côté : le ballon tourne et le gardien se trompe.', demo: { from: 'fly' } },
  { v: 1, n: 'Marée montante', a: [[6, 24], [-4, 17], [4, 10]], d: [[1.4, 17.5, 's'], [-2.2, 11, 'm', 1], [1.8, 7, 's']], k: { read: .4, dive: 4.6 }, slow: .06, o: 'pass2' },
  { v: 1, n: 'La ronde', a: [[0, 24], [0, 12]], d: [[-5, 17.5, 'r', 5, 17.5], [3.6, 15, 'r', -3.6, 15]], k: { read: .4, dive: 4.6 }, slow: .22, o: 'ground',
    tip: 'Ici le temps avance au ralenti. Attends l’ouverture.' },
  { v: 1, n: 'Coup franc', free: 1, a: [[4, 21], [-8, 15]], d: [[1.6, 13.6, 'w'], [2.35, 13.4, 'w'], [3.1, 13.2, 'w'], [3.85, 13, 'w'], [-5.6, 11, 's']], k: { read: .42, dive: 4.8 }, slow: 0, o: 'direct' },
  { v: 1, n: 'Château de sable', a: [[-7, 26], [2, 21], [6.5, 11]], d: [[-3, 19, 's'], [3.6, 16.5, 'm', 1], [3.6, 9, 'm', 2], [-1, 11, 's']], k: { read: .42, dive: 4.8 }, slow: .08, o: 'graze2' },

  // ---- La station
  { v: 2, n: 'Pressing', a: [[0, 26], [-6, 18], [6, 15]], d: [[2, 19.5, 'p', 3], [-3.4, 13.5, 's'], [3.4, 11.5, 's']], k: { read: .42, dive: 5 }, slow: .3, o: 'one',
    tip: 'Le défenseur sprinte vers toi. Dessine vite.' },
  { v: 2, n: 'Tout-terrain', a: [[-6, 25], [-7.5, 15], [2, 13]], d: [[-4.6, 19, 's'], [-3.8, 11.5, 's'], [1.4, 9.4, 'm', 2]], dsp: 5.4, k: { read: .43, dive: 5 }, slow: .1, o: 'loft' },
  { v: 2, n: 'Leurre', a: [[0, 26], [-3, 17], [5, 18]], d: [[-2.2, 13.5, 'm', 1], [3.6, 14, 'm', 2], [0, 18.6, 's']], dsp: 5.4, k: { read: .43, dive: 5 }, slow: .06, o: 'run',
    tip: 'Un appel attire son marqueur. Sers-t’en pour libérer l’autre côté.' },
  { v: 2, n: 'Slalom', a: [[-3, 25]], d: [[-1.8, 18.5, 's'], [.6, 13, 's'], [-3.4, 9.8, 's']], react: .44, dsp: 5, k: { read: .42, dive: 5 }, slow: 0, o: 'curve' },
  { v: 2, n: 'Avalanche', a: [[7, 26], [0, 20], [-7, 14], [4.5, 9]], d: [[3.6, 21.5, 'p', 2.4], [-2.6, 16, 's'], [-3.6, 10, 'm', 2], [2.2, 12, 's'], [2.6, 7, 'm', 3]], dsp: 5.4, k: { read: .44, dive: 5.1 }, slow: .2, o: 'pass3' },

  // ---- Le grand stade
  { v: 3, n: 'Lucarne', a: [[-6, 21], [3, 24]], d: [[-3.6, 14.5, 's'], [-1, 12, 's'], [1.2, 16.6, 's']], dsp: 5.6, k: { read: .48, dive: 5.6 }, slow: .05, o: 'lucarne' },
  { v: 3, n: 'Volée de rideau', a: [[8, 24], [-2.5, 10.5], [-8, 19]], d: [[4, 16, 's'], [-1.6, 13.6, 's'], [-4.8, 13, 's'], [.8, 9.4, 's']], dsp: 5.6, k: { read: .46, dive: 5.4 }, slow: .08, o: 'vol' },
  { v: 3, n: 'Mur du son', free: 1, a: [[-3, 24], [7, 16]], d: [[-2.4, 16.2, 'w'], [-1.65, 16.1, 'w'], [-.9, 16, 'w'], [-3.15, 16.3, 'w'], [-3.9, 16.4, 'w'], [4.6, 11, 's']], dsp: 5.6, k: { read: .47, dive: 5.5 }, slow: 0, o: 'far' },
  { v: 3, n: 'Sombrero', a: [[0, 27], [0, 16], [-7, 12]], d: [[0, 22.4, 'p', 1.8], [1.2, 13, 'm', 1], [-4.4, 9, 'm', 2], [4, 16, 's']], dsp: 5.7, k: { read: .47, dive: 5.4 }, slow: .22, o: 'somb' },
  { v: 3, n: 'Horlogerie', a: [[-5, 26], [6, 19], [-6, 13]], d: [[-6, 20, 'r', 4, 20], [6, 14.5, 'r', -2, 14.5], [-4, 9, 'm', 2], [2, 10, 's']], dsp: 5.7, k: { read: .47, dive: 5.5 }, slow: .24, o: 'graze2' },

  // ---- La finale
  { v: 4, n: 'Entrée en scène', a: [[5, 27], [-5, 22], [5.5, 13]], d: [[1, 21, 'p', 2.8], [-3.4, 17, 'm', 1], [3.4, 10, 'm', 2], [-1, 12, 's']], dsp: 5.8, react: .3, k: { read: .48, dive: 5.7 }, slow: .24, o: 'pass2' },
  { v: 4, n: 'Contre-pied', a: [[0, 18], [8, 17]], d: [[-1.6, 12, 's'], [1.6, 12, 's'], [5.4, 11, 'm', 1]], dsp: 5.8, react: .32, k: { read: .56, dive: 6.6 }, slow: .06, o: 'bend' },
  { v: 4, n: 'Labyrinthe', a: [[-7, 27], [1, 23], [7, 16], [-4, 11]], d: [[-3.6, 24, 's'], [4.2, 19.4, 'm', 1], [4.8, 12, 'm', 2], [-1.8, 7.2, 'm', 3], [-1.6, 16.5, 'r', 2.6, 16.5]], dsp: 5.6, react: .34, k: { read: .44, dive: 5.3 }, slow: .16, o: 'ground' },
  { v: 4, n: 'Dernière minute', a: [[0, 27], [-7, 20], [7, 19], [0, 11]], d: [[0, 21, 'p', 3.6], [-4.6, 14.6, 'm', 1], [4.6, 13.8, 'm', 2], [-1.2, 8, 'm', 3], [1.6, 14.6, 's']], dsp: 6, react: .28, k: { read: .5, dive: 5.8 }, slow: .3, o: 'one' },
  { v: 4, n: 'Le trait de génie', a: [[-4, 27], [6, 22], [-7, 15], [3, 10.5]], d: [[-1.4, 22, 'p', 2.6], [3.6, 17.2, 'm', 1], [-4.6, 10.6, 'm', 2], [1.6, 7.4, 'm', 3], [-2.4, 18, 'r', 2.4, 18], [-.4, 12.8, 's']], dsp: 5.7, react: .32, k: { read: .42, dive: 5 }, slow: .22, o: 'lucarne' }
];

LEVELS.forEach((L, i) => { L.k.reach = L.k.reach ?? 2.7 + Math.min(1, i / 16) * .95; L.k.trick = L.k.trick ?? 1.15 - Math.min(1, i / 20) * .6; });

/* ------------- Tutoriel -------------
   L'essentiel (e: 1) : sept étapes, dans l'ordre demandé par le joueur : déplacement, passe, relance, tir, coup franc, penalty, effet. Le reste : des gestes en plus, au choix dans la liste, jamais enchaînés de force.
   Chaque leçon commence par un exemple (ex) joué par le jeu lui-même sous un vrai doigt (stepEx dans game.js), puis « À toi ! ». ex : liste de gestes ; { h } = doigt sur la pelouse (façon de le bouger), sinon doigt sur le ballon ;
   q : geste cherché par montrer (défaut dq) ou numéro du coéquipier visé ; vol : tracé pendant que la passe roule ; t : ce qu'on dit quand il appuie, quand il trace, quand il a lâché.
   reps : plusieurs essais dans la même leçon, chacun avec sa situation. but : cercle au sol à atteindre. et : consigne avant, pendant la passe, puis une fois la suite commandée.
   ok(S, fin, P, sim) dit si le geste est réussi ; fin : 'recv', 'porte', 'zone', 'cash', 'goal' ou 'fail', P : dernière trajectoire. dq : geste montré par le doigt (montrer dans game.js).
   b : rang de la leçon dans save.seen.tl, à ne jamais réutiliser (9 et 10 ont été retirés). cam : leçon de caméra ('zoom' ou 'vue'), sans tracé. mk : fabrique la situation au dernier moment. ------------- */
const LE = (a, d, o) => Object.assign(action(0, 46, { v: 0, kind: 'tir', n: 1, hero: 1 }), { a, d, xa: [], xd: [], hero: 0, hl: 0, slow: 0, fixe: 1 }, o), PM = { read: .2, dive: 2.6, reach: 1.4, trick: 1.2, slip: .8 }; // PM : gardien de tutoriel, un geste bien fait doit marquer
const RELAIS = () => LE([[2.5, 35, 0, { l: 2, u: 0 }], [-1.5, 25, 0, { l: 3, u: 0 }], [5, 16.5, 0, { l: 3, u: 1 }], [-7.5, 16.5, 0, { l: 3, u: -1 }]], [[-1.4, 14, 's'], [1.5, 10, 's']], { hero: 1, off: 0, k: PM });
const EFF = (x, z, dx, dz) => () => LE([[x, z, 0, { l: 3, u: 0 }]], [[dx, dz, 's']], { off: 0, k: PM }), tourne = (S, f, P) => !!P && P.shot && Math.abs(P.curve) > .9 && (f === 'goal' || f === 'arret');
const TUTO = [
  { e: 1, b: 17, dq: 'avance', gui: 1, but: [3.5, 23.5], mk: () => LE([[-2.5, 31, 0, { l: 2, u: 0 }], [10, 15, 0, { l: 3, u: 1 }], [-11, 17, 0, { l: 3, u: -1 }]], [[-6.5, 11, 's'], [7, 10, 's']], { hero: 0, off: 0, k: PM }), n: 'Déplacement', tip: 'Appuie sur la pelouse et glisse le doigt.', pq: 'Ton joueur va où va ton doigt. Emmène-le dans le cercle.', no: 'Garde le doigt appuyé jusqu’au cercle : si tu lèves, il s’arrête.',
    ex: [{ h: 'zone', t: ['Appuie sur la pelouse, loin du ballon', 'Glisse sans lever : ton joueur suit ton doigt', 'Tu lèves le doigt : il s’arrête'] }], ok: (S, f) => f === 'zone' },
  { e: 1, b: 0, dq: 'passe', mk: () => LE([[-2, 25, 0, { l: 2, u: 0 }], [3.5, 14.5, 0, { l: 3, u: 0 }], [-10, 17, 0, { l: 3, u: -1 }]], [[-6.5, 11, 's'], [8.5, 11, 's']], { hero: 1, off: 0, k: PM }), n: 'Passe', tip: 'Appuie sur le ballon et trace jusqu’à ton coéquipier.', pq: 'Tu lèves le doigt : la passe part.', no: 'Pars du ballon, finis sur ton coéquipier.',
    ex: [{ t: ['Appuie sur le ballon', 'Trace jusqu’à ton coéquipier', 'Tu lèves le doigt : la passe part'] }], ok: (S, f) => f === 'recv' },
  { e: 1, b: 20, n: 'Relance', vol: 1, large: 1, reps: [
    { dq: 'cash', mk: RELAIS, tip: 'Fais une passe, puis trace déjà la suivante.', pq: 'Pars de celui qui va recevoir : il rejoue sans attendre.', no: 'Trace la suite plus tôt, pendant que le ballon roule.', et: ['', 'Le ballon roule : trace la suite, depuis celui qui le reçoit', ''],
      ex: [{ q: 1, t: ['Fais une passe', 'Fais une passe', 'Le ballon roule…'] }, { q: 2, vol: 1, t: ['Le ballon roule : appuie sur celui qui le reçoit', 'Trace déjà la passe suivante', 'Il relance sans attendre'] }], ok: (S, f, P, s) => f === 'cash' || f === 'recv' && !!s.suite },
    { dq: 'change', mk: RELAIS, tip: 'Changé d’avis ? Trace vers un autre joueur.', pq: 'Passe, trace la suite, puis retrace vers l’autre : ça remplace.', no: 'Relance vers l’un, puis retrace tout de suite vers l’autre.', et: ['', 'Trace la suite vers un joueur', 'Change d’avis : retrace vers l’autre !'],
      ex: [{ q: 1, t: ['Fais une passe', 'Fais une passe', 'Le ballon roule…'] }, { q: 2, vol: 1, t: ['Trace la relance', 'Trace la relance', 'Changé d’avis ?'] }, { q: 3, vol: 1, t: ['Appuie encore sur celui qui reçoit', 'Trace vers un autre', 'La nouvelle relance remplace l’ancienne'] }], ok: (S, f) => S.change > 0 && (f === 'cash' || f === 'recv') }] },
  { e: 1, b: 1, dq: 'tir', mk: () => LE([[2, 15, 0, { l: 3, u: 0 }]], [[-6.5, 11, 's'], [8.5, 10, 's']], { off: 0, k: PM }), n: 'Tir', tip: 'Appuie sur le ballon et trace jusque dans la cage.', pq: 'Le ballon va où ton trait finit : vise un coin.', no: 'Vise un coin, loin du gardien.',
    ex: [{ t: ['Appuie sur le ballon', 'Trace jusque dans la cage, dans un coin', 'Tu lèves le doigt : il tire'] }], ok: (S, f) => f === 'goal' },
  { e: 1, b: 12, dq: 'courbe', mk: () => { const L = action(0, 8, { v: 0, kind: 'cf', n: 1, hero: 1 }); Object.assign(L.k, PM); const libre = p => p[0] < -1.5 || p[0] > 4; L.a = L.a.filter(libre); L.d = L.d.filter(libre); return L; }, /* à gauche du mur, la voie est libre : un mur, une courbe, rien d'autre */ n: 'Coup franc', tip: 'Contourne le mur avec un arc, jusque dans la cage.', pq: 'Le ballon tourne comme ton trait.', no: 'Passe à côté du mur, puis reviens vers la cage.',
    ex: [{ t: ['Appuie sur le ballon', 'Trace un arc qui passe à côté du mur', 'Le ballon tourne comme ton trait'] }], ok: (S, f, P) => P && P.shot && (f === 'goal' || f === 'arret') },
  { e: 1, b: 16, dq: 'tir', mk: () => { const L = action(0, 307, { v: 0, kind: 'pen', n: 1, hero: 1 }); L.k.dive = 9.5; L.k.reach = 3.8; return L; }, /* gardien lent : au ras du poteau, c'est toujours but */ n: 'Penalty', tip: 'Trace du ballon jusqu’au ras d’un poteau.', pq: 'Le gardien plonge d’un côté au hasard : évite le milieu.', no: 'Plus près du poteau, sans sortir de la cage.',
    ex: [{ t: ['Appuie sur le ballon', 'Trace jusqu’au ras du poteau', 'Trop loin pour le gardien'] }], ok: (S, f) => f === 'goal' },
  { e: 1, b: 3, n: 'Effet', reps: [
    { dq: 'courbe', mk: EFF(-9.5, 16.5, -4.9, 9), tip: 'De la gauche : trace un arc jusque dans la cage.', pq: 'Plus ton trait est courbe, plus le ballon tourne.', no: 'Fais un arc : pars à côté de lui, reviens dans la cage.', ex: [{ t: ['Appuie sur le ballon', 'Trace une courbe : pars à côté, reviens dans la cage', 'Le ballon tourne comme ton trait'] }], ok: tourne },
    { dq: 'courbe', mk: EFF(9.5, 16.5, 4.9, 9), tip: 'De la droite : le même arc, dans l’autre sens.', pq: 'Le défenseur ferme le chemin direct, contourne-le.', no: 'Fais un arc : pars à côté de lui, reviens dans la cage.', ex: [{ t: ['Même chose de la droite', 'La courbe tourne dans l’autre sens', ''] }], ok: tourne },
    { dq: 'courbe', mk: EFF(.4, 18, .4, 11), tip: 'De face : contourne le défenseur avec un arc.', pq: 'À gauche ou à droite, c’est toi qui choisis.', no: 'Fais un arc : pars à côté de lui, reviens dans la cage.', ex: [{ t: ['De face, choisis un côté', 'Trace autour du défenseur', ''] }], ok: tourne }] },
  { b: 8, cam: 'vue', dq: 'tir', gui: 1, mk: () => LE([[1, 18, 0, { l: 3, u: 0 }], [9, 16, 0, { l: 3, u: 1 }], [-9, 17, 0, { l: 3, u: -1 }]], [[-6.5, 13, 's'], [6.5, 12, 's']], { hero: 1, off: 0, k: PM }), n: 'La caméra', tip: 'Touche l’appareil photo, en haut à droite.', pq: 'Près du but, la caméra se place seule. Ce bouton choisit à sa place.', no: 'Pars du ballon, finis dans la cage.', ok: (S, f, P) => !!P && P.shot && f !== 'porte' },
  { b: 7, v: 0, n: 'Zoome', cam: 'zoom', a: [[0, 23], [6, 14], [-7, 13]], d: [[-3, 15, 's'], [2.5, 12, 's']], tip: 'Pose deux doigts et écarte-les.', pq: 'Tu te rapproches du jeu.', tip2: 'Maintenant, resserre-les : tu recules.', ok: () => true },
  { b: 4, dq: 'passe', mk: () => LE([[0, 29, 0, { l: 2, u: 0 }], [.6, 13.5, 0, { l: 3, u: 0 }]], [[-2.8, 21.4, 's'], [0, 21, 's'], [2.8, 21.4, 's'], [.4, 7.4, 's']], { hero: 1, off: 0, k: PM }), n: 'Par-dessus', tip: 'Trace à travers le défenseur, jusqu’à ton coéquipier.', pq: 'Quand ton trait passe sur un joueur, le ballon se lève.', no: 'Passe bien sur le défenseur, sans te presser.', ok: (S, f) => f === 'recv' && S.lobs > 0 },
  { b: 22, dq: 'cond', gui: 1, mk: () => LE([[0, 26, 0, { l: 2, u: 0 }], [-9, 17, 0, { l: 3, u: -1 }], [9.5, 17, 0, { l: 3, u: 1 }]], [[.5, 20.5, 't', { l: 1, u: -.5 }], [5, 14, 't', { l: 1, u: .5 }]], { fixe: 0, hot: .12 }), n: 'Passe un défenseur', tip: 'Doigt sur la pelouse, contourne le défenseur.', pq: 'Il te prend le ballon si tu fonces droit sur lui.', no: 'Passe large, un ou deux mètres à côté de lui.', ok: (S, f, P, s) => f === 'porte' && S.mene > 3 && s.P.every(p => p.team !== 1 || p.role !== 'f' || !p.sl || p.sl.l !== 1 || p.sl.u > 0 || s.b.z < p.z + .5) },
  { b: 24, dq: 'crochet', gui: 1, mk: () => LE([[0, 26, 0, { l: 2, u: 0 }], [-9, 17, 0, { l: 3, u: -1 }], [9.5, 17, 0, { l: 3, u: 1 }]], [[.2, 21.6, 't', { l: 1, u: -.5 }], [6, 13, 't', { l: 1, u: .5 }]], { fixe: 0, hot: .12 }), n: 'Crochet', tip: 'Attends que son cercle rouge se referme, puis coup sec de côté.', pq: 'Il vient de se jeter : il part du mauvais côté.', no: 'Plus tard : attends qu’il se referme.', ok: (S, f) => f === 'porte' && S.feinte > 0 },
  { b: 29, dq: 'garde', gui: 1, mk: () => LE([[0, 26, 0, { l: 2, u: 0 }], [-9, 17, 0, { l: 3, u: -1 }], [9.5, 17, 0, { l: 3, u: 1 }]], [[.2, 21.6, 't', { l: 1, u: -.5 }], [6, 13, 't', { l: 1, u: .5 }]], { fixe: 0, hot: .12 }), n: 'Protège le ballon', tip: 'Avance vers lui, puis ramène le doigt en arrière.', pq: 'Son corps cache le ballon. Puis repars de côté.', no: 'Garde le doigt posé, et attends qu’il soit tout près.', ok: (S, f) => f === 'porte' && S.garde > .6 },
  { b: 25, dq: 'pont', gui: 1, mk: () => LE([[0, 26, 0, { l: 2, u: 0 }], [-9, 17, 0, { l: 3, u: -1 }], [9.5, 17, 0, { l: 3, u: 1 }]], [[.1, 22.2, 't', { l: 1, u: -.5 }], [7, 13, 't', { l: 1, u: .5 }]], { fixe: 0, hot: .12 }), n: 'Petit pont', tip: 'Avance droit sur lui, puis un coup de doigt vif vers l’avant.', pq: 'À deux pas de lui, le ballon passe entre ses jambes.', no: 'Bien en face, et pas avant deux pas.', ok: (S, f) => f === 'porte' && S.pont > 0 },
  { b: 28, dq: 'crochet', gui: 1, mk: () => LE([[-1, 18, 0, { l: 3, u: 0 }], [9.5, 19, 0, { l: 3, u: 1 }]], [[-6, 27, 't', { l: 1, u: -.5 }], [6, 27, 't', { l: 1, u: .5 }]], { fixe: 0, off: 0, hot: .1, k: PM }), n: 'Efface le gardien', tip: 'Avance vers lui, puis un coup de doigt sec sur le côté.', pq: 'À trois pas : il plonge à l’opposé, la cage est vide.', no: 'Le coup sec à trois pas de lui, pas plus près.', ok: (S, f) => S.battu > 0 && (f === 'porte' || f === 'goal') },
  { b: 26, dq: 'leurre', mk: () => LE([[-1, 17.5, 0, { l: 3, u: 0 }], [9, 16, 0, { l: 3, u: 1 }]], [[-.7, 14.7, 't', { l: 1, u: -.5 }], [6, 12, 't', { l: 1, u: .5 }]], { k: PM }), n: 'Feinte de frappe', tip: 'Trace vers la cage, reviens sur le ballon, puis lâche.', pq: 'Le défenseur se jette pour rien, et tu as la voie libre.', no: 'Va jusqu’à la cage, sans lever le doigt au retour.', ok: (S, f) => f === 'leurre' },
  { b: 27, dq: 'courbe', mk: () => LE([[1.5, 18, 0, { l: 3, u: 0 }]], [[-7, 12, 't', { l: 1, u: -.5 }], [8, 12, 't', { l: 1, u: .5 }]], { k: { read: .3, dive: 3.4, reach: 1.9, trick: 1.2, slip: .5 } }), n: 'Trompe le gardien', tip: 'Pars d’un côté, finis vers l’autre poteau.', pq: 'Le gardien lit le début de ton trait : il part trop tard.', no: 'Une vraie courbe, qui finit près du poteau.', ok: (S, f, P) => f === 'goal' && P && P.shot && Math.abs(P.curve) > 1 },
  { b: 18, dq: 'cote', mk: () => LE([[0, 25, 0, { l: 2, u: 0 }], [0, 14.6, 0, { l: 3, u: 0 }], [-10, 15, 0, { l: 3, u: -1 }], [10, 15, 0, { l: 3, u: 1 }]], [[.7, 13.3, 't', { l: 1, u: -.5 }], [7, 13, 't', { l: 1, u: .5 }]]), n: 'Contrôle orienté', tip: 'Finis ton trait un mètre à côté de lui.', pq: 'Il se retourne de ce côté. Choisis celui sans défenseur.', no: 'Finis juste à côté de lui, du côté sans défenseur.', ok: (S, f, P, s) => f === 'recv' && (s.prk === 3 || s.prk === 1 || s.prk === 0) },
  { b: 23, dq: 'espace', mk: () => LE([[-1, 26, 0, { l: 2, u: 0 }], [3.5, 17.5, 0, { l: 3, u: 0 }], [-10, 18, 0, { l: 3, u: -1 }]], [[-4, 13.5, 't', { l: 1, u: -.5 }], [9, 13, 't', { l: 1, u: .5 }]]), n: 'Passe devant lui', tip: 'Finis ton trait trois pas devant lui, dans le vide.', pq: 'Il court vers le ballon et le prend lancé.', no: 'Plus loin devant lui, là où il n’y a personne.', ok: (S, f, P, s) => f === 'recv' && s.prk === 0 },
  { b: 14, dq: 'dos', mk: () => LE([[0, 16, 0, { l: 3, u: 0 }], [2.3, 20.4, 0, { l: 2, u: 0 }], [-10, 14, 0, { l: 3, u: -1 }], [10, 14, 0, { l: 3, u: 1 }]], [[-1.1, 11.6, 't', { l: 1, u: -.5 }], [1.3, 11.4, 't', { l: 1, u: .5 }]], { fixe: 0 }), n: 'Talonnade', tip: 'Trace derrière toi, vers le coéquipier tout près.', pq: 'Il joue du talon. Si c’est loin, il se retourne d’abord.', no: 'Vise le coéquipier qui est juste derrière toi.', ok: (S, f) => S.dos > 0 && f === 'recv' },
  { b: 5, v: 0, n: 'Lance un appel', a: [[4, 25], [-6.5, 22]], d: [[1.8, 17, 's'], [-3.4, 15.5, 'm', 1]], dsp: 4.5, k: { read: .36, dive: 4.2 }, run1: 1, tip: 'Glisse le doigt depuis ton coéquipier : il part en course.', pq: 'Ensuite, passe-lui le ballon devant.', no: 'D’abord sa course, ensuite la passe devant lui.', demo: { from: 1, pts: [[-8.5, 17], [-7, 10.5]] }, ok: (S, f) => f === 'recv' && S.runs > 0 },
  { b: 15, gk: 1, mk: () => action(0, 34, { v: 0, kind: 'loin', n: 1, hero: 1 }), n: 'Passe au gardien', tip: 'Touche « Gardien », en bas de l’écran.', pq: 'Il repart de derrière. Lui aussi sait avancer balle au pied.', no: 'La pastille « Gardien » est tout en bas.', ok: (S, f, P, s) => f === 'recv' && !!s.P[s.c].g },
  { b: 19, dq: 'main', mk: () => action(0, 58, { v: 0, kind: 'touche', n: 1, hero: 1 }), n: 'Touche', tip: 'Trace vers un coéquipier libre et proche.', pq: 'Ça se joue à la main : pas de tir, jamais de hors-jeu.', no: 'Choisis celui qui n’a pas de défenseur devant lui.', ok: (S, f) => f === 'recv' },
  { b: 21, dq: 'annule', mk: () => action(0, 155, { v: 0, kind: 'corner', n: 1, hero: 1 }), n: 'Change d’avis', tip: 'Trace, puis ramène le doigt sur le ballon et lâche.', pq: 'Rien n’est joué : tu peux recommencer ton trait.', no: 'Cette fois, ne joue pas : reviens lâcher sur le ballon.', ok: (S, f) => f === 'annule' },
  { b: 2, v: 0, n: 'Frappe fort', a: [[1, 19]], d: [], k: { read: .34, dive: 4, reach: 1.9 }, tip: 'Trace vers la cage d’un coup sec.', pq: 'Doigt rapide, frappe forte. Doigt lent, frappe placée.', no: 'Plus vite ! Un seul coup de doigt, sans t’arrêter.', demo: { from: 'ball', pts: [[-1, 10]], goal: [-3.1, .8], fast: 1 }, ok: (S, f, P) => P && P.shot && P.pw > .6 },
  { b: 6, v: 0, n: 'Effet en plein vol', a: [[-2, 20]], d: [[-1.2, 11.5, 's']], o: 'bend', k: { read: .3, dive: 3.4, reach: 1.6 }, tip: 'Tire, puis repose le doigt et glisse de côté.', pq: 'Pendant qu’il vole, le ballon tourne de ce côté.', no: 'Repose le doigt dès que le ballon est parti.', demo: { from: 'fly', pts: [[1, 14]], goal: [2.6, .9] }, ok: (S, f, P) => P && P.shot && S.bend > .6 },
  { b: 13, dq: 'tir', mk: () => action(0, 146, { v: 0, kind: 'centre', n: 1, hero: 1 }), n: 'Volée', ex: [{ vite: 1, t: ['Appuie sur le ballon', 'Trace vers la cage avant qu’il touche le sol', 'Il le reprend de volée'] }], tip: 'Trace vers la cage tant que le ballon est en l’air.', pq: 'Il reprend le centre avant le rebond.', no: 'Plus tôt ! Trace dès que le ballon arrive sur toi.', ok: (S, f, P) => S.volley && P && P.shot && (f === 'goal' || f === 'arret') },
  { b: 11, libre: 1, vol: 1, mk: () => action(0, 88, { v: 0, kind: 'place', n: 1, hero: 1 }), n: 'Une vraie action', tip: 'À toi : va marquer !', pq: 'Pelouse, tu te déplaces. Ballon, tu passes ou tu tires.', no: 'Approche-toi du but avant de tirer.', ok: (S, f) => f === 'goal' },
].map(L => Object.assign({ slow: 0, o: 'side' }, L)), ESS = TUTO.filter(L => L.e).length;

// Les vingt-deux joueurs à leur poste, pour les images entre deux occasions (Sim.vie) : aucun calcul, rien à gagner
function decor(v) {
  const B = [-1.5, -.5, .5, 1.5], p = (l, u) => { const q = l > 0 ? T.placeAtt(l, u, 0, 33, 20) : T.placeDef(-l, u, 0, 33); return [q.x, q.z]; };
  return { v, a: [[0, 33, 0, { l: 2, u: 0 }], ...[0, -1, 1].map(u => [...p(3, u), 0, { l: 3, u }])], xa: [...[-1, 1].map(u => [...p(2, u), { l: 2, u }]), ...B.map(u => [...p(1, u), { l: 1, u }]), [0, 73, { l: 0, u: 0 }, 1]],
    d: B.map(u => [...p(-1, u), 't', { l: 1, u }]), xd: [...B.map(u => [...p(-2, u), { l: 2, u }]), ...[-.6, .6].map(u => [...p(-3, u), { l: 3, u }])], tac: 1, cover: 1, hot: .3, react: .2, dsp: 7.6, run: 6, slow: 1, k: {}, kind: '', hero: 0 };
}

/* ------------- Situations de match -------------
   Chaque action raconte autre chose : place du ballon, nombre de défenseurs, façon dont le ballon arrive. Poids = fréquence dans le tirage. */
const SIT = { place: 9, dosdef: 6, bas: 6, loin: 6, relance: 4, aile: 6, contre: 7, cf: 6, cfx: 5, corner: 8, centre: 8, duel: 7, dos: 7, vol: 7, second: 7, tir: 5, touche: 6, deuxun: 6, retrait: 6, piege: 6, avance: 4, long: 5, melee: 5, renverse: 5, vite: 4, dedouble: 5 };
const NOM = { place: 'Attaque placée', dosdef: 'Défense haute', bas: 'Bloc bas', loin: 'Longue action', relance: 'Relance', aile: 'Débordement', contre: 'Contre-attaque', cf: 'Coup franc', cfx: 'Coup franc excentré', corner: 'Corner', centre: 'Centre', duel: 'Face-à-face', dos: 'Dos au but', vol: 'Ballon volé', second: 'Second ballon', tir: 'Frappe de loin', touche: 'Touche', deuxun: 'Deux contre un', retrait: 'Centre en retrait', piege: 'Piège du hors-jeu', avance: 'Gardien avancé', long: 'Long dégagement', melee: 'Mêlée', renverse: 'Changement d’aile', vite: 'Coup franc vite joué', dedouble: 'Dédoublement', pen: 'Penalty' };
// Tire n situations différentes. deja : celles du match précédent, évitées. coupe : un penalty un match sur deux environ, jamais en championnat.
function tirer(r, n, deja, coupe) {
  const o = []; while (o.length < n) { let S = 0, k = ''; const w = q => SIT[q] * (o.includes(q) ? o.length < 16 ? 0 : 1 : 1) * (deja && deja.includes(q) ? .15 : 1); for (const q in SIT) S += w(q); let x = r() * S; for (const q in SIT) { k = q; x -= w(q); if (x < 0 && w(q)) break; } o.push(k); }
  if (coupe && r() < .55) { const i = Math.floor(r() * n); o[i] = 'pen'; if (n > 4 && r() < .12) o[(i + 2) % n] = 'pen'; } return o;
}
/* ------------- Mode sans fin : une action générée, vérifiée gagnable ------------- */
function endless(n, seed) { const k = Object.keys(SIT).length, D = tirer(rng(seed * 3 + Math.floor((n - 1) / k) * 977 + 5), k); return action(1 - Math.exp(-n / 11), seed + n * 7919, { v: Math.floor(n / 4) % 5, n, kind: n < 1 ? 'place' : D[(n - 1) % k] }); }
// h : difficulté de 0 à 1. o : { v stade, n rang, kind situation, kinds (tirage libre), pen (penaltys permis), pk qualités du joueur, hero }
function action(h, seed, o) {
  const r = rng(seed), r2 = rng(seed + 77003), R = (a, b) => a + (b - a) * r(), n = o.n ?? 9, pk = o.pk, vk = pk ? pk.vis : 1, un = L => L[Math.floor(r() * L.length)];
  const base = v => ({ v: o.v || 0, h, react: .27 - h * .13, dsp: 7.4 + h * 1.6, run: 5.8 + h, tight: 1.2, cover: 1, off: 1, k: { read: .37 + h * .08, dive: 3.9 + h * 1.5, reach: 2.02 + h * .70, trick: .85 - h * .45, fast: 1.9 + h * .6, wait: .21 - h * .08, hand: .92 + h * .13, slip: .72 - h * .37, fix: .25 + h * .35 }, pk, endless: true });
  const u = r(); let kind = o.kind || (o.kinds ? (u < .04 && o.pen ? 'pen' : tirer(r, 1)[0]) : tirer(r, 1).map(q => ['place', 'loin', 'aile', 'bas', 'dosdef'].includes(q) ? q : 'place')[0]);
  if (kind === 'pen') { // le gardien n'attend pas toujours au même endroit : au centre, décalé, avancé ou collé à sa ligne
    const w = r(), sd = r() < .5 ? -1 : 1, kp = w < .4 ? [0, .5] : w < .62 ? [sd * R(.5, .95), .5] : w < .82 ? [R(-.3, .3), R(1.4, 2.3)] : [R(-.5, .5), .15], so = o.so ? 1 : 0;
    return Object.assign(base(), { a: so ? [[0, 10.6]] : [[0, 10.6], [-5.5, 17.6], [6, 17.8]], d: so ? [] : [[-2.4, 17.4, 's'], [3.2, 17.4, 's'], [-8, 17.2, 's']], slow: 0, kind, kp, so, label: 'Penalty', txt: un(['Faute dans la surface, penalty ! Tu t’en charges.', 'Main dans la surface ! Penalty pour nous.', 'Penalty ! C’est toi qui tires.']), hero: 0, k: { read: .56 + h * .02, dive: 13 + h, reach: 5 + h * .15, trick: .45, wait: .08, fast: 3, hand: 1.1 + h * .1, slip: .5 - h * .2 } });
  }
  // Chaque équipe part dans son système (voir « Systèmes de jeu » dans sim.js) : 4-3-3 pour nous, 4-4-2 en face.
  const BK = [-1.5, -.5, .5, 1.5], K0 = kind; let bx, bz, on;
  for (let t = 0; t < 14; t++) {
    if (t > 10 && K0 !== 'cf') kind = 'place'; const is = (...q) => q.includes(kind), ease = t > 9 ? .5 : 1, sd = (r() < .5 ? -1 : 1) * (o.at ? 0 : 1) || (o.at[0] < 0 ? -1 : 1), cote = sd < 0 ? 'gauche' : 'droit', E = { slow: (n < 2 ? .2 : .25 + h * .21) * vk, carry: 2, hot: .4 + h * .35, hl: 0 }; let nb = 4, nm = clamp(Math.round((.3 + h * 2.6 + R(-.4, .6)) * ease), 0, 4), nf = 0, jx = 1, txt, x0, z0;
    // 1. Où est le ballon, et comment est leur équipe
    if (is('place')) { bx = R(-9, 9); bz = R(18.5, 22 + h * 5); txt = nm > 1 ? 'Attaque placée, leur bloc est en place.' : 'Attaque placée, leur milieu est en retard.'; }
    if (is('bas')) { bx = R(-10, 10); bz = R(19, 24); E.hl = -2.6; nm = Math.min(4, nm + 2); txt = un(['Ils sont tous derrière. Il faut trouver le trou.', 'Bloc très bas, dix joueurs dans leur camp.']); }
    if (is('dosdef')) { bx = R(-9, 9); bz = R(24, 31); E.hl = 3.4; nm = Math.max(0, nm - 1); E.carry = 3; txt = 'Leur défense joue haut : il y a de la place dans leur dos.'; }
    if (is('loin')) { bx = R(-11, 11); bz = R(36, 54); nm = Math.min(4, nm + 1); E.carry = 3.4; txt = un(['On repart du milieu, il faut construire.', 'Ballon récupéré dans notre camp, tout est à faire.']); }
    if (is('relance')) { bx = R(-3, 3); bz = LZ - 5; E.carry = 0; E.slow *= .8; txt = 'Ton gardien a le ballon. On repart de tout derrière.'; }
    if (is('aile')) { bx = sd * R(9, 14); bz = R(9, 18); txt = `Débordement côté ${cote}, ça se place devant le but.`; }
    if (is('contre')) { bx = R(-8, 8); bz = R(29, 43); nm = 0; nb = h > .3 && r() < .4 + h * .4 ? 3 : 2; E.carry = 4.8; txt = `Contre-attaque ! Ils ne sont plus que ${nb === 2 ? 'deux' : 'trois'} derrière.`; }
    if (is('cf')) { bx = sd * R(.6, 10); bz = R(17.5, 27 - Math.abs(bx) * .3); nm = 0; txt = `Coup franc à ${Math.round(Math.hypot(bx, bz))} mètres. Regarde le mur et le gardien.`; }
    if (is('cfx')) { bx = sd * R(13, 21); bz = R(7, 19); txt = `Coup franc excentré côté ${cote} : ça monte dans la surface.`; }
    if (is('corner')) { bx = sd * 29.15; bz = .95; txt = `Corner côté ${cote}. Trouve une tête.`; }
    if (is('centre')) { x0 = sd * R(13, 19); z0 = R(4.5, 13); bx = -sd * R(-2.5, 4.5); bz = R(7, 11.5); txt = `Ça déborde côté ${cote}, le centre arrive sur toi !`; }
    if (is('duel')) { bx = R(-9, 9); bz = R(23, 29); nm = 0; E.carry = 6; E.sortie = 1; E.slow *= 1.2; txt = un(['Tu files seul au but, le gardien sort !', 'La défense est prise dans le dos. Face-à-face !']); }
    if (is('dos')) { bx = R(-6, 6); bz = R(12.5, 17); x0 = clamp(bx + R(-8, 8), -14, 14); z0 = bz + R(9, 13); nm = Math.min(nm, 2); txt = 'On te cherche dos au but, un défenseur sur toi.'; }
    if (is('vol')) { bx = R(-13, 13); bz = R(20, 31); nm = r() < .5 ? 1 : 0; jx = 3; E.hot += .15; E.carry = 3.6; txt = un(['Ballon volé haut ! Ils ne sont pas en place.', 'Leur relance est ratée, le ballon est pour nous !']); }
    if (is('second')) { bx = R(-7.5, 7.5); bz = R(13, 19); nm = Math.min(3, nm + 1); E.hot += .1; txt = un(['Le gardien repousse, le ballon te revient !', 'Dégagement raté, le ballon traîne à l’entrée de la surface.']); }
    if (is('tir')) { bx = R(-8, 8); bz = R(24, 28); E.hl = -3; nm = 2 + Math.round(h * 2); E.hot = .12; txt = 'Personne ne sort sur toi. Tente ta chance ou décale.'; }
    if (is('touche')) { bx = sd * 30.5; /* derrière la ligne, comme il se doit */ bz = o.at ? clamp(o.at[1], 3, 40) : R(5, 25); nm = Math.min(4, nm + 1); E.carry = 0; txt = `Touche côté ${cote}. À la main : pas de tir, mais pas de hors-jeu.`; }
    if (is('deuxun')) { bx = R(-6, 6); bz = R(20, 27); nm = 0; nb = 1; E.carry = 5; E.sortie = 1; E.slow *= 1.1; txt = un(['Deux contre un ! Fixe le défenseur, puis donne au bon moment.', 'Un seul défenseur pour deux. Passe, ou garde.']); }
    if (is('retrait')) { bx = sd * R(8.5, 13.5); bz = R(2.4, 4.6); nm = Math.min(3, nm + 1); E.carry = 0; E.hot = .15; E.slow *= .75; txt = `Tu es au bord de la ligne, côté ${cote}. Ça arrive lancé : centre en retrait ?`; }
    if (is('piege')) { bx = R(-9, 9); bz = R(32, 40); E.hl = 5.6; E.piege = 1; nm = 1 + Math.round(h); E.carry = 2.4; txt = un(['Ils jouent le hors-jeu, très haut. Attends que ton avant soit revenu, puis lance-le.', 'Leur ligne monte au milieu du terrain. Tout l’espace est derrière.']); }
    if (is('avance')) { bx = R(-9, 9); bz = R(25, 29.5); nm = 1 + Math.round(h); E.hl = 1.4; E.carry = 2; txt = un(['Leur gardien est loin de sa cage. Un ballon par-dessus ?', 'Le gardien est sorti trop haut !']); }
    if (is('long')) { bx = R(-8, 8); bz = R(25, 33); x0 = R(-2, 2); z0 = LZ - 6; nm = 2; E.carry = 2; txt = un(['Ton gardien dégage loin devant. À toi de gagner ce ballon !', 'Long ballon vers toi, un défenseur dans le dos.']); }
    if (is('melee')) { bx = R(-5, 5); bz = R(8.5, 12); nm = 4; E.hl = -2; E.hot += .25; txt = un(['Ça cafouille devant le but ! Vite !', 'Mêlée dans la surface, le ballon traîne !']); }
    if (is('renverse')) { bx = sd * R(11, 15); bz = R(20, 29); nm = 4; jx = .7; txt = `Ils sont tous venus côté ${cote}. À l’opposé, il y a un homme seul.`; }
    if (is('vite')) { bx = R(-11, 11); bz = R(25, 36); nm = 0; nb = 2; E.carry = 3.4; E.slow *= 1.1; txt = un(['Faute sifflée, ils discutent avec l’arbitre. Joue vite !', 'Coup franc joué tout de suite, ils tournent le dos !']); }
    if (is('dedouble')) { bx = sd * R(12, 16.5); bz = R(15, 24); E.go = 1; txt = `Ton latéral te dédouble côté ${cote}. Donne-lui dans la course, ou rentre.`; }
    if (o.at && is('corner')) txt = un(['Dévié, corner ! On reste dans leur surface.', 'Corner ! L’action n’est pas finie.']); if (o.at && is('touche')) txt = 'Ils dégagent en touche. Elle est pour nous.';
    if (o.at && is('cf', 'cfx')) { bx = clamp(o.at[0], -22, 22); bz = clamp(o.at[1], is('cf') ? 17 : 6, 30); txt = `Faute ! Coup franc à ${Math.round(Math.hypot(bx, bz))} mètres.`; }
    const vr = is('corner') ? Math.floor(r() * 4) : 0; if (is('corner') && !o.at) txt = [`Corner côté ${cote}. Trouve une tête.`, `Corner côté ${cote}. Un coéquipier se propose court.`, `Corner côté ${cote}. Personne ne garde l’entrée de la surface.`, `Corner côté ${cote}. Ça charge au premier poteau.`][vr];
    const cpa = is('corner', 'cfx'); T.hauteur(E.hl); const hx = bx, hz = bz; if (is('touche')) bx *= .58; if (is('centre')) { bx = x0; bz = z0; } // pendant le centre, tout le monde se place par rapport à l'ailier
    const a = [[hx, hz]], d = [], xa = [], xd = [], J = (q, x, z) => [clamp(q.x + R(-x, x), -23, 23), clamp(q.z + R(-z, z), 3.5, LZ - 4)], me = is('aile') ? sd : hx < -2.5 ? -1 : hx > 2.5 ? 1 : 0; on = Math.min(T.lineOf(bz), bz) + .7;
    // 2. Les vingt-deux joueurs
    if (cpa) { // coup de pied arrêté : trois courses dans la surface, un joueur à l'entrée, chacun son défenseur
      const cr = [[sd * 2.4, 4.6], [R(-.8, .8), 6.4], [-sd * R(3, 4.6), 5.4]]; if (r() < .5) cr.reverse(); if (vr === 3) { cr[0] = [sd * 3.4, 3.6]; cr[1] = [sd * 1.4, 5]; cr[2] = [-sd * R(2.6, 4.4), 5.6]; } const zc = is('cfx') ? R(10.5, 13) : R(8.5, 12), A = (x, z, q, l, u) => { const w = [x, z, 0, { l, u }]; w.cp = [x, z, q[0], q[1]]; return w; }, D = (x, z, m, l, u, p) => { const w = [x, z, 't', { l, u }]; if (m >= 0) w.cm = m; w.cp = p || [x, z, x, z]; return w; };
      a[0].push(0, { l: 2, u: sd }); [0, 1, 2].forEach(i => a.push(A(clamp(cr[i][0] * .5 + (i - 1) * R(1.8, 2.8), -7, 7), zc + R(-1, 1.2), cr[i], 3, i - 1))); a.push(vr === 2 ? A(R(-5, 5), 19, [R(-3, 3), 16.5], 2, 0) : A(R(-4, 4), zc + R(5, 7), [R(-3, 3), 14.5], 2, 0)); if (vr === 1) { const q = [sd * R(20, 22), R(5.5, 8.5)]; a.push(A(q[0], q[1], q, 2, sd)); d.push(D(sd * R(14.5, 16.5), 4.6, -1, 2, sd * 1.5, [sd * 15.5, 4.6, sd * 18.5, 5.4])); }
      for (let i = 0; i < 3; i++) { const q = a[i + 1], l = Math.hypot(q[0], q[1]); d.push(D(q[0] - q[0] / l, q[1] - q[1] / l, i + 1, 1, BK[i])); } d.push(D(sd * 3, 2.6, -1, 1, 1.5), D(R(-.6, .6), 4.4, -1, 2, -.5)); if (h > .45) d.push(D(-sd * 2.6, 3.8, -1, 2, .5));
      if (is('cfx')) { const l = Math.hypot(bx, bz - 3), ux = -bx / l, uz = (3 - bz) / l; for (let i = 0; i < 2; i++) { const w = [bx + ux * 8 - uz * (i - .5) * .74, bz + uz * 8 + ux * (i - .5) * .74, 'w', { l: 2, u: i ? 1.5 : -1.5 }]; d.push(w); } } else xd.push(D(sd * 21, 5, -1, 2, 1.5).filter((_, i) => i !== 2));
      xd.push([R(-6, -2), zc + R(3, 5), { l: 2, u: -1.5 }], [R(2, 6), zc + R(3, 5), { l: 2, u: .5 }]); for (const u of [-.6, .6]) if (d.length + xd.length < 10) xd.push([u * 12, R(26, 38), { l: 3, u }]);
      if (vr !== 1) xa.push([-sd * R(6, 10), zc + R(5, 8), { l: 2, u: -sd }]); for (const u of BK) if (xa.length < 5) xa.push([u * 9, Math.abs(u) > 1 ? R(30, 36) : 45, { l: 1, u }]);
    } else {
      const ct = is('contre'), order = [1, 2, 0, 3].sort((i, j) => Math.abs(BK[i] * 4.8 - bx * .4) - Math.abs(BK[j] * 4.8 - bx * .4)), skip = nb === 1 ? [0, 1, 2, 3].filter(i => i !== order[0]) : nb === 2 ? [0, 3] : nb === 3 ? [r() < .5 ? 0 : 3] : [], dx1 = r() < .5 ? -1 : 1;
      BK.forEach((u, i) => { // ligne de quatre
        if (is('duel')) { const w = clamp(bx + (u + (r() < .5 ? .2 : -.2)) * 5.5, -22, 22); return d.push([w, bz + (Math.abs(w - bx) < 3 ? R(2, 3.4) : R(-.5, 3.5)), 't', { l: 1, u }]); }
        if (is('deuxun') && !skip.includes(i)) return d.push([clamp(bx + dx1 * R(1.4, 3), -12, 12), bz - R(5.5, 8), 't', { l: 1, u }]);
        const q = J(T.placeDef(1, u, bx, bz), .8 * jx, .35 * (jx > 1 ? 6 : 1)); if (skip.includes(i)) xd.push([q[0], bz + R(1, 5), { l: 1, u }]); else d.push([q[0], Math.min(q[1], jx > 1 ? bz - 3.5 : 99), 't', { l: 1, u }]); });
      if (is('cf')) { // le mur part du premier poteau ; il est pris sur les milieux
        const px = sd * GW - bx, l = Math.hypot(px, bz), ux = px / l, uz = -bz / l, m = clamp(Math.round(5.4 - Math.abs(bx) * .22 - (bz - 18) * .1 + h * 1.2 + R(-.6, .6)), 2, 6), w = r(), po = i => i > 3 ? { l: 3, u: i > 4 ? .6 : -.6 } : { l: 2, u: BK[sd > 0 ? 3 - i : i] }; /* chacun son poste quand le mur se défait, sans se croiser */ for (let i = 0; i < m; i++) { const k = -sd * (i * .72 - (m > 3 ? .95 : .5)); d.push([bx + ux * 8.6 - uz * k, bz + uz * 8.6 + ux * k, 'w', po(i)]); }
        E.kx = w < .3 ? -sd * R(.8, 1.4) : w < .62 ? sd * R(-.2, .4) : sd * R(.8, 1.6); for (let j = m; d.length + xd.length < 9; j++) xd.push([R(-8, 8), bz - R(2, 6), po(j % 6)]); if (d.length + xd.length < 10) xd.push([R(-6, 6), Math.min(LZ - 6, bz + R(9, 13)), { l: 3, u: .6 }]);
      } else {
        order.forEach((i, k) => { const u = BK[i], sl = { l: 2, u }; if (k < nm) { const q = J(T.placeDef(2, u, bx, bz), .9 * jx, .7 * jx); d.push([q[0], q[1], 't', sl]); } else xd.push([clamp(u * 7 + bx * .3 + R(-1.5, 1.5), -21, 21), Math.min(LZ - 4, bz + R(2.5, ct || is('duel', 'deuxun') ? 10 : 6)), sl]); });
        for (const u of [-.6, .6]) { const q = J(T.placeDef(3, u, bx, bz), 2, 1.5); (bz > 44 ? d : xd).push(bz > 44 ? [q[0], q[1], 't', { l: 3, u }] : [q[0], q[1], { l: 3, u }]); }
      }
      // nous : trois avants sur la ligne, un milieu de chaque côté du porteur, quatre arrières
      const at = (l, u, x, z) => J(T.placeAtt(l, u, bx, bz, on), x, z); let AV = [0, -1, 1], MI = [0, -1, 1].filter(u => u !== me || is('aile', 'renverse', 'dedouble', 'melee', 'long')), BA = BK.slice();
      if (is('relance')) { a[0] = [bx, bz, 0, { l: 0, u: 0 }, 1]; for (const u of [-.5, .5]) { const q = at(1, u, 1, .8); a.push([q[0], q[1], 0, { l: 1, u }]); } BA = [-1.5, 1.5]; { const q = at(2, 0, 1.5, 1); a.push([q[0], q[1], 0, { l: 2, u: 0 }]); } MI = [-1, 1]; }
      else if (is('centre')) { a[0] = [hx + R(-1.5, 1.5) - sd * -2, hz + R(3, 5), 0, { l: 3, u: 0 }]; a.push([x0, z0, 0, { l: 3, u: sd }]); AV = [-sd]; MI = [-1, 1]; { const q = at(2, 0, 2, 1); a.push([q[0], Math.max(q[1], 13), 0, { l: 2, u: 0 }]); } E.ouv = { de: 1, vers: 0, x: hx, z: hz, haut: 1, cv: R(-.05, .05) }; }
      else if (is('dos')) { a[0] = [hx + R(-1, 1), hz - .4, 0, { l: 3, u: 0 }]; a.push([x0, z0, 0, { l: 2, u: me }]); AV = [-1, 1]; E.ouv = { de: 1, vers: 0, x: hx, z: hz, cv: R(-.06, .06) }; }
      else if (is('melee')) { a[0] = [hx + R(-1, 1), hz + R(1.4, 2.2), 0, { l: 3, u: 0 }]; AV = [-1, 1]; const x = R(-1.6, 1.6), z = R(3.6, 4.6); E.ouv = { r: [x, z, (hx - x) * 1.35, R(1.6, 2.6), (hz - z) * 1.35 + 1], k: (r() < .5 ? 1 : -1) * R(1, 1.9), dn: .6 }; const P = [[hx * .55 + R(-1, 1), hz * .55], [-Math.sign(hx || 1) * R(1.4, 2.6), 1.5], [hx + R(1.6, 2.6), hz - R(.4, 1.6)], [hx - R(1.8, 3), hz - R(.6, 2)]]; d.forEach((q, i) => { if (P[i]) { q[0] = P[i][0]; q[1] = P[i][1]; } }); /* un sur la ligne, un devant la frappe, deux autour */ }
      else if (is('long')) { a[0] = [hx + R(-1.2, 1.2), hz + R(1, 2.4), 0, { l: 3, u: 0 }]; a.push([x0, z0, 0, { l: 0, u: 0 }, 1]); AV = [-1, 1]; E.ouv = { de: 1, vers: 0, x: hx, z: hz, haut: 1, cv: R(-.03, .03) }; }
      else if (is('touche')) { a[0] = [hx, hz, 0, { l: 1, u: sd * 1.5 }]; BA = BK.filter(u => u !== sd * 1.5); MI = [0, -sd]; const p1 = [sd * R(20, 23.5), Math.max(3.6, hz - R(4, 8))], p2 = [sd * R(17, 21), hz + R(2, 6)]; a.push([p1[0], p1[1], 0, { l: 3, u: sd }], [p2[0], p2[1], 0, { l: 2, u: sd }]); AV = [0, -sd]; d.sort((p, q) => Math.abs(p[0] - p1[0]) - Math.abs(q[0] - p1[0])); d[0][0] = p1[0] - sd * R(.8, 1.6); d[0][1] = Math.max(3.4, p1[1] - R(.8, 1.4)); }
      else if (is('deuxun')) { a[0].push(0, { l: 2, u: me }); const c = d[0][0] > bx ? 1 : -1; a.push([clamp(bx + c * R(8, 10.5), -17, 17), bz + R(-.6, 1.6), 0, { l: 3, u: c }]); AV = []; MI = [-1, 1]; xa.push([bx - c * R(8, 12), bz + R(6, 10), { l: 3, u: -c }], [bx + R(-4, 4), bz + R(8, 12), { l: 3, u: 0 }]); }
      else if (is('retrait')) { a[0].push(0, { l: 3, u: sd }); AV = []; MI = [-1, 1]; a.push([R(-2.5, 2.5) + sd, R(9.5, 12), [R(-1.5, 1.5) + sd, 7.4], { l: 3, u: 0 }], [-sd * R(5, 8), R(8, 11), [-sd * R(2.6, 4), 5.4], { l: 3, u: -sd }], [R(-4, 4), R(17, 20), [R(-3, 3), 14], { l: 2, u: 0 }]); E.go = 1; }
      else if (is('dedouble')) { a[0].push(0, { l: 3, u: sd }); BA = BK.filter(u => u !== sd * 1.5); a.push([sd * R(19, 22), bz + R(2.5, 5), [sd * R(20, 23), Math.max(6, bz - R(8, 10))], { l: 1, u: sd * 1.5 }]); AV = [0, -sd]; }
      else if (is('second')) { a[0] = [hx + R(-1, 1), hz + R(1.6, 2.6), 0, { l: 2, u: me }]; const x = hx * .3 + R(-1.5, 1.5), z = R(4.5, 6), w = r() < .5 ? 1 : -1; E.ouv = { r: [x, z, (hx - x) * 1.5, R(2.4, 3.4), (hz - z) * 1.5 + 1.2], k: w * R(.9, 1.9) }; }
      else a[0].push(0, is('aile', 'renverse') ? { l: 3, u: is('aile') ? me : sd } : { l: 2, u: me });
      if (is('renverse')) AV = [0, -sd];
      for (const u of AV) if (!(is('aile') && u === me)) { const q = at(3, u, jx, .3); q[1] = Math.max(q[1], on); if (ct && u) q[1] = bz + R(-5, 0); if (is('duel')) { q[0] = clamp(bx + (u || sd) * R(4, 9), -22, 22); q[1] = bz + (u ? R(.6, 2.4) : R(5, 9)); } if (is('renverse') && u) { q[0] = -sd * R(15, 18.5); q[1] = on + R(1, 4); } if (is('melee')) { q[0] = clamp(hx + u * R(3, 5.5), -10, 10); q[1] = R(6.5, 10); } if (n > 1 && on > 6 && !is('duel', 'melee', 'contre', 'centre') && r2() < (is('piege') ? u ? .3 : .6 : .15)) q[1] = on - 1.1 - r2() * 1.6; /* parti trop tôt : il est hors-jeu et revient */ a.push([q[0], q[1], 0, { l: 3, u: is('renverse') && u ? -sd * 2.3 : u }]); }
      for (const u of MI) { const q = at(2, u, 1, .8); if (is('tir', 'bas', 'dos') && a.length < 6) a.push([q[0], q[1], 0, { l: 2, u }]); else xa.push([q[0], q[1], { l: 2, u }]); }
      for (const u of BA) { const q = at(1, u, 1.2, .8); xa.push([q[0], q[1], { l: 1, u }]); }
      for (const q of xa) if (Math.hypot(q[0] - bx, q[1] - bz) < 5) { if (bz < 50) q[1] = bz + 5; else q[0] += q[0] < bx ? -5 : 5; }
      for (const q of xd) if (Math.hypot(q[0] - bx, q[1] - bz) < 3.5) q[1] = bz + 4;
    }
    if (!is('relance', 'long')) { const q = T.placeAtt(0, 0, bx, bz, 0); xa.push([q.x, q.z, { l: 0, u: 0 }, 1]); } // notre gardien
    if (is('centre', 'touche') || E.ouv) { bx = hx; bz = hz; }
    // 3. Le reste : gardien, temps de jeu, qui tu es
    const ko = is('avance') ? R(2.7, 3.9) : is('duel', 'deuxun') ? 1 : r() < .3 ? R(1.3, 1.9) : r() < .2 ? .5 : 1; // gardien parfois avancé, parfois collé à sa ligne
    const L = Object.assign(base(), E, { a, d, xa, xd, ko, tac: 1, cpa: cpa ? 1 : 0, kind, label: NOM[kind], txt }); L.faute = o.at ? 0 : o.pen || o.kind ? 1 : 0; if (is('cf')) L.slow = 0; if (cpa) L.slow = .22 * vk; if (is('second', 'centre', 'melee')) L.slow *= .8; if (is('cf', 'cfx', 'corner', 'touche')) L.carry = 0;
    if (is('cf')) { const k = L.k; k.dive += 1.2; k.fast += 2.2; k.slip *= .7; k.trick *= .6; k.wait *= .7; } // il a vu venir le coup : il est plus attentif
    L.hero = o.hero ? is('relance') ? 3 + Math.floor(r() * (a.length - 3)) : is('corner') ? 1 + Math.floor(r() * 3) : is('touche') ? 1 + Math.floor(r() * 2) : is('cf', 'centre', 'dos', 'second', 'duel', 'long', 'melee', 'deuxun') || r() < .74 ? 0 : 1 + Math.floor(r() * (a.length - 1)) : -1;
    // Son joueur est plus souvent celui qui finit : dans une attaque construite, il est six fois sur dix l'avant-centre plutôt que le premier passeur.
    if (o.hero && (o.kinds || n > 1) && is('place', 'bas', 'dosdef', 'loin', 'aile', 'contre', 'vol', 'piege', 'renverse', 'vite', 'cfx') && Math.abs(Math.sin(seed * 1.37 + bx * 9.1)) * 97 % 1 < .6) { let j = -1, m = 9; a.forEach((q, i) => { if (i && q[3] && q[3].l === 3) { const e = Math.abs(q[3].u) + Math.abs(q[0]) * .02; if (e < m) { m = e; j = i; } } }); if (j > 0) L.hero = j; }
    let s = new Sim(L); if (s.phase !== 'aim' && (T.runOut(s) !== 'aim' || !is('second') && s.c !== 0)) continue;
    const ok = bz > 34 ? chemin(s, 8) : solve(s, { depth: Math.min(3, a.length), first: true, max: 260, think: L.slow && s.volT <= 0 ? .4 : 0 }).wins;
    if (ok && (n < 3 || !is('place', 'bas', 'dosdef', 'aile', 'tir') || !easy(L) || t > 6)) { L.sol = 1; return L; }
  }
  return Object.assign(base(), { a: [[R(-4, 4), 20], [R(-7, 7), 12]], d: [[0, 14, 's']], slow: .1 * vk, hero: o.hero ? 0 : -1, label: 'Attaque placée' });
}
// De loin : on avance de passe en passe, la plus utile à chaque fois, puis on vérifie que ça peut finir au fond.
function chemin(s, max) {
  for (let k = 0; k < max; k++) {
    if (s.b.z < 28) return solve(s, { depth: 2, first: true, max: 180, think: .3 }).wins > 0; let b = null, bv = s.b.z + (k < 3 ? 2 : -1);
    for (const o of T.options(s)) { if (o.k !== 'passe' || o.path.ez > s.b.z + 6) continue; const c = s.clone(); c.strike(o.path); if (T.runOut(c) !== 'aim') continue; c.step(.4); if (c.phase !== 'aim') continue; let m = 5; for (const p of c.P) if (p.team === 1 && p.role === 'f') m = Math.min(m, Math.hypot(p.x - c.b.x, p.z - c.b.z)); const v = c.b.z - m * 1.6; if (v < bv) { bv = v; b = c; } }
    if (!b) return false; s = b;
  } return false;
}
// Écarte les situations où un tir direct passe presque partout.
function easy(L) {
  const s = new Sim(L); if (s.phase !== 'aim') T.runOut(s); const r = solve(s, { depth: 1, max: 200, think: .4 });
  return r.shots > 0 && r.shotWins / r.shots > .3;
}

const RANKS = [
  [0, 'Remplaçant'], [6, 'Espoir'], [14, 'Titulaire'], [24, 'Meneur de jeu'], [36, 'Capitaine'], [50, 'Numéro 10'], [64, 'Maestro'], [75, 'Génie']
];

const WHY = {
  interception: ['Interceptée', 'Un défenseur a coupé la trajectoire. Passe plus loin de lui, ou au-dessus.'],
  faute: ['Faute', 'Le jeu reprend sur coup franc.'],
  tacle: ['Taclé', 'Tu as gardé le ballon trop longtemps.'],
  arret: ['Arrêté', 'Vise plus loin du gardien, ou change l’effet pendant le vol.'],
  gardien: ['Le gardien sort', 'La passe est passée trop près de lui.'],
  acote: ['À côté', 'Il manquait quelques centimètres.'],
  sortie: ['Ballon perdu', 'Le ballon est sorti du terrain.'],
  horsjeu: ['Hors-jeu', 'Ton coéquipier était derrière le dernier défenseur au départ de la passe.'],
  perdu: ['Ballon perdu', 'La défense a récupéré le ballon.']
};

// Une consigne courte par situation : ce qu'il y a à faire, en quelques mots
const AIDE = { place: 'Passe à un coéquipier libre', dosdef: 'Passe dans le dos des défenseurs', bas: 'Passe vite, puis tire', loin: 'Avance vers leur but, de passe en passe', relance: 'Passe court, ou dribble avec ton gardien', aile: 'Dribble sur l’aile, puis centre', contre: 'Vite, vers l’avant !', cf: 'Contourne le mur, ou passe par-dessus', cfx: 'Trace vers un coéquipier devant le but', corner: 'Trace vers un coéquipier devant le but', centre: 'Tire avant que le ballon retombe !', duel: 'Seul face au gardien : tire, ou dribble-le', dos: 'Passe derrière toi, ou retourne-toi', vol: 'Attaque vite, ils sont mal placés', second: 'Tire tout de suite !', tir: 'Tire, tu es bien placé', pen: 'Vise près d’un poteau', touche: 'Lance vers un coéquipier libre', deuxun: 'Dribble vers le défenseur, puis passe', retrait: 'Passe en arrière : un coéquipier arrive', piege: 'Cercle jaune, hors-jeu : attends le blanc', avance: 'Le gardien est sorti : tire par-dessus !', long: 'Passe à celui qui est le plus libre', melee: 'Tire dans un trou, ou passe à côté', renverse: 'Passe de l’autre côté : il est seul', vite: 'Joue tout de suite !', dedouble: 'Passe à celui qui court sur l’aile' };
// Pourquoi l'occasion est perdue, en une phrase simple (dit deux fois au plus par raison, et à chaque leçon ratée). fonce : taclé en dirigeant son joueur.
const POURQUOI = { interception: 'Un défenseur était sur ton trait', tacle: 'Ballon gardé trop longtemps', jet: 'Cercle rouge qui se referme : change de côté !', fonce: 'Contourne-le, ne fonce pas dessus', arret: 'Trop près du gardien : vise un coin', gardien: 'Le gardien a pris le ballon avant toi', acote: 'Ton trait doit finir dans la cage', sortie: 'Le ballon est sorti du terrain', horsjeu: 'Il était hors-jeu : son cercle était jaune', perdu: 'Un défenseur a eu le ballon en premier' };
Object.assign(T, { AIDE, POURQUOI, SIT, NOM, tirer, VENUES, GOALS, TUTO, ESS, LEVELS, endless, action, decor, RANKS, WHY });
})(typeof window !== 'undefined' ? window : globalThis);
