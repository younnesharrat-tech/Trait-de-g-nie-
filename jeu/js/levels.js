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
  loft: ['Marque d’un tir lobé', s => s.high],
  far: ['Marque de plus de 22 m', s => s.dist >= 22],
  ground: ['Marque sans passe lobée', s => s.lobs === 0],
  somb: ['Fais un coup du sombrero', s => s.sombrero >= 1]
};

/* a : coéquipiers [x, z, [appel automatique]] · c : porteur du ballon
   d : défenseurs [x, z, type…]  s = zone, m = marquage (n° du joueur), r = ronde (x2, z2), p = pressing (vitesse), w = mur
   slow : vitesse du temps pendant que tu dessines (0 = temps arrêté) · ink : encre (m) · inkS : encre max pour l'étoile */
const LEVELS = [
  // ---- Le quartier
  { v: 0, n: 'Premier trait', a: [[0, 17]], d: [], k: { read: .3, dive: 3.6, reach: 1.7 }, slow: 0, ink: 60, inkS: 22, o: 'side',
    tip: 'Pose le doigt sur le ballon et trace jusqu’au but.', demo: { from: 'ball', pts: [[.4, 12], [1.6, 6]], goal: [3.2, .8] } },
  { v: 0, n: 'À deux', a: [[-5, 23], [5.5, 14]], d: [[-2.6, 13.5, 's'], [-.8, 10, 's']], k: { read: .34, dive: 4 }, slow: 0, ink: 70, inkS: 34, o: 'pass1',
    tip: 'La voie est fermée. Trace vers ton coéquipier, puis tire.', demo: { from: 'ball', pts: [[0, 20], [5.2, 14.4]] } },
  { v: 0, n: 'Par-dessus', a: [[0, 27], [1, 11]], d: [[-2.6, 19, 's'], [0, 18.4, 's'], [2.6, 19, 's']], k: { read: .34, dive: 4 }, slow: 0, ink: 75, inkS: 34, o: 'vol',
    tip: 'Touche « Lobé » pour passer au-dessus, puis frappe avant le rebond.', demo: { from: 'lob', pts: [[.6, 19], [1, 12]] } },
  { v: 0, n: 'Le détour', a: [[0, 20]], d: [[-.8, 12.5, 's'], [1.3, 12.5, 's']], react: .5, k: { read: .34, dive: 4 }, slow: 0, ink: 65, inkS: 27, o: 'graze',
    tip: 'Le ballon suit ta courbe. Contourne-les.', demo: { from: 'ball', pts: [[3.4, 17], [5.6, 12.5], [5, 6]], goal: [2.8, .9] } },
  { v: 0, n: 'L’appel', a: [[4, 25], [-6.5, 22]], d: [[1.8, 17, 's'], [-3.4, 15.5, 'm', 1]], dsp: 4.5, k: { read: .36, dive: 4.2 }, slow: 0, ink: 85, inkS: 44, o: 'run',
    tip: 'Glisse depuis un coéquipier : il part en course. Passe-lui devant.', demo: { from: 1, pts: [[-8.5, 17], [-7, 10.5]] } },

  // ---- La plage
  { v: 1, n: 'Effet retard', a: [[-3, 19]], d: [[-1.6, 11, 's']], k: { read: .5, dive: 6.4 }, slow: 0, ink: 65, inkS: 26, o: 'bend',
    tip: 'Pendant le vol, glisse le doigt de côté : le ballon tourne et le gardien se trompe.', demo: { from: 'fly' } },
  { v: 1, n: 'Marée montante', a: [[6, 24], [-4, 17], [4, 10]], d: [[1.4, 17.5, 's'], [-2.2, 11, 'm', 1], [1.8, 7, 's']], k: { read: .4, dive: 4.6 }, slow: .06, ink: 85, inkS: 48, o: 'pass2' },
  { v: 1, n: 'La ronde', a: [[0, 24], [0, 12]], d: [[-5, 17.5, 'r', 5, 17.5], [3.6, 15, 'r', -3.6, 15]], k: { read: .4, dive: 4.6 }, slow: .22, ink: 75, inkS: 34, o: 'ground',
    tip: 'Ici le temps avance au ralenti. Attends l’ouverture.' },
  { v: 1, n: 'Coup franc', free: 1, a: [[4, 21], [-8, 15]], d: [[1.6, 13.6, 'w'], [2.35, 13.4, 'w'], [3.1, 13.2, 'w'], [3.85, 13, 'w'], [-5.6, 11, 's']], k: { read: .42, dive: 4.8 }, slow: 0, ink: 70, inkS: 28, o: 'direct' },
  { v: 1, n: 'Château de sable', a: [[-7, 26], [2, 21], [6.5, 11]], d: [[-3, 19, 's'], [3.6, 16.5, 'm', 1], [3.6, 9, 'm', 2], [-1, 11, 's']], k: { read: .42, dive: 4.8 }, slow: .08, ink: 95, inkS: 52, o: 'graze2' },

  // ---- La station
  { v: 2, n: 'Pressing', a: [[0, 26], [-6, 18], [6, 15]], d: [[2, 19.5, 'p', 3], [-3.4, 13.5, 's'], [3.4, 11.5, 's']], k: { read: .42, dive: 5 }, slow: .3, ink: 90, inkS: 44, o: 'one',
    tip: 'Le défenseur sprinte vers toi. Dessine vite.' },
  { v: 2, n: 'Tout-terrain', a: [[-6, 25], [-7.5, 15], [2, 13]], d: [[-4.6, 19, 's'], [-3.8, 11.5, 's'], [1.4, 9.4, 'm', 2]], dsp: 5.4, k: { read: .43, dive: 5 }, slow: .1, ink: 95, inkS: 46, o: 'loft' },
  { v: 2, n: 'Leurre', a: [[0, 26], [-3, 17], [5, 18]], d: [[-2.2, 13.5, 'm', 1], [3.6, 14, 'm', 2], [0, 18.6, 's']], dsp: 5.4, k: { read: .43, dive: 5 }, slow: .06, ink: 100, inkS: 50, o: 'run',
    tip: 'Un appel attire son marqueur. Sers-t’en pour libérer l’autre côté.' },
  { v: 2, n: 'Slalom', a: [[-3, 25]], d: [[-1.8, 18.5, 's'], [.6, 13, 's'], [-3.4, 9.8, 's']], react: .44, dsp: 5, k: { read: .42, dive: 5 }, slow: 0, ink: 75, inkS: 36, o: 'curve' },
  { v: 2, n: 'Avalanche', a: [[7, 26], [0, 20], [-7, 14], [4.5, 9]], d: [[3.6, 21.5, 'p', 2.4], [-2.6, 16, 's'], [-3.6, 10, 'm', 2], [2.2, 12, 's'], [2.6, 7, 'm', 3]], dsp: 5.4, k: { read: .44, dive: 5.1 }, slow: .2, ink: 115, inkS: 62, o: 'pass3' },

  // ---- Le grand stade
  { v: 3, n: 'Lucarne', a: [[-6, 21], [3, 24]], d: [[-3.6, 14.5, 's'], [-1, 12, 's'], [1.2, 16.6, 's']], dsp: 5.6, k: { read: .48, dive: 5.6 }, slow: .05, ink: 90, inkS: 36, o: 'lucarne' },
  { v: 3, n: 'Volée de rideau', a: [[8, 24], [-2.5, 10.5], [-8, 19]], d: [[4, 16, 's'], [-1.6, 13.6, 's'], [-4.8, 13, 's'], [.8, 9.4, 's']], dsp: 5.6, k: { read: .46, dive: 5.4 }, slow: .08, ink: 100, inkS: 46, o: 'vol' },
  { v: 3, n: 'Mur du son', free: 1, a: [[-3, 24], [7, 16]], d: [[-2.4, 16.2, 'w'], [-1.65, 16.1, 'w'], [-.9, 16, 'w'], [-3.15, 16.3, 'w'], [-3.9, 16.4, 'w'], [4.6, 11, 's']], dsp: 5.6, k: { read: .47, dive: 5.5 }, slow: 0, ink: 80, inkS: 32, o: 'far' },
  { v: 3, n: 'Sombrero', a: [[0, 27], [0, 16], [-7, 12]], d: [[0, 22.4, 'p', 1.8], [1.2, 13, 'm', 1], [-4.4, 9, 'm', 2], [4, 16, 's']], dsp: 5.7, k: { read: .47, dive: 5.4 }, slow: .22, ink: 105, inkS: 50, o: 'somb' },
  { v: 3, n: 'Horlogerie', a: [[-5, 26], [6, 19], [-6, 13]], d: [[-6, 20, 'r', 4, 20], [6, 14.5, 'r', -2, 14.5], [-4, 9, 'm', 2], [2, 10, 's']], dsp: 5.7, k: { read: .47, dive: 5.5 }, slow: .24, ink: 110, inkS: 56, o: 'graze2' },

  // ---- La finale
  { v: 4, n: 'Entrée en scène', a: [[5, 27], [-5, 22], [5.5, 13]], d: [[1, 21, 'p', 2.8], [-3.4, 17, 'm', 1], [3.4, 10, 'm', 2], [-1, 12, 's']], dsp: 5.8, react: .3, k: { read: .48, dive: 5.7 }, slow: .24, ink: 105, inkS: 54, o: 'pass2' },
  { v: 4, n: 'Contre-pied', a: [[0, 18], [8, 17]], d: [[-1.6, 12, 's'], [1.6, 12, 's'], [5.4, 11, 'm', 1]], dsp: 5.8, react: .32, k: { read: .56, dive: 6.6 }, slow: .06, ink: 85, inkS: 32, o: 'bend' },
  { v: 4, n: 'Labyrinthe', a: [[-7, 27], [1, 23], [7, 16], [-4, 11]], d: [[-3.6, 24, 's'], [4.2, 19.4, 'm', 1], [4.8, 12, 'm', 2], [-1.8, 7.2, 'm', 3], [-1.6, 16.5, 'r', 2.6, 16.5]], dsp: 5.6, react: .34, k: { read: .44, dive: 5.3 }, slow: .16, ink: 120, inkS: 62, o: 'ground' },
  { v: 4, n: 'Dernière minute', a: [[0, 27], [-7, 20], [7, 19], [0, 11]], d: [[0, 21, 'p', 3.6], [-4.6, 14.6, 'm', 1], [4.6, 13.8, 'm', 2], [-1.2, 8, 'm', 3], [1.6, 14.6, 's']], dsp: 6, react: .28, k: { read: .5, dive: 5.8 }, slow: .3, ink: 115, inkS: 54, o: 'one' },
  { v: 4, n: 'Le trait de génie', a: [[-4, 27], [6, 22], [-7, 15], [3, 10.5]], d: [[-1.4, 22, 'p', 2.6], [3.6, 17.2, 'm', 1], [-4.6, 10.6, 'm', 2], [1.6, 7.4, 'm', 3], [-2.4, 18, 'r', 2.4, 18], [-.4, 12.8, 's']], dsp: 5.7, react: .32, k: { read: .42, dive: 5 }, slow: .22, ink: 120, inkS: 60, o: 'lucarne' }
];

