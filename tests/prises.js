// Prises de balle : quelle part de chaque contrôle, et rien ne saute (ballon, corps) pendant le geste. node prises.js [nombre d'actions]
require('../jeu/js/sim.js'); require('../jeu/js/levels.js'); const T = globalThis.TG, n = +process.argv[2] || 40, K = {}, NOM = ['dans sa course', 'il s’ouvre', 'dos au but', 'il se retourne', 'il laisse filer', 'dans les pieds', 'en l’air', 'il remise']; let tot = 0, dj = 0, wj = 0, dist = 0, perdu = 0, coup = 0, att = [];
for (let i = 0; i < n; i++) for (const kind of ['place', 'bas', 'loin', 'dosdef', 'contre', 'tir']) {
  const L = T.action(.4, i * 17 + 3, { v: 3, kind, hero: 1 }), s0 = new T.Sim(L); for (let k = 0; k < 40 && s0.phase === 'aim'; k++) s0.step(1 / 60); if (s0.phase !== 'aim') continue;
  for (const p of s0.P) if (p.team === 0 && !p.g && p.i !== s0.c) att.push(Math.abs(T.wrap(p.yaw - Math.atan2(s0.b.x - p.x, s0.b.z - p.z))));
  for (const q of s0.P) { if (q.team || q.g || q.i === s0.c || q.bg) continue; for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, -1.2]]) {
    const s = s0.clone(), pts = []; for (let k = 1; k < 9; k++) pts.push({ x: s.b.x + (q.x + ox - s.b.x) * k / 8, z: s.b.z + (q.z + oz - s.b.z) * k / 8 }); const P = T.geste(s, { pts, pw: i % 3 ? .4 : .8 }); if (!P) continue; s.strike(P); let g = 0; while (s.phase === 'aim' && s.prep && g++ < 200) s.step(1 / 60); while (s.phase === 'fly' && g++ < 500) s.step(1 / 60); if (s.phase !== 'aim') { perdu++; continue; }
    const k = s.tm ? s.tm.k : 9; K[k] = (K[k] || 0) + 1; tot++; let bx = s.b.x, bz = s.b.z, c = s.P[s.c], y = c.yaw, x = c.x, z = c.z;
    for (let m = 0; m < 60 && s.phase === 'aim'; m++) { s.step(1 / 60); const d = Math.hypot(s.b.x - bx, s.b.z - bz) * 60, w = Math.abs(T.wrap(c.yaw - y)) * 60, e = Math.hypot(c.x - x, c.z - z) * 60; if (d > dj) dj = d; if (w > wj) wj = w; if (e > coup) coup = e; dist = Math.max(dist, Math.hypot(s.b.x - c.x, s.b.z - c.z)); bx = s.b.x; bz = s.b.z; y = c.yaw; x = c.x; z = c.z; }
  } }
}
for (const k in K) console.log((NOM[k] || 'ancien').padEnd(16), (100 * K[k] / tot).toFixed(0) + ' %'); console.log('passes', tot, 'perdues', perdu, '| ballon max', dj.toFixed(1), 'm/s | corps max', coup.toFixed(1), 'm/s | rotation max', wj.toFixed(1), 'rad/s | écart ballon-joueur', dist.toFixed(2), 'm');
att.sort((a, b) => a - b); console.log('attente, écart avec « face au ballon » : 10 %', att[att.length * .1 | 0].toFixed(2), '50 %', att[att.length * .5 | 0].toFixed(2), '90 %', att[att.length * .9 | 0].toFixed(2));
