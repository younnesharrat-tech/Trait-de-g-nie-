// KickLine Soccer — moteur de jeu pur (aucun rendu, testable dans Node).
// Repère : ligne de but adverse en z = 0, on attaque vers z négatif, x vers la droite, y vers le haut.
(function (root) {
'use strict';

const GW = 3.9, GH = 2.6, BR = 0.15, FX = 30, LZ = 88, GRAV = 15; // terrain entier : notre cage est en z = LZ, la ligne médiane en z = LZ / 2
const SPD = { ground: 20, lob: 16, shot: 28, loft: 22, volley: 32 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
// longueur d'une foulée complète selon la vitesse (la même que `allure` dans avatar.js)
const stride = v => v < 1.8 ? .75 + .5 * v : 1.65 + .355 * (v - 1.8);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const doux = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---------- Techniques de frappe ----------
   o : ouverture du corps par rapport à la direction du ballon ; z, x : place du ballon devant le bassin et du côté du pied à l'impact ;
   e : élan (s) ; v : vitesse du corps à l'impact ; al : écart accepté avant de devoir se retourner ; pu : ballon poussé devant soi ; k : vitesse du ballon. */
const TK = [
  { n: '', o: .22, z: .32, x: .17, e: .16, v: 1.7, al: 1.0, pu: .12, k: 1 },            // 0 passe de l'intérieur
  { n: 'Puissante', o: .36, z: .36, x: .17, e: .27, v: 3.5, al: .75, pu: .42, k: 1 },   // 1 cou-de-pied
  { n: 'Placée', o: .30, z: .33, x: .17, e: .22, v: 2.4, al: .8, pu: .30, k: 1 },       // 2 plat du pied
  { n: 'Enroulée', o: .55, z: .33, x: .18, e: .24, v: 2.4, al: .8, pu: .30, k: 1 },     // 3 intérieur enroulé
  { n: 'Extérieur', o: -.22, z: .36, x: .13, e: .22, v: 2.6, al: .8, pu: .26, k: .97 }, // 4 extérieur du pied
  { n: 'Piquée', o: .22, z: .36, x: .16, e: .21, v: 1.8, al: .8, pu: .16, k: 1 },       // 5 ballon levé
  { n: 'Volée', o: .75, z: .40, x: .34, e: .16, v: 1.2, al: 1.1, pu: 0, k: 1 },         // 6 volée
  { n: 'De la tête', o: 0, z: .30, x: 0, e: .16, v: 2, al: 1.0, pu: 0, k: .80 },              // 7 tête
  { n: 'Talonnade', o: 0, z: .12, x: .15, e: .15, v: .8, al: 1.0, pu: 0, k: .84 },      // 8 talon
  { n: 'Flottante', o: .30, z: .36, x: .16, e: .25, v: 2.6, al: .75, pu: .34, k: 1 },   // 9 frappe sèche, sans accompagner
  { n: 'Retourné', o: 0, z: -.30, x: .12, e: .30, v: .4, al: .9, pu: 0, k: .92 }        // 10 retourné
];
// Le ballon part d'un peu plus loin que prévu (il a été poussé ou ramené) et plus ou moins vite : même arrivée.
function decale(a, dx, dz, k) {
  if (Math.abs(dx) + Math.abs(dz) < .01 && k === 1) return a; const o = Object.assign({}, a, { X: a.X.slice(), Z: a.Z.slice(), T: a.T.slice() }); let L = 0;
  for (let i = 0; i < N; i++) { const u = 1 - i / (N - 1); o.X[i] += dx * u; o.Z[i] += dz * u; if (i) L += hyp(o.X[i] - o.X[i - 1], o.Z[i] - o.Z[i - 1]); }
  const f = L / (a.len || 1) / k; for (let i = 0; i < N; i++) o.T[i] *= f; o.dur *= f; o.ub *= f; o.len = L; return o;
}

function rng(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); return L; }

function resample(P, n) {
  const L = plen(P);
  if (L < 1e-4) return [P[0], P[P.length - 1]];
  const out = [{ x: P[0].x, z: P[0].z }];
  let i = 1, acc = 0;
  for (let k = 1; k < n - 1; k++) {
    const want = L * k / (n - 1);
    let d = hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
    while (acc + d < want && i < P.length - 1) { acc += d; i++; d = hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); }
    const u = d > 0 ? (want - acc) / d : 0;
    out.push({ x: lerp(P[i - 1].x, P[i].x, u), z: lerp(P[i - 1].z, P[i].z, u) });
  }
  const e = P[P.length - 1];
  out.push({ x: e.x, z: e.z });
  return out;
}

function smooth(P, it) {
  for (let k = 0; k < it; k++) {
    const Q = P.map(p => ({ x: p.x, z: p.z }));
    for (let i = 1; i < P.length - 1; i++) {
      Q[i].x = P[i].x * .5 + (P[i - 1].x + P[i + 1].x) * .25;
      Q[i].z = P[i].z * .5 + (P[i - 1].z + P[i + 1].z) * .25;
    }
    P = Q;
  }
  return P;
}

// Un ballon frappé ne prend qu'une seule courbe : on garde le côté et l'ampleur du trait, dans la limite `max` (flèche / distance).
function arc(P, max, cb) { // cb : courbe ajoutée pour passer à côté d'un défenseur (contourne)
  const a = P[0], b = P[P.length - 1], dx = b.x - a.x, dz = b.z - a.z, c = hyp(dx, dz); if (c < 1.5) return null;
  const nx = -dz / c, nz = dx / c; let k = 0, q = 0, k2 = 0, q2 = 0;
  // w : ampleur de la courbe ; w2 : elle tourne plus tôt ou plus tard, comme le trait (sans jamais changer de côté)
  for (const p of P) { const u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (c * c), 0, 1), w = 4 * u * (1 - u), w2 = w * (2 * u - 1) * 2.6, e = (p.x - a.x) * nx + (p.z - a.z) * nz; k += e * w; q += w * w; k2 += e * w2; q2 += w2 * w2; }
  k = (q ? clamp(k / q, -max * c, max * c) : 0) + (cb || 0) * c; k2 = q2 ? clamp(k2 / q2, -Math.abs(k) * .34, Math.abs(k) * .34) : 0; const o = [];
  for (let i = 0; i < 25; i++) { const u = i / 24, w = 4 * u * (1 - u) * (k + k2 * (2 * u - 1) * 2.6); o.push({ x: a.x + dx * u + nx * w, z: a.z + dz * u + nz * w }); }
  const R = resample(o, N); R.cur = Math.abs(k) / c; return R;
}

// Transforme un trait dessiné en trajectoire de ballon.
// o : { x, y, z, pts:[{x,z}], goal:{x,y}|null, high, volley, pw puissance 0..1, over [fractions du trajet à survoler], flot }
// lv (onze contre onze) : de combien le ballon se lève, de 0 (au sol) à 1 (lobé), sans palier ; nd = hauteur voulue à chaque fraction de `over`.
const N = 49, PES = 18;
function makePath(o) {
  let P = [{ x: o.x, z: o.z }].concat(o.pts || []);
  if (o.goal) P.push({ x: o.goal.x, z: 0 });
  if (P.length < 2) return null;
  P = resample(P, 18);
  if (P.length < 3) return null;
  const shot = !!o.goal, h = o.lv === undefined ? o.high ? 1 : 0 : o.lv; P = arc(P, shot ? (o.volley ? .09 : o.mort ? lerp(.095, .075, h) : lerp(.15, .08, h)) * (1 + .2 * (o.ce || 0)) : lerp(.19, .10, h), o.cb); // o.ce : qualité Effet du tireur, de 0 à 1
  if (!P) return null;
  const len = plen(P), cur = P.cur;
  if (len < 1.5) return null;
  const y0 = Math.max(BR, o.y || BR), pw = o.pw ?? .5;
  const v0 = shot ? (o.volley ? SPD.volley : lerp(SPD.shot, SPD.loft, h)) * (o.k || 1) * (1 - (o.tac ? .6 : .8) * (1 - 1.7 * (o.ce || 0)) * cur) * (o.mort ? .93 + .33 * pw : 1.06 + .30 * pw) : o.main ? 11.5 + len * .2 : lerp(SPD.ground * (o.tac ? .89 + .3 * pw : .93 + .22 * pw) * (o.k || 1), SPD.lob * (o.tac ? clamp(.86 + len * .011, 1, 1.5) : 1), h);
  const T = [0], X = [], Y = [], Z = [];
  let peak = lerp(shot ? lerp(.3 + len * .024, .1 + len * .008, pw) : 0, shot ? clamp(len * .13, 1.6, 3.6) : o.tac ? clamp(len * .165, 1.9, 5.4) : clamp(len * .22, 2.6, 6), h), ex = shot ? lerp(1.45, 1.05, pw) : 1; // placée : petite cloche qui retombe ; puissante : tendue
  if (o.main) peak = clamp(.25 + len * .085, .4, 2.1);
  // passe levée : le sommet de la cloche se rapproche du joueur survolé. Un défenseur tout près, le ballon monte vite ; un défenseur devant le receveur, il retombe d'un coup. Sans ça, il fallait une chandelle de sept mètres.
  let gm = 1; if (!shot && o.tac && o.nd && o.nd.length) { let a = 0, w = 0, m = 0; for (let i = 0; i < o.over.length; i++) { const k = clamp(o.nd[i] / 2.75, 0, 1), u = clamp(o.over[i], .04, .96); a += k * clamp(Math.log(lerp(.5, u, .45)) / Math.log(u), .66, 1.7); w += k; m = Math.max(m, k); } if (w > .01) gm = lerp(1, a / w, m); }
  if (o.over) for (let i = 0; i < o.over.length; i++) { const u = gm === 1 ? o.over[i] : Math.pow(o.over[i], gm); // assez haut pour passer au-dessus des joueurs traversés par le trait
    const y = shot ? lerp(y0, clamp(o.goal.y, BR, 6), Math.pow(u, 1.25)) : lerp(y0, o.te || BR, u);
    peak = Math.max(peak, Math.min(shot ? 4.8 : o.tac ? clamp(len * .3 + 1, 3.4, 6.2) : 7.5, ((o.nd ? o.nd[i] : o.ov || 2.75) - y) / Math.max(.05, 4 * u * (1 - u))));
  }
  // frappe à ras de terre de loin : elle rebondit juste devant le gardien
  const ub = shot && !h && !o.volley && !o.over && len > 11 && o.goal.y < .8 ? .8 : 0;
  const fx = o.flot ? .26 : 0, L0 = hyp(P[N - 1].x - P[0].x, P[N - 1].z - P[0].z) || 1, wx = (P[N - 1].z - P[0].z) / L0;
  let s = 0;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    if (fx) P[i].x += wx * fx * Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI);
    X.push(P[i].x); Z.push(P[i].z);
    let y = shot ? lerp(y0, clamp(o.goal.y, BR, 6), Math.pow(u, ex)) : lerp(y0, o.te || BR, Math.min(1, u * lerp(3, 1, h))); // te : un centre arrive à hauteur de tête, à l'endroit exact du trait
    { const g = gm === 1 ? u : Math.pow(u, gm); y += peak * 4 * g * (1 - g); }
    if (ub) { const w = u < ub ? u / ub : (u - ub) / (1 - ub); y = u < ub ? lerp(y0, BR, w) + lerp(.5, .22, pw) * 4 * w * (1 - w) : lerp(BR, Math.max(BR, o.goal.y), w) + .1 * 4 * w * (1 - w); }
    Y.push(Math.max(BR, y));
    if (i) {
      const d = hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
      s += d;
      const v = shot ? v0 * (1.12 - lerp(.40, .28, pw) * u) : v0 * lerp(o.tac ? (1.14 - .5 * u) * clamp(.72 + len * .022, .8, 1.12) : 1 - .22 * u, 1, h); // passe courte = dosée, passe longue = appuyée ; elle ralentit en arrivant
      T.push(T[i - 1] + d / v);
    }
  }
  let plane = 0; if (o.tac && h && !o.main && !o.volley) { // un ballon levé vole : il monte, il plane, il retombe. Avant, il retombait cinq fois trop vite. PES : la pesanteur du jeu, un peu plus forte que la vraie
    let m = 0; for (const y of Y) if (y > m) m = y; const f = Math.sqrt(8 * Math.max(0, m - Math.max(y0, BR)) / (shot ? PES + 2 : PES)) / T[N - 1]; if (f > 1) { plane = T[N - 1] * (f - 1); for (let i = 0; i < N; i++) T[i] *= f; }
  }
  // courbure : écart maximal à la corde
  const ax = X[0], az = Z[0], bx = X[N - 1], bz = Z[N - 1], cl = hyp(bx - ax, bz - az) || 1;
  let curve = 0;
  for (let i = 0; i < N; i++) { const c = ((bx - ax) * (Z[i] - az) - (bz - az) * (X[i] - ax)) / cl; if (Math.abs(c) > Math.abs(curve)) curve = c; }
  let ym = 0; if (o.lv !== undefined) for (const y of Y) ym = Math.max(ym, y); // en l'air pour de bon à partir d'un mètre et demi ; entre les deux, il est piqué
  return { plane, te: o.te || 0, main: !!o.main, ub: ub ? T[Math.round(ub * (N - 1))] : 0, X, Y, Z, T, len, shot, lv: h, ym, high: o.lv === undefined ? !!o.high : shot ? h > .45 : ym > 1.5, volley: !!o.volley, flot: !!o.flot, pw, curve, dur: T[N - 1], ex: X[N - 1], ey: Y[N - 1], ez: Z[N - 1] };
}

// Balle au pied, on suit le trait tel qu'il est dessiné, crochets compris (une passe, elle, ne prend qu'une courbe). cr = les crochets : à quelle distance du départ (s) et de combien il tourne (a).
// dri : c'est un dribble, demandé par un appui long. Rien d'autre ne décide de garder le ballon. Quatorze mètres au plus, sans sortir du terrain.
const DRI = 14;
function filer(s, pts, pw) {
  let R = [{ x: s.b.x, z: s.b.z }].concat(pts.map(p => ({ x: clamp(p.x, -29.2, 29.2), z: clamp(p.z, 1.3, LZ - 1.5) }))), lg = 0; for (let i = 1; i < R.length; i++) { const d = hyp(R[i].x - R[i - 1].x, R[i].z - R[i - 1].z); if (lg + d > DRI) { const u = (DRI - lg) / d; R = R.slice(0, i).concat({ x: lerp(R[i - 1].x, R[i].x, u), z: lerp(R[i - 1].z, R[i].z, u) }); break; } lg += d; }
  const P = resample(smooth(resample(R, 40), 2), N); if (P.length < N || plen(P) < 1) return null; const len = plen(P), X = [], Y = [], Z = [], T = [], cr = [], e = len / (N - 1), w = Math.max(2, Math.min(N / 3 | 0, Math.round(.75 / e))), w2 = Math.max(w, Math.min(N / 3 | 0, Math.round(1.15 / e))), v = lerp(4.6, 6.4, doux(pw, .1, .9)), A = [];
  P.forEach((p, i) => { X.push(p.x); Y.push(BR); Z.push(p.z); T.push(i ? .15 + i * e / v : 0); }); const an = (i, w) => { const p = P[i], a = P[Math.max(0, i - w)], b = P[Math.min(N - 1, i + w)]; return wrap(Math.atan2(b.x - p.x, b.z - p.z) - Math.atan2(p.x - a.x, p.z - a.z)); }; // deux longueurs : un doigt arrondit toujours un peu son angle
  for (let i = 0; i < N; i++) { if (i < 3 || i > N - 4) { A.push(0); continue; } const a = an(i, w), b = an(i, w2); A.push(Math.abs(b) > Math.abs(a) ? b : a); }
  for (let i = 3; i < N - 3; i++) { const a = Math.abs(A[i]); if (a < .72) continue; let top = true; for (let j = Math.max(0, i - w); j <= Math.min(N - 1, i + w); j++) if (Math.abs(A[j]) > a || Math.abs(A[j]) === a && j < i) top = false; if (top) cr.push({ s: i * e, a: A[i] }); }
  let curve = 0; const dx = X[N - 1] - X[0], dz = Z[N - 1] - Z[0], l = hyp(dx, dz) || 1; for (let i = 0; i < N; i++) { const c = (dx * (Z[i] - Z[0]) - dz * (X[i] - X[0])) / l; if (Math.abs(c) > Math.abs(curve)) curve = c; }
  return { main: false, ub: 0, X, Y, Z, T, len, shot: false, high: false, volley: false, flot: false, pw, curve, dur: T[N - 1], ex: X[N - 1], ey: BR, ez: Z[N - 1], cr, dri: 1 };
}
const PA = { x: 0, z: 0 }, PB = { x: 0, z: 0 }, suit = (P, s, A) => { const u = clamp(s / P.len, 0, 1) * (N - 1), j = Math.min(N - 2, u | 0); A.x = lerp(P.X[j], P.X[j + 1], u - j); A.z = lerp(P.Z[j], P.Z[j + 1], u - j); return A; }; // l'endroit du trait à s mètres du départ
const auPied = P => P.pont ? 'Petit pont' : P.cr && P.cr.length > 1 ? 'Double crochet' : P.cr && P.cr.length ? 'Crochet' : 'Dribble';

