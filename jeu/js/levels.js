// Trait de génie — stades, niveaux de carrière, objectifs et générateur du mode sans fin.
(function (root) {
'use strict';
const T = root.TG, { Sim, solve, rng, clamp, GW, GH } = T;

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

/* ------------- Tutoriel : une étape = un geste. ok(S, fin, P, sim) dit si le geste est réussi ; fin : 'recv', 'goal' ou 'fail', P : dernière trajectoire.
   cam : leçon de caméra ('zoom' ou 'vue'), sans tracé. mk : fabrique la situation au dernier moment. ------------- */
const TUTO = [
  { v: 0, n: 'Fais une passe', a: [[-3, 23], [4, 14]], d: [], tip: 'Pose le doigt sur le ballon et trace jusqu’à ton coéquipier.', no: 'Trace vers ton coéquipier, pas vers le but.', demo: { from: 'ball', pts: [[0, 19], [3.8, 14.3]] }, ok: (S, f) => f === 'recv' },
  { v: 0, n: 'Tire au but', a: [[0, 16]], d: [], k: { read: .3, dive: 3.6, reach: 1.7 }, tip: 'Trace jusque dans le but. Vise un coin, loin du gardien.', no: 'Vise plus loin du gardien.', demo: { from: 'ball', pts: [[1, 9]], goal: [3.2, .8] }, ok: (S, f) => f === 'goal' },
  { v: 0, n: 'Frappe fort', a: [[1, 19]], d: [], k: { read: .34, dive: 4, reach: 1.9 }, tip: 'Le même trait, mais d’un coup vif : la frappe est bien plus rapide.', no: 'Plus vite ! Trace d’un seul coup sec.', demo: { from: 'ball', pts: [[-1, 10]], goal: [-3.1, .8], fast: 1 }, ok: (S, f, P) => P && P.shot && P.pw > .6 },
  { v: 0, n: 'Enroule', a: [[0, 20]], d: [[-.8, 12.5, 's'], [1.3, 12.5, 's']], react: .5, k: { read: .3, dive: 3.4, reach: 1.6 }, tip: 'Le ballon suit ta courbe. Contourne les défenseurs.', no: 'Fais une belle courbe qui passe à côté d’eux.', demo: { from: 'ball', pts: [[3.4, 17], [5.6, 12.5], [5, 6]], goal: [2.8, .9] }, ok: (S, f, P) => P && P.shot && Math.abs(P.curve) > 1.5 && (f === 'goal' || f === 'arret') },
  { v: 0, n: 'Passe par-dessus', a: [[0, 27], [1, 11]], d: [[-2.6, 19, 's'], [0, 18.4, 's'], [2.6, 19, 's']], k: { read: .34, dive: 4 }, tip: 'Trace sur un défenseur, sans te presser : le ballon se lève.', no: 'Passe sur un défenseur, calmement, jusqu’à ton coéquipier.', demo: { from: 'lob', pts: [[.6, 19], [1, 12]] }, ok: (S, f) => f === 'recv' && S.lobs > 0 },
  { v: 0, n: 'Lance un appel', a: [[4, 25], [-6.5, 22]], d: [[1.8, 17, 's'], [-3.4, 15.5, 'm', 1]], dsp: 4.5, k: { read: .36, dive: 4.2 }, run1: 1, tip: 'Glisse le doigt depuis ton coéquipier : il part en course. Puis passe-lui devant.', no: 'D’abord sa course, ensuite la passe devant lui.', demo: { from: 1, pts: [[-8.5, 17], [-7, 10.5]] }, ok: (S, f) => f === 'recv' && S.runs > 0 },
  { v: 0, n: 'Effet en plein vol', a: [[-2, 20]], d: [[-1.2, 11.5, 's']], o: 'bend', k: { read: .3, dive: 3.4, reach: 1.6 }, tip: 'Tire. Pendant que le ballon vole, glisse le doigt de côté : il tourne.', no: 'Tire, puis repose tout de suite le doigt et glisse de côté.', demo: { from: 'fly', pts: [[1, 14]], goal: [2.6, .9] }, ok: (S, f, P) => P && P.shot && S.bend > .6 },
  { v: 0, n: 'Zoome', cam: 'zoom', a: [[0, 23], [6, 14], [-7, 13]], d: [[-3, 15, 's'], [2.5, 12, 's']], tip: 'Pose deux doigts et écarte-les : tu te rapproches.', tip2: 'Maintenant, resserre les deux doigts : tu recules.', ok: () => true },
  { v: 0, n: 'Change de vue', cam: 'vue', a: [[0, 23], [6, 14], [-7, 13]], d: [[-3, 15, 's'], [2.5, 12, 's']], tip: 'Touche l’appareil photo, en haut à droite. Essaie les trois vues.', ok: () => true },
  { mk: () => { const L = contre(.05, 11, { v: 0, gk: 1 }); L.ai.to = -1; return L; }, n: 'Arrête un contre', tip: 'Ici, tu diriges ton gardien. Quand ils frappent, trace son plongeon vers le ballon.', no: 'Attends la frappe, puis trace vite du côté du ballon.', ok: (S, f, P, s) => f !== 'goal' && !!s.dv },
  { mk: () => penDef(.1, 28, { v: 0 }), n: 'Arrête un penalty', tip: 'Regarde le corps du tireur, puis trace le plongeon : à gauche ou à droite, en bas ou en haut.', no: 'Raté. Il va tirer au même endroit : plonge de ce côté.', ok: (S, f, P, s) => f !== 'goal' && !!s.dv },
  { mk: () => action(0, 88, { v: 0, kinds: 0, n: 1, hero: 1 }), n: 'À toi de jouer', tip: 'Passe, approche-toi, puis tire. Au départ de la passe, ton coéquipier doit être devant la ligne jaune.', no: 'Presque ! Approche-toi du but avant de tirer.', ok: (S, f) => f === 'goal' }
].map(L => Object.assign({ slow: 0, o: 'side' }, L));

// Les vingt-deux joueurs à leur poste, pour les images entre deux occasions (Sim.vie) : aucun calcul, rien à gagner
function decor(v) {
  const B = [-1.5, -.5, .5, 1.5], p = (l, u) => { const q = l > 0 ? T.placeAtt(l, u, 0, 33, 20) : T.placeDef(-l, u, 0, 33); return [q.x, q.z]; };
  return { v, a: [[0, 33, 0, { l: 2, u: 0 }], ...[0, -1, 1].map(u => [...p(3, u), 0, { l: 3, u }])], xa: [...[-1, 1].map(u => [...p(2, u), { l: 2, u }]), ...B.map(u => [...p(1, u), { l: 1, u }])],
    d: B.map(u => [...p(-1, u), 't', { l: 1, u }]), xd: [...B.map(u => [...p(-2, u), { l: 2, u }]), ...[-.6, .6].map(u => [...p(-3, u), { l: 3, u }])], tac: 1, cover: 1, hot: .3, react: .2, dsp: 7.6, run: 6, slow: 1, k: {}, kind: '', hero: 0 };
}

/* ------------- Mode sans fin : une action générée, vérifiée gagnable ------------- */
function endless(n, seed) { return action(1 - Math.exp(-n / 11), seed + n * 7919, { v: Math.floor(n / 4) % 5, n }); }
// h : difficulté de 0 à 1. o : { v stade, n rang, kinds (phases arrêtées et contres), pk qualités du joueur, hero, kind imposé }
function action(h, seed, o) {
  const r = rng(seed), R = (a, b) => a + (b - a) * r(), n = o.n ?? 9, pk = o.pk, vk = pk ? pk.vis : 1;
  const base = v => ({ v: o.v || 0, react: .23 - h * .09, dsp: 7.6 + h * 1.4, run: 5.8 + h, tight: 1.2, cover: 1, off: 1, k: { read: .36 + h * .09, dive: 4.15 + h * 1.25, reach: 2.16 + h * .56, trick: .8 - h * .4, fast: 2 + h * .5, wait: .20 - h * .07, hand: .95 + h * .1, slip: .6 - h * .25, fix: .3 + h * .3 }, pk, endless: true });
  const u = r(); let kind = o.kind || (o.kinds ? (u < .10 ? 'cf' : u < .16 && o.pen ? 'pen' : u < .32 ? 'contre' : '') : '');
  if (kind === 'pen') { // le gardien n'attend pas toujours au même endroit : au centre, décalé, avancé ou collé à sa ligne
    const w = r(), sd = r() < .5 ? -1 : 1, kp = w < .4 ? [0, .5] : w < .62 ? [sd * R(.5, .95), .5] : w < .82 ? [R(-.3, .3), R(1.4, 2.3)] : [R(-.5, .5), .15], so = o.so ? 1 : 0;
    return Object.assign(base(), { a: so ? [[0, 10.6]] : [[0, 10.6], [-5.5, 17.6], [6, 17.8]], d: so ? [] : [[-2.4, 17.4, 's'], [3.2, 17.4, 's'], [-8, 17.2, 's']], slow: 0, kind, kp, so, label: 'Penalty', hero: 0, k: { read: .56 + h * .02, dive: 13 + h, reach: 5 + h * .15, trick: .45, wait: .08, fast: 3, hand: 1.1 + h * .1, slip: .5 - h * .2 } });
  }
  // Chaque équipe part dans son système (voir « Systèmes de jeu » dans sim.js) : 4-3-3 pour nous, 4-4-2 en face.
  const BK = [-1.5, -.5, .5, 1.5], clo = u => T.placeAtt(3, u, bx, bz, on); let bx, bz, on;
  for (let t = 0; t < 14; t++) {
    const ease = t > 9 ? .5 : 1, ct = kind === 'contre', cf = kind === 'cf', loin = !kind && n > 1 && t < 10 && r() < .32, aile = !kind && !loin && n > 1 && r() < .22, sd = r() < .5 ? -1 : 1;
    bx = cf ? sd * R(3, 9) : aile ? sd * R(8.5, 12) : R(-6.5, 6.5); bz = cf ? R(18, 24) : loin ? R(33, 43) : ct ? R(27, 33) : aile ? R(12, 18) : R(18.5, 21 + h * 5);
    const a = [[bx, bz]], d = [], xa = [], xd = [], J = (q, x, z) => [clamp(q.x + R(-x, x), -22, 22), clamp(q.z + R(-z, z), 3.5, 58)];
    const nm = cf || ct ? 0 : clamp(Math.round((.3 + h * 2.6 + (loin ? .8 : 0) + R(-.4, .6)) * ease), 0, 4), nb = ct ? (h > .3 && r() < .4 + h * .4 ? 3 : 2) : 4;
    // défense : ligne de quatre, milieux devant elle, les autres reviennent
    const skip = nb === 2 ? [0, 3] : nb === 3 ? [r() < .5 ? 0 : 3] : [], order = [1, 2, 0, 3].sort((i, j) => Math.abs(BK[i] * 4.8 - bx * .4) - Math.abs(BK[j] * 4.8 - bx * .4));
    BK.forEach((u, i) => { const q = J(T.placeDef(1, u, bx, bz), .8, .35); if (skip.includes(i)) xd.push([q[0], bz + R(1, 5), { l: 1, u }]); else d.push([q[0], q[1], 't', { l: 1, u }]); });
    order.forEach((i, k) => { const u = BK[i], sl = { l: 2, u }; if (k < nm) { const q = J(T.placeDef(2, u, bx, bz), .9, .7); d.push([q[0], q[1], 't', sl]); } else xd.push([clamp(u * 7 + R(-1.5, 1.5), -20, 20), bz + R(2.5, ct ? 10 : 6), sl]); });
    for (const u of [-.6, .6]) xd.push([u * 11 + R(-2, 2), Math.min(57, bz + R(9, 13)), { l: 3, u }]);
    if (cf) { const l = Math.hypot(bx, bz), ux = -bx / l, uz = -bz / l, m = 3 + Math.round(h * 1.6 + r() * .6), cx = bx + ux * 8.6 + sd * .5, cz = bz + uz * 8.6; for (let i = 0; i < m; i++) { const k = (i - (m - 1) / 2) * .74; d.push([cx - uz * k, cz + ux * k, 'w']); } xd.length = Math.max(0, 10 - d.length); } // le mur est pris sur les milieux
    // attaque : trois avants sur la ligne, un milieu de chaque côté du porteur, quatre arrières
    on = Math.min(T.lineOf(bz), bz) + .7; const me = aile ? sd : bx < -2.5 ? -1 : bx > 2.5 ? 1 : 0;
    for (const u of [0, -1, 1]) if (!(aile && u === me)) { const q = J(clo(u), 1, .3); q[1] = Math.max(q[1], on); if (ct) { if (u) q[1] = bz + R(-5, 0); } a.push([q[0], q[1], 0, { l: 3, u }]); }
    a[0].push(0, aile ? { l: 3, u: me } : { l: 2, u: me });
    for (const u of [0, -1, 1]) if (aile || u !== me) { const q = J(T.placeAtt(2, u, bx, bz, on), 1, .8); xa.push([q[0], q[1], { l: 2, u }]); }
    for (const u of BK) { const q = J(T.placeAtt(1, u, bx, bz, on), 1.2, .8); xa.push([q[0], q[1], { l: 1, u }]); }
    for (const q of xa) if (Math.hypot(q[0] - bx, q[1] - bz) < 5) q[1] = bz + 5;
    for (const q of xd) if (Math.hypot(q[0] - bx, q[1] - bz) < 3.5) q[1] = bz + 4;
    const ko = r() < .3 ? R(1.3, 1.9) : r() < .2 ? .5 : 1; // gardien parfois avancé, parfois collé à sa ligne
    const L = Object.assign(base(), { a, d, xa, xd, ko, tac: 1, hot: .4 + h * .35, carry: cf ? 0 : ct ? 4.4 : loin ? 3.4 : 2, loin: loin ? 1 : 0, slow: kind === 'cf' ? 0 : (n < 2 ? .2 : .32 + h * .16) * vk, kind, label: { cf: 'Coup franc', contre: 'Contre-attaque' }[kind] || (loin ? 'Longue action' : aile ? 'Débordement' : 'Attaque placée') });
    L.hero = o.hero ? (cf || r() < .74 ? 0 : 1 + Math.floor(r() * (a.length - 1))) : -1;
    const s = new Sim(L), res = solve(s, { depth: Math.min(3, a.length), first: true, max: loin ? 420 : 260, think: L.slow ? .4 : 0 });
    if (res.wins && (n < 3 || kind || !easy(L) || t > 6)) { L.sol = 1; return L; }
  }
  return Object.assign(base(), { a: [[R(-4, 4), 20], [R(-7, 7), 12]], d: [[0, 14, 's']], slow: .1 * vk, hero: o.hero ? 0 : -1, label: 'Attaque placée' });
}
// Contre adverse : ils attaquent notre but et tu diriges notre gardien. Équipe 0 = eux, équipe 1 = nous.
// h : force de l'adversaire, o : { v stade, gk force de notre gardien de 0 à 1 }. La scène est jouée à blanc : elle doit aller jusqu'à une vraie frappe.
function contre(h, seed, o) {
  const r = rng(seed), R = (a, b) => a + (b - a) * r(), g = o.gk ?? .5; let L = null;
  for (let t = 0; t < 18; t++) {
    const bx = R(-7, 7), bz = R(27, 33), nb = h < .75 && r() < .6 ? 3 : 2, me = bx < -2.5 ? -1 : bx > 2.5 ? 1 : 0, on = T.lineOf(bz) + .7, J = (q, x, z) => [clamp(q.x + R(-x, x), -22, 22), clamp(q.z + R(-z, z), 3.5, 58)];
    const a = [[bx, bz, 0, { l: 2, u: me }]], d = [], xa = [], xd = [], out = nb === 3 ? [r() < .5 ? 0 : 3] : [0, 3];
    [-1.5, -.5, .5, 1.5].forEach((u, i) => { const q = J(T.placeDef(1, u, bx, bz), .9, .5); if (out.includes(i)) xd.push([q[0], bz + R(2, 6), { l: 1, u }]); else d.push([q[0], q[1], 't', { l: 1, u }]); });
    for (const u of [0, -1, 1]) { const q = J(T.placeAtt(3, u, bx, bz, on), 1, .4); a.push([q[0], u ? bz + R(-7, -1) : Math.max(q[1], on), 0, { l: 3, u }]); }
    for (const u of [-.7, .3, 1.2]) xd.push([clamp(bx + u * 9, -20, 20), bz + R(4, 10), { l: 2, u }]);
    for (const u of [-.8, .8]) xa.push([clamp(bx + u * 9, -20, 20), bz + R(5, 9), { l: 2, u }]);
    const s = []; for (let i = 0; i < 3; i++) { const sd = r() < .5 ? -1 : 1, x = r() < .14 ? R(-1, 1) : sd * R(1.5, GW - .45), y = r() < .42 ? R(1.35, GH - .4) : R(.25, .8); s.push({ x, y, pw: clamp(R(.15, .55) + h * .35, 0, 1), c: r() < .45 ? R(.05, .12) * (r() < .5 ? -1 : 1) : 0, hint: r() < .72 ? x : -x }); }
    L = { v: o.v || 0, h, a, d, xa, xd, tac: 1, cover: 1, hot: .3, react: .24, dsp: 7.2 - h * .5, run: 6, slow: 1, kind: 'def', hero: -1, label: 'Contre adverse', endless: true,
      k: { reach: 3 + g * .5, dive: 8.4 + g * 1.4, wait: .1, hand: 1.24 + g * .3 - h * .22, slip: .5, fix: 1.3, fast: 2.8 },
      ai: { v: 5.5 + h * .9, z: R(13.5, 19), w: .46 - h * .08, max: 4.4, to: r() < .55 ? 1 + Math.floor(r() * 3) : -1, zp: R(21, 27), s },
      tip: 'Contre adverse ! Trace le plongeon de ton gardien quand ils frappent.' };
    const q = new Sim(L); let n = 0, tir = 0; while (n++ < 620 && !tir && ['aim', 'fly', 'loose'].includes(q.phase)) { q.step(1 / 60); if (q.phase === 'fly' && q.path.shot) tir = q.t; }
    if (!tir || tir < 1.5 || tir > 6 || Math.hypot(q.path.X[0], q.path.Z[0]) < 9) continue; while (n++ < 900 && q.phase === 'fly' && !q.P[q.k].done) q.step(1 / 60); if (q.P[q.k].done || q.phase === 'goal') { L.sol = 1; return L; }
  }
  return L;
}
// Penalty adverse : le tireur choisit son coin et son corps le trahit une fois sur deux et demie.
function penDef(h, seed, o) {
  const r = rng(seed), s = r() < .5 ? -1 : 1, mid = r() < .12, hi = r() < .42, x = mid ? (r() - .5) * .8 : s * (GW - .45 - r() * 1.3), y = hi ? GH - .45 - r() * .5 : .3 + r() * .5;
  return { v: o.v || 0, a: [[0, 10.6]], d: [], cover: 1, slow: 0, kind: 'pdef', kp: [0, .4], so: 1, hero: -1, label: 'Penalty adverse', endless: true, k: { reach: 4.4, dive: 9, wait: 0, hand: 1.75 - h * .45, slip: 0 },
    shot: { x, y, pw: .35 + h * .5, hint: r() < .68 ? x : -x || s }, tip: 'Trace le plongeon de ton gardien : un côté, en bas ou en haut. Regarde le corps du tireur.' };
}
// Écarte les situations où un tir direct passe presque partout.
function easy(L) {
  const r = solve(new Sim(L), { depth: 1, max: 200, think: .4 });
  return r.shots > 0 && r.shotWins / r.shots > .3;
}

const RANKS = [
  [0, 'Remplaçant'], [6, 'Espoir'], [14, 'Titulaire'], [24, 'Meneur de jeu'], [36, 'Capitaine'], [50, 'Numéro 10'], [64, 'Maestro'], [75, 'Génie']
];

const WHY = {
  interception: ['Interceptée', 'Un défenseur a coupé la trajectoire. Passe plus loin de lui, ou au-dessus.'],
  tacle: ['Taclé', 'Tu as gardé le ballon trop longtemps.'],
  arret: ['Arrêté', 'Vise plus loin du gardien, ou change l’effet pendant le vol.'],
  gardien: ['Le gardien sort', 'La passe est passée trop près de lui.'],
  acote: ['À côté', 'Il manquait quelques centimètres.'],
  sortie: ['Ballon perdu', 'Le ballon est sorti du terrain.'],
  horsjeu: ['Hors-jeu', 'Ton coéquipier était derrière le dernier défenseur au départ de la passe.'],
  perdu: ['Ballon perdu', 'La défense a récupéré le ballon.']
};

Object.assign(T, { VENUES, GOALS, TUTO, LEVELS, endless, action, decor, penDef, contre, RANKS, WHY });
})(typeof window !== 'undefined' ? window : globalThis);