LEVELS.forEach((L, i) => { L.k.reach = L.k.reach ?? 2.7 + Math.min(1, i / 16) * .95; L.k.trick = L.k.trick ?? 1.15 - Math.min(1, i / 20) * .6; });

/* ------------- Mode sans fin : une action générée, vérifiée gagnable ------------- */
function endless(n, seed) { return action(1 - Math.exp(-n / 11), seed + n * 7919, { v: Math.floor(n / 4) % 5, n }); }
// h : difficulté de 0 à 1. o : { v stade, n rang, kinds (phases arrêtées et contres), pk qualités du joueur, hero, kind imposé }
function action(h, seed, o) {
  const r = rng(seed), R = (a, b) => a + (b - a) * r(), n = o.n ?? 9, pk = o.pk, ik = pk ? pk.enc : 1, vk = pk ? pk.vis : 1;
  const far = (o, x, z, m) => o.every(q => Math.hypot(q[0] - x, q[1] - z) > m);
  const base = v => ({ v: o.v || 0, react: .42 - h * .14, dsp: 4.9 + h * 1.2, k: { read: .39 + h * .10, dive: 4.5 + h * 1.2, reach: 2.25 + h * .6, trick: .7 - h * .4, fast: 2 + h * .6, wait: .18 - h * .08, hand: 1 + h * .08, slip: .45 - h * .2, fix: .25 + h * .3 }, pk, endless: true });
  const u = r(); let kind = o.kind || (o.kinds ? (u < .10 ? 'cf' : u < .16 ? 'pen' : u < .32 ? 'contre' : '') : '');
  if (kind === 'pen') return Object.assign(base(), { a: [[0, 10.6]], d: [], free: 1, slow: 0, ink: 40, kind, label: 'Penalty', hero: 0, k: { read: .33 + h * .10, dive: 5 + h * 1.4, reach: 2.8 + h * .7, trick: .5, wait: .16 } });
  for (let t = 0; t < 14; t++) {
    const ease = t > 9 ? .5 : 1, ct = kind === 'contre'; let a, d = [];
    if (kind === 'cf') {
      const x = R(3, 9) * (r() < .5 ? -1 : 1), z = R(18, 24); a = [[x, z], [-x * R(.6, 1), R(12, 17)]]; const l = Math.hypot(x, z), ux = -x / l, uz = -z / l, m = 3 + Math.round(h * 1.6 + r() * .6), cx = x + ux * 8.6 + (x > 0 ? .5 : -.5), cz = z + uz * 8.6; for (let i = 0; i < m; i++) { const k = (i - (m - 1) / 2) * .74; d.push([cx - uz * k, cz + ux * k, 'w']); } d.push([a[1][0] * .8, a[1][1] - 3.2, 'm', 1]); if (h > .45) d.push([R(-3, 3), R(6, 9), 's']);
    } else {
      const na = 1 + Math.floor(R(1, 2.2 + h * 1.6)), nd = ct ? Math.round(1 + h * 1.6 + R(0, .8)) : Math.round((1 + h * 4.4 + R(0, 1)) * ease);
      a = [[R(-6, 6), ct ? R(26, 30) : R(19, 21 + h * 7)]]; for (let i = 0, g = 0; i < na && g < 60; g++) { const x = R(-8, 8), z = R(ct ? 14 : 9, a[0][1] - 1); if (far(a, x, z, 6)) { a.push(ct ? [x, z, [x * .8, Math.max(8, z - 7)]] : [x, z]); i++; } }
      if ((h > .22 && r() < .28 + h * .3) || ct) { const x = a[0][0] * .6 + R(-1.5, 1.5); d.push([x, a[0][1] - R(5.5, 7.5), 'p', 2 + h * 1.6]); }
      for (let i = 1; i < a.length && d.length < nd; i++) if (r() < .3 + h * .45) { const m = a[i], l = Math.hypot(m[0], m[1]), k = R(2.6, 4); d.push([m[0] - m[0] / l * k, m[1] - m[1] / l * k, 'm', i]); }
      for (let g = 0; d.length < nd && g < 80; g++) { const z = R(6.5, a[0][1] - 4.5), x = clamp(a[0][0] * z / a[0][1] + R(-5, 5), -8, 8); if (!far(d, x, z, 2) || !far(a, x, z, 2.6)) continue; if (h > .3 && r() < .24) { const w = R(3, 6) * (x > 0 ? -1 : 1); d.push([x, z, 'r', x + w, z]); } else d.push([x, z, 's']); }
    }
    const L = Object.assign(base(), { a, d, free: kind === 'cf' ? 1 : 0, slow: kind === 'cf' ? 0 : (n < 2 ? 0 : .06 + h * .2) * vk, ink: Math.round((a[0][1] * (2.7 - h * .7) + 14) * ik), kind, label: { cf: 'Coup franc', contre: 'Contre-attaque' }[kind] || 'Attaque placée' });
    L.hero = o.hero ? (kind === 'cf' || r() < .74 ? 0 : 1 + Math.floor(r() * (a.length - 1))) : -1;
    const s = new Sim(L), res = solve(s, { depth: Math.min(3, a.length), first: true, max: 260, think: L.slow ? .25 : 0 });
    if (res.wins && (n < 3 || kind || !easy(L) || t > 6)) { L.sol = 1; return L; }
  }
  return Object.assign(base(), { a: [[R(-4, 4), 20], [R(-7, 7), 12]], d: [[0, 14, 's']], slow: .1 * vk, ink: Math.round(70 * ik), hero: o.hero ? 0 : -1, label: 'Attaque placée' });
}
// Écarte les situations où un tir direct passe presque partout.
function easy(L) {
  const r = solve(new Sim(L), { depth: 1, max: 200, think: .25 });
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
  perdu: ['Ballon perdu', 'La défense a récupéré le ballon.'],
  encre: ['Plus d’encre', 'Trace plus court pour en garder.']
};

Object.assign(T, { VENUES, GOALS, LEVELS, endless, action, RANKS, WHY });
})(typeof window !== 'undefined' ? window : globalThis);