// Un trait qui passe à côté d'un défenseur passe vraiment à côté : le ballon prend juste assez d'effet pour ne pas le frôler. Droit sur lui, l'effet s'efface et le ballon se lève (survol) : on glisse de l'un à l'autre, sans jamais basculer.
function contourne(s, q, P) {
  let hi = 0, lo = 0, rh = 9, rl = 9; const dx = P.ex - P.X[0], dz = P.ez - P.Z[0], c = hyp(dx, dz) || 1; for (const p of s.P) if (p.team === 1 && p.role === 'f' && p.z < s.b.z + .5) {
    let m = 9, k = 0; for (let i = 1; i < N - 2; i++) { const d = hyp(P.X[i] - p.x, P.Z[i] - p.z); if (d < m) { m = d; k = i; } } if (m > 3 || m < .2) continue; const u = k / (N - 1), g = (P.X[k] - p.x) * -dz + (P.Z[k] - p.z) * dx > 0, w = Math.max(.25, 4 * u * (1 - u)) * c;
    const r = Math.max(0, m - 1.08) / w; if (g) rl = Math.min(rl, r); else rh = Math.min(rh, r); if (m < 1.08) { const b = doux(m, .2, .8) * doux(u * P.len, .2, 1.2) * (1.08 - m) / w; if (g) hi = Math.max(hi, b); else lo = Math.max(lo, b); } } // r : la place qui reste de ce côté avant d'en frôler un autre
  q.cb = clamp(hi - lo, -Math.min(.09, rl), Math.min(.09, rh)); return Math.abs(q.cb) < .001 ? P : makePath(q) || P;
}
// De combien lever le ballon : tout au-dessus d'un joueur traversé, un peu quand on passe près de lui, rien à un mètre et quelques. Remplit q.over et q.nd, rend la levée de 0 à 1.
// L'endroit exact du trait le plus proche d'un joueur, entre deux points : sans ça, la hauteur sautait quand le doigt glissait.
function serre(P, p, k, m) { let j = k; for (const i of [k - 1, k]) { if (i < 0 || i > N - 2) continue; const dx = P.X[i + 1] - P.X[i], dz = P.Z[i + 1] - P.Z[i], t = clamp(((p.x - P.X[i]) * dx + (p.z - P.Z[i]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = hyp(P.X[i] + dx * t - p.x, P.Z[i] + dz * t - p.z); if (d < m) { m = d; j = i + t; } } return [m, j]; }
function survol(s, P, q, r0, r1, ov, tir) {
  const O = [], D = []; let h = 0; for (const p of s.P) if (p.team === 1 && p.role === 'f') {
    let m = 9, k = 0; for (let i = 1; i < N - 1; i++) { const d = hyp(P.X[i] - p.x, P.Z[i] - p.z); if (d < m) { m = d; k = i; } } if (m > r1 + .3) continue; [m, k] = serre(P, p, k, m); if (m > r1) continue; const u = k / (N - 1), l = u * P.len, w = (1 - doux(m, r0, r1)) * (tir ? doux(l, tir - .8, tir + .8) : doux(l, .3, 1.2)) * doux(P.len - l, .15, 1); if (w < .02) continue; h = Math.max(h, w); O.push(u); D.push(ov * w * doux(P.len - l, .1, 1.3)); }
  q.over = O; q.nd = D; return h;
}

// Le geste se lit dans le trait : par-dessus un joueur = ballon levé ; doigt vif = frappe tendue ; trait tremblé = flottante.
// o : { pts, goal, volley, pw, dri }. dri : appui long avant de tracer, il garde le ballon et suit le trait ; sinon le ballon part toujours.
function geste(s, o) {
  if (o.dri) { const D = s.dribblable() ? filer(s, o.pts || [], o.pw ?? .5) : null; if (D && D.cr) D.pont = s.pontable(D); return D; }
  if (s.main && s.main()) { // à la main : toujours en cloche, jamais un tir, vingt-deux mètres au plus
    let P = [{ x: s.b.x, z: s.b.z }].concat(o.pts || []); if (o.goal) P.push({ x: o.goal.x, z: 1.5 }); if (P.length < 2) return null; const L = plen(P); if (L > 22) { P = resample(P, 45); let l = 0, i = 1; for (; i < P.length && l < 22; i++) l += hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); P = P.slice(0, i); }
    return makePath({ x: s.b.x, y: s.b.y, z: s.b.z, pts: P.slice(1), high: true, main: 1, pw: o.pw ?? .5, tac: 1 });
  }
  const b = s.b, pw = o.pw ?? .5, tt = o.volley && s.L.tac && b.y > 1.5, q = { x: b.x, y: b.y, z: b.z, pts: o.pts, goal: o.goal, volley: o.volley, k: o.goal ? s.pk.tir * (tt ? forceTete(s) : 1) : s.pk.enc, ce: o.goal ? s.pk.cb : 0, pw, tac: s.L.tac, mort: s.L.kind === 'cf' && s.L.tac && s.mort() };
  if (o.goal && !o.volley) q.flot = tremble([{ x: b.x, z: b.z }].concat(o.pts || [], [{ x: o.goal.x, z: 0 }]));
  let P = makePath(q); if (P && o.goal && !o.volley && s.L.tac && !q.mort) P = contourne(s, q, P); const shut = !!P && !!o.goal && s.L.tac && s.crosses(P, .55).some(u => u * P.len <= (s.P[s.k].z > 3.2 ? 3 : 5)); if (P) P.shut = shut;
  if (P && s.L.tac && !P.volley) { // le ballon se lève peu à peu : selon ce que le trait survole, et moins quand le doigt est vif
    const k = s.P[s.k], vf = 1 - doux(pw, .47, .61); let h = 0; if (o.goal) {
      h = vf * survol(s, P, q, .35, 1.05, q.mort ? 3 : 2.75, k.z > 3.2 ? 3 : 5); if (k.z > 3 && !q.mort) { let m = 9, j = 0; for (let i = 2; i < N - 2; i++) { const d = hyp(P.X[i] - k.x, P.Z[i] - k.z); if (d < m) { m = d; j = i; } } const w = vf * (1 - doux(m, .5, 1.05)) * doux(k.z, 3, 3.8); if (w > .02) { h = Math.max(h, w); q.over.push(j / (N - 1)); q.nd.push(3.45 * w); q.goal = { x: q.goal.x, y: Math.max(q.goal.y, lerp(q.goal.y, 2.1, .85 * w)) }; } } // gardien sorti : un trait qui passe sur lui le lobe
    } else { const c = centre(s, P); h = Math.max(c, vf * survol(s, P, q, .7, 1.6, 2.75, 0)); if (c) for (let i = 0; i < q.nd.length; i++) q.nd[i] = Math.max(q.nd[i], 2.75 * c); }
    if (h < .02) { if (!o.goal) dose(s, P); return P; } for (let i = 0; i < q.nd.length; i++) q.nd[i] *= Math.min(1, vf + (o.goal ? 0 : h)); q.lv = h; if (h > .3) q.flot = false; if (!o.goal && h > .45 && tetable(s, P)) q.te = TE; const Q = makePath(q) || P; Q.shut = shut; if (!o.goal) dose(s, Q, 1 - doux(Q.ym, .7, 1.5)); return Q;
  }
  if (P && !o.goal) dose(s, P); if (!P || pw > .6 || (o.goal && o.volley)) return P;
  const c = s.crosses(P); if (!c.length) return P;
  q.high = true; q.over = c; q.flot = false; q.ov = 2.75; const Q = makePath(q) || P; Q.shut = shut; return Q;
}
// Passe dosée : tracée devant un coéquipier, elle ralentit juste assez pour qu'il arrive dessus en même temps qu'elle. Doigt vif : elle reste tendue, à lui de courir.
function dose(s, P, w = 1) {
  if (!s.L.tac || w <= 0 || P.high || P.main || s.phase !== 'aim') return; const r = s.findReceiver(P); if (r < 0 || r === s.c) return; const p = s.P[r], dx = P.ex - p.x, dz = P.ez - p.z, e = hyp(dx, dz); if (e < 1.1) return; for (const q of s.P) if (q.team && q.role === 'f' && hyp(q.x + q.vx * .3 - P.ex, q.z + q.vz * .3 - P.ez) < e + .6) return; // un défenseur y serait avant lui : on ne ralentit pas
  const v = clamp((p.vx * dx + p.vz * dz) / e, 0, 7), t = .1 + (Math.sqrt(v * v + 12 * (e - .7)) - v) / 6, f = 1 + w * (clamp(t / P.dur, 1, P.pw > .6 ? 1.08 : 1.42) - 1); if (f > 1.01) { for (let i = 0; i < N; i++) P.T[i] *= f; P.dur *= f; P.ds = f; }
}
// Centre vers un coéquipier devant la cage : le ballon arrive à hauteur de tête, là où finit le trait. Il faut qu'il vienne du côté et que quelqu'un puisse y être.
const TE = 1.74;
function tetable(s, P) {
  if (!s.L.tac || s.main() || P.len < 8 || P.ez > 12.5 || P.ez < 2.5 || Math.abs(P.ex) > 9 || s.b.z > 27 || Math.abs(P.ex - s.b.x) < 6) return false; const l = s.libre() || !s.L.off ? -9 : s.offLine();
  for (const p of s.P) if (p.team === 0 && !p.g && p.i !== s.c && p.z > l && hyp(p.x + p.vx * .4 - P.ex, p.z + p.vz * .4 - P.ez) < 3.6) return true; return false;
}
// Une tête va moins vite qu'une frappe. Bien servi et libre, il la met vraiment ; gêné ou en retard, elle est molle (tq : qualité du centre, voir tete()).
const forceTete = s => lerp(.38, .57, s.tq ?? .5);
// Un corner ou un centre vers la surface part toujours en l'air : personne ne centre à ras de terre au milieu de six joueurs. Court ou en retrait, il reste au sol. Rend 0 à 1 : un centre un peu court est seulement piqué.
function centre(s, P) {
  if (!s.L.tac || P.len < 11 || P.ez > 19 || Math.abs(P.ex) > 15) return 0; const b = s.b, k = (1 - doux(P.ez, 16, 19)) * (1 - doux(Math.abs(P.ex), 12.5, 15)); if (s.mort()) return k * (s.L.kind !== 'cf' ? doux(P.len, 11, 13.5) : doux(P.len, 14.5, 17));
  if (Math.abs(b.x) < 12 || b.z > 21) return 0; let m = 9; for (const p of s.P) if (p.team === 1 && p.role === 'f') for (let i = 2; i < N - 2; i++) m = Math.min(m, hyp(P.X[i] - p.x, P.Z[i] - p.z)); return k * doux(P.len, 11, 14) * doux(Math.abs(b.x), 12, 14) * (1 - doux(b.z, 19, 21)) * Math.max(1 - doux(m, 1.5, 2.3), tetable(s, P) ? doux(P.len, 12, 14.5) * (1 - doux(P.pw, .48, .62)) * (1 - doux(P.ez - b.z, 1, 4)) : 0); // de l'aile vers un coéquipier devant la cage : centre en l'air, pour sa tête. Doigt vif : centre tendu, au sol
}
// Aide à la visée (a : 1 = pleine, 0 = aucune) : un trait qui finit juste à côté du poteau ou de la barre est ramené dans la cage, un peu en dedans. Au-delà, il file dehors ou sur le montant.
// Pleine dans les niveaux et le tutoriel ; en match elle fond avec le niveau de l'adversaire (L.va) : avant, viser la lucarne ne coûtait jamais rien, même un mètre cinquante à côté.
// Tracé au cordeau, au ras du poteau (jusqu'à l), il est joué au centimètre : la finesse paie toujours plus que l'aide. Jamais de saut quand le doigt glisse d'une zone à l'autre.
function viser(g, k = 1) {
  const pull = (v, l, m, b, w) => v <= l ? v : v < b ? lerp(l, m, (v - l) / (b - l)) : v < m + w ? m : Math.min(v - w * .5, m + (v - m - w) * 1.6), a = Math.abs(g.x);
  return { x: Math.sign(g.x) * pull(a, GW - lerp(.2, .3, k), GW - lerp(.75, .45, k), GW + .1, lerp(.95, 1.5, k)), y: pull(g.y, GH - lerp(.2, .28, k), GH - lerp(.65, .4, k), GH - .05, lerp(.75, 1.1, k)) };
}
/* Le doigt n'est pas le trait. On enlève ce que la main ajoute sans le vouloir, sans jamais toucher à ce qu'elle dessine. */
// Doigt posé à côté du ballon : l'écart (o) fond le long du trait. Un trait droit reste droit, le ballon ne prend plus une courbe que personne n'a dessinée.
function redresse(pts, o, goal) {
  if (!o || !pts.length || hyp(o.x, o.z) < .12) return pts; let L = 0; const l = [0]; for (let i = 1; i < pts.length; i++) l.push(L += hyp(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)); if (goal) { const e = pts[pts.length - 1]; L += hyp(goal.x - e.x, e.z); }
  return L < .5 ? pts : pts.map((p, i) => { const k = Math.pow(1 - l[i] / L, 1.35); return { x: p.x - o.x * k, z: p.z - o.z * k }; });
}
// Passe : le bout du trait est attiré vers le coéquipier, ou vers sa course s'il court. Fort dans ses pieds, plus rien à un peu plus de deux mètres : une passe devant lui part vraiment devant lui. r : largeur du doigt à cet endroit, en mètres.
function aimant(s, e, r) {
  let m = null, md = 9, mx = 0, mz = 0; for (const p of s.P) if (p.team === 0 && p.i !== s.c && !p.run) {
    const w = Math.min(.7, hyp(p.x - s.b.x, p.z - s.b.z) / 22), vx = p.vx * w, vz = p.vz * w, l = vx * vx + vz * vz, u = l > .04 ? clamp(((e.x - p.x) * vx + (e.z - p.z) * vz) / l, 0, 1) : 0, x = p.x + vx * u, z = p.z + vz * u, d = hyp(e.x - x, e.z - z); if (d < md) { md = d; m = p; mx = x; mz = z; } }
  const g = clamp((r || 0) / .7, 1, 1.5), k = m ? .82 * (1 - doux(md, .7 * g, 2.2 * g)) : 0; if (!m || md > 5) return null; // vl : écart avec lui au moment du tracé ; le contrôle annoncé ne change plus, même s'il a déjà démarré
  return { x: lerp(e.x, mx, k), z: lerp(e.z, mz, k), vl: { i: m.i, x: e.x - m.x, z: e.z - m.z } };
}
// Trait lâché juste devant la cage : c'est une frappe, dans le sens du trait. Plus il s'arrête près de la ligne, plus elle est au ras du sol.
function versCage(pts) {
  const n = pts.length, e = pts[n - 1]; if (n < 2 || e.z >= 5) return null; let i = n - 2, l = hyp(e.x - pts[i].x, e.z - pts[i].z); while (i > 0 && l < 2.6) { i--; l += hyp(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z); }
  const a = pts[i], dz = e.z - a.z; if (dz > -.2) return null; const x = e.x + clamp((e.x - a.x) / dz, -2.2, 2.2) * -e.z; return Math.abs(x) < GW + .8 ? { x, y: .2 + .08 * e.z } : null;
}
/* Un trait parti du ballon envoie toujours le ballon. Levé avant d'arriver, il est prolongé tout droit : jusqu'à la cage, ou jusqu'au coéquipier qu'il montre.
   loin : on ne vise pas la cage d'ici ; av : coéquipier montré juste avant, pour ne pas hésiter entre deux. Rend { goal }, { i, x, z }, { deb } (trait à peine commencé) ou null (passe jouée là où elle est tracée). Personne juste en face : un trait court cherche plus large, le ballon ne part pas dans le vide. */
function vise(s, pts, loin, av) {
  const b = s.b, P = pts, n = P.length, e = P[n - 1], L = plen(P); if (n < 2 || L < 1.1) return { deb: 1 }; // les points du doigt, tels quels : c'est son sens à lui qui compte
  let i = n - 2, l = hyp(e.x - P[i].x, e.z - P[i].z); const c = Math.max(2.6, L * .35); while (i > 0 && l < c) { i--; l += hyp(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z); }
  const d = hyp(e.x - P[i].x, e.z - P[i].z) || 1, ux = (e.x - P[i].x) / d, uz = (e.z - P[i].z) / d; let pres = 99, m = null, mk = lerp(.8, .36, doux(L, 5.5, 8)), mp = 0, ma = 0, mx = 0, mz = 0;
  for (const p of s.P) if (p.team === 0 && p.i !== s.c) {
    pres = Math.min(pres, hyp(p.x + p.vx * .3 - e.x, p.z + p.vz * .3 - e.z) - (p.run ? 2 : 0)); const w = Math.min(.7, hyp(p.x - b.x, p.z - b.z) / 22), x = p.x + p.vx * w - e.x, z = p.z + p.vz * w - e.z, a = x * ux + z * uz, t = Math.abs(x * uz - z * ux); if (a <= 0 || a > 32) continue;
    const k = Math.atan2(t, a + L * .3) + a * .004 + (p.g ? .1 : 0) - (av === p.i ? .06 : 0); if (k < mk) { mk = k; m = p; mp = t; ma = a; mx = x + e.x; mz = z + e.z; } }
  const r = uz < -.2 ? e.z / -uz : 99, xg = e.x + ux * r, D = hyp(b.x, b.z);
  if (pres > 4.6 && !loin && r < 26 && (D < 20 || r < D * .55 || !m) && Math.abs(xg) < GW + .5 + r * .05 && !(m && mp < 1 && ma < r - 3)) return { goal: { x: clamp(xg, -GW - .3, GW + .3), y: .3 + Math.min(.5, .05 * r) } };
  if (m) { // plus le doigt s'approche de lui, ou plus le trait est long, plus c'est l'endroit exact du doigt qui compte : on passe de l'un à l'autre peu à peu, jamais d'un coup
    const w = (1 - doux(L, 10, 13.5)) * doux(pres, 2.4, 3.6) * lerp(doux(hyp(mx - e.x, mz - e.z), 3, 6) * (1 - doux(mp, 1.2, 2.6)), 1, doux(pres, 6, 7.5)); if (w > .03) return { i: m.i, x: lerp(e.x, mx, w), z: lerp(e.z, mz, w) }; }
  return null;
}
// Au moins trois changements de côté bien marqués autour de la ligne droite.
function tremble(P) {
  const a = P[0], e = P[P.length - 1], dx = e.x - a.x, dz = e.z - a.z, l = hyp(dx, dz) || 1; let ext = 0, dir = 0, n = 0;
  for (const p of P) { const w = ((p.x - a.x) * dz - (p.z - a.z) * dx) / l; if (dir >= 0 && w > ext) { ext = w; if (!dir && w > .4) dir = 1; } else if (dir <= 0 && w < ext) { ext = w; if (!dir && w < -.4) dir = -1; } else if (dir && Math.abs(w - ext) > .7) { dir = -dir; ext = w; n++; } }
  return n >= 3;
}
const nomGeste = P => P.main ? 'Touche' : P.shut ? 'Bouché' : P.st > 5 && P.st !== 9 || P.st === 4 ? TK[P.st].n : P.shot ? P.volley ? 'Volée' : P.flot ? 'Flottante' : P.high ? 'Par-dessus' : P.pw > .6 ? 'Puissante' : Math.abs(P.curve) > (P.st === 3 ? 1 : 1.5) ? 'Enroulée' : 'Placée' : P.high ? 'Lobée' : P.ym > .45 ? 'Piquée' : P.pw > .6 ? 'Tendue' : Math.abs(P.curve) > 1.5 ? 'Brossée' : 'Au sol';

const OUT = { x: 0, y: 0, z: 0, i: 0 };
function pathAt(p, t) {
  const T = p.T;
  if (t >= p.dur) { OUT.x = p.ex; OUT.y = p.ey; OUT.z = p.ez; OUT.i = N - 1; return OUT; }
  let a = 0, b = N - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; }
  const u = (t - T[a]) / (T[b] - T[a] || 1);
  OUT.x = lerp(p.X[a], p.X[b], u); OUT.y = lerp(p.Y[a], p.Y[b], u); OUT.z = lerp(p.Z[a], p.Z[b], u); OUT.i = a;
  return OUT;
}

/* ---------- Systèmes de jeu ----------
   Poste : l = ligne (1 défense, 2 milieu, 3 attaque), u = couloir (de -1.5 à gauche à 1.5 à droite).
   Les adversaires jouent en 4-4-2, nous en 4-3-3. Chaque joueur rejoint sans arrêt la place que son poste lui donne selon le ballon (bx, bz). */
const CAPS = [0, .4, -.4, .8, -.8, 1.25, -1.25, 1.75, -1.75, 2.35, -2.35], SP = { x: 0, z: 0 }, APP = { x: 0, z: 0 }, FUT = [];
let LH = 0; // défense plus haute (+) ou plus basse (-) que d'habitude, propre à chaque action (L.hl)
const hz = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }; // un caractère par joueur, toujours le même
const vmax = p => .965 + .07 * hz(p.i, 1) + (p.sl && p.sl.l === 3 && p.sl.u ? .02 : 0); // chacun sa pointe de vitesse
const lineOf = bz => Math.max(4.2, Math.min(40, bz - clamp(4 + (bz - 10) * .45 - LH, 3.5, 18))); // hauteur de la ligne de quatre : jamais plus haut que le rond central
function placeDef(l, u, bx, bz, late) {
  const e = lerp(.74, 1, doux(bz, 9, 21)); // près de leur but ils se resserrent, sinon ils tiennent la largeur
  if (l === 1) { SP.x = clamp(u * (Math.abs(u) < 1 ? 6.2 : 6) * e + bx * .45, -18, 18); SP.z = lineOf(bz); }
  else if (l === 2) { const g = bz - lineOf(bz); SP.x = clamp(u * 5.8 * e + bx * .6, -22, 22); SP.z = Math.max(3.5, late ? bz - 1 : bz - g * .4); }
  else { SP.x = u * 15 + bx * .3; SP.z = Math.min(84, bz + lerp(10, -4, doux(bz, 40, 56))); } // leurs avants : devant nous quand on relance de loin, prêts à repartir sinon
  return SP;
}
// Notre équipe. l = 0 : le gardien, toujours là pour une passe en retrait. Quand on repart de derrière (dp), les défenseurs s'écartent et les milieux se placent devant le ballon.
function placeAtt(l, u, bx, bz, on) {
  const dp = doux(bz, 44, 62);
  if (l === 0) { SP.x = bx * .14; SP.z = clamp(64 + bz * .27, 68, LZ - 1.6); }
  else if (l === 3) { // les ailiers donnent la largeur, puis entrent au second poteau quand le ballon arrive de l'autre côté
    const inn = u && bx * u < -4 && bz < 24 ? .5 : 1; SP.x = u ? clamp(u * lerp(8.2, 16, dp) * inn + bx * .3, lerp(-16, -22, dp), lerp(16, 22, dp)) : clamp(bx * .3, -3, 3); SP.z = Math.max(on, lerp(on, bz - 33, dp)) + (u ? 1 : .1);
  } else if (l === 2) { SP.x = clamp(u ? bx * lerp(.9, .5, dp) + u * lerp(8, 9.4, dp) : bx * .5, -21, 21); SP.z = lerp(Math.min(84, bz + (u ? 2.5 : 6)), Math.max(on + 3, bz - (u ? 19 : 12)), dp); }
  else { SP.x = clamp(u * lerp(9.4, 13.8, dp) + bx * .25, -24, 24); SP.z = lerp(Math.min(84, bz + (Math.abs(u) > 1 ? 9 : 14)), Math.max(48, bz - (Math.abs(u) > 1 ? 13 : 2.5)), dp); }
  return SP;
}

/* ------------------------------------------------------------------ */
class Sim {
  constructor(L) {
    this.L = { react: L.react ?? .34, dsp: L.dsp ?? 5.2, k: L.k || {}, free: !!L.free, run: L.run ?? 3.4, tight: L.tight ?? 1.9, cover: !!L.cover, off: !!L.off, kind: L.kind || '', kp: L.kp || null, ko: L.ko || 1, so: !!L.so, va: L.va ?? 1, tac: !!L.tac, hot: L.hot || .6, carry: L.carry || 0, hl: L.hl || 0, faute: L.faute || 0, kx: L.kx || 0, sortie: L.sortie || 0, piege: L.piege || 0, fixe: L.fixe || 0, loin: L.loin || 0 };
    const k0 = L.pk || {}; this.pk = { tir: k0.tir || 1, eff: k0.eff || 1, effv: k0.effv || 3, vit: k0.vit || 1, enc: k0.enc || 1, cb: k0.cb || 0, ap: k0.ap || 0 }; this.hero = L.hero ?? -1;
    this.t = 0; this.phase = 'aim'; this.pt = 0; this.why = null;
    this.P = []; this.events = [];
    this.path = null; this.ft = 0; this.off = { x: 0, y: 0, tx: 0, ty: 0 };
    this.bv = { x: 0, y: 0, z: 0 };
    this.volT = 0; this.volY = 0; this.recv = -1; this.last = -1;
    this.aim = { x: 0, z: -1 };
    this.S = { passes: 0, lobs: 0, graze: 0, nut: 0, sombrero: 0, runs: 0, volley: false, bend: 0, dos: 0, curve: 0, dist: 0, high: false, rebound: false, ex: 0, ey: 0 };
    L.a.forEach((q, i) => {
      const p = this.add(0, 'f', q[0], q[1]);
      if (q[2]) { p.auto = { x: q[2][0], z: q[2][1] }; if (L.go) { p.run = [p.auto]; p.auto = null; } } if (q[3]) p.sl = q[3]; if (q[4]) p.g = true;
    });
    const k = this.add(1, 'k', 0, 1.4);
    k.reach = (this.L.k.reach ?? 3.2) * .9; k.dive = (this.L.k.dive ?? 5.6) * .9; k.read = this.L.k.read ?? .46; k.far = 1; k.fast = this.L.k.fast ?? 2.5; k.trick = this.L.k.trick ?? .8; k.wait = this.L.k.wait ?? .1; k.hand = this.L.k.hand ?? 1; k.slip = this.L.k.slip ?? .3; k.err = 0; k.fix = this.L.k.fix ?? .2; k.haut = this.L.k.haut || 0; k.lache = this.L.k.lache || 0; k.ar2 = this.L.k.dos ?? 1; k.refl = this.L.k.refl || 0; /* réflexe : sa détente sur une frappe de près */
    this.k = k.i;
    (L.d || []).forEach(q => {
      const p = this.add(1, 'f', q[0], q[1]);
      p.type = q[2] || 's';
      if (p.type === 't') p.sl = q[3]; else if (p.type === 'w') p.w0 = q[3] || null;
      if (p.type === 'm') p.mark = q[3] || 0;
      if (p.type === 'r') { p.ra = { x: q[0], z: q[1] }; p.rb = { x: q[3], z: q[4] }; p.rk = 1; }
      if (p.type === 'p') p.psp = q[3] || 2.6;
    });
    // le reste des onze joueurs : soutien derrière le ballon et adversaires qui reviennent
    for (const q of L.xa || []) { const p = this.add(0, 'f', q[0], q[1]); p.bg = true; p.sl = q[2] || null; p.g = !!q[3]; } // q[3] : notre gardien
    for (const q of L.xd || []) { const p = this.add(1, 'f', q[0], q[1]); p.type = 'b'; p.bg = true; p.sl = q[2] || null; p.late = true; }
    const c = this.c = L.c || 0, C = this.P[c];
    const d = hyp(C.x, C.z) || 1;
    this.aim = { x: -C.x / d, z: -C.z / d };
    this.b = { x: C.x + this.aim.x * .7, y: BR, z: C.z + this.aim.z * .7 };
    for (const p of this.P) { p.yaw = Math.atan2(this.b.x - p.x, this.b.z - p.z); }
    C.yaw = Math.atan2(this.aim.x, this.aim.z); C.x = this.b.x - this.aim.x * .55 + this.aim.z * .36; C.z = this.b.z - this.aim.z * .55 - this.aim.x * .36;
    this.hist = [c]; this.touch = this.prep = this.tm = this.pr = this.porte = this.cash = this.suite = this.leurre = null; this.lf = -1; this.cf = -9; this.attend = false; this.sur = 0; this.nr = -9; this.air = 0; this.cap = null; this.ct = 0; this.yk = null; this.pr2 = -1; this.tl = this.lt = 0; this.rec = 0; this.vise = false; this.b0 = this.b.z; this.press = this.win = -1; this.on = 0; this.lz = 0; this.rx = this.b.x; this.rz = this.b.z;
    this.cpa = L.cpa || 0; if (this.cpa) [...L.a, null, ...(L.d || []), ...(L.xa || []), ...(L.xd || [])].forEach((q, i) => { if (q && q.cp) { this.P[i].cp = q.cp; this.P[i].cm = q.cm ?? -1; } }); // coup de pied arrêté : places et courses prévues
    if ((this.L.tac || this.L.kind === 'pen') && !L.ouv) this.place0(); this.placeKeeper(1); if (L.ouv) this.ouvre(L.ouv);
  }
  // Le coup de pied arrêté est joué : le mur se disperse, chacun reprend son poste.
  finCpa() { this.cpa = 0; if (this.L.tac) for (const p of this.P) if (p.type === 'w' && p.w0) { p.type = 't'; p.sl = p.w0; } }
  // Touche : le ballon est lancé à la main. Pas de tir, pas de hors-jeu, une portée de vingt-deux mètres.
  main() { return this.L.kind === 'touche' && this.hist.length === 1 && !this.ouv; }
  // Pas de hors-jeu sur une touche ni sur un corner ; il revient dès la passe suivante.
  libre() { return !this.L.off || this.hist.length === 1 && !this.ouv && (this.L.kind === 'touche' || this.L.kind === 'corner'); }
  // Le ballon est arrêté : coup franc, corner, penalty. Le tireur a reculé pour prendre son élan.
  mort() { return this.hist.length === 1 && !this.ouv && (this.cpa || this.L.kind === 'cf' || this.L.kind === 'pen'); }
  place0() {
    const c = this.P[this.c], b = this.b, co = this.L.kind === 'corner' && this.hist.length === 1; if (co) { b.x = c.hx; b.z = c.hz; } // corner : le ballon est posé dans le quart de cercle, au centimètre
    const y = this.cpa ? Math.atan2(-b.x, 8 - b.z) : Math.atan2(-b.x, -b.z), s = co ? -Math.sign(b.x) : c.lf ? -1 : 1 /* au corner, il s'élance du côté de la touche : le piquet est de l'autre côté */, m = this.mort(), z = co ? 1.75 : m ? 2.3 : .5, x = co ? -1.15 : m ? -1.05 : .2; if (this.cpa) this.setAim(-b.x, 8 - b.z);
    if (this.main()) { const w = Math.atan2(-b.x, -4); c.yaw = w; b.y = 2.2; /* les deux pieds derrière la ligne */ b.x = c.x + Math.sin(w) * .08; b.z = c.z + Math.cos(w) * .08; return this.play(c, 'touche', 1); }
    c.yaw = y; c.x = b.x - Math.sin(y) * z + Math.cos(y) * x * s; c.z = b.z - Math.cos(y) * z - Math.sin(y) * x * s; if (m) c.yaw = Math.atan2(b.x - c.x, b.z - c.z);
  }
  // L'action commence ballon en mouvement : une passe ou un centre vers un joueur (de, vers), ou un ballon repoussé (r).
  ouvre(o) {
    this.ouv = o; this.hist.length = 0;
    if (o.r) { const b = this.b, k = this.P[this.k]; b.x = o.r[0]; b.z = o.r[1]; b.y = .6; k.x = o.k || 0; k.z = .9; k.down = o.dn || .95; this.play(k, 'dive', o.k > 0 ? 1.6 : -1.6, .5); k.d = k.ax; k.at = .75; this.loose(o.r[2], o.r[3], o.r[4]); this.S.rebound = false; return; }
    const c = this.P[this.c = o.de], b = this.b, dx = o.x - c.x, dz = o.z - c.z, l = hyp(dx, dz) || 1; b.x = c.x + dx / l * .5; b.z = c.z + dz / l * .5; c.yaw = Math.atan2(dx, dz); this.hist = [o.de]; const pts = []; for (let i = 1; i <= 9; i++) { const u = i / 9, w = (o.cv || 0) * 4 * u * (1 - u); pts.push({ x: b.x + (o.x - b.x) * u - (o.z - b.z) * w, z: b.z + (o.z - b.z) * u + (o.x - b.x) * w }); }
    this.kick(makePath({ x: b.x, y: BR, z: b.z, pts, high: !!o.haut, te: o.te ? TE : 0, pw: .5, tac: 1 })); this.recv = o.vers;
  }

  add(team, role, x, z) {
    const p = {
      i: this.P.length, team, role, type: role === 'k' ? 'k' : 's', x, z, hx: x, hz: z, yaw: 0, v: 0, vx: 0, vz: 0,
      ak: 0, ae: 0, gx: 0, gz: 0, stop: false, lf: 0, cel: null, run: null, ri: 0, auto: null, mark: -1, anim: 'move', at: 9, ph: (this.P.length * 1.7) % 6, ax: 0, ay: 0, ix: 0, iz: 0, iv: 0, cp: null, cm: -1,
      react: 0, dm: 0, tx: null, tz: 0, sl: null, mk: -1, late: false, hold: false, nut: false, near: 9, down: 0, wind: 0, y: 0
    };
    this.P.push(p); return p;
  }

  clone() {
    const c = Object.assign(Object.create(Sim.prototype), this); c.events = []; // trajets et courses ne sont jamais modifiés sur place : on les partage
    c.P = this.P.map(p => { const q = Object.assign({}, p); if (p.guess) q.guess = Object.assign({}, p.guess); return q; });
    for (const k of ['off', 'bv', 'aim', 'S', 'b', 'touch', 'prep', 'tm', 'pr', 'porte', 'cash', 'suite', 'leurre', 'contre']) if (this[k]) c[k] = Object.assign({}, this[k]);
    c.hist = this.hist.slice(); return c;
  }

  ev(e, o) { this.events.push(Object.assign({ e }, o)); }
  drain() { const e = this.events; this.events = []; return e; }
  play(p, anim, ax, ay) { p.anim = anim; p.at = 0; p.ar = 1; p.ax = ax || 0; p.ay = ay || 0; }

