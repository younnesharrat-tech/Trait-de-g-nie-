// Le ballon se lève-t-il peu à peu ? Le bout du trait glisse de côté, 5 cm à la fois, au-dessus d'un défenseur : plus grand saut de hauteur, de forme et de durée d'un pas à l'autre.
// node progressif.js [actions=40] [doigt=.35]. JEU=/autre/jeu compare deux versions. Donne aussi la part de passes qui arrivent selon l'écart entre le trait et le défenseur.
const J = process.env.JEU || __dirname + '/../jeu'; require(J + '/js/sim.js'); require(J + '/js/levels.js'); const T = globalThis.TG, n = +(process.argv[2] || 40), pw = +(process.argv[3] || .35);
const K = ['place', 'contre', 'bas', 'loin', 'tir', 'deuxun', 'renverse'], M = { passe: [], tir: [] }, q = (A, f) => A.sort((a, b) => a - b)[Math.min(A.length - 1, A.length * f | 0)], E = {};
const haut = P => { let m = 0; for (const y of P.Y) m = Math.max(m, y); return m; };
for (let e = 0; e < n; e++) for (const tir of [0, 1]) {
  const L = T.action(.5, 11 + e * 37, { v: 0, kind: K[e % K.length], hero: 1 }), s = new T.Sim(L); if (s.phase !== 'aim') T.runOut(s); if (s.phase !== 'aim' || s.mort()) continue; for (let i = 0; i < 20; i++) s.step(1 / 60); const b = s.b; if (tir && (b.z > 27 || Math.abs(b.x) > b.z)) continue;
  for (const p of s.P) if (p.team === 1 && p.role === 'f' && p.z < b.z - 2) {
    const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < 3 || d > 14) continue; const ux = (p.x - b.x) / d, uz = (p.z - b.z) / d, l = tir ? 0 : d + 7; let a = null;
    for (let o = -2; o <= 2.001; o += .05) { // o : écart entre le trait et le défenseur
      const w = o / d, dx = ux + uz * w, dz = uz - ux * w; let P; if (tir) { const x = b.x - dx / dz * b.z; if (Math.abs(x) > 3.4) { a = null; continue; } P = T.geste(s, { pts: [], goal: { x, y: .8 }, pw }); } else P = T.geste(s, { pts: Array.from({ length: 9 }, (_, i) => ({ x: b.x + dx * l * (i + 1) / 9, z: Math.max(1, b.z + dz * l * (i + 1) / 9) })), pw });
      if (!P || P.cr) { a = null; continue; } if (a) M[tir ? 'tir' : 'passe'].push([Math.abs(haut(P) - haut(a)), Math.max(...P.X.map((x, i) => Math.hypot(x - a.X[i], P.Z[i] - a.Z[i]))), Math.abs(P.dur - a.dur)]); a = P;
      const c = Math.min(4, Math.round(Math.abs(o) / .3)); if (Math.abs(Math.abs(o) / .3 - Math.round(Math.abs(o) / .3)) > .1 || Math.abs(o) > 1.25) continue; const k = s.clone(); k.kick(P); let t = 0, r = ''; while (k.phase === 'fly' && t++ < 400) { k.step(1 / 60); if (k.P[p.i].stun > 0 || k.why === 'interception' && k.win === p.i || k.events.some(v => v.e === 'block' && v.i === p.i)) { r = 'x'; break; } } const g = E[(tir ? 'tir   ' : 'passe ') + (c * .3).toFixed(1)] = E[(tir ? 'tir   ' : 'passe ') + (c * .3).toFixed(1)] || [0, 0, 0]; g[0]++; if (!r) g[1]++; g[2] += haut(P);
    }
  }
}
for (const k in M) { const A = M[k]; for (const [i, t, u] of [[0, 'hauteur', 'm'], [1, 'forme', 'm'], [2, 'durée', 's']]) { const V = A.map(v => v[i]); console.log(`${k.padEnd(6)} ${t.padEnd(8)} d'un pas (5 cm) à l'autre : 99 % sous ${q(V, .99).toFixed(2)} ${u}, pire ${q(V, 1).toFixed(2)} ${u} (${V.length})`); } }
for (const k of Object.keys(E).sort()) console.log(`${k} m du défenseur : passe devant lui ${(100 * E[k][1] / E[k][0]).toFixed(0).padStart(3)} %, hauteur ${(E[k][2] / E[k][0]).toFixed(1)} m (${E[k][0]})`);
