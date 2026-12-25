// Ce que la vidéo d'une vraie partie a montré : délai entre le doigt et le ballon, durée des passes, tirs « Bouchés » alors que le trait passe à côté, coéquipiers collés au receveur.
// node reactif.js [actions=80] [départ=0]     JEU=/autre/jeu compare deux versions
const J = process.env.JEU || '../jeu'; require(J + '/js/sim.js'); require(J + '/js/levels.js');
const T = globalThis.TG, n = +process.argv[2] || 80, d0 = +process.argv[3] || 0, K = Object.keys(T.SIT).filter(k => k !== 'pen'), pk = { tir: 1, eff: 1, effv: 3, vis: 1.1, vit: 1, enc: 1 };
const D = {}, V = { '6-11 m': [], '11-17 m': [], '17-26 m': [] }, B = { 'moins de .5 m': [0, 0], '.5 à 1 m': [0, 0], '1 à 1.6 m': [0, 0], 'plus de 1.6 m': [0, 0] }, C = { recu: [], apres: [] }; let etats = 0, ouverts = 0;
const med = a => { a.sort((x, y) => x - y); const q = u => a.length ? a[Math.floor((a.length - 1) * u)] : 0; return `médiane ${q(.5).toFixed(2)}  neuf sur dix sous ${q(.9).toFixed(2)}  max ${q(1).toFixed(2)}  (${a.length})`; };
const proche = s => { let m = 99; const c = s.P[s.c]; for (const p of s.P) if (!p.team && !p.g && p.i !== s.c) m = Math.min(m, Math.hypot(p.x - c.x, p.z - c.z)); return m; };
function delai(s, P) { const k = s.clone(), m = k.mort(), st = k.corps(P); k.strike(P); let g = 0; while (k.phase === 'aim' && !k.porte && g++ < 200) k.step(1 / 60); if (k.phase !== 'fly') return null; const nom = (m ? 'arrêté, ' : 'en jeu, ') + (P.shot ? 'tir' : 'passe'); (D[nom] = D[nom] || []).push(g / 60); void st; return k; }
function tirs(s) {
  const b = s.b, dist = Math.hypot(b.x, b.z); if (dist > 22 || dist < 7 || Math.abs(b.x) > b.z * 1.3 || s.mort()) return; etats++; let ouv = 0;
  for (const tx of [-2.9, 2.9]) for (const cv of [0, .07, -.07, .14, -.14]) {
    const pts = []; for (let j = 1; j < 10; j++) { const u = j / 10, k = cv * 4 * u * (1 - u); pts.push({ x: b.x + (tx - b.x) * u + b.z * k, z: b.z * (1 - u) + (tx - b.x) * k }); }
    let m = 9; for (const p of s.P) if (p.team === 1 && p.role === 'f') for (let i = 0; i <= 40; i++) { const u = i / 40, k = cv * 4 * u * (1 - u); m = Math.min(m, Math.hypot(b.x + (tx - b.x) * u + b.z * k - p.x, b.z * (1 - u) + (tx - b.x) * k - p.z)); }
    const P = T.geste(s, { pts, goal: { x: tx, y: 1 }, pw: .45 }); if (!P) continue; const q = new T.Prevu(s, P); q.pas(1e3); const o = B[m < .5 ? 'moins de .5 m' : m < 1 ? '.5 à 1 m' : m < 1.6 ? '1 à 1.6 m' : 'plus de 1.6 m']; o[0]++; if (q.r === 'coupe') o[1]++; else ouv = 1;
  } ouverts += ouv;
}
for (let i = d0; i < d0 + n; i++) {
  const L = T.action(.12 + .5 * (i % 7) / 6, 300 + i * 53, { v: 3, kind: K[i % K.length], hero: 1, pk }), s = new T.Sim(L); if (s.phase !== 'aim' && T.runOut(s) !== 'aim') continue; const r = T.rng(i + 9);
  for (let t = 0; t < 4 && s.phase === 'aim'; t++) {
    for (let q = 0; q < 70; q++) s.step(1 / 60 * L.slow); if (s.phase !== 'aim') break; tirs(s); let best = null, bv = -1e9;
    for (const o of T.options(s)) { const j = new T.Prevu(s, o.path); j.pas(1e3); if (j.r !== 'ok') continue; if (o.path.shot) { delai(s, o.path); continue; } const v = r() * 6 - o.path.ez * .1; if (v > bv) { bv = v; best = o.path; } } if (!best) break;
    const k = delai(s, best); if (k) { const l = best.len, f = l < 6 ? null : l < 11 ? '6-11 m' : l < 17 ? '11-17 m' : l < 26 ? '17-26 m' : null; let g = 0; while (k.phase === 'fly' && g++ < 400) k.step(1 / 60); if (k.phase === 'aim') { if (f) V[f].push(g / 60); C.recu.push(proche(k)); for (let q = 0; q < 36 && k.phase === 'aim'; q++) k.step(1 / 60); if (k.phase === 'aim') C.apres.push(proche(k)); } }
    s.strike(best); let g = 0; while ((s.phase === 'aim' && (s.prep || s.porte) || s.phase === 'fly') && g++ < 600) s.step(1 / 60);
  }
}
console.log('du doigt levé au ballon qui part (s)'); for (const k in D) console.log('  ', k.padEnd(15), med(D[k])); console.log('durée d’une passe (s)'); for (const k in V) console.log('  ', k.padEnd(15), med(V[k]));
console.log('tirs coupés selon la place laissée par le trait'); for (const k in B) console.log('  ', k.padEnd(15), (100 * B[k][1] / (B[k][0] || 1)).toFixed(0) + ' %', `(${B[k][0]})`); console.log('   positions où au moins un tir passe', (100 * ouverts / etats).toFixed(0) + ' %', `(${etats})`);
for (const k in C) { const a = C[k]; console.log(k === 'recu' ? 'coéquipier le plus proche au contrôle' : 'une demi-seconde après', ' à moins de 2 m', (100 * a.filter(x => x < 2).length / a.length).toFixed(0) + ' %', ' de 3,5 m', (100 * a.filter(x => x < 3.5).length / a.length).toFixed(0) + ' %', `(${a.length})`); }