  move(p, tx, tz, sp, dt, slow) {
    const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz);
    let want = sp;
    if (slow !== 0) want = Math.min(sp, d * 5);
    if (d < .06) want = 0;
    const ux = d ? dx / d : 0, uz = d ? dz / d : 0;
    const a = (this.L.tac ? want > p.v ? 14 : 22 : 26) * dt, ex = ux * want - p.vx, ez = uz * want - p.vz, e = hyp(ex, ez);
    const k = e > a ? a / e : 1;
    p.vx += ex * k; p.vz += ez * k;
    p.x += p.vx * dt; p.z += p.vz * dt;
    p.v = hyp(p.vx, p.vz);
  }
  // Déplacement de placement (onze contre onze) : il part en marchant, accélère si c'est loin, arrondit ses virages, freine avant d'arriver et ne piétine pas une fois en place.
  // Un corps a une masse : il démarre fort, met plus d'une seconde à atteindre son sprint, freine avant de repartir dans l'autre sens et prend ses virages au large quand il va vite.
  va(p, tx, tz, sp, dt, ac, rc = .55) {
    for (const q of this.P) { const ex = p.x - q.x; if (ex > 3.6 || ex < -3.6 || q === p || q.role !== 'f') continue; const ez = p.z - q.z, e = ex * ex + ez * ez; const w = q.team === p.team, R = w ? 3.6 : p.team ? 2.1 : 3.3; if (e < R * R && e > 1e-4) { const r = Math.sqrt(e), k = (R - r) * (w ? 1.1 : p.team ? .55 : .95) / r; tx += ex * k; tz += ez * k; } } // chacun garde son espace ; un attaquant se démarque de l'adversaire qui le colle
    const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz); if (d < .22) p.stop = true; else if (d > .75) p.stop = false;
    let want = p.stop ? 0 : Math.min(sp * vmax(p), 1.1 + d * 1.75); p.ix = d ? dx / d * want : 0; p.iz = d ? dz / d * want : 0; p.iv = want;
    if (want > 1.8) want *= 1 - rc * doux(Math.abs(wrap(Math.atan2(dx, dz) - p.yaw)), .8, 2.5); // à reculons ou de côté on va moins vite : il faut d'abord se tourner
    this.pousse(p, d ? dx / d * want : 0, d ? dz / d * want : 0, dt, ac || 9.2);
    p.x += p.vx * dt; p.z += p.vz * dt; p.v = hyp(p.vx, p.vz);
  }
  // Change sa vitesse vers (wx, wz) : a = poussée au démarrage, qui s'épuise quand il va déjà vite ; freinage et virage ont leurs propres limites.
  pousse(p, wx, wz, dt, a) {
    const ex = wx - p.vx, ez = wz - p.vz, v = hyp(p.vx, p.vz); if (v < .6) { const e = hyp(ex, ez), k = e > a * dt ? a * dt / e : 1; p.vx += ex * k; p.vz += ez * k; return; }
    const ux = p.vx / v, uz = p.vz / v, t = ex * ux + ez * uz, l = ex * uz - ez * ux, T = (t > 0 ? a * (1 - .76 * Math.min(1, v / 8.2)) : 10) * dt, N = 9 * dt, q = hyp(t / T, l / N), k = q > 1 ? 1 / q : 1;
    p.vx += (ux * t + uz * l) * k; p.vz += (uz * t - ux * l) * k;
  }
  face(p, yaw, dt, rate, max = 8) {
    const d = wrap(yaw - p.yaw);
    if (!this.L.tac || dt > .5) { p.yaw += d * Math.min(1, dt * (rate || 10)); return; }
    const w = clamp(d * (rate || 10), -max, max); p.vy = (p.vy || 0) + (w - (p.vy || 0)) * Math.min(1, dt * 24); p.yaw += p.vy * dt; // il pivote avec de l'élan, sans demi-tour instantané
  }
  faceBall(p, dt) { this.face(p, Math.atan2(this.b.x - p.x, this.b.z - p.z), dt); }
  // Course franche (fête, repli) : il regarde toujours où il va, prend son virage, accélère puis freine pour s'arrêter pile à l'endroit voulu. Rend vrai une fois arrivé.
  court(p, tx, tz, vm, dt) {
    const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw); let v = Math.max(0, p.vx * sy + p.vz * cy), l = (p.vx * cy - p.vz * sy) * Math.exp(-9 * dt);
    if (d < .16 && v < .9) { v = Math.max(0, v - 9 * dt); p.vx = sy * v; p.vz = cy * v; p.v = v; p.x += p.vx * dt; p.z += p.vz * dt; return v < .05; }
    const w = wrap(Math.atan2(dx, dz) - p.yaw), m = Math.abs(w), want = Math.min(vm, .35 + Math.sqrt(11 * Math.max(0, d - .1))) * clamp(1.32 - m * .72, .10, 1), mx = lerp(8.5, 4.4, Math.min(1, v / 7)), q = clamp(w * 9, -mx, mx);
    p.vy = (p.vy || 0) + (q - (p.vy || 0)) * Math.min(1, dt * 16); p.yaw += p.vy * dt; v += clamp(want - v, -12 * dt, 7 * dt); const s = Math.sin(p.yaw), c = Math.cos(p.yaw); p.vx = s * v + c * l; p.vz = c * v - s * l; p.x += p.vx * dt; p.z += p.vz * dt; p.v = hyp(p.vx, p.vz); return false;
  }
  freine(p, dt) { const v = Math.max(0, p.v - 8 * dt), k = p.v ? v / p.v : 0; p.vx *= k; p.vz *= k; p.v = v; p.x += p.vx * dt; p.z += p.vz * dt; }
  // Comment il attend, selon son poste : un avant marqué garde le dos au but, un ailier s'ouvre vers l'intérieur, un milieu est de trois quarts, celui qui va plonger regarde déjà la profondeur. Écart avec « face au ballon ».
  poste(p) {
    if (this.t < p.pn && p.po !== undefined) return p.po; p.pn = this.t + .35 + p.i * .013; const b = this.b, yb = Math.atan2(b.x - p.x, b.z - p.z), t = wrap(Math.atan2(-p.x * .6, -p.z) - yb), l = p.sl ? p.sl.l : 2, u = p.sl ? p.sl.u : 0; let md = 9, m = null;
    for (const q of this.P) if (q.team === 1 && q.role === 'f') { const d = hyp(q.x - p.x, q.z - p.z); if (d < md && q.z < p.z + .6) { md = d; m = q; } }
    let k = (l === 3 ? u ? 1.25 : .8 : l === 2 ? .85 : .5) + ((p.i * .618 + this.hist.length * .31) % 1 - .5) * .6; if (p.ak === 2 && md > 1.5) k = 1.9; else if (p.ak === 1) k = .35; if (m && md < 2.3 && l > 1) k = Math.min(k, md < 1.7 ? .22 : .5);
    let s = t < 0 ? -1 : 1; if (Math.abs(t) > 2.4) { s = m && md < 3 ? ((m.x - p.x) * Math.cos(yb) - (m.z - p.z) * Math.sin(yb) > 0 ? -1 : 1) : p.i & 1 ? 1 : -1; } // plein dos au but : il s'ouvre du côté libre
    return p.po = s * Math.min(Math.abs(t) > 2.4 ? 9 : Math.abs(t), k);
  }

  /* ---------- Prises de balle ----------
     Le corps décide, et la fin du trait aussi : dans les pieds, d'un côté, devant. k : 0 dans sa course, 1 il s'ouvre (pied éloigné), 2 dos au but (il protège), 3 il se retourne en enroulant son défenseur,
     4 il laisse filer, 5 dans les pieds, 6 en l'air, 7 serré, il remise en une touche sur un coéquipier libre (to). s : côté ; y1 : où il regarde ensuite ; a : direction de sortie du ballon ; l : longueur de la touche ; T : durée. */
  prise(path, r) {
    const p = this.P[r], n = N - 1, ex = path.ex, ez = path.ez; if (!p || path.shot) return null; let dx = ex - path.X[n - 5], dz = ez - path.Z[n - 5]; const dl = hyp(dx, dz) || 1; dx /= dl; dz /= dl; const cl = hyp(ex - path.X[0], ez - path.Z[0]) || 1, cx = (ex - path.X[0]) / cl, cz = (ez - path.Z[0]) / cl; // d : sens d'arrivée du ballon ; c : ligne du passeur au receveur, elle donne la droite et la gauche
    const g = Math.atan2(-ex * (ez < 26 ? 1 : .35), -Math.max(4, ez)), yb = Math.atan2(-dx, -dz), t = wrap(g - yb), B = path.vl && path.vl.i === r ? path.vl : null, rx = p.i === this.c ? 0 : B ? B.x : ex - p.x - p.vx * .15, rz = p.i === this.c ? 0 : B ? B.z : ez - p.z - p.vz * .15, el = hyp(rx, rz), lat = rx * -cz + rz * cx, lon = rx * dx + rz * dz; // lat > 0 : à droite du passeur ; lon > 0 : derrière le receveur
    const ox = el < 3.4 ? p.x + (B ? B.x : rx) * .35 : ex, oz = el < 3.4 ? p.z + (B ? B.z : rz) * .35 : ez; let m = null, md = 9, ml = 0; for (const q of this.P) if (q.team === 1 && q.role === 'f') { const w = Math.min(.5, path.dur), qx = q.x + q.vx * w, qz = q.z + q.vz * w, d = hyp(qx - ox, qz - oz); if (d < md) { md = d; m = q; ml = el < 3.4 ? (qx - p.x) * -cz + (qz - p.z) * cx : (qx - ex) * -cz + (qz - ez) * cx; } }
    const but = m ? (m.x - ox) * Math.sin(g) + (m.z - oz) * Math.cos(g) > -.4 : false, vise = Math.abs(lat) > (B ? .5 : .3) && el < 3.4, serre = m && md < 2.1 && but, fort = !path.high && path.pw > .6;
    // sens : tourner vers la droite du passeur (s = 1) ou vers sa gauche. Le trait le dit ; sinon le plus court, loin du défenseur
    let s = vise ? Math.sign(lat) : serre || Math.abs(t) > 2.2 ? (ml > 0 ? -1 : 1) : t > 0 ? 1 : -1, k, a, l, y1, T; const cote = Math.atan2(-cz * s, cx * s);
    if (path.high && path.dur > .5) { k = 6; y1 = serre ? yb : yb + clamp(t, -1.2, 1.2); a = y1; l = .7; T = .55; }
    else if (el > 2.4 || p.v > 3.4 && el > 1.2) { k = 0; const h = Math.atan2(rx, rz), c = wrap(g - h); a = h + clamp(c, -.6, .6); y1 = a; l = 1.5 + (fort ? .6 : 0); T = .42; }
    else if (p.g || ez > 60) { k = 5; y1 = yb + clamp(t, -.9, .9); a = y1; l = .5; T = .34; }
    else if (serre && vise && (lat * ml <= 0 || Math.abs(ml) < .3) && !(md < .8)) { k = 3; y1 = g + clamp(wrap(cote - g), -.55, .55); a = g + clamp(wrap(cote - g), -1.2, 1.2) * (md < 1.6 ? 1 : .8); l = 2.1; T = .64; }
    else if (serre) { k = 2; s = vise ? s : ml > 0 ? -1 : 1; y1 = yb + clamp(wrap(cote - yb), -.45, .45); a = yb + clamp(wrap(cote - yb), -.8, .8); l = .35; T = .36; }
    else if (Math.abs(t) < .8 && !vise) { k = 5; y1 = yb + t; a = y1; l = .5; T = .34; }
    else if ((fort || lon > .9) && md > 3) { k = 4; a = Math.atan2(dx, dz); a += clamp(wrap(g - a), -.75, .75); y1 = a; l = 2.3; T = .66; }
    else { k = 1; a = g + clamp(wrap(cote - g), -.85, .85) * (vise ? 1 : .5); y1 = a; l = 1.2 + (fort ? .7 : 0); T = .5; }
    let to = -1; if (k === 2 && ez > 12) { to = this.appui(ex, ez, r, path.dur + (this.phase === 'fly' ? -this.ft : .3)); if (to >= 0) { k = 7; a = Math.atan2(APP.x - ex, APP.z - ez); } }
    return { k, to, i: r, s, a, l, y1, T, yb, m: k === 3 ? m.i : -1, w: k === 1 ? yb + clamp(wrap(g - yb), -.95, .95) : k === 4 ? yb + clamp(wrap(g - yb), -.6, .6) : k === 7 ? yb + clamp(wrap(a - yb), -.5, .5) : k === 2 ? yb + clamp(wrap(cote - yb), -.3, .3) : yb };
  }
  // À qui remiser sans contrôle ? Un coéquipier qui voit le jeu, libre, à portée, sans personne sur la ligne de passe. w : temps avant que le ballon arrive.
  appui(x, z, r, w) {
    if (this.nr === this.hist.length) return -1; let b = -1, bv = 0; const lz = this.offLine(z), dv = this.phase === 'aim' ? this.c : this.last; w = Math.max(0, w);
    for (const p of this.P) {
      if (p.team || p.g || p.i === r || !p.sl) continue; let u = w * .8 + .45, px = p.x + clamp(p.vx, -6, 6) * u, pz = p.z + clamp(p.vz, -6, 6) * u; if (p.i === dv) { px = p.x + p.vx * .3; pz = p.z - 2.6 * (w + .3); } // le passeur a donné : il avance
      const dx = px - x, dz = pz - z, d = hyp(dx, dz); if (d < 4 || d > 18 || Math.abs(px) > 24 || pz < lz + .4 || pz < 9) continue;
      let m = 6, l = 3; for (const q of this.P) if (q.team && q.role === 'f') { const qx = q.x + q.vx * w * .6, qz = q.z + q.vz * w * .6, a = ((qx - x) * dx + (qz - z) * dz) / d; m = Math.min(m, hyp(qx - px, qz - pz)); if (a > .1 && a < d) l = Math.min(l, Math.abs((qx - x) * dz - (qz - z) * dx) / d - a * .06); if (q.i === this.press) { const ex = q.x + q.vx * (w + .1) - x, ez = q.z + q.vz * (w + .1) - z; if (hyp(ex, ez) < 1.7 && ex * dx + ez * dz > -.2 * d) l = 0; } } // celui qui se jette ferme sa ligne
      if (m < 2.2 || l < 1.15) continue; const v = m + l * .9 - Math.abs(d - 9) * .18 + clamp((z + 5 - pz) * .12, -1, 1.2) + (p.i === dv ? .8 : 0); if (v > bv) { bv = v; b = p.i; APP.x = px; APP.z = pz; }
    } return b;
  }

  /* ---------- Jouer sans contrôle ----------
     Pendant que la passe arrive, on peut déjà tracer la suite. Le receveur se place d'avance et frappe le ballon en une touche si son corps le permet ;
     sinon il s'oriente dans son contrôle et enchaîne aussitôt. Sans ordre, un joueur serré dos au but remise de lui-même (prise 7). */
  // Où et quand la passe en cours arrive. Un ballon levé se reprend avant de toucher le sol : de la tête devant la cage, sinon du pied.
  arrivee() {
    const a = this.path; if (a.ar) return a.ar; let t = a.dur, x = a.ex, z = a.ez, y = a.te || BR;
    if (a.high && !a.te) { const yc = a.ez < 12 && a.len > 14 ? 1.75 : 1.05; let i = N - 2; while (i > N * .55 && a.Y[i] < yc) i--; const u = clamp((a.Y[i] - yc) / (a.Y[i] - a.Y[i + 1] || 1), 0, 1); if (a.Y[i] >= yc) { t = lerp(a.T[i], a.T[i + 1], u); x = lerp(a.X[i], a.X[i + 1], u); z = lerp(a.Z[i], a.Z[i + 1], u); y = yc; } }
    let dx = x - a.X[N - 6], dz = z - a.Z[N - 6]; const l = hyp(dx, dz) || 1; return a.ar = { t, x, y, z, yb: Math.atan2(-dx / l, -dz / l) };
  }
  // Le jeu tel qu'il sera à l'arrivée du ballon : de quoi tracer depuis le receveur. null : trop tard, ou rien à préparer.
  futur() {
    const a = this.path; if (this.phase !== 'fly' || !this.L.tac || !a || a.shot || this.recv < 0 || this.recv === this.last || this.P[this.recv].off) return null; const A = this.arrivee(), w = A.t - this.ft; if (w < .05) return null;
    const F = Object.create(this); F.phase = 'aim'; F.c = this.recv; F.b = { x: A.x, y: A.y, z: A.z }; F.volT = A.y > .5 ? 1 : 0; F.prep = F.path = F.tm = F.porte = null; F.hist = this.hist.concat(this.recv); F.cpa = 0; F.ouv = null; F.A = A; if (a.te) { const h = this.tete(); F.tq = h ? h.q : .2; }
    F.P = this.P.map((p, i) => { const q = FUT[i] = Object.assign(FUT[i] || {}, p); if (i === this.recv) { q.x = A.x + Math.sin(A.yb + Math.PI) * .5; q.z = A.z + Math.cos(A.yb + Math.PI) * .5; q.vx = q.vz = 0; q.yaw = this.lance(A) ? this.lance(A).h : A.yb; } else if (p.role === 'f') { const u = Math.min(w, .8) * .7; q.x += p.vx * u; q.z += p.vz * u; } return q; }); return F;
  }
  // Un centre arrive sur la tête d'un des nôtres, devant la cage. Rend sa qualité, de 0 (gêné, en retard, loin) à 1 (servi, seul, près du but), ou null si personne ne peut la jouer. d : distance du défenseur le plus proche.
  tete() {
    const a = this.path; if (this.phase !== 'fly' || !a || !a.te || a.shot || !this.L.tac || this.recv < 0 || this.recv === this.last) return null; const p = this.P[this.recv], w = Math.max(.05, a.dur - this.ft), e = hyp(a.ex - p.x, a.ez - p.z); if (p.off || e / w > 9.5 && e > 1.2) return null;
    let d = 9; for (const q of this.P) if (q.team && q.role === 'f') { const u = Math.min(w, .6) * .7; d = Math.min(d, hyp(q.x + q.vx * u - a.ex, q.z + q.vz * u - a.ez)); }
    const D = hyp(a.ex, a.ez), an = Math.abs(Math.atan2(a.ex, a.ez)); return { d, q: clamp(.5 * doux(d, .8, 2.3) + .28 * (1 - doux(e / w, 4.5, 9)) + .32 * (1 - doux(D, 5, 11.5)) - .2 * doux(an, .7, 1.2), 0, 1) };
  }
  // Il arrive lancé dans le sens de sa course : il peut frapper devant lui un ballon qui roule avec lui.
  lance(A) { const p = this.P[this.recv], dx = A.x - p.x, dz = A.z - p.z, d = hyp(dx, dz), w = A.t - this.ft; if (d < 1.6 && !(p.v > 3.4)) return null; const h = d > .8 ? Math.atan2(dx, dz) : Math.atan2(p.vx, p.vz); return d / Math.max(.15, w) > 2.6 || p.v > 3.4 ? { h } : null; }
  // Le geste en une touche, ou null s'il doit d'abord contrôler : on ne reprend pas un ballon en tournant le dos à sa cible.
  touche1(path) {
    const A = this.arrivee(), r = this.P[this.recv], L = this.lance(A), y = L ? L.h : A.yb, vol = A.y > .5, K = this.corps(path, { yaw: y, lf: r.lf }, A.y, vol), m = Math.abs(wrap(K.ky - y)); K.tt = 0;
    if (vol) return K; if (K.st === 8) return path.len < 13 ? K : null; return m < (L ? 1.35 : 2.4) || L && Math.abs(wrap(K.ky - A.yb)) < 1.7 ? K : null;
  }
  // Ordre donné pendant le vol : ce que fera le receveur. path part du point d'arrivée (futur().b).
  prepare(path, auto) {
    const F = this.futur(); if (!F) return false; this.suite = null; const cond = F.conduit(path), K = cond ? null : this.touche1(path), A = this.arrivee();
    this.cash = { path, K, cond, auto: !!auto, t: A.t, x: A.x, y: A.y, z: A.z, on: false }; return true;
  }
  // Il se place pour la reprise : à l'arrivée du ballon son pied d'appui est posé et sa jambe déjà lancée.
  cashStep(p, dt) {
    const q = this.cash, K = q.K, t = TK[K.st], s = K.kf ? -1 : 1, sy = Math.sin(K.ys), cy = Math.cos(K.ys), x1 = q.x - sy * t.z + cy * t.x * s, z1 = q.z - cy * t.z - sy * t.x * s, l = q.t - this.ft, e = hyp(x1 - p.x, z1 - p.z), b = this.b;
    this.move(p, x1, z1, clamp(e / Math.max(.04, l), 0, 8.6 * this.pk.vit), dt, l > .1 && e < 1 ? 1 : 0); const yb = Math.atan2(b.x - p.x, b.z - p.z), k = 1 - clamp((l - .22) / .4, 0, 1); this.face(p, p.v > 4 && l > .5 ? Math.atan2(p.vx, p.vz) : yb + wrap(K.ys - yb) * (.45 + .55 * k), dt, 10, 7.5);
    if (q.auto && !q.re && l < t.e + .1) { this.cash = null; this.pr.k = 7; this.remise(p); if (!this.cash) return false; this.cash.re = true; return this.cashStep(p, 0); } // au moment d'armer, il relève la tête : ligne fermée, il garde le ballon
    if (!q.on && l < t.e + .05) { q.on = true; this.play(p, K.st === 0 || K.st === 8 ? 'pass' : 'kick', K.st, K.kf); p.at = -Math.max(.01, l); p.wind = 0; p.hb = q.y; p.kx = q.x; p.kz = q.z; p.kd = K.st === 8 ? K.ys : K.ky; }
    if (l > 0) return false; if (hyp(p.x - q.x, p.z - q.z) > 1.35) { this.cash = null; return false; } // il n'y est pas : le ballon passe devant lui
    this.elan(p, dt); if (p.off) { p.off = false; this.fail('horsjeu', p.i); return true; }
    this.finCpa(); this.ouv = this.pr = this.touch = this.cash = null; this.yk = null; this.c = p.i; p.run = null; p.dr = 0; this.hist.push(p.i); for (const o of this.P) { o.tx = null; o.hold = false; if (o.team === 0 && o.run && o.ri >= o.run.length) o.run = null; }
    b.x = q.x; b.y = q.y; b.z = q.z; if (q.auto) this.nr = this.hist.length; this.S.cash = (this.S.cash || 0) + 1; this.ev('cash', { i: p.i, auto: q.auto, shot: q.path.shot }); this.sur = K.st === 7 ? 0 : .08; q.path.st = K.st; this.kick(q.path, K); return true; // une reprise surprend un peu le gardien
  }
  // Serré, sans ordre : il remise. Le choix est refait au dernier moment, avec les places réelles.
  remise(p) {
    const A = this.arrivee(), pr = this.pr, to = this.appui(A.x, A.z, p.i, A.t - this.ft); pr.k = 2; if (to < 0 || this.attend) return; const F = this.futur(); if (!F) return; const pts = []; for (let i = 1; i < 9; i++) pts.push({ x: lerp(A.x, APP.x, i / 8), z: lerp(A.z, APP.z, i / 8) });
    const P = geste(F, { pts, pw: .4 }); if (!P || P.high) return; const K = this.touche1(P); if (K) { this.prepare(P, 1); if (this.cash && !this.cash.K) this.cash = null; }
  }
  // Le contrôle : le corps tourne et se déplace, le ballon roule autour de lui, du pied qui le touche jusqu'à la sortie.
  controle(p, q) {
    const b = this.b, sy = Math.sin(q.a), cy = Math.cos(q.a), ft = p.lf ? -1 : 1, Y = q.y1; let bx = clamp(b.x + sy * q.l, -FX + 1.2, FX - 1.2), bz = clamp(b.z + cy * q.l, 1.6, LZ - 2), x1 = bx - Math.sin(Y) * .5 + Math.cos(Y) * .2 * ft, z1 = bz - Math.cos(Y) * .5 - Math.sin(Y) * .2 * ft; const a0 = Math.atan2(b.x - p.x, b.z - p.z), dm = q.m >= 0 ? this.P[q.m] : null; if (dm) { const ex = x1 - dm.x, ez = z1 - dm.z, e = hyp(ex, ez) || 1; if (e < 1.25) { const u = (1.25 - e) / e; x1 += ex * u; z1 += ez * u; bx += ex * u; bz += ez * u; } } let D = wrap(Y - p.yaw); // il pivote du côté choisi, même si c'est le plus long
    if ((q.k === 3 || q.k === 1) && Math.abs(D) > 2.2) { if (D * q.s < 0) D += q.s * 6.2832; if (Math.abs(D) > 4.3) D = wrap(Y - p.yaw); }
    const T = Math.max(q.T, Math.abs(D) / 7.4, hyp(x1 - p.x, z1 - p.z) / 6), v = q.k === 0 ? 4.6 : q.k === 4 ? 3.4 : q.k === 3 ? 3 : q.k === 1 ? 2.2 : .3; let E = wrap(Math.atan2(bx - x1, bz - z1) - a0); if (Math.abs(D) > 1 && E * D < 0) E += Math.sign(D) * 6.2832; if (Math.abs(E) > 4.2) E = wrap(E);
    this.tm = { k: q.k, t: 0, T, x0: p.x, z0: p.z, y0: p.yaw, D, vx: p.vx, vz: p.vz, x1, z1, gx: sy * v, gz: cy * v, a0, E, r0: clamp(hyp(b.x - p.x, b.z - p.z), .3, 1.3), r1: hyp(bx - x1, bz - z1), r2: q.k === 4 ? .75 : q.k === 0 ? .55 : q.k === 1 ? .3 : 0, h: b.y }; if (q.k === 3) this.play(p, 'ctrl', 3, E * ft > 0 ? 0 : 1); this.yk = q.k === 2 || q.k === 6 || q.k === 5 && !this.L.carry ? Y : null;
    if (q.m >= 0) { const d = this.P[q.m]; if (hyp(d.x - b.x, d.z - b.z) < 2.6) { d.stun = .75; d.vx *= .3; d.vz *= .3; this.play(d, 'heurt'); this.S.feinte = (this.S.feinte || 0) + 1; this.ev('feinte', { i: d.i }); } } // pris à contre-pied
  }
  priseStep(dt) {
    const q = this.tm, c = this.P[this.c], b = this.b; q.t += dt; const T = q.T, u = Math.min(1, q.t / T), u2 = u * u, u3 = u2 * u, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2, x = q.x0 + (q.x1 - q.x0) * h2 + (q.vx * h1 + q.gx * h3) * T, z = q.z0 + (q.z1 - q.z0) * h2 + (q.vz * h1 + q.gz * h3) * T;
    if (dt > 0) { c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.v = hyp(c.vx, c.vz); } c.x = x; c.z = z; c.vy = 0; c.yaw = q.y0 + q.D * doux(u, .04, .96); const e = 1 - (1 - u) * (1 - u), a = q.a0 + q.E * doux(u, .02, .98), r = lerp(q.r0, q.r1, e) + q.r2 * 4 * u * (1 - u); // le ballon part vite, puis le joueur le rattrape
    b.x = x + Math.sin(a) * r; b.z = Math.max(1, z + Math.cos(a) * r); if (u >= 1) { this.tm = null; c.vx = q.gx; c.vz = q.gz; c.v = hyp(q.gx, q.gz); c.dr = q.k === 2 || q.k === 5 || !this.L.carry ? 0 : Math.min(c.v, 5); if (c.dr) { this.cap = Math.atan2(q.gx, q.gz); this.ct = 0; } }
  }

  /* ---------- Conduite ----------
     Appui long, puis un trait (path.dri) : il garde le ballon et court le long du trait. Sans appui long, le ballon part toujours : aucune devinette. */
  conduit(path) { return !!path.dri; }
  dribblable() { return this.L.tac && !this.main() && !this.mort() && this.volT <= 0; }
  // Portée d'un tacle sur un joueur qui conduit : ballon collé au pied, il faut venir plus près ; dans son dos, son corps fait écran.
  portee(p) {
    const c = this.P[this.c], o = this.porte, r = (p.x - c.x) * Math.sin(c.yaw) + (p.z - c.z) * Math.cos(c.yaw);
    if (p.rt > 0) return .42; return o.t < .25 ? 0 : lerp(.92, 1.12, doux(o.path.pw, .15, .9)) * (1 - .16 * this.pk.ap) + (.2 - this.L.react) * 1.4 - (r < -.2 ? .6 : 0);
  }
  porter(path) {
    const c = this.P[this.c], a0 = wrap(Math.atan2(path.X[6] - path.X[0], path.Z[6] - path.Z[0]) - c.yaw), cr = path.cr || []; this.tm = this.touch = null; this.yk = null;
    { const dx = path.X[6] - path.X[0], dz = path.Z[6] - path.Z[0]; for (const p of this.P) p.rt = p.team === 1 && (p.x - c.x) * dx + (p.z - c.z) * dz < 0 ? .75 - .4 * this.L.hot + .3 * this.pk.ap : 0; } this.porte = { path, cr: Math.abs(a0) > .7 ? [{ s: 0, a: a0 }].concat(cr) : cr, cv: Math.abs(path.curve) > .55 || Math.abs(a0) > .55, id: this.nf = (this.nf || 0) + 1, s: 0, v: clamp(c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), 0, 5), n: 0, t: 0, x: 0, g: 0, pi: -1, pt: 0, ps: 0, pd: 0 };
    this.S.conduite = (this.S.conduite || 0) + 1; this.pt = Math.min(this.pt, .6); if (c.anim !== 'move') this.play(c, 'move'); this.ev('porte', {});
  }
  // Le ballon suit le trait, le corps suit le ballon. Doigt calme : ballon collé au pied. Doigt vif : grandes touches, il va plus vite mais on peut le lui prendre plus facilement.
  porteStep(dt) {
    const o = this.porte, P = o.path, c = this.P[this.c], b = this.b, L = P.len, ft = c.lf ? -1 : 1, vif = doux(P.pw, .15, .9), k = o.cr[o.n], ds = k ? k.s - o.s : 9, q0 = suit(P, o.s, PA), q1 = suit(P, o.s + (k ? clamp(ds + .12, .4, 1.1) : 1), PB);
    o.t += dt; o.x += dt; const reste = L - o.s, y = reste < .35 ? c.yaw : Math.atan2(q1.x - q0.x, q1.z - q0.z), w = wrap(y - c.yaw), vc = k ? lerp(4.3, 2.1, clamp((Math.abs(k.a) - .7) / 1.1, 0, 1)) : 9; // il freine avant le crochet, puis repart fort
    if (!(o.lt > 0)) { o.lt = .12; let m = 9; const sx = Math.sin(y), sz = Math.cos(y); for (const p of this.P) if (p.team === 1 && !(p.stun > 0) && !(p.down > 0)) { const ax = p.x - b.x, az = p.z - b.z, d = hyp(ax, az); if (ax * sx + az * sz > d * .3) m = Math.min(m, d); } o.li = m; } else o.lt -= dt; // la place devant lui : personne, il allonge la foulée
    const vm = lerp(4.9, 6.9, Math.max(vif, .85 * doux(o.li, 4, 7.5))) * this.pk.vit * clamp(1.25 - Math.abs(w) * .7, .25, 1), want = Math.min(vm, 1.2 + Math.sqrt(9 * Math.max(0, reste)), Math.sqrt(vc * vc + 17 * Math.max(0, ds))); o.v += clamp(want - o.v, -14 * dt, (o.x < .5 ? 13 + 9 * this.pk.ap : 7.5 + 3 * this.pk.ap) * dt); this.face(c, y, dt, 14, o.x < .3 || k && ds < .5 ? 12 : 8);
    if (k && ds < o.v * .15 + .05 && o.g !== o.n + 1) { o.g = o.n + 1; this.play(c, 'crochet', 0, k.a > 0 ? 0 : 1); c.at = -Math.max(0, ds) / Math.max(1.5, o.v); } // les épaules partent d'un côté, le ballon de l'autre
    if (k && ds < .06) { this.crochet(o, k); o.n++; o.x = 0; }
    const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw); o.s += o.v * dt * (k && ds < .3 ? 1 : Math.max(.25, Math.cos(w)));
    // petit pont : le ballon file entre les jambes, le joueur passe à côté et le rattrape
    let e = 0, av = 0; if (o.pi >= 0) { o.pt += dt; e = Math.sin(Math.PI * clamp(o.pt / .62, 0, 1)); av = 1.15 * e; if (o.pt > .62) o.pi = -1; } else this.pont(o, sy, cy);
    const f = c.ph - (c.lf ? .9 : .4), q = f - Math.floor(f), z = Math.max(av, Math.min(lerp(.06, .13, vif) * (1 + o.v) * Math.pow(4 * q * (1 - q), .85), k ? Math.max(0, ds * .9) : 9)), p0 = suit(P, o.s, PA), p1 = suit(P, o.s + z, PB), m = Math.min(1, dt * 20), h = e * .62 * o.pd;
    b.x = lerp(b.x, p1.x, m); b.z = Math.max(1, lerp(b.z, p1.z, m)); b.y = BR; this.setAim(sy, cy);
    { const tx = p0.x - sy * .46 + cy * (.14 * ft + h), tz = p0.z - cy * .46 - sy * (.14 * ft + h), ex = tx - c.x, ez = tz - c.z, l = hyp(ex, ez), g = Math.min(9, 3.4 / (l || 1)), r = Math.min(1, dt * 18), v = o.v * clamp(Math.cos(w), 0, 1); c.vx = lerp(c.vx, sy * v + ex * g, r); c.vz = lerp(c.vz, cy * v + ez * g, r); c.x += c.vx * dt; c.z = Math.max(1.4, c.z + c.vz * dt); c.v = hyp(c.vx, c.vz); }
    // passer au ras d'un défenseur en courbe le gêne aussi, moins qu'un vrai crochet
    if (o.cv) for (const p of this.P) if (p.team === 1 && p.role === 'f' && p.type !== 'w' && !(p.stun > 0) && p.fz !== o.id) { const ax = p.x - c.x, az = p.z - c.z, d = hyp(ax, az); if (d < 2.4 && ax * sy + az * cy > 0) { const l = Math.abs(ax * cy - az * sy), tr = Math.abs(wrap(Math.atan2(P.ex - c.x, P.ez - c.z) - Math.atan2(ax, az))); if (l > .7 && tr > .5) { p.fz = o.id; p.stun = .3; p.vx *= .5; p.vz *= .5; } } }
    const kp = this.P[this.k], dk = hyp(kp.x - b.x, kp.z - b.z); if (b.z < 2.8 && Math.abs(b.x) < GW - .35 && cy < -.35 && !(kp.down <= 0 && dk < 1.8)) { const Q = geste(this, { pts: [], goal: { x: clamp(b.x + sy * 1.5, .4 - GW, GW - .4), y: .25 }, pw: .25 }); if (Q) { this.porte = null; this.ev('pousse', { P: Q }); return false; } } // tout seul devant la cage : il pousse le ballon au fond
    if (dk < 1.2 && kp.down <= 0) { this.play(kp, 'catch'); this.elan(c, dt); this.porte = null; this.fail('gardien', kp.i); return true; } // dans les pieds du gardien : il plonge dessus
    if (reste < .25 || o.t > 5) { this.porte = null; this.pt = Math.min(this.pt, .35); this.cf = this.t; c.dr = Math.min(c.v, this.L.carry || 0); this.cap = c.yaw; this.ev('porteFin', {}); }
  }
  // Un crochet efface un défenseur s'il est fait au bon moment (ni trop loin, il se replace ; ni trop près, il a déjà le pied dessus), s'il tourne vraiment, et du côté où le défenseur ne va pas.
  crochet(o, k) {
    this.cf = this.t;
    const c = this.P[this.c], g = Math.sign(k.a), y = c.yaw, sy = Math.sin(y), cy = Math.cos(y), lx = cy * g, lz = -sy * g, wa = clamp((Math.abs(k.a) - .45) / .8, .2, 1) * clamp(.5 + this.L.react * 2.4, .7, 1.15) * (1 + .35 * this.pk.ap); // les meilleurs s'y laissent moins prendre
    this.gardienBattu(g, lx, lz, sy, cy, wa / (1 + .75 * this.pk.ap)); // le gardien, lui, se méfie d'un joueur vif : l'effacer ne doit jamais valoir mieux que tirer
    for (const p of this.P) if (p.team === 1 && p.role === 'f' && p.type !== 'w' && p.fz !== o.id * 9 + o.n) {
      const ax = p.x - c.x, az = p.z - c.z, d = hyp(ax, az); if (d > 3.8 || ax * sy + az * cy < -.3) continue; p.fz = o.id * 9 + o.n;
      const vl = p.vx * lx + p.vz * lz, q = doux(d, .8, 1.4) * (1 - doux(d, 2.5, 3.7)) * wa * clamp(.88 - vl * .36, .1, 1.2), Q = q; if (Q < .18) continue;
      p.stun = Math.max(p.stun || 0, .18 + .62 * Q); p.vx -= lx * 1.5 * Q; p.vz -= lz * 1.5 * Q; if (Q > .42) { o.dt = 0; this.play(p, 'heurt'); this.S.feinte = (this.S.feinte || 0) + 1; } this.ev('feinte', { i: p.i, q: Q }); // son élan l'emporte du mauvais côté
    }
  }
  // Le gardien sorti à sa rencontre : même crochet, il plonge du mauvais côté et la cage est ouverte. Trop tôt il suit, trop tard il a le ballon.
  gardienBattu(g, lx, lz, sy, cy, wa) {
    const k = this.P[this.k], c = this.P[this.c], ax = k.x - c.x, az = k.z - c.z, d = hyp(ax, az); if (k.down > 0 || d > 4.2 || ax * sy + az * cy < d * .5) return;
    const vl = k.vx * lx + k.vz * lz, q = doux(d, 1.3, 1.9) * (1 - doux(d, 3, 4.2)) * wa * clamp(.95 - vl * .3, .2, 1.1); if (q < .34 + .3 * this.L.hot + .22 * hz(this.nf | 0, 9)) return;
    const s = lx > 0 ? -1 : 1; k.down = 1.05; this.play(k, 'dive', s * 1.6, .35); k.d = k.ax; k.ar = 1.25; k.db = s * 2.1; k.vx = k.vz = k.v = 0; k.y = 0; this.S.feinte = (this.S.feinte || 0) + 1; this.S.battu = 1; this.ev('feinte', { i: k.i, q: 1, g: 1 });
  }
  // Le ballon entre les jambes : le trait va droit sur un défenseur, le doigt est vif, et lui vient vers nous sans se déplacer de côté. S'il attend, il ferme les jambes et prend le ballon.
  passable(p, sy, cy) { return !(p.stun > 0) && Math.abs(p.vx * cy - p.vz * sy) < .9 && -(p.vx * sy + p.vz * cy) > 1.5 - this.L.react * 2; }
  pont(o, sy, cy) {
    const P = o.path, b = this.b; if (P.pw < .55) return; for (const p of this.P) if (p.team === 1 && p.role === 'f' && p.type !== 'w' && p.fp !== o.id) { const ax = p.x - b.x, az = p.z - b.z, av = ax * sy + az * cy, l = ax * cy - az * sy; if (av < .2 || av > 1.55 || Math.abs(l) > .5) continue; p.fp = o.id; if (!this.passable(p, sy, cy)) continue;
      o.pi = p.i; o.pt = 0; o.pd = Math.abs(l) > .12 ? -Math.sign(l) : b.x * cy > 0 ? -1 : 1; p.stun = .85; p.vx *= .3; p.vz *= .3; this.play(p, 'heurt'); this.S.pont = (this.S.pont || 0) + 1; this.S.feinte = (this.S.feinte || 0) + 1; this.ev('nut', { i: p.i }); return; }
  }
  // Pendant le tracé : ce trait passe-t-il entre les jambes de quelqu'un ?
  pontable(P) { if (P.pw < .55 || P.cr.length) return false; for (const p of this.P) if (p.team === 1 && p.role === 'f') for (let i = 4; i < N - 6; i += 2) if (hyp(P.X[i] - p.x, P.Z[i] - p.z) < .5) return true; return false; }

  // Il court face à sa course dès qu'il accélère, et ne se remet face au ballon qu'en ralentissant vraiment : pas de tête qui hésite.
  regard(p, dt) {
    if (!this.L.tac) { p.fm = p.v > (p.fm ? 1.5 : 2.6); if (p.fm) this.faceMove(p, dt); else this.faceBall(p, dt); return; }
    // lent : face au ballon (de côté ou à reculons) ; de plus en plus vite : de trois quarts, puis de face dans sa course
    // ce qu'il veut faire compte déjà : il tourne les hanches avant de lancer sa course, pas après
    const y = Math.atan2(this.b.x - p.x, this.b.z - p.z) + (p.team === 0 && !p.g && p.sl && this.phase !== 'vie' && !(this.path && this.path.shot) ? this.poste(p) : 0), iv = p.iv > 3.2 ? p.iv * .8 : 0, v = Math.max(p.v, iv); if (v < .4) { p.sg = 0; return this.face(p, y, dt, 7); }
    let q = Math.atan2(p.vx + (iv ? p.ix * .7 : 0), p.vz + (iv ? p.iz * .7 : 0)) - y; q = Math.atan2(Math.sin(q), Math.cos(q)); if (!p.sg) p.sg = q < 0 ? -1 : 1; if (Math.abs(q) < 2.3) p.sg = q < 0 ? -1 : 1; else if (q * p.sg < 0) q += p.sg * 6.2832; // plein dos au ballon : il garde le même côté
    let w = clamp((v - (p.team ? 2.8 : 2)) / 2.4, 0, 1); w *= w * (3 - 2 * w); this.face(p, y + q * w, dt, 9);
  }
  faceMove(p, dt) { if (p.v > 1) this.face(p, Math.atan2(p.vx, p.vz), dt, 12); else this.faceBall(p, dt); }

  placeKeeper(dt) {
    const k = this.P[this.k], a = this.path, ct = this.phase === 'fly' && a && a.te ? doux(this.ft / a.dur, .2, .9) * .8 : 0, b = ct ? { x: lerp(this.b.x, a.ex, ct), z: lerp(this.b.z, a.ez, ct) } : this.b, kp = this.L.kp; // centre en l'air : il quitte son premier poteau et suit le ballon vers celui qui va le reprendre
    if (kp) { if (dt >= 1) { k.x = kp[0]; k.z = kp[1]; } else { this.move(k, kp[0] + (k.off || 0), kp[1], k.fast, dt); this.faceBall(k, dt); } return; } // penalty : placement choisi au départ
    if (this.mort() && dt < 1 || dt >= 1 && (this.L.kx || this.cpa)) { const x = this.cpa ? -Math.sign(b.x) * .5 : this.L.kx, z = this.cpa ? 1.3 : .6; if (dt >= 1) { k.x = x; k.z = z; } else { this.move(k, x + (k.off || 0), z, k.fast, dt); this.faceBall(k, dt); } return; } // coup franc : il garde le côté que le mur laisse ouvert
    if (this.fonce()) { const d = hyp(b.x, b.z) || 1, lib = this.porte && d < 11.5, r = lib ? clamp(d - this.P[this.c].v * .3 - 2.0, 1.2, 6.6) / d : Math.min(.44, 6.6 / d); this.move(k, b.x * r, b.z * r, dt >= 1 ? 0 : lib ? hyp(k.x, k.z) > d * r ? 6.4 : 4.6 : 4.4, dt); return this.faceBall(k, dt); } // seul face à lui : il sort fermer l'angle. Face à un joueur qui le dribble (lib), il vient puis tient sa distance en reculant : une seconde pour placer le crochet
    const out = this.L.tac ? clamp(2.3 - Math.abs(b.z - 11) * .055, .9, 2.3) * this.L.ko : clamp(b.z * .1 * this.L.ko, .5, 2.2 * this.L.ko), d = hyp(b.x, b.z) || 1;
    let tx = clamp(b.x / d * (out + 1.4), -GW + 1, GW - 1), tz = clamp(b.z / d * out, .4, 2.4 * this.L.ko);
    if (dt >= 1) { k.x = tx; k.z = tz; return; } tx = clamp(tx + (k.off || 0), -GW + .6, GW - .6);
    this.move(k, tx, tz, k.fast * (1 + .5 * ct), dt); this.faceBall(k, dt);
  }

  // Un attaquant arrive seul : aucun défenseur entre lui et la cage.
  fonce() { const b = this.b; if (!this.L.sortie && !(this.porte && hyp(b.x, b.z) < 11.5) || b.z > 21 || this.phase !== 'aim') return false; for (const p of this.P) if (p.team === 1 && p.role === 'f' && p.z < b.z - 1.5 && Math.abs(p.x - b.x * p.z / b.z) < 2.5) return false; return true; }

  // Pendant que le joueur réfléchit, le temps du jeu s'arrête mais pas le gardien : quelques pas chassés, une pause, un mot à sa défense,
  // puis il se fige en garde quand la frappe s'arme (draw). dt : temps réel.
  keeperLive(dt, draw) {
    const k = this.P[this.k], b = this.b; if (this.phase !== 'aim') return;
    if (k.down > 0) { k.down -= dt * .6; k.at += dt * .6; return; }
    k.wind += clamp((draw ? 1 : 0) - k.wind, -dt * 3, dt * 5); k.nt = (k.nt ?? .5) - dt; if (draw) k.nt = Math.max(k.nt, .25);
    if (k.nt <= 0) {
      const n = k.nn = (k.nn || 0) + 1, h = Math.abs(Math.sin(n * 12.99 + b.x * 7.1 + b.z * 3.3) * 4375.85) % 1, w = h * 7.3 % 1, s0 = k.sx || 0; k.nt = .4 + w * .8;
      if (h > .24) { let s = h < .62 ? -1 : 1; if (Math.abs(s0 + s * .35) > .62) s = -s; k.sx = clamp(s0 + s * (.35 + .4 * w), -.62, .62); }
      else if (b.z > 17 && k.v < .5 && this.L.kind !== 'pen') { this.play(k, w < .5 ? 'clap' : 'call', w < .25 ? -1 : 1); k.nt = 1.1; }
    }
    const g = this.aim.z < -.1 ? clamp(b.x - this.aim.x / this.aim.z * b.z, -GW, GW) : 0; k.off = (k.sx || 0) + (this.L.kind === 'pen' ? 0 : g * .04);
    if (this.L.tac && this.L.kind !== 'pen') { const r = 9 * dt; k.ag = (k.ag || 0) + clamp((draw ? g : 0) - (k.ag || 0), -r, r); k.off = (k.sx || 0) + g * .02 + k.ag * .06; } // il lit la direction de départ du trait, avec un temps de retard : ag = l'endroit où il croit que ça part
    if (!this.fonce()) this.placeKeeper(dt); k.ph += k.v * dt / stride(k.v); k.at += dt;
  }

  // Le gardien voit partir le ballon : à temps, ou un peu tard. Trois façons de le tromper, toutes dans le trait et le placement : commencer d'un côté et finir de l'autre, frapper derrière un joueur qui lui cache le ballon, frapper juste après une feinte ou un crochet.
  retard(path) {
    const k = this.P[this.k], w = (k.ag || 0), e = path.ex - k.x; let t = 0;
    if (w * e < 0 || Math.abs(w) > 1.2 && Math.abs(path.ex - w) > 3) t += .075 * doux(Math.abs(path.ex - w), 2.2, 5.5); // pris à contre-pied
    t += clamp(-Math.sign(e) * k.vx * .022, 0, .045); // il se déplaçait dans l'autre sens
    if (this.masque(path.X[0], path.Z[0])) t += .045; if (this.t - (k.lr ?? -9) < 1.1) t += .03; else if (this.t - (this.cf ?? -9) < .55) t += .025;
    t += .075 * this.pk.cb * doux(Math.abs(path.curve), .7, 1.9); // un bon frappeur d'effet : la courbe se lit plus tard
    this.S.trompe = t; return Math.min(.12 + .04 * this.pk.cb, t) - .022; // un tir sans malice, il le lit un peu mieux
  }
  // Quelqu'un est-il entre le ballon et les yeux du gardien ?
  masque(x, z) {
    const k = this.P[this.k], dx = k.x - x, dz = k.z - z, l = hyp(dx, dz) || 1; for (const p of this.P) if (p.role === 'f' && p.i !== this.c && p.type !== 'w') { const u = ((p.x - x) * dx + (p.z - z) * dz) / l; if (u > 1.1 && u < Math.min(11, l - 1.5) && Math.abs((p.x - x) * dz - (p.z - z) * dx) / l < .42) return true; } return false;
  }
  // Feinte de frappe : un trait vers la cage, puis le doigt revient sur le ballon. Il arme et retient son pied ; le défenseur tout proche se jette, le gardien se fige. Une fois par joueur et par ballon.
  peutFeinter() { return this.L.tac && this.phase === 'aim' && !this.prep && !this.porte && !this.leurre && this.volT <= 0 && !this.mort() && !this.main() && this.b.z < 27 && !this.P[this.c].g && this.lf !== this.hist.length; }
  feinter() { if (!this.peutFeinter()) return false; const c = this.P[this.c]; this.lf = this.hist.length; this.leurre = { t: 0, ok: 0 }; this.tm = null; this.play(c, 'leurre', 0, c.lf ? 1 : 0); this.yk = null; this.touch = null; this.vise = false; this.S.leurre = (this.S.leurre || 0) + 1; this.ev('leurre', {}); return true; }
  leurreStep(dt) {
    const o = this.leurre, c = this.P[this.c], b = this.b; o.t += dt; const g = Math.atan2(-b.x, -b.z); this.freine(c, dt); this.face(c, g, dt, 10, 7); const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), q = Math.min(1, dt * 10), ft = c.lf ? -1 : 1; b.x = lerp(b.x, c.x + sy * .5 - cy * .2 * ft, q); b.z = Math.max(1, lerp(b.z, c.z + cy * .5 + sy * .2 * ft, q));
    if (!o.ok && o.t > .15) { o.ok = 1; const k = this.P[this.k]; k.lr = this.t; k.nt = .9;
      for (const p of this.P) if (p.team === 1 && p.role === 'f' && p.type !== 'w' && !(p.stun > 0)) { const ax = p.x - c.x, az = p.z - c.z, d = hyp(ax, az); if (d > 4.2 || ax * Math.sin(g) + az * Math.cos(g) < d * .35) continue; const r = (1 - doux(d, 2.6, 4.2)) * clamp(.5 + this.L.react * 2.4, .7, 1.15) * (1 + .35 * this.pk.ap); if (r < .25) continue; p.stun = .2 + .3 * r; this.play(p, 'pique', 0, p.lf); this.S.feinte = (this.S.feinte || 0) + 1; this.ev('feinte', { i: p.i, q: r }); } }
    if (o.t > .4) { this.leurre = null; this.pt = Math.min(this.pt, .5); this.ev('leurreFin', {}); }
  }

  setAim(x, z) { const d = hyp(x, z); if (d > .01) { this.aim.x = x / d; this.aim.z = z / d; } }

  // Relance : fait courir un coéquipier le long d'un trait. Un seul à la fois à onze : en lancer un autre arrête le premier, qui reprend sa place.
  sendRun(i, pts) {
    const p = this.P[i]; if (this.L.tac) { for (const q of this.P) if (q.ord && q !== p) { q.ord = 0; q.run = null; q.hold = false; } p.ord = 1; p.hold = false; }
    let q = [{ x: p.x, z: p.z }].concat(pts);
    q = smooth(resample(q, 10), 2);
    p.run = q.slice(1).map(o => ({ x: clamp(o.x, -FX + 1, FX - 1), z: clamp(o.z, 1.2, LZ - 2) }));
    p.ri = 0; p.auto = null;
    this.S.runs++;
    this.ev('run', { i });
  }

  // Fractions du trajet où il passe sur un adversaire.
  crosses(a, w = .95) {
    const o = [];
    for (const p of this.P) if (p.team === 1 && p.role === 'f') { let m = w, k = -1; for (let i = 2; i < N - 2; i++) { const d = hyp(a.X[i] - p.x, a.Z[i] - p.z); if (d < m) { m = d; k = i; } } if (k > 0) o.push(k / (N - 1)); }
    return o;
  }

  running() { return this.P.some(p => p.team === 0 && p.run); }

  // Quel geste, et de quel pied ? Le trait dit où va le ballon, le corps dit comment. ky : direction de départ.
  technique(a, ky, c = this.P[this.c], y = this.b.y, vol = this.volT > 0) {
    const d = wrap(ky - c.yaw), m = Math.abs(d), cv = Math.abs(a.curve), nat = a.curve > 0 ? 0 : 1; let st = 0, kf = c.lf ? 1 : 0;
    if (vol && y > .5) st = y > (this.L.tac ? 1.5 : 1.25) && m < (this.L.tac && y > 1.7 ? 2.7 : 2.1) ? 7 : a.shot && m > 2.1 && y > 1.15 ? 10 : 6;
    else if (a.high) st = 5;
    else if (a.shot) { if (a.flot) st = 9; else if (a.pw > .6) st = cv > 1.1 && nat !== kf ? 4 : 1; else if (cv > 1) { st = 3; kf = nat; } else st = 2; }
    else if (this.L.tac && m > 2.05 && a.len < 11 && a.pw < .75 && !this.mort()) st = 8; // derrière lui et tout près : talonnade
    else { if (d < -.7) kf = 1; else if (d > .7) kf = 0; st = a.pw > .8 || a.len > 24 ? 1 : cv > 1.3 && nat !== kf ? 4 : 0; }
    return { st, kf };
  }
  // Ce que ce trait demande au corps : temps pour se tourner (s) et geste. Sert à prévenir le joueur pendant qu'il trace.
  corps(a, c = this.P[this.c], y, vol) { const ky = Math.atan2(a.X[4] - a.X[0], a.Z[4] - a.Z[0]), K = this.technique(a, ky, c, y, vol), t = TK[K.st], s = K.kf ? -1 : 1; K.ky = ky; K.ys = ky - s * t.o + (K.st === 8 || K.st === 10 ? Math.PI : 0); K.d = wrap(K.ys - c.yaw); K.tt = this.mort() ? 0 : Math.max(0, Math.abs(K.d) - t.al) / (this.L.tac ? 9 : 7); return K; }
  // Le doigt se lève : le corps commande. Il se tourne s'il le faut (le ballon suit sous la semelle), prend son élan, et le ballon ne part qu'à l'impact.
  // Pendant qu'il se tourne, les adversaires jouent normalement : frapper derrière soi avec un défenseur dans le dos se paie.
  strike(path) {
    if (this.prep || this.phase !== 'aim') return; this.sur = 0; this.leurre = null; if (this.main()) { const c = this.P[this.c], ky = Math.atan2(path.X[6] - path.X[0], path.Z[6] - path.Z[0]), T = Math.max(.5, Math.abs(wrap(ky - c.yaw)) / 5.5 + .28); this.prep = { path: decale(path, Math.sin(ky) * .42, Math.cos(ky) * .42, 1), K: { st: 0, kf: 0, ky, ys: ky, d: 0, tt: 0 }, t: 0, T, tt: 0 }; this.play(c, 'touche', 0); c.at = -T; c.hb = 2; this.vise = false; return; }
    if (this.conduit(path)) return this.dribblable() && this.porter(path); this.tm = this.porte = null; this.yk = null; const c = this.P[this.c], b = this.b, K = this.corps(path), t = TK[K.st], s = K.kf ? -1 : 1, tac = this.L.tac, mort = this.mort(), ux = Math.sin(K.ky), uz = Math.cos(K.ky), sy = Math.sin(K.ys), cy = Math.cos(K.ys);
    let bx = b.x, bz = b.z; if (tac && !mort && t.pu) { let n = 3; for (const p of this.P) if (p.team === 1) { const w = (p.x - bx) * ux + (p.z - bz) * uz; if (w > 0) n = Math.min(n, hyp(p.x - bx, p.z - bz)); } const g = t.pu * clamp((n - 1.3) / 1.4, 0, 1) * Math.min(1, path.len / 9), r = clamp(K.tt / .22, 0, 1); bx = lerp(bx + ux * g, c.x + ux * .8, r); bz = Math.max(.6, lerp(bz + uz * g, c.z + uz * .8, r)); }
    const x1 = bx - sy * t.z + cy * t.x * s, z1 = bz - cy * t.z - sy * t.x * s, l = hyp(x1 - c.x, z1 - c.z), T = Math.max(K.tt + (mort ? this.L.kind === 'pen' ? .72 : tac ? path.shot ? .5 : .36 : .62 : t.e), l / 5.2) /* coup de pied arrêté : court, l'attente se voyait. Plus court encore, le pied d'appui patine (frappes.py) */, gx = mort ? (x1 - c.x) / (l || 1) : lerp(sy, ux, .5), gz = mort ? (z1 - c.z) / (l || 1) : lerp(cy, uz, .5), v = mort ? Math.max(3.4, t.v) : t.v;
    this.prep = { path: decale(path, bx - b.x, bz - b.z, tac ? t.k * (K.kf === (c.lf ? 1 : 0) || K.st > 5 ? 1 : .95) : 1), K, t: 0, T, tt: K.tt, x0: c.x, z0: c.z, y0: c.yaw, vx: c.vx, vz: c.vz, x1, z1, gx: gx * v, gz: gz * v, b0: b.x, b1: b.z, bx, bz };
    if (Math.abs(wrap(K.ky - c.yaw)) > 1.9) { this.prep.dos = !this.S.dos; this.S.dos = 1; }
    this.prep.r = tac && !mort && !path.shot ? this.findReceiver(path) : -1; // celui qui va la recevoir part dès que le passeur arme
    this.play(c, K.st === 0 || K.st === 8 ? 'pass' : 'kick', K.st, K.kf); c.at = -T; c.wind = 0; c.hb = b.y; c.kx = bx; c.kz = bz; c.kd = K.st === 8 ? K.ys : K.ky; this.touch = null; this.vise = false; // kx, kz, kd : où et dans quel sens le pied rencontre le ballon
  }
  // Changer d'avis tant que le pied n'a pas touché le ballon : la passe armée, ou commandée pendant le vol et pas encore jouée, est oubliée. Il garde le ballon et son élan. Un tir déjà armé part.
  renoncable() { return this.phase === 'aim' && !!(this.suite || this.prep && !this.prep.path.shot); }
  renonce() {
    if (!this.renoncable()) return false; if (this.suite) { this.suite = null; return true; } const c = this.P[this.c], m = this.main(), dos = this.prep.dos; this.prep = null; if (dos) this.S.dos = 0;
    if (!m) { this.play(c, 'move'); const f = this.mort() || !this.L.carry; c.dr = f ? 0 : Math.min(c.v, 3); this.cap = c.yaw; this.ct = 0; if (f) c.vx = c.vz = c.v = 0; } return true;
  }
  // Lancer à la main : il recule le ballon derrière la tête, puis le jette dans l'axe du trait.
  lancer(dt) {
    const q = this.prep, c = this.P[this.c], b = this.b; c.vx = c.vz = c.v = 0; const w = q ? q.K.ky : this.vise ? Math.atan2(this.aim.x, this.aim.z) : Math.atan2(-b.x, -4); this.face(c, w, dt, 7, 5); if (c.anim !== 'touche') this.play(c, 'touche', 1); if (!q) { c.at = Math.min(c.at, 60); b.x = c.x + Math.sin(c.yaw) * .08; b.z = c.z + Math.cos(c.yaw) * .08; b.y = 2.2; return false; }
    q.t += dt; const u = Math.min(1, q.t / q.T), z = lerp(.08, -.24, doux(u, 0, .55)) + .74 * doux(u, .62, 1), y = 2.2 - .28 * doux(u, .1, .55) + .32 * doux(u, .6, .9); b.x = c.x + Math.sin(c.yaw) * z; b.z = c.z + Math.cos(c.yaw) * z; b.y = y; if (u < 1) return false; this.prep = null; this.kick(q.path, q.K); return true;
  }
  // Part du temps qui passe pour les autres pendant l'élan : normal quand il se tourne, ralenti dans les deux derniers appuis (le jeu était suspendu pendant la visée).
  autres() { const q = this.prep; return !q ? 1 : !this.L.tac ? this.L.kind === 'pen' ? 1 : 0 : this.mort() ? 1 : q.t < q.tt ? 1 : q.path.shot ? .35 : .5; }
  elanStep(dt) {
    const q = this.prep, c = this.P[this.c], b = this.b; q.t += dt; const T = q.T, u = Math.min(1, q.t / T), u2 = u * u, u3 = u2 * u, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2, x = q.x0 + (q.x1 - q.x0) * h2 + (q.vx * h1 + q.gx * h3) * T, z = q.z0 + (q.z1 - q.z0) * h2 + (q.vz * h1 + q.gz * h3) * T;
    if (dt > 0) { c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.v = hyp(c.vx, c.vz); } c.x = x; c.z = z; c.yaw = q.y0 + q.K.d * doux(u, 0, .94); c.vy = 0; const w = Math.min(1, u / .85), e = 1 - (1 - w) * (1 - w); b.x = lerp(q.b0, q.bx, e); b.z = lerp(q.b1, q.bz, e);
    if (u < 1) return false; this.prep = null; b.x = q.bx; b.z = q.bz; c.vx = q.gx; c.vz = q.gz; c.v = hyp(q.gx, q.gz); this.kick(q.path, q.K); return true;
  }

  kick(path, K) {
    const c = this.P[this.c]; this.touch = this.prep = this.tm = this.porte = null; this.yk = null; const ky = Math.atan2(path.X[4] - path.X[0], path.Z[4] - path.Z[0]), net = !!K; if (!K) K = this.technique(path, ky);
    { const l = this.offLine(); const lb = this.libre(); for (const p of this.P) p.off = !lb && !path.shot && p.team === 0 && p.i !== this.c && p.z < l; }
    this.path = path; this.ft = 0; this.off = { x: 0, y: 0, tx: 0, ty: 0 };
    this.phase = 'fly'; this.pt = 0; this.last = this.c; this.tl = 0; this.lt = path.shot ? 1 : 0;
    this.wasVol = path.volley;
    this.volT = 0; this.play(c, K.st === 0 || K.st === 8 ? 'pass' : 'kick', K.st, K.kf); c.hb = path.Y[0]; c.gz = TK[K.st].v; c.wind = 0; c.kx = path.X[0]; c.kz = path.Z[0]; c.kd = K.st === 8 && net ? K.ys : ky;
    if (net) c.ky = c.yaw + (K.st === 8 || K.st === 10 || K.st === 7 ? 0 : (K.kf ? -1 : 1) * (K.st === 4 ? -.2 : .3)); else { c.ky = ky; if (!this.L.tac) c.yaw = ky; c.vx = Math.sin(ky) * c.gz; c.vz = Math.cos(ky) * c.gz; } // la jambe entraîne le corps
    if (path.main) { this.play(c, 'touche', 0); c.ky = c.yaw; c.vx = c.vz = c.gz = 0; c.kx = undefined; }
    if (!path.shot) { this.S.passes++; if (path.high) this.S.lobs++; }
    else { this.S.curve = Math.abs(path.curve); this.S.dist = hyp(path.X[0], path.Z[0]); this.S.high = path.high; this.S.volley = path.volley; this.S.tete = K.st === 7 ? path.Y[0] > 1.4 ? 2 : 1 : 0; this.S.ret = K.st === 10; this.S.bend = 0; }
    for (const p of this.P) {
      p.tx = null; p.nut = false; p.near = 9; p.nearY = 0; p.nearSet = p.grazed = p.over = false;
      p.react = this.L.react * (p.type === 'w' ? 1.6 : 1) + (this.L.tac && !path.shot ? .16 : 0); p.react += p.jl = path.shot ? 0 : (path.plane || 0) * .9; // ballon levé : il doit d'abord juger où il retombe
      if (p.team === 0 && p.auto && p.i !== this.c) { p.run = [p.auto]; p.ri = 0; p.auto = null; }
    }
    const k = this.P[this.k]; k.commit = k.done = k.ghost = false; k.y = 0; k.lob = path.shot && path.high && this.L.tac && k.z > 3 ? lerp(k.fast * .6, 1.8 + 3.6 * hz(Math.floor(path.len * 13 + Math.abs(path.ex) * 7), 41) + 1.2 * this.L.hot, 1 - doux(hyp(path.X[0] - k.x, path.Z[0] - k.z), 10, 18)) : 0; // il a parfois le temps de revenir claquer le ballon
     k.err = Math.sin(path.ex * 91.7 + path.ey * 57.3 + path.len * 33.1) * k.slip * (path.flot ? 2.4 : 1); // petite erreur de lecture, la même pour un même tir
    // penalty : personne ne lit une frappe à onze mètres. Il parie sur un côté (parfois il reste debout) ; les meilleurs se trompent moins souvent.
    k.pari = null; if (this.L.kind === 'pen' && path.shot) { const u = Math.abs(Math.sin(this.t * 97.3 + path.ex * 41.9 + path.len * 13.7 + (this.L.k.dive || 0) * 7.1 + k.x * 53.3 + k.at * 31.1 + path.ey * 17.9)) * 4375.85 % 1, h = clamp((this.L.k.dive || 13) - 13, 0, 1), c0 = Math.abs(path.ex) < 1.1, s0 = Math.sign(path.ex) || 1; k.pari = c0 ? (u < .24 + h * .14 ? 0 : u < .62 ? 1 : -1) : u < .38 + h * .16 ? s0 : u > .9 ? 0 : -s0; }
    k.late = path.shot && this.L.tac && this.L.kind !== 'pen' && !this.L.so ? this.retard(path) : 0;
    k.guess = null; if (!this.L.tac) k.down = 0; else if (k.down > 0 && k.anim === 'dive') { this.play(k, 'up', k.d); k.down = Math.min(k.down, .5); }
    // de loin, le gardien a le temps de lire la frappe
    k.far = 1 + clamp((hyp(path.X[0], path.Z[0]) - 13) * .055, 0, .75);
    this.recv = path.shot ? -1 : this.findReceiver(path); this.pr = this.L.tac && this.recv >= 0 ? this.prise(path, this.recv) : null;
    { const q = this.P[this.last]; if (this.L.tac && !path.shot && !path.main && this.recv >= 0 && this.recv !== this.last && q && q.sl && q.sl.l > 1 && path.ez < path.Z[0] + 3 && path.Z[0] < 48) { // une-deux : il part dans le dos de celui qui le marquait, du côté opposé à sa passe
      const s = path.ex > path.X[0] ? -1 : 1; let m = 9, o = null; for (const e of this.P) if (e.team && e.role === 'f' && e.z < q.z + 1) { const d = hyp(e.x - q.x, e.z - q.z); if (d < m) { m = d; o = e; } } const w = o && Math.abs(o.x - q.x) > .5 ? (o.x > q.x ? -1 : 1) : s;
      q.ak = 5; q.a0 = this.t; q.ae = this.t + 1.9; q.an = this.hist.length; q.ux = clamp(q.x + w * 2.6, -20, 20); q.uz = q.z - 9; } }
    this.ev('kick', { shot: path.shot, high: path.high, volley: path.volley, len: path.len, st: K.st, P: path });
  }

  // Ligne de hors-jeu : avant-dernier adversaire (gardien compris) ou ballon, le plus proche du but.
  offLine(bz = this.b.z) { let a = 1e9, b = 1e9; for (const p of this.P) if (p.team === 1) { if (p.z < a) { b = a; a = p.z; } else if (p.z < b) b = p.z; } return Math.min(b, bz, LZ / 2) - .3; } // pas de hors-jeu dans son propre camp

  // Coéquipier le mieux placé pour aller au bout du trait.
  findReceiver(path) {
    let best = -1, bc = 1e9;
    for (const p of this.P) {
      if (p.team !== 0) continue;
      const self = p.i === this.c;
      let d = hyp(p.x - path.ex, p.z - path.ez);
      if (p.run) d = Math.max(0, d - 1.5);
      let cost = d / 7.6 + (self ? .55 : 0);
      if (self && path.len > 14) cost += 3;
      if (cost < bc) { bc = cost; best = p.i; }
    }
    return best;
  }

  fail(why, i) { if (this.phase === 'fail' || this.phase === 'goal') return; this.prep = this.tm = this.porte = this.cash = this.suite = this.leurre = null; this.phase = 'fail'; this.pt = 0; this.why = why; this.win = why === 'interception' || why === 'tacle' || why === 'perdu' ? i : -1; { const g = this.L.tac && this.win >= 0 && this.P.find(p => p.g); if (g && (why === 'tacle' ? this.c === g.i : this.last === g.i && this.b.z > LZ - 26)) this.contre = { i, e: 0, t: 0 }; } this.ev('fail', { why, i }); if (this.win >= 0 && this.rec > 0 && !this.contre) this.presse(); }
  // Notre gardien a perdu le ballon (on le lui prend, ou sa relance est coupée devant sa cage) : celui qui l'a file au but et marque dans la cage vide. Règle de l'utilisateur, rien ne s'y joue. e : 0 il court, 1 il arme, 2 le ballon roule, 3 but.
  butContre(dt) {
    const C = this.contre, w = this.P[C.i], b = this.b, v = this.bv, g = this.P.find(p => p.g); C.t += dt;
    if (C.e < 1) {
      if (this.pt < .32) { this.freine(w, dt); this.ballFree(dt); } else {
        if (w.anim !== 'move') this.play(w, 'move'); const tx = clamp(w.x * .3, -2, 2); this.court(w, tx, LZ - 1.2, 7.2, dt); const q = Math.min(1, dt * 9), a = .7 + w.v * .05; b.x = lerp(b.x, w.x + Math.sin(w.yaw) * a, q); b.z = lerp(b.z, w.z + Math.cos(w.yaw) * a, q); b.y = lerp(b.y, BR, q); v.x = v.y = v.z = 0;
        const d = LZ - b.z, libre = s => { let m = 9; const X = s * 2.3; for (const p of this.P) if (p.team === 0 && p.z > b.z + .3) { const u = (p.z - b.z) / Math.max(.5, d); m = Math.min(m, Math.abs(p.x - lerp(b.x, X, clamp(u, 0, 1)))); } return m; };
        if (this.pt > .75 && Math.abs(wrap(Math.atan2(tx - w.x, LZ - w.z) - w.yaw)) < .5 && (d < 8.5 || this.pt > 2.1)) { // il choisit le côté dégagé et arme : le pied rencontrera le ballon à l'endroit prévu
          const s = libre(1) > libre(-1) ? 1 : -1, k = TK[2], f = w.lf ? 1 : 0, r = f ? -1 : 1, vx = clamp(w.v, 2.4, 5.5); C.ex = s * 2.3; const bx = b.x + Math.sin(w.yaw) * vx * .2, bz = Math.min(LZ - 1, b.z + Math.cos(w.yaw) * vx * .2), ky = Math.atan2(C.ex - bx, LZ - bz), ys = ky - r * k.o, sy = Math.sin(ys), cy = Math.cos(ys);
          C.e = 1; C.t = 0; C.b0 = b.x; C.b1 = b.z; C.bx = bx; C.bz = bz; C.x0 = w.x; C.z0 = w.z; C.x1 = bx - sy * k.z + cy * k.x * r; C.z1 = bz - cy * k.z - sy * k.x * r; C.y0 = w.yaw; C.d = wrap(ys - w.yaw); C.T = clamp(hyp(C.x1 - w.x, C.z1 - w.z) / 5, .2, .42); C.v = w.v; this.play(w, 'kick', 2, f); w.at = -C.T; w.wind = 0; w.hb = BR; w.kx = bx; w.kz = bz; w.kd = ky; }
      }
    } else if (C.e < 2) {
      const u = Math.min(1, C.t / C.T), x = lerp(C.x0, C.x1, u), z = lerp(C.z0, C.z1, u); if (dt > 0) { w.vx = (x - w.x) / dt; w.vz = (z - w.z) / dt; w.v = hyp(w.vx, w.vz); } w.x = x; w.z = z; w.yaw = C.y0 + C.d * doux(u, 0, .94); w.vy = 0; const e = 1 - (1 - u) * (1 - u); b.x = lerp(C.b0, C.bx, e); b.z = lerp(C.b1, C.bz, e);
      if (u >= 1) { const l = hyp(C.ex - b.x, LZ - b.z), T = clamp(l / 21, .2, 1.3); C.e = 2; C.t = 0; v.x = (C.ex - b.x) / T; v.z = (LZ + .2 - b.z) / T; v.y = (.55 - b.y) / T + GRAV * T / 2; this.ev('throw', {}); }
    } else { // le ballon vole, puis notre filet le retient : la cage est la même, tournée d'un demi-tour
      if (C.e < 3) { v.y -= GRAV * dt; b.x += v.x * dt; b.z += v.z * dt; b.y = Math.max(BR, b.y + v.y * dt); if (b.z > LZ + BR) { C.e = 3; C.t = 0; this.net = false; this.ev('contre', { i: C.i }); } }
      else { b.x = -b.x; b.z = LZ - b.z; v.x = -v.x; v.z = -v.z; this.ballFree(dt); this.filet(dt); b.x = -b.x; b.z = LZ - b.z; v.x = -v.x; v.z = -v.z; }
      if (w.anim === 'kick' && w.at < .34) this.freine(w, dt); else { const s = Math.sign(w.x) || 1; if (w.anim === 'move') { if (this.court(w, w.fx, w.fz, 6.4, dt) || hyp(w.fx - w.x, w.fz - w.z) < .7) this.play(w, 'cheer'); } else if (w.anim === 'kick') { this.play(w, 'move'); w.fx = clamp(w.x + s * 5, -12, 12); w.fz = Math.min(LZ - 3, w.z + 1.5); } else { this.freine(w, dt); this.face(w, -s * .4, dt, 5); } }
    }
    const but = C.e > 2; let n = 0; for (const p of this.P) { // les autres : les nôtres reviennent trop tard, les leurs suivent puis fêtent
      if (p.role === 'k' || p === w) continue; p.y = Math.max(0, p.y - dt * 2); if (p.anim === 'fall' || (p.anim === 'slide' || p.anim === 'dive') && p.at < .8) { this.freine(p, dt); continue; }
      if (this.pt < .25 + (p.i % 5) * .07) { this.freine(p, dt); continue; }
      if (but && p.team === 0) { this.freine(p, dt); if (C.t > .15 + (p.i % 4) * .12 && p.anim !== 'sad') this.play(p, 'sad', p.i % 2); continue; }
      if (but && p.z > 52 && n < 3) { const a = 2.2 + n++ * 1.1; if (p.anim !== 'cheer' && !this.court(p, w.x + Math.sin(a) * 1.3, w.z + Math.cos(a) * 1.3 - 1, 6.2, dt)) { if (p.anim !== 'move') this.play(p, 'move'); if (hyp(p.x - w.x, p.z - w.z) < 2) this.play(p, 'cheer'); } else { this.freine(p, dt); this.face(p, Math.atan2(w.x - p.x, w.z - p.z), dt, 5); } continue; }
      if (p.anim !== 'move') this.play(p, 'move'); if (p === g) { this.court(p, clamp(b.x * .4, -2, 2), LZ - .8, 6, dt); continue; }
      let ex = 0; for (const q of this.P) if (q !== p && q.role === 'f') { const x = p.x - q.x, d = hyp(x, p.z - q.z); if (d < 3.4) ex += (Math.abs(x) > .3 ? Math.sign(x) : p.i & 1 ? 1 : -1) * (3.4 - d) * 3; }
      const s = Math.sign(p.x - w.x) || 1, pr = hyp(p.x - w.x, p.z - w.z) < 26; // les nôtres courent après lui, ou se jettent vers les poteaux s'ils sont devant ; les leurs l'accompagnent, chacun à sa hauteur
      if (p.team === 0 && pr) this.court(p, p.z > w.z + 1 ? s * (4.2 + p.i % 3 * 1.4) + ex : w.x + s * (1.6 + p.i % 4 * 1.2) + ex, p.z > w.z + 1 ? LZ - 3 - p.i % 4 * 2.2 : w.z - 1.5 - p.i % 3, 6.3, dt); else this.court(p, clamp(p.x * .9 + ex, -26, 26), Math.min(LZ - 9 - p.i % 5 * 3.2, Math.max(p.z, p.z + 9)), p.team ? 5.4 : 5.8, dt);
    }
  }
  // Un défenseur pressé dégage dehors : derrière sa ligne (corner) ou sur le côté (touche). Toujours loin de sa cage.
  dehorsDe(b, a, p) {
    if (!this.L.tac || this.ouv) return false; const u = Math.abs(Math.sin(a.len * 63.7 + p.i * 29.3 + b.x * 7.7) * 977.3) % 1, s = Math.sign(b.x) || 1, X = Math.abs(b.x);
    if (b.z < 13 && X > 2.5 && u < .34) { const t = .55 + b.z * .035; this.loose(s * Math.max(2.5, (7.5 - X) / t + 2.5), 3.4, -(b.z + 1.2) / t); return true; }
    if (X > 16 && b.z < 38 && u < .6) { const t = .6 + (FX - X) * .03; this.loose(s * (FX + 1.5 - X) / t, 3, 1.5); return true; } return false;
  }
  // Contre-pressing : ballon perdu, le plus proche des nôtres revient tout de suite dessus. Une fois sur trois environ, il le reprend et l'action continue. Le jeu seul le demande (rec) : le solveur ne compte jamais dessus.
  presse() {
    const w = this.P[this.win], b = this.b; this.pr2 = -1; if (!w || w.role === 'k' || b.z > 60) return; const u = Math.sin(b.x * 37.1 + b.z * 91.7 + this.t * 11.3) * 9731.7; if (u - Math.floor(u) > .42) return;
    let m = null, d = 8; for (const p of this.P) if (p.team === 0 && !p.g && p.anim !== 'fall') { const e = hyp(p.x - w.x, p.z - w.z) + (p.i === this.last ? 1 : 0); if (e < d) { d = e; m = p; } } if (m) this.pr2 = m.i;
  }
  reprend(p, dt) {
    const w = this.P[this.win], b = this.b, d = hyp(p.x - b.x, p.z - b.z); if (this.pt > 1.25) { this.pr2 = -1; return false; } this.court(p, b.x + w.vx * .15, b.z + w.vz * .15, 7.6, dt);
    if (this.pt > .42 && d < 1.15) { this.play(p, 'pique', 0, p.lf); this.play(w, 'heurt'); w.stun = 1.3; this.rec--; this.pr2 = -1; this.why = null; this.win = -1; this.tl = 0; for (const q of this.P) q.off = false; const l = d || 1; this.loose((p.x - b.x) / l * 2.4 + p.vx * .25, 1.2, (p.z - b.z) / l * 2.4 + p.vz * .25); this.S.rebound = false; this.S.recup = (this.S.recup || 0) + 1; this.ev('recup', { i: p.i }); return true; } return true;
  }

  receive(p) {
    if (p.off) { p.off = false; return this.fail('horsjeu', p.i); }
    const b = this.b, vol = !!(this.path && this.path.high && b.y > .75 && this.phase === 'fly');
    const hb = b.y, cote = (b.x - p.x) * -Math.cos(p.yaw) + (b.z - p.z) * Math.sin(p.yaw) >= 0 ? 0 : 1; this.finCpa(); this.ouv = null; // il contrôle du pied le plus proche, de la cuisse ou de la poitrine
    this.c = p.i; this.phase = 'aim'; this.lt = 0; this.pt = 0; this.ct = 0; this.cap = Math.atan2(-b.x, -b.z); p.run = null; this.hist.push(p.i); if (p.anim === 'ctrl' && p.at < .05 && hb <= .55) p.at = 0; else this.play(p, 'ctrl', hb > 1.05 ? 2 : hb > .55 ? 1 : 0, cote); p.dr = 0;
    for (const q of this.P) { q.tx = null; q.hold = false; if (q.team === 0 && q.run && q.ri >= q.run.length) q.run = null; }
    const d = hyp(b.x, b.z) || 1;
    this.setAim(-b.x / d, -b.z / d);
    if (vol) { this.volT = 1; this.volY = this.L.tac ? clamp(b.y, 1.1, 2.2) : Math.min(b.y, 1.5); b.y = this.volY; }
    else { if (!this.L.tac) b.y = BR; this.volT = 0; } // en match, le ballon descend au pied au lieu d'y sauter
    this.path = null; this.touch = null; const q0 = this.cash; this.cash = null; this.suite = q0 && !vol ? q0 : null; if (q0 && !vol) { const P = q0.path, ky = Math.atan2(P.X[4] - P.X[0], P.Z[4] - P.Z[0]), yb = Math.atan2(b.x - p.x, b.z - p.z); this.pr = q0.cond ? null : { k: 1, i: p.i, s: wrap(ky - yb) < 0 ? 1 : -1, a: ky, l: .9, y1: ky, T: .34, yb, m: -1 }; }
    const pr = this.pr; this.pr = null; this.tm = this.porte = null; this.yk = null; if (this.L.tac && pr && pr.i === p.i && !vol) { this.controle(p, pr); this.prk = pr.k; }
    else if (this.L.cover && !vol && !this.suite) { // contrôle orienté : vers le but, en s'écartant de l'adversaire le plus proche
      let m = null, md = 4.5; for (const q of this.P) if (q.team === 1 && q.role === 'f') { const e = hyp(q.x - b.x, q.z - b.z); if (e < md) { md = e; m = q; } }
      let ux = -b.x / d * .5, uz = -b.z / d * .5; if (m) { ux += (b.x - m.x) / (md || 1); uz += (b.z - m.z) / (md || 1); } ux += p.vx * .22; uz += p.vz * .22; const l = hyp(ux, uz) || 1; this.touch = { x: ux / l, z: uz / l, t: .3 };
    }
    this.ev('recv', { i: p.i, vol, T: this.tm ? this.tm.T : 0, k: this.tm ? this.tm.k : -1 });
  }

  // Appelé en temps réel : une volée se joue avant que le ballon ne touche le sol.
  volley(dtReal, span) {
    if (this.phase !== 'aim' || this.volT <= 0 || this.prep) return;
    this.volT -= dtReal / (span || 2.6);
    if (this.volT <= 0) { this.volT = 0; this.b.y = BR; this.ev('bounce', { v: 2 }); }
    else this.b.y = BR + (this.volY - BR) * (1 - Math.pow(1 - this.volT, 2.4));
  }
  canVolley() { return this.volT > 0 && this.b.y > .5; }

  step(dt) {
    while (dt > 1e-6) { const h = Math.min(dt, 1 / 60); this.sub(h); dt -= h; }
  }

  sub(dt) {
    const w = this.autres(), dv = dt * w, C = this.prep ? this.c : -1; this.t += dv; this.pt += dv; LH = this.L.hl;
    for (const p of this.P) { p.at += (p.i === C ? dt : dv) * (p.ar || 1); if (p.dm > 0) p.dm = Math.max(0, p.dm - dv * 4.5); if (p.stun > 0) p.stun -= dt; if (p.down > 0) { p.down -= dt; if (p.role === 'k' && p.down < .62 && p.anim === 'dive' && (this.phase === 'loose' || this.phase === 'aim' || this.phase === 'fly' && !p.commit)) { this.play(p, 'up', p.d); p.y = 0; } } }
    const f = this[this.phase + 'Step'];
    if (f) f.call(this, dt, dv); if (this.L.tac) this.coude(dv);
    for (const p of this.P) p.ph += p.v * (p.i === C ? dt : dv) / stride(p.v);
  }

  // Coude à coude : deux corps ne se traversent pas. Le porteur du ballon garde sa place.
  coude(dt) {
    const P = this.P, n = P.length, g = Math.min(.5, dt * 8); for (let i = 1; i < n; i++) { const p = P[i]; if (p.role === 'k' || p.anim === 'slide' || p.anim === 'fall' || p.fo) continue; for (let j = 0; j < i; j++) { const q = P[j], dx = p.x - q.x; if (dx > .75 || dx < -.75 || q.role === 'k') continue; const dz = p.z - q.z, e = dx * dx + dz * dz; if (e > .56 || q.anim === 'slide' || q.anim === 'fall') continue; const d = Math.max(.05, Math.sqrt(e)), k = Math.min((.75 - d) * g, (d < .5 ? 3.4 : 2) * dt) / d, a = this.phase === 'aim' && i === this.c ? 0 : this.phase === 'aim' && j === this.c ? 1 : .5, sx = d > .05 ? dx : .05; p.x += sx * k * a; p.z += dz * k * a; q.x -= sx * k * (1 - a); q.z -= dz * k * (1 - a); } }
  }

  // Entre deux occasions : l'équipe fait tourner le ballon au milieu, les deux blocs coulissent. Du décor : rien ne se décide ici.
  vie(dt) {
    const b = this.b; let v = this.vi; dt = Math.min(dt, .034); LH = 0;
    if (!v) {
      v = this.vi = { t: .7, to: -1, n: 0, de: -1 }; this.phase = 'vie'; this.path = null; this.held = false; this.t = 0; b.x = this.P[this.c].x > 0 ? 5 : -5; b.z = 33; b.y = BR; this.brief(b.x, b.z);
      for (const p of this.P) { p.run = null; p.hold = p.commit = p.fm = false; p.wind = p.down = p.y = p.v = p.vx = p.vz = 0; p.stun = 0; this.play(p, 'move'); p.at = 9; if (p.sl) { const s = p.team ? placeDef(p.sl.l, p.sl.u, b.x, b.z) : placeAtt(p.sl.l, p.sl.u, b.x, b.z, this.on); p.x = s.x; p.z = s.z; } }
      let m = 1e9; for (const p of this.P) if (p.team === 0 && p.sl && p.sl.l === 2) { const d = hyp(p.x - b.x, p.z - b.z); if (d < m) { m = d; this.c = p.i; } } const c = this.P[this.c]; c.x = b.x; c.z = b.z + .7; this.placeKeeper(1); for (const p of this.P) p.yaw = Math.atan2(b.x - p.x, b.z - p.z);
    }
    this.t += dt; const c = this.P[this.c];
    if (v.to >= 0 && v.w > 0) { v.w -= dt; const k = Math.min(1, dt * 9); b.x = lerp(b.x, c.kx, k); b.z = lerp(b.z, c.kz, k); }
    else if (v.to >= 0) { const q = this.P[v.to], dx = q.x - b.x, dz = q.z - b.z, d = hyp(dx, dz), s = Math.min(d, (8 + d * .5) * dt); b.x += dx / (d || 1) * s; b.z += dz / (d || 1) * s; if (d < .8) { this.c = v.to; v.to = -1; this.play(q, 'ctrl'); } }
    else {
      const k = Math.min(1, dt * 9); b.x = lerp(b.x, c.x + Math.sin(c.yaw) * .7, k); b.z = lerp(b.z, c.z + Math.cos(c.yaw) * .7, k);
      if ((v.t -= dt) <= 0) { let best = null, m = 1e9; v.n++; for (const p of this.P) if (p.team === 0 && p.sl && p.sl.l < 3 && p !== c) { const d = hyp(p.x - c.x, p.z - c.z), h = Math.abs(Math.sin(p.i * 7.3 + v.n * 3.1)) * 9 + (p.i === v.de ? 8 : 0) + Math.abs(d - 11); if (d > 5 && h < m) { m = h; best = p; } } if (best) { v.de = c.i; v.to = best.i; v.t = .8 + (v.n * .37 % 1) * .9; v.w = .2; this.play(c, 'pass', 0, 0); c.at = -.2; c.kd = Math.atan2(best.x - c.x, best.z - c.z); c.kx = c.x + Math.sin(c.kd) * .42 - Math.cos(c.kd) * .17; c.kz = c.z + Math.cos(c.kd) * .42 + Math.sin(c.kd) * .17; c.hb = BR; } else v.t = .5; }
    }
    this.brief(b.x, clamp(b.z, 28, 35)); // le bloc ne recule pas sans fin
    for (const p of this.P) {
      p.at += dt; if (p.role === 'k') this.placeKeeper(dt);
      else if (p.i === v.to) { this.move(p, p.x + (b.x - p.x) * .1, p.z + (b.z - p.z) * .1, 2, dt); this.faceBall(p, dt); }
      else if (p.i === this.c) { this.move(p, p.x * .9, clamp(p.z - 3, 29, 38), v.to < 0 ? 2.3 : 1.4, dt); if (v.to < 0) this.face(p, Math.atan2(-p.x * .4, -12), dt, 7, 5); else { const q = this.P[v.to]; this.face(p, Math.atan2(q.x - p.x, q.z - p.z), dt, 9, 7); } }
      else if (!p.sl) this.move(p, p.x, p.z, 0, dt); else if (p.team) this.block(p, dt); else this.support(p, dt);
      p.ph += p.v * dt / stride(p.v);
    }
  }

  // Lecture du jeu, une fois par pas : où sera le ballon, hauteur des lignes, qui sort sur le porteur.
  brief(bx, bz) {
    if (this.main()) bx *= .58; this.rx = bx; this.rz = bz; this.lz = lineOf(bz); this.on = this.offLine(bz) + .8; let best = 1e9; this.press = -1;
    for (const p of this.P) if (p.team === 1 && p.sl && (p.sl.l < 3 || bz > 42) && !(p.stun > 0) && p.z < bz + 1.5) { const d = hyp(p.x - bx, p.z - bz) + (p.sl.l === 1 && bz > 19 ? 2 : 0); if (d < best) { best = d; this.press = p.i; } }
    // chaque avant est pris par un seul défenseur, le plus proche de sa zone ; l'autre central reste en couverture
    for (const p of this.P) p.mk = -1;
    for (const q of this.P) if (q.team === 0 && q.sl && q.sl.l === 3 && q.i !== this.c) {
      let m = null, e = 4.5; for (const p of this.P) if (p.team === 1 && p.sl && p.sl.l === 1 && p.i !== this.press && p.mk < 0 && q.z < this.lz + 7) { const w = Math.abs(q.x - placeDef(1, p.sl.u, bx, bz).x); if (w < e) { e = w; m = p; } }
      if (m) m.mk = q.i;
    }
  }
  // Défense en bloc : un joueur sort sur le porteur, la ligne de quatre reste alignée et prend les attaquants de sa zone, les milieux ferment l'axe.
  // Personne ne réagit à la même image : chacun voit partir le ballon un peu plus tôt ou un peu plus tard.
  lit(p, dt) { if (p.px === undefined) { p.px = this.rx; p.pz = this.rz; return; } const k = Math.min(1, dt / ((p.team ? this.L.react * .55 : .09) + .15 * hz(p.i, 2))); p.px += (this.rx - p.px) * k; p.pz += (this.rz - p.pz) * k; }
  // Face à un joueur qui conduit : il vient vite, freine à deux mètres, recule de trois quarts en fermant l'axe, puis se jette quand il a assez attendu ou quand le ballon s'éloigne du pied. Il voit chaque changement de direction avec un temps de retard.
  duel(p, dt) {
    this.lit(p, dt); const o = this.porte, c = this.P[this.c], b = this.b, L = this.L, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), d = hyp(p.x - b.x, p.z - b.z), av = (p.x - c.x) * sy + (p.z - c.z) * cy;
    if (av < .1 && d > .7) p.rt = .75 - .4 * L.hot; else if (p.rt > 0) p.rt -= dt; if (p.rt > 0 && d < 6) { const w = ((p.x - c.x) * cy - (p.z - c.z) * sy > 0 ? .75 : -.75); this.move(p, b.x + c.vx * .3 + cy * w, b.z + c.vz * .3 - sy * w, L.dsp * lerp(.97, .9, 1 - doux(d, 1.2, 3)), dt, 0); return this.regard(p, dt); } // dépassé : il court après, revient à sa hauteur, épaule contre épaule, et ne tacle qu'ensuite (rt)
    if (d < 2.4) o.dt = (o.dt || 0) + dt; const g = hyp(p.px, p.pz) || 1, jet = (o.dt || 0) > 1.15 + .4 * this.pk.ap - L.hot * .6 - .3 * doux(o.path.pw, .4, .9) || d < 1.2, m = jet ? .1 : 1.7, e = 1 + .5 * L.hot;
    const x = lerp(p.px, b.x, .12) - p.px / g * m, z = lerp(p.pz, b.z, .12) - p.pz / g * m, sp = jet ? L.dsp * .74 : lerp(2.6 * e, L.dsp, doux(d, 2, 4.4)); this.va(p, x, z, sp, dt, jet ? 12 : 9.5); this.faceBall(p, dt);
  }
  block(p, dt) {
    this.lit(p, dt); const L = this.L, pr = p.i === this.press, bx = pr ? this.rx : p.px, bz = pr ? this.rz : p.pz, fly = this.phase !== 'aim'; let x, z, sp;
    if (p.i === this.press && this.porte) return this.duel(p, dt);
    if (p.i === this.press) { // il temporise, puis vient au contact si on garde le ballon (leçon de dribble : il attend à L.loin mètres)
      const d = hyp(bx, bz) || 1, m = fly ? 1.8 : L.loin || Math.max(.7, 2.5 - this.pt * L.hot), c0 = this.P[this.c]; x = bx - bx / d * m; z = bz - bz / d * m; sp = fly ? L.dsp : L.run * (this.hist.length > 1 && c0.v > 1.5 && this.pt < 2 ? .82 : 1 + clamp(this.pt - 2.2, 0, 1.6) * .5); // celui qui garde trop longtemps le ballon finit par être rattrapé
      // il court avec le ballon : on vient au contact
      if (!fly && c0.anim === 'ecran' && this.pt < 2.2) { this.va(p, c0.x - bx / d * .95, c0.z - bz / d * .95, sp, dt, 14); return this.face(p, Math.atan2(c0.x - p.x, c0.z - p.z), dt, 8); } // l'autre fait écran : il reste collé dans son dos, puis cherche à passer devant
      const c = p.x >= x ? 1 : -1; x += c * (p.z > bz - .9 ? 1.7 : fly ? .3 : .55); // il ferme un côté et laisse l'autre ; venu de derrière, il contourne le porteur
    } else {
      const s = placeDef(p.sl.l, p.sl.u, bx, bz, p.late); x = s.x; z = s.z;
      if (p.mk >= 0) { const m = this.P[p.mk], mx = m.x + m.vx * .3, mz = m.z + m.vz * .3, g = 1.1 + clamp((hyp(m.x - bx, m.z - bz) - 7) * .11, 0, 1.3); x = lerp(x, mx * .93 + bx * .05, .64); if (mz < z + g) z = Math.max(3.2, Math.max(mz - g, z - 1.6)); } // il suit la course de son attaquant et l'anticipe, sans lui marcher dessus : à portée quand le ballon est loin, plus près quand il approche
      else { const ex = x - bx, ez = z - bz, e = hyp(ex, ez); if (e < 4.6) { const k = 4.6 / (e || 1); x = bx + ex * k; z = Math.min(bz + 1.5, bz + ez * k); } } // un seul va au duel, les autres couvrent
      const far = hyp(x - p.x, z - p.z); sp = far > 5 ? L.dsp * .92 : fly ? L.dsp * .85 : L.run * .9;
      this.va(p, x, z, sp, dt, 10.5); return this.regard(p, dt);
    }
    this.move(p, x, z, sp, dt); if (hyp(p.x - bx, p.z - bz) < 5 && p.z < bz) this.faceBall(p, dt); else this.regard(p, dt); // au duel, il recule en restant face au ballon
  }
  // Appels : chacun choisit une course utile, dure une à deux secondes, puis en choisit une autre. Jamais de hasard : tout vient de la place, du ballon et du nombre de passes.
  // ak : 0 tenir sa place, 1 décrocher vers le ballon, 2 courir dans l'espace libre, 3 se projeter, 4 dédoubler sur l'aile
  appel(p, bx, bz) {
    const l = p.sl.l, u = p.sl.u; if (!l) { p.ae = 1e9; p.ak = 0; return; } const n = this.hist.length + Math.floor(this.t / 1.7), r = (n + (l === 3 ? Math.round(u) + 1 : u > 0 ? 1 : 0)) % 3; p.ae = this.t + 1.25 + (p.i * .37 % .7); p.ak = 0; p.gx = p.gz = 0; p.a0 = this.t;
    if (l === 3) p.ak = u && bx * u < -3 && bz < 26 ? 2 : r === 0 ? 1 : r === 1 ? 2 : u ? 0 : 2; // un décroche, un plonge, un garde la largeur ; le ballon est de l'autre côté : il rentre au second poteau
    else if (l === 2) p.ak = u && bz < 30 && (r === 1 || bx * u < -5) ? 3 : 0;
    else if (Math.abs(u) > 1 && bx * u > 5 && bz < 34) p.ak = 4;
    if (p.ak !== 2 && p.ak !== 3) return;
    const s = placeAtt(l, u, bx, bz, this.on), x0 = s.x, z0 = p.ak === 3 ? Math.max(this.on, bz - 4.5) : this.on; let best = -9; // l'espace le plus libre autour de sa zone
    for (let k = -2; k <= 2; k++) { const x = clamp(x0 + k * 2.4 - (u ? Math.sign(u) * 1.2 : 0), -16, 16); let m = 6; for (const q of this.P) if (q !== p && q.role === 'f') { const d = hyp(q.x - x, (q.z - z0) * .7) * (q.team ? 1 : .8); if (q.i !== p.mm && d < m) m = d; } m -= Math.abs(k) * .25 + Math.abs(x) * .05; if (m > best) { best = m; p.gx = x - x0; } }
  }
  // De temps en temps un avant part trop tôt : il dépasse la ligne d'un ou deux mètres, puis il revient. Lui donner le ballon à ce moment, c'est hors-jeu ; l'attendre, c'est le lancer dans le dos.
  depasse(p) {
    if (!this.L.off || p.sl.l !== 3 || p.i === this.c || p.ak === 1 || this.on < 5.5 || this.libre()) return 0; const w = Math.floor((this.t + p.i * .83) / 2.2), u = Math.sin(w * 12.9898 + p.i * 78.233 + this.hist.length * 3.17 + this.b0 * 1.71) * 43758.5453, h = u - Math.floor(u);
    return h < (this.L.piege ? .3 : .15) ? .5 + (h * 97 % 1) * 1.5 : 0;
  }
  // Attaque : les avants jouent sur la ligne de hors-jeu, les milieux proposent une passe courte ou se projettent, le latéral dédouble.
  support(p, dt) {
    const Q = this.prep; if (Q && Q.r === p.i && p.i !== this.c && this.phase === 'aim') { const a = Q.path, x = a.ex, z = this.libre() ? a.ez : Math.max(a.ez, this.offLine() + .25), e = hyp(x - p.x, z - p.z); if (e > .9) { this.move(p, x, z, clamp(e / Math.max(.2, Q.T - Q.t + a.dur - .15), 1.6, 8.2 * this.pk.vit), dt, p.v > 2.5 ? 0 : 1); if (p.v > 2.5) this.faceMove(p, dt); else this.faceBall(p, dt); return; } }
    if (this.L.fixe && this.hist.length < 2) { this.freine(p, dt); return this.regard(p, dt); } // leçon : chacun attend le ballon à sa place
    this.lit(p, dt); const bx = p.px, bz = p.pz, fly = this.phase !== 'aim', l = p.sl.l, tir = this.path && this.path.shot && this.phase === 'fly'; let x, z, sp;
    if (p.hold) { x = p.x; z = Math.max(p.z, this.on); this.move(p, x, z, 5, dt); return this.regard(p, dt); } // course demandée au doigt : il reste là où on l'a envoyé, sans être hors jeu
    if (this.t >= p.ae || p.an !== this.hist.length && p.ak !== 5) { p.an = this.hist.length; this.appel(p, bx, bz); }
    const s = placeAtt(l, p.sl.u, bx, bz, this.on), k = p.ak; x = s.x; z = s.z; sp = l === 3 ? 6.2 : 5.4;
    if (tir) { if (l === 3) { x = clamp(p.x * .6, -4.6, 4.6); z = 5.6; sp = 7.2; } else if (l === 2) { x = clamp(p.x * .8, -8, 8); z = Math.max(12, bz - 4); sp = 6.4; } } // la frappe est partie : ils suivent
    else if (k === 1) { x = lerp(x, bx, .3); z = lerp(this.on, bz, .42); sp = 5.4; }
    else if (k === 2) { const u = this.t - p.a0; x += p.gx; if (u < .45 && !fly) { x = lerp(p.x, bx, .16); z = Math.max(z, p.z) + 1.6; sp = 3.4; } else { z += Math.max(0, 1.5 - (u - .45) * 1.6); sp = fly ? 7.6 : 7; } } // il fait d'abord mine de décrocher, puis plonge en courbe
    else if (k === 5) { x = p.ux; z = Math.max(this.on, p.uz); sp = 7.2; } // une-deux : il donne et file dans l'espace
    else if (!k && !fly) { x += Math.sin(this.t * .62 + p.i * 2.1) * .9; z += (1 + Math.cos(this.t * .5 + p.i * 1.3)) * .45; } // il ne reste pas planté : quelques pas pour se montrer
    if (!fly && !tir && z < bz - 3 && (k === 5 || k === 2 && this.t - p.a0 > .45 || k === 4 || !k && l === 3 && hz(p.i + this.hist.length, 5) > .5)) { let m = 9; for (const q of this.P) if (q.team && q.role === 'f') { const e = hyp(q.x - p.x, q.z - p.z); if (e < m) m = e; } if (m > 2.4 && hyp(p.x - bx, p.z - bz) < 26 && Math.sin(this.t * 1.5 + p.i * 2.3) > -.1) p.dm = Math.min(1, p.dm + dt * 9); } // libre : il lève le bras et demande le ballon
    else if (k === 3) { x = clamp(x + p.gx, -15, 15); z = Math.max(this.on, bz - 4.5); sp = 6.8; }
    else if (k === 4) { x = clamp(bx + Math.sign(p.sl.u) * 5, -20, 20); z = Math.max(this.on + .5, bz - 3); sp = 7; }
    if (!tir) { const dx = x - bx, dz = z - bz, d = hyp(dx, dz); if (l === 3 && !k) z += 1.4; if (d < 7) { x = bx + (d > .1 ? dx / d : p.sl.u || 1) * 7; if (l < 3 && k < 3) z = bz + Math.max(2.2, dz); } z = Math.max(z, this.on); if (l === 3) { const e = this.depasse(p); if (e) z = Math.max(3.4, Math.min(z, this.on - .8 - e)); } } // jamais dans les pieds du porteur ; sur la ligne, parfois un peu trop loin
    if (hyp(x - p.x, z - p.z) > 7) sp = Math.max(sp, 7);
    if (!tir && (fly || this.pt < 1.2) && this.hist.length + (fly ? 1 : 0) > 1) { // le ballon arrive sur un autre : il lui laisse la place, tout de suite et franchement, au lieu de venir se coller à lui
      const c = fly || p.i === this.c ? null : this.P[this.c], rx = c ? c.x : this.rx, rz = c ? c.z : this.rz, ex = p.x - rx, ez = p.z - rz, e = hyp(ex, ez);
      if (e < 6) { const g = ex || p.sl.u || 1, w = Math.max(this.on, rz + ez / (e || 1) * 7.5); x = rx + (e > .5 ? ex / e : Math.sign(g)) * 7.5; if (Math.abs(x) > 25) x = rx - Math.sign(rx) * 4; z = w; if (hyp(x - rx, z - rz) < 5) x = rx + Math.sign(g) * 6.5; sp = Math.max(sp, 7.6); return this.va(p, x, z, sp, dt, 13), this.regard(p, dt); }
    }
    this.va(p, x, z, sp, dt); this.regard(p, dt);
  }

  mateStep(p, dt) {
    if (this.cpa) return this.arret(p, dt);
    if (p.run) {
      const q = p.run[p.ri];
      if (!q) { p.run = null; return; }
      this.move(p, q.x, q.z, 7.4 * this.pk.vit, dt, p.ri < p.run.length - 1 ? 0 : 1);
      if (hyp(q.x - p.x, q.z - p.z) < (p.ri < p.run.length - 1 ? .9 : .25)) { p.ri++; if (p.ri >= p.run.length) { p.run = null; p.hold = true; } }
      this.faceMove(p, dt);
    } else if (this.L.tac && p.sl) { this.support(p, dt);
    } else if (this.L.cover && p.bg) { // soutien : le bloc suit le ballon
      const z = Math.max(this.b.z + 3, p.hz - (this.b0 - this.b.z) * .9); this.move(p, p.hx + clamp(this.b.x - p.hx, -3, 3) * .5, Math.min(p.z, z), 5.6, dt); this.faceMove(p, dt);
    } else if (this.L.off && this.phase === 'aim') { const l = this.offLine() + .7; this.move(p, p.x, Math.max(p.z, Math.min(l, this.b.z)), 4.6, dt); if (p.v > 2) this.faceMove(p, dt); else this.faceBall(p, dt); } // il revient en jeu
    else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
  }

  // Combien de défenseurs sont plus près de ce point que lui.
  rank(p, x, z) { const d = hyp(p.x - x, p.z - z); let n = 0; for (const q of this.P) if (q !== p && q.team === 1 && q.role === 'f' && q.type !== 'w' && hyp(q.x - x, q.z - z) < d) n++; return n; }
  // Il glisse avec le bloc : harceler le porteur, se placer devant l'attaquant le plus proche, ou tenir sa zone.
  zone(p, dt) {
    const L = this.L, b = this.b, d = hyp(b.x, b.z) || 1; let x, z;
    if (p.type === 'b') { x = p.hx * .6 + b.x * .2; z = Math.min(p.z, Math.max(9, b.z - 3)); }
    else if (p.z < b.z && this.rank(p, b.x, b.z) === 0) { x = b.x - b.x / d * 2.6; z = b.z - b.z / d * 2.6; }
    else {
      let m = null, md = 6.5; for (const q of this.P) if (q.team === 0 && !q.bg && q.i !== this.c) { const e = hyp(q.x - p.hx, q.z - p.hz); if (e < md && this.rank(p, q.x, q.z) === 0) { md = e; m = q; } }
      if (m) { const g = hyp(m.x, m.z) || 1; x = m.x - m.x / g * 1.7 + (b.x - m.x) * .08; z = m.z - m.z / g * 1.7 + (b.z - m.z) * .04; } else { x = p.hx + clamp(b.x - p.hx, -4, 4) * .35; z = Math.min(p.hz, b.z - 3); }
    }
    this.move(p, x, Math.max(3, z), p.type === 'b' ? L.dsp * .85 : L.run, dt); if (p.v > 2.4) this.faceMove(p, dt); else this.faceBall(p, dt);
  }

  defStep(p, dt) {
    const L = this.L, b = this.b;
    if (L.tac && (p.stun > 0 || L.fixe && this.hist.length < 2)) return this.freine(p, dt); // à contre-pied : il se rattrape
    if (L.tac && p.sl) return this.block(p, dt);
    if (p.type === 'p') {
      this.move(p, b.x, b.z, p.psp, dt, 0); this.faceMove(p, dt);
    } else if (p.type === 'm') {
      const m = this.P[p.mark], d = hyp(m.x, m.z) || 1;
      this.move(p, m.x - m.x / d * L.tight, m.z - m.z / d * L.tight, L.dsp * .9, dt);
      if (p.v > 2) this.faceMove(p, dt); else this.faceBall(p, dt);
    } else if (p.type === 'r') {
      const q = p.rk ? p.rb : p.ra;
      this.move(p, q.x, q.z, L.run, dt); this.faceMove(p, dt);
      if (hyp(q.x - p.x, q.z - p.z) < .4) p.rk = 1 - p.rk;
    } else if (L.cover && p.type !== 'w') this.zone(p, dt);
    else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
  }

  // Le porteur : le ballon reste à son pied, et c'est son corps qui décide. Il se tourne à la vitesse d'un joueur, protège le ballon s'il a un défenseur dans le dos, et conduit par petites touches.
  // Où emmener le ballon : le cap le plus libre, vers le but de préférence, mais de côté ou même vers l'arrière s'il est pressé. cl = distance du plus proche adversaire dans cette direction (m). Relu sept fois par seconde.
  espace(c, dt) {
    if ((this.ct -= dt) > 0) return this.cl; this.ct = .14; const g = Math.atan2(-c.x * .8, -Math.max(5, c.z)), zl = this.L.sortie ? 6 : 11.5; let bv = -99, h1 = g;
    for (let j = 0; j < CAPS.length; j++) { const a = Math.abs(CAPS[j]), h = g + CAPS[j], sx = Math.sin(h), sz = Math.cos(h), x1 = c.x + sx * 1.8, z1 = c.z + sz * 1.8, x2 = c.x + sx * 4.4, z2 = c.z + sz * 4.4; let m = 7, n = 7; for (const q of this.P) if (q.team && q.role === 'f' && !(q.stun > .4)) { m = Math.min(m, hyp(q.x + q.vx * .3 - x1, q.z + q.vz * .3 - z1)); n = Math.min(n, hyp(q.x + q.vx * .7 - x2, q.z + q.vz * .7 - z2)); }
      let v = m * (m < 2.6 ? 1.9 : 1.2) + n * .9 - a * 1.2 - Math.max(0, a - 1.3) - Math.abs(wrap(h - this.cap)) * .9 - Math.max(0, Math.abs(x2) - 25.5) * 2 - (z2 < zl ? (zl - z2) * 1.6 : 0); if (v > bv) { bv = v; h1 = h; this.cl = m; } }
    this.ch = h1; return this.cl;
  }
  porteur(dt) {
    const b = this.b, c = this.P[this.c], L = this.L, s = c.lf ? -1 : 1, g = Math.atan2(-b.x, -b.z), tc = this.touch;
    if (this.mort()) { c.vx = c.vz = c.v = 0; return this.face(c, Math.atan2(b.x - c.x, b.z - c.z), dt, 5, 3); }
    if (!L.tac) { // niveaux d'entraînement : placement simple autour du ballon
      const sd = s * .30; this.move(c, b.x - this.aim.x * .55 + this.aim.z * sd, b.z - this.aim.z * .55 - this.aim.x * sd, 6, dt); return this.face(c, Math.atan2(this.aim.x, this.aim.z), dt, 14);
    }
    let near = 9, tout = 12, gene = false; for (const p of this.P) if (p.team === 1 && p.role === 'f') { const d = hyp(p.x - c.x, p.z - c.z); if (d < tout) tout = d; if (p.z < b.z + 1) near = Math.min(near, hyp(p.x - b.x, p.z - b.z)); if (d < 2.1 && (p.x - c.x) * Math.sin(g) + (p.z - c.z) * Math.cos(g) > -.3) gene = true; }
    let y = this.vise ? Math.atan2(this.aim.x, this.aim.z) : g; if (!this.vise && this.yk !== null && (gene || this.pt < 1.1)) y = this.yk; else if (!this.vise && gene && Math.abs(wrap(g - c.yaw)) > 1.2) y = c.yaw; // dos au but, un défenseur collé : il garde le ballon à l'abri
    if (this.volT > 0) { if (Math.abs(wrap(g - c.yaw)) > 1.9) y = c.yaw; } else if (this.hist.length > 1 && this.pt < .22) y = Math.atan2(b.x - c.x, b.z - c.z); // à la réception il regarde d'abord le ballon
    const mene = L.carry > 0 && this.volT <= 0 && this.pt > .12 && this.hist.length > 1; if (this.cap === null) this.cap = c.yaw; const lib = mene ? this.espace(c, dt) : 0; if (mene) { this.cap += clamp(wrap(this.ch - this.cap), -4.5 * dt, 4.5 * dt); if (!this.vise && (!gene || Math.abs(wrap(g - c.yaw)) < 1.2) && this.yk === null) y = this.cap; }
    this.face(c, y, dt, 9, 5.6); if (gene && Math.abs(wrap(g - c.yaw)) > 1.2 && this.volT <= 0) { if (c.anim === 'move' || c.anim === 'ctrl' && c.at > .34) this.play(c, 'ecran'); } else if (c.anim === 'ecran') this.play(c, 'move');
    const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), lim = b.z - (L.sortie ? 5 : 10.5), w = mene && !(gene && c.anim === 'ecran') ? Math.min(c.g ? L.carry : 5.4 * this.pk.vit, clamp(2.7 + (lib - 1.5) * 1.1, 2, 9) * (1 - clamp(this.pt - 2.2, 0, 1.5) * .3)) * (Math.cos(this.cap) < -.3 ? clamp(lim / 2.5, 0, 1) : 1) * clamp((Math.cos(wrap(this.cap - c.yaw)) - .2) * 1.8, 0, 1) : L.carry && !mene && this.volT <= 0 && this.pt > .3 && b.z > (L.sortie ? 9 : 15) ? L.carry * clamp((near - 3) / 2.5, 0, 1) * clamp((Math.cos(wrap(g - c.yaw)) - .5) * 2.5, 0, 1) : 0; // il ne s'approche pas tout seul à moins de onze mètres
    c.dr = (c.dr || 0) + clamp(w - (c.dr || 0), -9 * dt, 6.5 * dt); this.air = clamp((tout - 4) / 5, 0, 1);
    if (c.dr > .35) { // champ libre : il avance, une touche par foulée, le ballon file un peu devant puis il le rattrape
      const f = c.ph - (c.lf ? .9 : .4), q = f - Math.floor(f), z = .44 + (.12 + .13 * c.dr) * Math.pow(4 * q * (1 - q), .85) * (q < .5 ? 1 : .92), k = Math.min(1, dt * 16); this.move(c, c.x + sy * 3, c.z + cy * 3, c.dr, dt, 0);
      b.x = lerp(b.x + c.vx * dt, c.x + sy * z - cy * .16 * s, k); b.z = Math.max(1, lerp(b.z + c.vz * dt, c.z + cy * z + sy * .16 * s, k)); return;
    }
    if (tc && tc.t > 0) { const v = (1.6 + tc.t * 14) * dt; b.x += tc.x * v; b.z = Math.max(2, b.z + tc.z * v); tc.t -= dt; }
    const z = this.volT > 0 ? .42 : .5, x = this.volT > 0 ? .12 : .2; this.move(c, b.x - sy * z + cy * x * s, b.z - cy * z - sy * x * s, 5.5, dt);
  }
  // Coup de pied arrêté : chacun se place et se marque ; à la course du tireur, les attaquants partent.
  arret(p, dt) {
    const q = p.cp, b = this.b; if (!q) { this.move(p, p.x, p.z, 0, dt); return this.faceBall(p, dt); } const go = this.phase === 'fly' || this.prep && this.prep.T - this.prep.t < .3;
    if (p.cm >= 0) { const m = this.P[p.cm], d = hyp(m.x, m.z) || 1, e = p.cd0 || .95; this.va(p, m.x - m.x / d * e + m.vx * .12, m.z - m.z / d * e + m.vz * .12, go ? 6.2 : 2.4, dt, 13); }
    else if (go) this.va(p, q[2], q[3], p.team ? 4.5 : 6.4, dt, 13); else this.va(p, q[0] + Math.sin(this.t * 1.7 + p.i * 2.1) * .7, q[1] + Math.cos(this.t * 1.3 + p.i * 1.4) * .5, 1.9, dt);
    this.regard(p, dt); void b;
  }

  aimStep(dt, dv) {
    const b = this.b, c = this.P[this.c]; if (dv === undefined) dv = dt;
    const main = this.main(); if (this.volT <= 0 && b.y > BR && !main) b.y = Math.max(BR, b.y - dt * 3.4);
    if (this.L.tac) this.brief(b.x, b.z);
    if (main) { if (this.lancer(dt)) return; } else if (this.prep) { if (this.elanStep(dt)) return; } else if (this.leurre) this.leurreStep(dt); else if (this.tm) this.priseStep(dt); else if (this.suite) { const q = this.suite; this.suite = null; this.strike(decale(q.path, b.x - q.path.X[0], b.z - q.path.Z[0], 1)); } else if (this.porte) { if (this.porteStep(dt)) return; } else this.porteur(dt);
    if (dv <= 0) return; dt = dv; const mort = this.mort();
    for (const p of this.P) {
      if (p.i === this.c) continue;
      if (p.role === 'k') { if (p.down <= 0) this.placeKeeper(dt); else if (p.db) { p.x += p.db * dt; p.db *= Math.max(0, 1 - 3.2 * dt); if (Math.abs(p.db) < .1) p.db = 0; } }
      else if (mort) this.arret(p, dt);
      else if (p.team === 0) this.mateStep(p, dt);
      else {
        this.defStep(p, dt);
        if (!main && !(p.stun > 0) && hyp(p.x - b.x, p.z - b.z) < (this.porte ? this.portee(p) : 1.05) && !(this.L.tac ? this.porte ? false : p.i !== this.press || this.pt < (this.hist.length < 2 ? 1.5 : 1.3) : this.L.cover && this.pt < .4)) { // debout, il pique le ballon ; en retard ou lancé, il se jette
          const jet = !this.L.tac || p.v > 3 || p.z > b.z + .3; if (this.rec !== undefined && this.dehorsDe(b, { len: Math.floor(this.t * 7) + 1, shot: 0 }, p)) { this.play(p, 'slide', 0, p.i & 1); p.stun = .8; this.play(c, 'heurt'); this.elan(p, dt); this.porte = this.tm = this.leurre = null; this.tl = 1; for (const q of this.P) q.off = false; return this.ev('block', { i: p.i, t: 1 }); } /* près d'une ligne, son tacle sort souvent le ballon : touche ou corner pour nous */ this.play(p, jet ? 'slide' : 'pique', 0, p.i & 1); this.play(c, jet ? 'fall' : 'heurt'); this.elan(p, dt); this.prep = null;
          // en retard ou par derrière, le tacle peut être une faute (jamais dans la surface en championnat : L.faute = 1 ; 2 = penalty possible)
          const box = b.z < 14.5 && Math.abs(b.x) < 16.5; if (this.L.faute && b.z < 30 && (!box || this.L.faute > 1) && Math.abs(Math.sin(this.t * 91.3 + b.x * 47.7 + b.z * 13.1)) < (jet ? box ? .62 : .5 : .16)) { this.play(c, 'fall'); this.ev('faute', { box }); return this.fail('faute', p.i); }
          return this.fail('tacle', p.i);
        }
      }
    }
  }

  // Meilleur point d'interception d'un défenseur sur la trajectoire.
  intercept(p) {
    const a = this.path;
    for (let i = 0; i < N; i++) {
      const t = a.T[i] - this.ft;
      if (t < 0) continue;
      if (a.Y[i] > 2.15) continue;
      const d = hyp(a.X[i] - p.x, a.Z[i] - p.z) - .7; if (this.L.tac && a.Y[i] > 2.15 - .8 * doux(d, 0, .7)) continue; // loin de sa position, il tend la jambe : un ballon à hauteur de poitrine lui échappe
      if (d <= this.L.dsp * Math.max(0, t - .06)) return { x: a.X[i], z: a.Z[i] };
    }
    return null;
  }

  // Vrai si aucun autre défenseur n'est plus près de ce point.
  closer(p, x, z) { const d = hyp(p.x - x, p.z - z); for (const q of this.P) if (q !== p && q.team === 1 && q.role === 'f' && q.type !== 'w' && hyp(q.x - x, q.z - z) < d) return false; return true; }

  // Il attend le ballon de trois quarts, déjà ouvert vers le but. Avec un défenseur dans le dos, il reste face au ballon et fait écran.
  ouvert(p, dt) {
    if (this.pr && this.pr.i === p.i) return this.face(p, this.pr.w, dt, 9, 6.5);
    const yb = Math.atan2(this.b.x - p.x, this.b.z - p.z), g = Math.atan2(-p.x, -p.z); let k = 1.25; for (const q of this.P) if (q.team === 1 && q.role === 'f') { const d = hyp(q.x - p.x, q.z - p.z); if (d < 2.4 && (q.x - p.x) * Math.sin(g) + (q.z - p.z) * Math.cos(g) > 0) k = Math.min(k, d < 1.6 ? .15 : .6); }
    this.face(p, yb + clamp(wrap(g - yb), -k, k), dt, 9, 6.5);
  }
  // Le pas s'arrête sur ce joueur (contrôle, interception…) : les suivants gardent leur élan au lieu de se figer une image.
  elan(p, dt) { if (this.L.tac) for (const q of this.P) if (q.i > p.i && q.role === 'f') { q.x += q.vx * dt; q.z += q.vz * dt; } }

  flyStep(dt) {
    const a = this.path, b = this.b, px = b.x, pz = b.z, S = this.S;
    this.ft += dt;
    const o = this.off, mr = this.pk.effv * dt;
    o.x += clamp(o.tx - o.x, -mr, mr); o.y += clamp(o.ty - o.y, -mr * .6, mr * .6);
    const q = pathAt(a, this.ft), env = Math.min(1, this.ft / a.dur * 1.6);
    b.x = q.x + o.x * env; b.z = q.z; b.y = Math.max(BR, q.y + o.y * env);
    if (a.ub && this.ft >= a.ub && this.ft - dt < a.ub) this.ev('bounce', { v: 5, x: b.x, z: b.z });
    if (a.shot) S.bend = Math.max(S.bend, Math.abs(o.x));
    this.bv.x = (b.x - px) / dt; this.bv.z = (b.z - pz) / dt;
    const ci = q.i;
    if (this.L.tac) this.brief(a.shot ? b.x : a.ex, a.shot ? Math.max(6, b.z) : a.ez); // sur une passe, tout le monde lit où elle va

    for (const p of this.P) {
      if (p.role === 'k') continue;
      if (p.i === this.last && this.recv !== p.i) {
        if (!this.L.tac) this.move(p, p.x, p.z, 0, dt);
        else if (a.shot || this.ft < .3) { const g = Math.max(0, (p.gz || 2) - this.ft * (a.shot ? 5.5 : 3)), v = p.v || 1; this.move(p, p.x + p.vx / v * 3, p.z + p.vz / v * 3, g, dt, 0); this.face(p, p.ky, dt, 9, 7); } // l'élan continue dans l'axe de sa course
        else this.mateStep(p, dt); // il donne et se redemande
        continue;
      }
      if (p.team === 0) {
        if (p.i === this.recv) {
          if (this.pr && this.pr.k === 7 && !this.cash && this.arrivee().t - this.ft < .5) this.remise(p); if (this.cash && this.cash.K) { if (this.cashStep(p, dt)) return; if (this.cash) continue; }
          const tx = a.ex + o.x, tz = a.ez;
          if (this.L.tac && this.pr && this.pr.i === p.i) { const l = a.dur - this.ft, e = hyp(tx - p.x, tz - p.z), cs = this.pr.k === 0; this.move(p, tx, tz, clamp(e / Math.max(.12, l - (cs ? 0 : .22)), cs ? 3 : 1.6, 8.4 * this.pk.vit), dt, cs ? 0 : 1); } // il règle sa course pour arriver avec le ballon
          else this.move(p, tx, tz, (this.L.cover ? 8.4 : 7.8) * this.pk.vit, dt); if (this.L.tac && (p.v < 2.5 || a.dur - this.ft < .4 && hyp(tx - p.x, tz - p.z) < 1.5)) this.ouvert(p, dt); else if (p.v > 2.5) this.faceMove(p, dt); else this.faceBall(p, dt);
          const d = hyp(p.x - b.x, p.z - b.z), left = a.dur - this.ft; if (this.L.tac && left < .22 && d < 3 && p.anim !== 'ctrl' && !a.high) { this.play(p, 'ctrl', 0, (b.x - p.x) * -Math.cos(p.yaw) + (b.z - p.z) * Math.sin(p.yaw) >= 0 ? 0 : 1); p.at = -left; } // le pied s'avance avant que le ballon arrive
          if (d < (this.L.cover ? 1.3 : 1) && b.y < (this.L.tac && a.high ? 2.3 : 1.75) && this.ft > a.dur * .4 && ((ci > N * .9) || hyp(p.x - tx, p.z - tz) > hyp(p.x - b.x, p.z - b.z) + 1.5 || this.ft > a.dur * .97)) { this.elan(p, dt); return this.receive(p); }
        } else this.mateStep(p, dt);
        continue;
      }
      // défenseurs
      if (this.ouv || this.cpa && p.react > 0) { this.cpa ? this.arret(p, dt) : this.block(p, dt); p.react -= dt; continue; } // première passe de l'action : elle arrive toujours
      p.react -= dt;
      const d = hyp(p.x - b.x, p.z - b.z);
      if (b.y < 2.25 || p.nearSet) { if (d < p.near) { p.near = d; p.nearY = b.y; p.nearSet = true; } }
      else if (d < 1.1 && !p.over) { p.over = true; S.sombrero++; this.ev('sombrero', { i: p.i }); }
      if (p.type === 'w' && p.w0 && this.L.tac && !a.shot && p.react < 0) { p.type = 't'; p.sl = p.w0; p.br = 1; p.tx = NaN; } // coup franc joué en passe : le mur se défait aussitôt
      if (p.type === 'w') {
        if (a.shot && p.react < 0 && p.anim !== 'jump' && d < 14) this.play(p, 'jump');
        const jy = p.anim === 'jump' ? Math.max(0, Math.sin(Math.min(1, p.at / .62) * Math.PI)) * .5 : 0; p.y = jy;
        if (d < .62 && b.y < 2.3 + jy && b.y > jy - .1) { this.loose(-this.bv.x * .15, 2.5, Math.abs(this.bv.z) * .3); this.ev('block', { i: p.i }); return; }
        continue;
      }
      if (p.react <= 0) {
        if (p.tx === null) { const it = this.intercept(p); if (it) { p.tx = it.x; p.tz = it.z; p.hot = true; } else { p.tx = NaN; } }
        if (p.tx === p.tx) this.move(p, p.tx, p.tz, this.L.dsp * 1.05, dt);
        else if (this.cpa && !p.br) { this.arret(p, dt); continue; } else if (this.L.tac && p.sl) this.block(p, dt);
        else if (!this.L.cover) { if (this.recv >= 0) { const gd = hyp(a.ex, a.ez) || 1; this.move(p, a.ex - a.ex / gd * 2.2, a.ez - a.ez / gd * 2.2, this.L.dsp * .8, dt); } else this.move(p, p.x, p.z, 0, dt); } // niveaux d'entraînement : réglés sur ce placement simple
        else if (this.recv >= 0) { // le plus proche sort sur le receveur, les autres ferment l'axe du but
          const gd = hyp(a.ex, a.ez) || 1, rk = this.rank(p, a.ex, a.ez), c = rk === 0, m = c ? 1.7 : 5, sx = c ? 0 : clamp(p.hx - a.ex, -2.4, 2.4) * .8;
          if (rk > 1) this.move(p, lerp(p.hx, a.ex, .4), Math.max(3.2, Math.min(p.type === 'b' ? p.z : p.hz, a.ez - 3)), this.L.dsp * .8, dt); // les autres coulissent avec le bloc
          else this.move(p, a.ex - a.ex / gd * m + sx, Math.max(3.2, a.ez - a.ez / gd * m), this.L.dsp * (c ? .95 : .8), dt);
        } else { const m = clamp(b.z - 2, 2, p.hz), s = clamp(b.x * .55, -5, 5); this.move(p, p.x + clamp(s - p.x, -1.5, 1.5), Math.min(p.z, m), this.L.dsp * .75, dt); } // sur un tir, il se replie
        if (p.v > 1.5) this.faceMove(p, dt); else this.faceBall(p, dt);
      } else if (p.jl > 0 && p.react < p.jl && p.sl) this.block(p, dt); /* il recule avec les autres en suivant le ballon des yeux */ else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
      if (!p.nut && !(p.stun > 0) && d < (a.shot && this.L.cover ? this.L.tac ? a.st === 7 && b.y > 1.2 ? .3 : .54 : .6 : this.L.tac ? .7 : .85) && b.y < (this.L.tac ? 2.05 - .7 * doux(p.v, 2.5, 5.5) : 2.05)) {
        const vl = hyp(this.bv.x, this.bv.z) || 1;
        const perp = Math.abs((p.x - b.x) * this.bv.z - (p.z - b.z) * this.bv.x) / vl;
        if (b.y < .5 && perp < .27 && p.v < .9) { p.nut = true; S.nut++; this.ev('nut', { i: p.i }); }
        else if (this.L.cover && this.ft > .08 && Math.abs(Math.sin(a.len * 47.3 + p.i * 13.7)) < (a.shot ? .6 : .32) * (.5 + a.pw)) { // contré, pas maîtrisé : le ballon reste en jeu
          this.play(p, b.y > 1.2 ? 'jump' : 'slide'); p.stun = .8; this.tl = 1; this.ev('block', { i: p.i }); const w = Math.sin(a.len * 91.1) * 5; for (const q of this.P) q.off = false; this.elan(p, dt);
          return this.dehorsDe(b, a, p) || this.loose(w, 2.2, Math.abs(this.bv.z) * .22 + 1.5);
        } else if (this.dehorsDe(b, a, p)) { this.play(p, b.y > 1.2 ? 'jump' : 'slide'); p.stun = .7; this.tl = 1; for (const q of this.P) q.off = false; this.elan(p, dt); return this.ev('block', { i: p.i });
        } else {
          const cote = (b.x - p.x) * -Math.cos(p.yaw) + (b.z - p.z) * Math.sin(p.yaw) >= 0 ? 0 : 1; if (b.y > 1.2) this.play(p, 'jump'); else if (!this.L.tac || p.v > 5.5 && d > .45) this.play(p, 'slide'); else this.play(p, p.v > 3 && b.y < .6 ? 'pique' : 'ctrl', b.y > .55 ? 1 : 0, cote); // sur ses appuis il coupe debout ; en retard, il se jette
          this.bv.x = 0; this.bv.z = 0; this.b.y = Math.min(b.y, 1.2); this.elan(p, dt);
          return this.fail('interception', p.i);
        }
      }
      if (!p.nut && p.nearSet && !p.grazed && d > p.near + .5) { p.grazed = true; if (p.near < 1.75 && p.nearY < 2.2) { S.graze++; this.ev('graze', { i: p.i, d: p.near }); } }
    }

    const k = this.P[this.k];
    if (a.shot) this.keeperShot(k, dt);
    else {
      this.placeKeeper(dt);
      const d = hyp(k.x - b.x, k.z - b.z);
      if (d < 1.1 && b.y < 2.7 && !this.ouv) { this.play(k, 'catch'); return this.fail('gardien', k.i); }
    }
    if (this.phase !== 'fly') return;

    if (this.ft >= a.dur) {
      if (a.shot) return this.atGoal();
      const i = N - 1, vx = (a.X[i] - a.X[i - 3]), vz = (a.Z[i] - a.Z[i - 3]), l = hyp(vx, vz) || 1, v = a.high ? 6 : 9;
      this.loose(vx / l * v, a.te ? -2 : a.high ? 3 : 0, vz / l * v);
    }
  }

  // Tir presque parallèle à la ligne (de l'aile, du corner) : le ballon ne passe pas « devant » lui, il va à sa rencontre au premier poteau et se couche dessus.
  keeperLat(k, dt) {
    const a = this.path, b = this.b; let j = 0, m = 1e9; for (let i = 0; i < N; i++) { if (Math.abs(a.X[i]) > GW + 1.2 && i < N - 1) continue; const d = hyp(a.X[i] - k.x, a.Z[i] - k.z); if (d < m) { m = d; j = i; } }
    const rem = a.T[j] - this.ft, x = a.X[j] + this.off.x, z = Math.max(.35, a.Z[j]), y = a.Y[j] + this.off.y; k.wind = 0; k.y = Math.max(0, k.y - dt * 3); k.kt += dt;
    if (!k.commit) { this.face(k, Math.atan2(b.x - k.x, b.z - k.z), dt, 9); if (this.ft > k.wait * .7) this.move(k, clamp(x, -GW + .3, GW - .3), z, k.fast * 1.25 + .6, dt); else this.move(k, k.x, k.z, 0, dt); if (rem < .24 && m < 1.7) { k.commit = true; k.ghost = false; k.d = 0; k.x0 = k.bx = k.x; k.T = Math.max(.12, rem); k.kt = 0; k.guess = { x: k.x, y }; this.play(k, y > 1.75 ? 'jump' : 'catch', 0, y); k.vx = k.vz = 0; k.v = 0; } return; }
    if (k.done || rem > 0) return; k.done = true; const d = hyp(b.x - k.x, b.z - k.z), hd = k.hand * (1 - .25 * a.pw); k.miss = d; if (b.y > 2.5) return;
    if (d < .5 * hd) { this.held = true; return this.fail('arret', k.i); } if (d < 1.0 * hd) { this.tl = 1; this.ev('parry', { i: k.i }); S_reb(this); this.loose((Math.sign(b.x - k.x) || 1) * 3, 3, 7); }
  }

  keeperShot(k, dt) {
    const a = this.path, b = this.b, o = this.off;
    if (this.L.tac && !this.L.so && Math.abs(a.X[0] - a.ex) > a.Z[0] * 1.3) return this.keeperLat(k, dt);
    let j = N - 1; while (j > 0 && a.Z[j] < k.z) j--; // là où le ballon passera devant lui
    const rem = a.T[j] - this.ft, cx = a.X[j] + o.x, cy = clamp(a.Y[j] + o.y, .15, 3.4);
    if (!k.commit) {
      this.faceBall(k, dt); k.wind = Math.max(0, k.wind - dt * 5); if (k.down > .05) { this.move(k, k.x, k.z, 0, dt); return; } // encore au sol : la cage est ouverte
      k.y = this.ft < .18 ? .08 * Math.sin(Math.PI * this.ft / .18) : 0; // petit saut d'appui au moment de la frappe
      if (this.ft < k.wait + this.sur + (k.late || 0)) { this.move(k, k.x, k.z, 0, dt); return; } // temps de réaction
      // il se trompe un peu au départ de la frappe (courbe, flottement), puis corrige en voyant le ballon venir
      const seen = clamp((this.ft - k.wait) / .45, 0, 1), sg = cx > k.x ? 1 : -1, tk = this.L.tac ? sg * Math.min(Math.abs(a.curve) * .24, k.trick) * (a.curve * sg < 0 ? 1 : .3) : clamp(a.curve * .22, -k.trick, k.trick), gx = cx + (1 - (this.L.tac ? .72 : .55) * seen) * (k.err - tk); // une balle enroulée part d'abord ailleurs : il suit ce début, reste trop court, puis corrige
      if (k.pari !== null) { // pari sur un penalty : il plonge de son côté, juste ou pas
        const bon = k.pari === 0 ? Math.abs(cx) < 1.25 : k.pari * cx > .9; if (rem > .33) { this.move(k, k.x + k.pari * .5, k.z, 1.1, dt); return; }
        const X = bon ? cx + k.err * .5 : k.pari * 2.7; k.commit = true; k.ghost = false; k.y = 0; k.guess = { x: X, y: bon ? Math.min(cy, GH + .3) : .8 }; const D = X - k.x; k.d = k.pari || bon ? clamp(D, -this.L.k.dive * .3 + 1.4, this.L.k.dive * .3 - 1.4) : 0; k.x0 = k.bx = k.x; k.T = Math.max(.2, rem); k.kt = 0;
        const an = Math.abs(k.d) > .75 ? 'dive' : cy > 1.75 && bon ? 'jump' : 'catch'; this.play(k, an, k.d, k.guess.y); k.ar = clamp((an === 'dive' ? .29 : an === 'jump' ? .30 : .14) / k.T, .45, 2.6); k.vx = k.vz = 0; k.v = 0; k.down = 1.5; return;
      }
      this.move(k, clamp(gx, -GW + .4, GW - .4), a.high ? .5 : k.z, k.lob || k.fast, dt); // pas chassés vers le ballon ; lobé de près, il se retourne et court vers sa ligne
      if (k.lob && k.z > .8 && a.Y[j] + o.y > 3.05 && a.Z[N - 1] < 1) return; // le ballon passe au-dessus de lui : il continue de courir vers sa ligne
      const xl = this.L.tac ? Math.min(Math.abs(cx), Math.abs(a.ex + o.x)) : Math.abs(cx), wide = xl > GW + .55 || cy > GH + .45; if (xl > GW + 1.6 || cy > GH + 1.2) return; // loin du cadre : il laisse filer ; juste à côté, il plonge quand même
      const D = gx - k.x, m = Math.abs(D), lead = clamp(.14 + Math.max(0, m - .3) / k.dive, .17, Math.max(.2, k.read * k.far));
      if (rem > lead) return; // il part juste à temps, ni trop tôt ni trop tard
      k.commit = true; k.ghost = wide; k.y = 0; k.guess = { x: gx, y: Math.min(cy, GH + .3) };
      const r = Math.max(.02, rem), ht = this.L.tac ? 1 + k.haut * clamp((cy - 1.25) / .8, -1, 1) + .13 * Math.max(0, 1 - Math.abs(cy - 1.2) / .8) : 1, dos = this.L.tac ? clamp(Math.abs(cx) - Math.abs(a.ex), 0, 1.4) * clamp(Math.abs(a.curve) * .9, 0, 1) * k.ar2 : 0 /* balle qui revient de l'extérieur : il plonge un peu vers sa ligne, là où elle sera moins loin */, loin = Math.min(k.reach + (k.far - 1), .35 + k.dive * r * (1 + k.refl * (1 - doux(this.ft + r, .34, .6)))) * ht + dos, reach = this.L.tac && k.z > 2.6 && a.Z[0] - k.z < 11 ? Math.max(loin, .98 + .45 * this.L.hot - .5 * hz(this.hist.length + Math.floor(Math.abs(a.X[0]) * 7), 21)) : loin; // sorti à la rencontre du tireur, il se couche en étoile : le temps lui manque, mais son corps couvre l'angle
      k.d = clamp(D, -reach, reach); k.x0 = k.bx = k.x; k.T = Math.max(.11, r); k.kt = 0; if (this.L.tac && Math.abs(k.d) <= .75 && m > Math.abs(k.d) + .8) { k.ghost = true; k.d = Math.sign(D) * Math.min(1.5, m - .2); } // battu de trop près : il plonge quand même, trop tard, au lieu de regarder passer
      const an = Math.abs(k.d) > .75 ? 'dive' : cy > 1.75 ? 'jump' : 'catch';
      this.play(k, an, k.d, cy); k.ar = clamp((an === 'dive' ? .29 : an === 'jump' ? .30 : .14) / k.T, .45, 2.6);
      k.vx = k.vz = 0; k.v = 0; k.down = this.L.tac ? 1.3 : 1.5;
      return;
    }
    if (!k.done) { // en plein vol, il corrige encore un peu
      const c = (k.pari != null ? 0 : k.fix) * dt, w = cx - k.x0, r = k.reach * (1 + k.haut * clamp((cy - 1.25) / .8, -1, 1)) + .4;
      if (Math.abs(k.d) > .3 && Math.sign(w) === Math.sign(k.d)) k.d += clamp(clamp(w, -r, r) - k.d, -c, c);
      k.guess.y += clamp(cy - k.guess.y, -c * 2, c * 2); k.ax = k.d; k.ay = k.guess.y;
    }
    this.keeperBody(k, dt); this.face(k, 0, dt, 12);
    if (!k.done && b.z <= k.z + .1) {
      k.done = true; if (k.ghost) return;
      const hx = k.x0 + k.d, hy = clamp(k.guess.y, .25, this.L.tac && a.high ? 2.5 : 3.25), lo = Math.abs(k.d) < .75;
      const x1 = lo ? k.x0 : k.x0 + k.d * .3, y1 = lo ? .3 : lerp(.8, hy, .5), x2 = lo ? k.x0 + k.d : hx, y2 = lo ? Math.max(1.9, hy) : hy;
      const vx = x2 - x1, vy = y2 - y1, m = vx * vx + vy * vy || 1, s = clamp(((b.x - x1) * vx + (b.y - y1) * vy) / m, 0, 1);
      const d = hyp(b.x - (x1 + vx * s), b.y - (y1 + vy * s)), hard = 1 - .25 * a.pw; // une frappe puissante se capte moins bien
      k.miss = d;
      if (d < (k.lache ? .2 : .36) * k.hand * hard) { this.held = true; return this.fail('arret', k.i); }
      if (d < .62 * k.hand) {
        const side = Math.sign(b.x - k.x0) || 1;
        if (b.y > 1.8 && a.pw > .25) { // claquée au-dessus de la barre
          const t = Math.max(.16, b.z / 7); this.tipped = true; this.tl = 1; this.ev('parry', { i: k.i, over: 1 }); this.loose(side * 1.6, (GH + .45 - b.y) / t + GRAV * t / 2, -Math.max(.4, b.z) / t); if (this.L.so) this.fail('arret', k.i); return;
        }
        this.tl = 1; this.ev('parry', { i: k.i }); if (this.L.tac && !this.L.so && Math.abs(b.x) > 1.3 && Math.abs(Math.sin(a.len * 51.3 + b.x * 13.9) * 733.1) % 1 < .3) { this.loose((Math.sign(b.x) || 1) * (8 + 3 * a.pw), 2.8, -Math.max(1.2, b.z * 2.2)); return; } // du bout des gants, il la détourne à côté du poteau
        S_reb(this); this.loose(side * (this.L.tac ? 6 + 5 * a.pw : 8.5), 3.2, 5); if (this.L.so) this.fail('arret', k.i);
      }
    }
  }

  atGoal() {
    const b = this.b, r = BR + .06, S = this.S;
    b.z = 0; S.ex = b.x; S.ey = b.y;
    const inX = Math.abs(b.x), post = Math.abs(inX - GW) < r && b.y < GH + r, bar = Math.abs(b.y - GH) < r && inX < GW + r;
    if (post || bar) { // le ballon rebondit selon l'endroit où il touche le montant : dedans il peut rentrer, de face il revient, dehors il sort
      const v = this.bv, o = post ? Math.sign(b.x) : 1, e = clamp((post ? inX - GW : b.y - GH) / r, -1, 1), c = Math.sqrt(1 - e * e), u = post ? v.x * o : v.y, f = 1.55 * (u * e + v.z * c), t = u - f * e, z = v.z - f * c, dedans = e < 0 && z < -1;
      this.ev('post', { bar, dedans }); if (dedans) { if (post) v.x = t * o; else v.y = t; v.z = z; return this.score(); }
      S_reb(this); const a = Math.max(3.5, z); if (post) this.loose(clamp(t, -9, 9) * o, 2, a); else this.loose(v.x * .5, clamp(t, -7, 7), a); if (this.L.so) this.fail('acote', -1);
      return;
    }
    if (inX < GW && b.y < GH) return this.score();
    this.fly = true;
    this.bv.y = 2; this.ev('wide', {});
    this.fail('acote', -1);
  }

  score() {
    this.phase = 'goal'; this.pt = 0;
    if (this.path) this.bv.y = Math.min(this.bv.y, -.5); else this.bv.y = 0;
    this.ev('goal', { x: this.b.x, y: this.b.y, scorer: this.last });
    const c = this.P[this.last]; this.cel = c.cel || ['plane', 'knees', 'cheer', 'point', 'poing', 'plane', 'coeur', 'cross'][(this.last * 7 + this.S.passes + this.P.length) % 8];
  }

  loose(vx, vy, vz) {
    this.phase = 'loose'; this.pt = 0; this.path = null; this.recv = -1;
    this.bv.x = vx; this.bv.y = vy; this.bv.z = vz;
    this.finCpa(); this.prep = this.cash = this.suite = null; for (const p of this.P) { p.tx = null; p.near = 9; }
  }

  ballFree(dt) {
    const b = this.b, v = this.bv;
    v.y -= GRAV * dt;
    b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt;
    if (b.y < BR) {
      b.y = BR;
      if (v.y < -1.4) { this.ev('bounce', { v: -v.y }); v.y *= -.52; } else v.y = 0;
      const s = hyp(v.x, v.z), f = Math.max(0, s - 5.5 * dt) / (s || 1); v.x *= f; v.z *= f;
    }
  }

  looseStep(dt) {
    this.ballFree(dt);
    const b = this.b, v = this.bv;
    const fx = b.x + v.x * .35, fz = b.z + v.z * .35;
    const near = t => this.P.filter(p => p.team === t && p.role === 'f' && !(p.stun > 0)).sort((m, n) => hyp(m.x - b.x, m.z - b.z) - hyp(n.x - b.x, n.z - b.z)).slice(0, 2);
    const go = near(0).concat(near(1)); if (this.L.tac) { this.brief(fx, Math.max(5, fz)); for (const t of [3, 1]) { const a = go[t - 1], c = go[t]; if (a && c && a.team === c.team && hyp(c.x - b.x, c.z - b.z) > hyp(a.x - b.x, a.z - b.z) + .9) go.splice(t, 1); } } // un seul par équipe va au ballon, le deuxième couvre : pas de tas
    for (const p of this.P) {
      if (p.role !== 'k') p.y = Math.max(0, p.y - dt * 2);
      if (p.role === 'k') {
        if (p.down <= 0) this.placeKeeper(dt); else if (p.commit && p.anim !== 'up') this.keeperBody(p, dt);
        if (p.down <= 0 && hyp(p.x - b.x, p.z - b.z) < 1.1 && b.y < 2) { this.play(p, 'catch'); return this.fail('gardien', p.i); }
        continue;
      }
      if (go.includes(p) && this.pt > .12 + (p.team ? this.L.react * .8 : .1)) {
        this.move(p, fx, fz, p.team ? this.L.dsp : this.L.cover ? 7.4 + h1(this) : 7.4, dt, 0); this.faceMove(p, dt);
        if (this.pt > .22 && hyp(p.x - b.x, p.z - b.z) < (p.team === 0 && this.L.cover ? 1.1 : .85) && b.y < 1.5) {
          this.elan(p, dt); if (p.team === 0) return this.receive(p);
          this.play(p, 'slide'); return this.fail('perdu', p.i);
        }
      } else if (p.team === 0) this.mateStep(p, dt);
      else if (this.L.tac && p.sl) this.block(p, dt);
      else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
    }
    if (b.z < 0) {
      if (Math.abs(b.x) < GW && b.y < GH) { this.S.ex = b.x; this.S.ey = b.y; return this.score(); }
      return this.fail('sortie', -1);
    }
    if (Math.abs(b.x) > FX + .5 || b.z > LZ + .5) return this.fail('sortie', -1);
    if (this.pt > 6) return this.fail('perdu', -1);
  }

  // Le filet est souple : le ballon s'y enfonce, il le freine, puis le laisse retomber à ses pieds.
  filet(dt) {
    const b = this.b, v = this.bv, back = -(1.15 + .9 * (1 - clamp(b.y / GH, 0, 1))) + BR, pz = back - b.z, px = Math.abs(b.x) - (GW - BR + .05), py = b.y - (GH - BR), s = Math.sign(b.x), mou = clamp(b.y / 1.1, 0, 1), K = 210 + 900 * (1 - mou) * (1 - mou), mx = .14 + .74 * mou; let t = 0; if (b.z > 0) return; // mou : tendu au ras du sol, où il est attaché, souple plus haut
    if (pz > 0) { v.z += pz * K * dt; v.z *= Math.exp(-(v.z < 0 ? 13 : 26) * dt); t = pz; if (pz > mx) { b.z = back - mx; v.z = Math.max(0, v.z); } }
    if (px > 0) { v.x -= s * px * K * dt; v.x *= Math.exp(-(v.x * s > 0 ? 13 : 26) * dt); t = Math.max(t, px); if (px > mx * .8) { b.x = s * (GW - BR + .05 + mx * .8); v.x = 0; } }
    if (py > 0) { v.y -= py * 240 * dt; v.y *= Math.exp(-12 * dt); t = Math.max(t, py); if (py > .4) { b.y = GH - BR + .4; v.y = Math.min(0, v.y); } }
    if (t > 0) { const k = Math.exp(-7 * dt); if (pz > 0) { v.x *= k; v.y *= Math.exp(-3 * dt); } else v.z *= k; if (!this.net) { this.net = true; this.ev('net', { x: b.x, y: b.y }); } }
  }
  // Ballon à côté ou au-dessus : il peut toucher le petit filet par l'extérieur, ou retomber sur le toit.
  dehors(px, py) {
    const b = this.b, v = this.bv; if (b.z > 0 || b.z < -2.1) return; const w = GW + .07 + BR, h = GH + .06 + BR, x = Math.abs(b.x), s = Math.sign(b.x), bz = -(1.15 + .9 * (1 - clamp(b.y / GH, 0, 1)));
    if (x < w && Math.abs(px) >= w - .02 && b.y < h && b.z > bz) { b.x = s * w; if (v.x * s < -.4) this.ev('net', { x: b.x, y: b.y, ext: 1 }); v.x *= -.12; v.z *= .35; }
    else if (b.y < h && py >= h - .02 && x < w && b.z > -1.2) { b.y = h; if (v.y < -.8) this.ev('net', { x: b.x, y: b.y, ext: 1 }); v.y *= -.15; v.x *= .92; v.z *= .92; }
  }

  goalStep(dt) {
    const b = this.b, v = this.bv;
    this.ballFree(dt);
    // le filet retient le ballon
    this.filet(dt);
    const c = this.P[this.last]; if (!this.fe) this.fete(c); const F = this.fe;
    for (const p of this.P) {
      if (p.role !== 'k') p.y = Math.max(0, p.y - dt * 2);
      if (p.role === 'k') { // battu : il se redresse, tape le sol ou baisse la tête
        if (p.anim === 'beat') continue; if (p.commit) this.keeperBody(p, dt); if (this.pt > (p.anim === 'dive' ? .95 : .7)) { p.y = 0; if (p.anim === 'dive') this.play(p, 'beat', p.d); else if (p.anim !== 'sad') this.play(p, 'sad'); } continue;
      }
      if (p === c) this.buteur(p, F, dt); else if (p.team === 0) this.joie(p, c, F, dt);
      else if (this.pt < .4 + (p.i % 4) * .12) this.freine(p, dt);
      else if (p.i % 3 === 1 && this.pt > 1.3 && p.v + this.pt > 1.3) { if (p.anim !== 'move') this.play(p, 'move'); this.court(p, p.x * .8, p.z + 9, 1.7, dt); } // quelques-uns repartent déjà vers le rond central
      else { this.freine(p, dt); if (p.anim !== 'sad') this.play(p, 'sad', p.i % 3 ? 1 : 0); }
    }
  }
  // Où l'on fête : le buteur s'échappe en courbe, loin de la cage ; chacun le rejoint par son propre côté, sans jamais traverser quelqu'un.
  fete(c) {
    const s = c.x > .5 ? 1 : c.x < -.5 ? -1 : this.b.x > 0 ? -1 : 1, av = this.cel === 'plane' ? 8 : this.cel === 'knees' ? 7 : 4.6, F = this.fe = { x: clamp(c.x + s * av, -21, 21), z: clamp(c.z + av * .55, 9, 40), k: 0 }, A = [], ac = Math.atan2(F.x - this.P[this.k].x * .4, Math.max(4, F.z)), a0 = Math.atan2(c.x - F.x, c.z - F.z);
    if (Math.abs(F.x - c.x) < 2.5) F.x = c.x - s * av; F.cam = ac; const M = this.P.filter(p => p.team === 0 && p !== c && !p.g && (this.L.tac || !p.bg)).sort((a, b) => hyp(a.x - F.x, a.z - F.z) - hyp(b.x - F.x, b.z - F.z));
    M.forEach((p, i) => { const pr = i < 4; let a = Math.atan2(p.x - F.x, p.z - F.z), ok = false; for (let n = 0; n < 96 && !ok; n++) { const k = n % 24, e = 1 - (n / 24 | 0) * .27; /* plus de place ? on se serre, mais jamais devant l'objectif */ const t = a + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * .27; ok = Math.abs(wrap(t - ac)) > (pr ? .8 : .95) && Math.abs(wrap(t - a0)) > (i < 2 ? .35 : .5) * e && A.every(q => Math.abs(wrap(t - q[0])) > (q[1] === pr ? pr ? 1.05 : .5 : 0) * e); if (ok) a = t; }
      const d0 = hyp(p.x - F.x, p.z - F.z); p.fg = i < 9 && d0 < 34 && !(i > 3 && d0 > 5 && Math.abs(wrap(Math.atan2(p.x - F.x, p.z - F.z) - ac)) < .8) ? i : 99; /* ceux qui passeraient devant l'objectif fêtent de loin */ A.push([a, pr]); p.fa = a; p.fr = i < 2 ? .84 : pr ? 1.35 : 3.1 + (i % 3) * .5; p.fd = .3 + (i * 5 % 4) * .09; p.fo = 0; });
  }
  buteur(p, F, dt) {
    const d = hyp(F.x - p.x, F.z - p.z), cel = this.cel;
    if (!F.k && (this.pt < .22 || p.anim === 'kick' && p.at < (p.ax === 10 ? 1.8 : p.ax === 7 ? .5 : .34))) return this.freine(p, dt); // il finit son geste (et se relève) avant de fêter
    if (!p.cd) { F.k = 1; const fini = this.court(p, F.x, F.z, 7.4, dt); if (p.anim !== (cel === 'plane' ? 'plane' : 'move')) this.play(p, cel === 'plane' ? 'plane' : 'move'); if (fini || cel === 'knees' && d < 3.4 && p.v > 4.5 || d < .5 && p.v < 1.6) { p.cd = this.pt; this.play(p, cel === 'plane' ? 'cheer' : cel); } return; }
    this.freine(p, dt); if (cel !== 'knees') this.face(p, F.cam, dt, 5, 6); else if (p.v < .3) this.face(p, F.cam, dt, 2, 2);
    if (this.pt - p.cd > 1.5 && /^(cheer|poing|point|spin)$/.test(p.anim) && cel !== 'knees') this.play(p, p.anim === 'poing' ? 'cheer' : 'poing'), p.cd = this.pt; // il ne refait pas le même geste sans fin
  }
  joie(p, c, F, dt) {
    if (this.pt < p.fd || p.anim === 'kick' && p.at < .4) return this.freine(p, dt); const saut = a => { if (p.anim !== a || a === 'clap' && p.at > .9) this.play(p, a); };
    if (p.fg > 8 || p.g || p.fg === undefined) { this.freine(p, dt); this.face(p, Math.atan2(c.x - p.x, c.z - p.z), dt, 4); return saut(['poing', 'cheer', 'clap', 'cheer'][p.g ? 0 : p.i % 4]); } // trop loin : il fête sur place
    const o = c.cd ? c : F, x = o.x + Math.sin(p.fa) * p.fr, z = o.z + Math.cos(p.fa) * p.fr; if (!p.fo) { if (p.anim !== 'move') this.play(p, 'move'); p.fo = this.court(p, x, z, p.fg < 4 ? 7 : 5.8, dt) || hyp(x - p.x, z - p.z) < .45 && p.v < 1.3 ? 1 : 0; return; }
    this.freine(p, dt); this.face(p, Math.atan2(c.x - p.x, c.z - p.z), dt, 7, 6); const pr = hyp(p.x - c.x, p.z - c.z); saut(p.fg < 2 && c.cd && pr < 1.25 && this.cel !== 'knees' && this.cel !== 'spin' ? 'acc' : p.fg < 4 ? ['poing', 'cheer', 'clap', 'poing'][p.fg] : p.i & 1 ? 'poing' : 'cheer');
  }

  // Corps du gardien pendant et après l'envol : les mains arrivent sur le ballon à l'instant k.T.
  keeperBody(k, dt) {
    if (k.bx !== undefined && Math.abs(k.x - k.bx) > .01) k.x0 += k.x - k.bx; // il a bougé entre-temps : il finit son geste d'où il est, sans se recaler d'un coup
    k.kt += dt; const u = Math.min(1, k.kt / k.T), e = u * (1.4 - .4 * u), m = Math.abs(k.d), dv = k.anim === 'dive';
    k.x = k.x0 + (dv ? Math.sign(k.d) * Math.max(.3 * m, m - 1.15) : k.d * .85) * e; k.bx = k.x;
    const h = dv && k.guess.y > .95 ? Math.max(-.3, (k.guess.y - 1.25) * .85) : 0, t = k.kt - k.T; k.y = t < 0 ? h * Math.sin(u * Math.PI / 2) : Math.max(0, h - 7 * t * t);
    if (t >= 0) k.ar = 1;
  }

  // Il a le ballon : il se relève, le serre, cherche un partenaire et relance à la main.
  relance(k, dt) {
    const b = this.b, t = this.pt, dv = k.anim === 'dive';
    if (this.gone) { this.ballFree(dt); this.face(k, k.ky, dt, 6); return; }
    if (k.anim === 'dive' || k.anim === 'catch' || k.anim === 'jump') { if (this.held) this.keeperBody(k, dt); if (t > (dv ? .7 : .6)) { k.y = 0; if (dv) this.play(k, 'up', k.d); else this.play(k, 'hold'); } }
    else if (k.anim === 'up' && k.at > .62) this.play(k, 'hold');
    else if (k.anim === 'hold' && k.at > .3) {
      let m = null, e = -1e9; for (const p of this.P) if (p.team === 1 && p.role === 'f') { const d = hyp(p.x - k.x, p.z - k.z); let n = 9; for (const q of this.P) if (q.team === 0) n = Math.min(n, hyp(q.x - p.x, q.z - p.z)); const v = n * 1.2 + Math.abs(p.x) * .15 - Math.abs(d - 15) * .5; if (v > e) { e = v; m = p; } }
      k.to = m ? { x: m.x + m.vx * .8, z: m.z + m.vz * .8 } : { x: 9, z: 18 }; k.ky = Math.atan2(k.to.x - k.x, k.to.z - k.z); this.play(k, 'throw');
    }
    if (k.anim === 'throw') {
      this.face(k, k.ky, dt, 14);
      if (k.at > .3) { const d = hyp(k.to.x - b.x, k.to.z - b.z), T0 = clamp(d / 17, .45, 1.1); this.gone = true; b.y = Math.max(b.y, 1.9); this.bv.x = (k.to.x - b.x) / T0; this.bv.z = (k.to.z - b.z) / T0; this.bv.y = GRAV * T0 / 2 - 1.6 / T0; this.ev('throw', {}); return; }
    }
    const lie = k.anim === 'dive', q = Math.min(1, dt * 22), s = Math.sign(k.d || 1); // place approchée ; l'affichage colle ensuite le ballon aux gants
    b.x = lerp(b.x, lie ? k.x + s * 1.05 : k.x + Math.sin(k.yaw) * .35, q); b.z = lerp(b.z, lie ? k.z + .22 : k.z + Math.cos(k.yaw) * .35, q); b.y = lerp(b.y, lie ? Math.max(.34, k.y + Math.min(1.1, k.guess.y) - t * 2.6) : k.anim === 'up' ? .7 : 1.25, q);
  }

  // Occasion ratée : chacun réagit à sa façon et à son moment. Le tireur se prend la tête, un ou deux l'encouragent, un défenseur souffle ou serre le poing, le reste se replace.
  rate(p, dt) {
    const t = this.pt - .30 - (p.i * 5 % 7) * .07, tireur = p.i === this.last, k = p.i * 7 % 10; if (t < 0) { this.move(p, p.x, p.z, 0, dt); return true; }
    let a = ''; if (tireur) { if (p.anim !== 'kick' || p.at > (p.ax === 10 ? 1.8 : .55)) a = 'sad'; else { this.move(p, p.x, p.z, 0, dt); return true; } } else if (p.team === 0) a = k < 3 ? 'clap' : k < 5 ? 'sad' : ''; else if (this.why === 'acote' || this.held) a = k < 2 && p.z < 22 ? 'poing' : k < 4 && p.z < 22 ? 'clap' : '';
    if (!a || a !== 'sad' && t > 1.3) { if (p.anim !== 'move' && p.anim !== 'kick') this.play(p, 'move'); this.court(p, p.x * .9, Math.min(LZ - 3, p.z + 9), p.team ? 2.6 : 2.2, dt); return true; }
    this.move(p, p.x, p.z, 0, dt); if (tireur) this.face(p, Math.atan2(p.x - this.P[this.k].x * .4, Math.max(4, p.z)), dt, 4.5); else this.face(p, a === 'clap' && p.team === 0 ? Math.atan2(this.P[this.last].x - p.x, this.P[this.last].z - p.z) : p.yaw, dt, 5); if (p.anim !== a || a === 'clap' && p.at > .9) this.play(p, a, a === 'sad' ? p.i % 2 : 0); return true;
  }

  failStep(dt) {
    const b = this.b; if (this.contre) return this.butContre(dt);
    if (this.L.tac && (this.held || this.why === 'gardien')) this.relance(this.P[this.k], dt);
    else if (this.held) { // le ballon reste dans les gants
      const k = this.P[this.k], dv = k.anim === 'dive', q = Math.min(1, dt * 22); this.keeperBody(k, dt);
      const tx = dv ? k.x + Math.sign(k.d) * 1.05 : k.x + Math.sin(k.yaw) * .4, tz = dv ? k.z + .22 : k.z + Math.cos(k.yaw) * .4, ty = dv ? Math.max(.34, k.y + Math.min(1.1, k.guess.y) - this.pt * 2.6) : Math.max(1.15, k.guess.y - this.pt * 3);
      b.x = lerp(b.x, tx, q); b.y = lerp(b.y, ty, q); b.z = lerp(b.z, tz, q);
    } else if (this.P[this.k].commit && this.P[this.k].anim !== 'up') { const k = this.P[this.k]; this.keeperBody(k, dt); if (k.anim === 'dive' && k.kt > k.T + .55) { k.y = 0; this.play(k, 'up', k.d); } else if (k.anim !== 'dive' && k.kt > k.T + .5) { k.y = 0; k.commit = false; this.play(k, 'move'); } } // il se relève tout de suite, puis ne revient pas en arrière
    else if (this.L.tac && this.P[this.k].anim === 'up' && this.P[this.k].at > .7) { this.P[this.k].commit = false; this.play(this.P[this.k], 'move'); }
    if (this.held || this.L.tac && this.why === 'gardien') { /* tenu */ }
    else if (this.why === 'gardien') { const k = this.P[this.k]; b.x = lerp(b.x, k.x + Math.sin(k.yaw) * .45, dt * 14); b.z = lerp(b.z, k.z + Math.cos(k.yaw) * .45, dt * 14); b.y = lerp(b.y, 1.2, dt * 14); }
    else if (this.why === 'interception' || this.why === 'tacle' || this.why === 'perdu') {
      const w = this.L.tac && this.win >= 0 ? this.P[this.win] : null;
      if (w && this.pt > .3) { const q = Math.min(1, dt * 9); b.x = lerp(b.x, w.x + Math.sin(w.yaw) * .75, q); b.z = lerp(b.z, w.z + Math.cos(w.yaw) * .75, q); b.y = lerp(b.y, BR, q); this.bv.x = this.bv.z = 0; } // il contrôle et repart
      else this.ballFree(dt);
    }
    else { const px = b.x, py = b.y; this.ballFree(dt); this.dehors(px, py); if (b.z < -9) { b.z = -9; this.bv.z *= -.3; } }
    for (const p of this.P) {
      if (p.role === 'k') continue;
      p.y = Math.max(0, p.y - dt * 2); if (p.i === this.pr2 && this.win >= 0 && this.reprend(p, dt)) { if (this.phase !== 'fail') return; continue; }
      if ((this.L.tac || this.L.kind === 'pen') && this.path && this.path.shot && p.anim !== 'fall' && (this.why === 'acote' || this.held || this.why === 'arret' || this.why === 'sortie') && this.rate(p, dt)) continue;
      if (this.L.tac && p.sl && this.why !== 'acote' && this.why !== 'horsjeu' && this.why !== 'faute' && p.anim !== 'fall') { // le jeu bascule : ils remontent, on se replace
        if (this.pt < (p.i === this.win ? .3 : .25)) this.move(p, p.x, p.z, 0, dt); else { if ((p.anim === 'slide' || p.anim === 'pique') && p.i === this.win) this.play(p, 'move'); let ex = 0; if (p.i !== this.win) for (const q of this.P) if (q !== p && q.role === 'f') { const x = p.x - q.x, z = p.z - q.z, d = hyp(x, z); if (d < 3.4) ex += (Math.abs(x) > .3 ? Math.sign(x) : p.i & 1 ? 1 : -1) * (3.4 - d) * 3; } this.court(p, clamp(p.x * .9 + ex, -26, 26), Math.min(LZ - 3, p.z + 11), p.i === this.win ? 6 : p.team ? 5.6 : 5.2, dt); }
        continue;
      }
      this.move(p, p.x, p.z, 0, dt);
      if (p.team === 0 && this.why !== 'faute' && this.pt > .45 && p.anim !== 'sad' && p.anim !== 'fall') this.play(p, 'sad', p.i % 2);
    }
  }
}
function S_reb(s) { s.S.rebound = true; }
const h1 = s => (s.pk.vit - .94) * 6; // la vitesse du joueur compte sur les ballons perdus

/* ------------------------------------------------------------------ */
// Joueur automatique : sert à garantir qu'une situation est gagnable.
function options(s, wide) {
  const b = s.b, o = [], vol = s.canVolley();
  const mk = (ex, ez, goalY, curve, high, extra) => {
    const dx = ex - b.x, dz = ez - b.z, pts = [];
    for (let i = 1; i < 10; i++) { const u = i / 10, k = curve * 4 * u * (1 - u); pts.push({ x: b.x + dx * u - dz * k, z: Math.max(.2, b.z + dz * u + dx * k) }); }
    if (goalY === null) pts.push({ x: ex, z: ez });
    const goal = goalY === null ? null : { x: ex, y: goalY }; let p = geste(s, { pts, goal, pw: high ? s.L.tac ? .45 : .5 : goal ? .61 : .5, volley: vol && !!goal });
    if (p && p.high === !!high) o.push(Object.assign({ path: p }, extra));
  };
  if (b.z < 30 && !(s.main && s.main())) {
    for (const x of [-GW + .5, GW - .5, -2.1, 2.1]) for (const y of [.4, GH - .45]) for (const c of [0, .07, -.07, .14, -.14]) mk(x, 0, y, c, false, { k: 'tir' });
    for (const x of [-GW + .7, GW - .7, 0]) for (const c of [0, .08, -.08]) mk(x, 0, GH - .6, c, true, { k: 'louche' });
  }
  for (const p of s.P) {
    if (p.team !== 0 || p.i === s.c || p.bg) continue;
    for (const [ox, oz] of wide ? [[0, 0], [0, -4], [3, -3], [-3, -3], [0, -8]] : [[0, 0], [0, -4]])
      for (const h of [false, true]) for (const c of h ? [0] : [0, .09, -.09, .18, -.18]) {
        const x = p.x + ox, z = p.z + oz; if (z < 2) continue;
        mk(x, z, null, c, h, { k: 'passe', to: p.i });
      }
  }
  return o;
}
function runOut(s, bend) { let g = 0; do { s.step(1 / 40); g++; if (bend && s.phase === 'fly' && s.P[s.k].commit) s.off.tx = bend; } while ((s.phase === 'fly' || s.phase === 'loose' || s.prep || s.suite) && g < 400); return s.phase; }

// opt : { depth, runs, wide, max } → { best:{len,passes,steps}, wins, tried }
function solve(sim, opt) {
  const R = { best: null, wins: 0, tried: 0, shots: 0, shotWins: 0 };
  const max = opt.max || 4000;
  (function rec(s, d, len, steps) {
    if (R.tried > max) return;
    const base = s.clone(); if (opt.think) { base.step(opt.think); if (base.phase !== 'aim') return; }
    const starts = [{ s: base, len, steps }];
    if (opt.runs) for (const p of base.P) if (p.team === 0 && p.i !== base.c) for (const [ox, oz] of [[0, -9], [6, -7], [-6, -7]]) {
      const q = base.clone(); if (p.z + oz < 3) continue;
      q.sendRun(p.i, [{ x: p.x + ox * .5, z: p.z + oz * .5 }, { x: p.x + ox, z: p.z + oz }]); q.step(.75);
      if (q.phase === 'aim') starts.push({ s: q, len: len + hyp(ox, oz) * .5, steps: steps.concat('appel' + p.i), run: p.i, ex: p.x + ox, ez: p.z + oz });
    }
    for (const st of starts) {
      let os = options(st.s, opt.wide);
      if (st.run !== undefined) os = os.filter(o => o.k === 'passe' && o.to === st.run);
      for (const o of os) {
        if (o.k === 'passe' && d <= 1) continue;
        const c = st.s.clone(); R.tried++;
        if (c.L.tac || c.L.kind === 'pen') c.strike(o.path); else c.kick(o.path); const ph = runOut(c), L = st.len + o.path.len;
        if (o.k !== 'passe') { R.shots++; if (ph === 'goal') R.shotWins++; }
        if (ph === 'goal') { R.wins++; if (!R.best || L < R.best.len) R.best = { len: L, passes: c.S.passes, steps: st.steps.concat(o.k + (o.to ?? '')), S: c.S }; if (opt.first) { R.tried = max + 1; return; } }
        else if (ph === 'aim' && d > 1 && !(R.best && L > R.best.len * 1.3)) rec(c, d - 1, L, st.steps.concat(o.k + (o.to ?? '') + (o.path.high ? 'H' : '')));
      }
    }
  })(sim, opt.depth, 0, []);
  return R;
}

// Prévision d'un trait pendant qu'on le dessine : la partie est jouée en avance sur une copie, quelques pas par image.
// pris : adversaires effacés en route (dribble). r : 'ok' (i = receveur), 'coupe' (x, z = où, i = par qui), 'hj', 'vide' (personne au bout). Pour un tir, on ne dit jamais si le gardien l'arrête.
class Prevu {
  constructor(s, path) { const k = this.k = s.clone(); k.rec = 0; k.keeperLive = () => {}; this.c = s.c; this.tir = !!path.shot; this.cond = !this.tir && !!s.conduit(path); this.n = this.pris = 0; this.r = null; this.i = -1; this.x = this.z = 0; this.av = s.phase === 'fly'; if (this.av) { this.c = s.recv; const F = s.futur(); this.cond = !this.tir && !!F && F.conduit(path); k.attend = false; if (!k.prepare(path)) this.r = 'vide'; } else k.strike(path); }
  fin(r, i) { this.r = r; this.i = i ?? -1; this.x = this.k.b.x; this.z = this.k.b.z; return true; }
  // Une passe est bonne si elle rapproche du but et si le receveur a de la place quand il l'a dans les pieds
  note(s) { const k = this.k, w = Prevu.W; let m = 7; for (const e of k.P) if (e.team && e.role === 'f') m = Math.min(m, hyp(e.x - this.x, e.z - this.z)); return (hyp(s.b.x, s.b.z) - hyp(this.x, this.z)) * w[0] + m * w[1] + (hyp(this.x, this.z) < 18 ? w[2] : 0) + (s.hero !== undefined && s.c !== s.hero && k.c === s.hero ? 1.5 : 0); } // à valeur presque égale, plutôt vers son joueur à lui
  pas(n) {
    const k = this.k; if (this.r) return true;
    while (n-- > 0) {
      if (this.n++ > 420) return this.fin('vide'); k.step(1 / 60); if (this.av) { if (k.cash || k.suite || k.phase === 'fly' && k.last !== this.c || k.phase === 'aim' && (k.prep || k.tm)) { k.events.length = 0; if (k.phase === 'fail' || k.phase === 'loose') return this.fin('vide'); continue; } this.av = false; } let bl = null; for (const e of k.events) if (e.e === 'block') bl = e; else if (this.cond && (e.e === 'nut' || e.e === 'feinte' && e.q > .42)) this.pris++; k.events.length = 0;
      if (bl) return this.fin('coupe', bl.i); if (k.phase === 'fail') return k.why === 'horsjeu' ? this.fin('hj') : k.win >= 0 ? this.fin('coupe', k.win) : this.fin(this.tir ? 'ok' : k.why === 'faute' ? 'coupe' : 'vide');
      if (this.tir) { if (k.phase !== 'fly' && k.phase !== 'aim' || k.phase === 'fly' && k.b.z < 2.6) return this.fin('ok'); }
      else if (k.phase === 'loose') return this.fin('vide'); else if (k.phase === 'aim' && !k.prep && !k.porte) return this.fin(this.cond || k.c !== this.c ? 'ok' : 'vide', k.c);
    } return false;
  }
}
Prevu.W = [.8, 1.4, 5];
root.TG = Object.assign(root.TG || {}, { auPied, Prevu, TK, wrap, hauteur: v => { LH = v || 0; }, geste, viser, redresse, aimant, versCage, vise, lineOf, placeDef, placeAtt, nomGeste, options, runOut, Sim, stride, makePath, pathAt, solve, rng, clamp, lerp, hyp, resample, smooth, plen, GW, GH, BR, FX, LZ, N });
})(typeof window !== 'undefined' ? window : globalThis);
