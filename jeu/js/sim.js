// Trait de génie — moteur de jeu pur (aucun rendu, testable dans Node).
// Repère : ligne de but adverse en z = 0, on attaque vers z négatif, x vers la droite, y vers le haut.
(function (root) {
'use strict';

const GW = 4.4, GH = 2.95, BR = 0.2, FX = 30, GRAV = 15;
const SPD = { ground: 19, lob: 15, shot: 25, loft: 17, volley: 29 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
// longueur d'une foulée complète selon la vitesse : les pieds ne glissent pas
const stride = v => v < 1.8 ? 1.5 : lerp(2.05, 3.75, clamp((v - 1.8) / 5.2, 0, 1));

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
function arc(P, max) {
  const a = P[0], b = P[P.length - 1], dx = b.x - a.x, dz = b.z - a.z, c = hyp(dx, dz); if (c < 1.5) return null;
  const nx = -dz / c, nz = dx / c; let k = 0, q = 0;
  for (const p of P) { const u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (c * c), 0, 1), w = 4 * u * (1 - u); k += ((p.x - a.x) * nx + (p.z - a.z) * nz) * w; q += w * w; }
  k = q ? clamp(k / q, -max * c, max * c) : 0; const o = [];
  for (let i = 0; i < 25; i++) { const u = i / 24, w = 4 * u * (1 - u) * k; o.push({ x: a.x + dx * u + nx * w, z: a.z + dz * u + nz * w }); }
  const R = resample(o, N); R.cur = Math.abs(k) / c; return R;
}

// Transforme un trait dessiné en trajectoire de ballon.
// o : { x, y, z, pts:[{x,z}], goal:{x,y}|null, high, volley }
const N = 49;
function makePath(o) {
  let P = [{ x: o.x, z: o.z }].concat(o.pts || []);
  if (o.goal) P.push({ x: o.goal.x, z: 0 });
  if (P.length < 2) return null;
  P = resample(P, 18);
  if (P.length < 3) return null;
  const shot = !!o.goal; P = arc(P, shot ? (o.volley ? .09 : o.high ? .08 : .15) : o.high ? .10 : .19);
  if (!P) return null;
  const len = plen(P), cur = P.cur;
  if (len < 1.5) return null;
  const y0 = Math.max(BR, o.y || BR);
  const v0 = shot ? (o.volley ? SPD.volley : o.high ? SPD.loft : SPD.shot) * (o.k || 1) * (1 - 1.1 * cur) : o.high ? SPD.lob : SPD.ground;
  const T = [0], X = [], Y = [], Z = [];
  const peak = o.high ? (shot ? clamp(len * .13, 1.6, 3.6) : clamp(len * .22, 2.6, 6)) : (shot ? .2 + len * .012 : 0);
  let s = 0;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    X.push(P[i].x); Z.push(P[i].z);
    let y = shot ? lerp(y0, clamp(o.goal.y, BR, 6), Math.pow(u, 1.25)) : lerp(y0, BR, Math.min(1, u * (o.high ? 1 : 3)));
    y += peak * 4 * u * (1 - u);
    Y.push(Math.max(BR, y));
    if (i) {
      const d = hyp(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
      s += d;
      const v = shot ? v0 * (1 - .08 * u) : o.high ? v0 : v0 * (1 - .22 * u);
      T.push(T[i - 1] + d / v);
    }
  }
  // courbure : écart maximal à la corde
  const ax = X[0], az = Z[0], bx = X[N - 1], bz = Z[N - 1], cl = hyp(bx - ax, bz - az) || 1;
  let curve = 0;
  for (let i = 0; i < N; i++) { const c = ((bx - ax) * (Z[i] - az) - (bz - az) * (X[i] - ax)) / cl; if (Math.abs(c) > Math.abs(curve)) curve = c; }
  return { X, Y, Z, T, len, shot, high: !!o.high, volley: !!o.volley, curve, dur: T[N - 1], ex: X[N - 1], ey: Y[N - 1], ez: Z[N - 1] };
}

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

/* ------------------------------------------------------------------ */
class Sim {
  constructor(L) {
    this.L = { react: L.react ?? .34, dsp: L.dsp ?? 5.2, k: L.k || {}, free: !!L.free };
    const k0 = L.pk || {}; this.pk = { tir: k0.tir || 1, eff: k0.eff || 1, effv: k0.effv || 3, vit: k0.vit || 1 }; this.hero = L.hero ?? -1;
    this.t = 0; this.phase = 'aim'; this.pt = 0; this.why = null;
    this.P = []; this.events = [];
    this.path = null; this.ft = 0; this.off = { x: 0, y: 0, tx: 0, ty: 0 };
    this.bv = { x: 0, y: 0, z: 0 };
    this.volT = 0; this.volY = 0; this.recv = -1; this.last = -1;
    this.aim = { x: 0, z: -1 };
    this.S = { passes: 0, lobs: 0, graze: 0, nut: 0, sombrero: 0, runs: 0, volley: false, bend: 0, curve: 0, dist: 0, high: false, rebound: false, ex: 0, ey: 0 };
    L.a.forEach((q, i) => {
      const p = this.add(0, 'f', q[0], q[1]);
      if (q[2]) p.auto = { x: q[2][0], z: q[2][1] };
    });
    const k = this.add(1, 'k', 0, 1.4);
    k.reach = this.L.k.reach ?? 3.2; k.dive = this.L.k.dive ?? 5.6; k.read = this.L.k.read ?? .46; k.far = 1; k.fast = this.L.k.fast ?? 2.5; k.trick = this.L.k.trick ?? .8; k.wait = this.L.k.wait ?? .1; k.hand = this.L.k.hand ?? 1; k.slip = this.L.k.slip ?? .3; k.err = 0; k.fix = this.L.k.fix ?? .2;
    this.k = k.i;
    (L.d || []).forEach(q => {
      const p = this.add(1, 'f', q[0], q[1]);
      p.type = q[2] || 's';
      if (p.type === 'm') p.mark = q[3] || 0;
      if (p.type === 'r') { p.ra = { x: q[0], z: q[1] }; p.rb = { x: q[3], z: q[4] }; p.rk = 1; }
      if (p.type === 'p') p.psp = q[3] || 2.6;
    });
    const c = this.c = L.c || 0, C = this.P[c];
    const d = hyp(C.x, C.z) || 1;
    this.aim = { x: -C.x / d, z: -C.z / d };
    this.b = { x: C.x + this.aim.x * .7, y: BR, z: C.z + this.aim.z * .7 };
    for (const p of this.P) { p.yaw = Math.atan2(this.b.x - p.x, this.b.z - p.z); }
    C.yaw = Math.atan2(this.aim.x, this.aim.z); C.x = this.b.x - this.aim.x * .55 + this.aim.z * .36; C.z = this.b.z - this.aim.z * .55 - this.aim.x * .36;
    this.placeKeeper(1); this.hist = [c];
  }

  add(team, role, x, z) {
    const p = {
      i: this.P.length, team, role, type: role === 'k' ? 'k' : 's', x, z, hx: x, hz: z, yaw: 0, v: 0, vx: 0, vz: 0,
      lf: 0, cel: null, run: null, ri: 0, auto: null, mark: -1, anim: 'move', at: 9, ph: (this.P.length * 1.7) % 6, ax: 0, ay: 0,
      react: 0, tx: null, tz: 0, nut: false, near: 9, down: 0, wind: 0, y: 0
    };
    this.P.push(p); return p;
  }

  clone() {
    const c = Object.create(Sim.prototype), ev = this.events;
    this.events = [];
    Object.assign(c, structuredClone(Object.assign({}, this)));
    this.events = ev;
    return c;
  }

  ev(e, o) { this.events.push(Object.assign({ e }, o)); }
  drain() { const e = this.events; this.events = []; return e; }
  play(p, anim, ax, ay) { p.anim = anim; p.at = 0; p.ax = ax || 0; p.ay = ay || 0; }

  move(p, tx, tz, sp, dt, slow) {
    const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz);
    let want = sp;
    if (slow !== 0) want = Math.min(sp, d * 5);
    if (d < .06) want = 0;
    const ux = d ? dx / d : 0, uz = d ? dz / d : 0;
    const a = 26 * dt, ex = ux * want - p.vx, ez = uz * want - p.vz, e = hyp(ex, ez);
    const k = e > a ? a / e : 1;
    p.vx += ex * k; p.vz += ez * k;
    p.x += p.vx * dt; p.z += p.vz * dt;
    p.v = hyp(p.vx, p.vz);
  }
  face(p, yaw, dt, rate) {
    let d = yaw - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    p.yaw += d * Math.min(1, dt * (rate || 10));
  }
  faceBall(p, dt) { this.face(p, Math.atan2(this.b.x - p.x, this.b.z - p.z), dt); }
  faceMove(p, dt) { if (p.v > 1) this.face(p, Math.atan2(p.vx, p.vz), dt, 12); else this.faceBall(p, dt); }

  placeKeeper(dt) {
    const k = this.P[this.k], b = this.b;
    const out = clamp(b.z * .1, .5, 2.2), d = hyp(b.x, b.z) || 1;
    let tx = clamp(b.x / d * (out + 1.4), -GW + 1, GW - 1), tz = clamp(b.z / d * out, .4, 2.4);
    if (dt >= 1) { k.x = tx; k.z = tz; return; }
    this.move(k, tx, tz, k.fast, dt); this.faceBall(k, dt);
  }

  setAim(x, z) { const d = hyp(x, z); if (d > .01) { this.aim.x = x / d; this.aim.z = z / d; } }

  // Fait courir un coéquipier le long d'un trait.
  sendRun(i, pts) {
    const p = this.P[i];
    let q = [{ x: p.x, z: p.z }].concat(pts);
    q = smooth(resample(q, 10), 2);
    p.run = q.slice(1).map(o => ({ x: clamp(o.x, -FX + 1, FX - 1), z: clamp(o.z, 1.2, 60) }));
    p.ri = 0; p.auto = null;
    this.S.runs++;
    this.ev('run', { i });
  }

  running() { return this.P.some(p => p.team === 0 && p.run); }

  kick(path) {
    const c = this.P[this.c];
    this.path = path; this.ft = 0; this.off = { x: 0, y: 0, tx: 0, ty: 0 };
    this.phase = 'fly'; this.pt = 0; this.last = this.c;
    this.wasVol = path.volley;
    this.volT = 0;
    this.play(c, 'kick', path.high ? 1 : 0, path.volley ? 1 : 0);
    c.yaw = Math.atan2(path.X[4] - path.X[0], path.Z[4] - path.Z[0]);
    if (!path.shot) { this.S.passes++; if (path.high) this.S.lobs++; }
    else { this.S.curve = Math.abs(path.curve); this.S.dist = hyp(path.X[0], path.Z[0]); this.S.high = path.high; this.S.volley = path.volley; this.S.bend = 0; }
    for (const p of this.P) {
      p.tx = null; p.nut = false; p.near = 9; p.nearY = 0; p.nearSet = p.grazed = p.over = false;
      p.react = this.L.react * (p.type === 'w' ? 1.6 : 1);
      if (p.team === 0 && p.auto && p.i !== this.c) { p.run = [p.auto]; p.ri = 0; p.auto = null; }
    }
    const k = this.P[this.k]; k.commit = false; k.done = false; k.err = Math.sin(path.ex * 91.7 + path.ey * 57.3 + path.len * 33.1) * k.slip; // petite erreur de lecture, la même pour un même tir
    k.guess = null; k.down = 0;
    // de loin, le gardien a le temps de lire la frappe
    k.far = 1 + clamp((hyp(path.X[0], path.Z[0]) - 13) * .055, 0, .75);
    this.recv = path.shot ? -1 : this.findReceiver(path);
    this.ev('kick', { shot: path.shot, high: path.high, volley: path.volley, len: path.len });
  }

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

  fail(why, i) { if (this.phase === 'fail' || this.phase === 'goal') return; this.phase = 'fail'; this.pt = 0; this.why = why; this.ev('fail', { why, i }); }

  receive(p) {
    const b = this.b, vol = !!(this.path && this.path.high && b.y > .75 && this.phase === 'fly');
    this.c = p.i; this.phase = 'aim'; this.pt = 0; p.run = null; this.hist.push(p.i); this.play(p, 'ctrl');
    for (const q of this.P) { q.tx = null; if (q.team === 0 && q.run && q.ri >= q.run.length) q.run = null; }
    const d = hyp(b.x, b.z) || 1;
    this.setAim(-b.x / d, -b.z / d);
    if (vol) { this.volT = 1; this.volY = Math.min(b.y, 1.5); b.y = this.volY; }
    else { b.y = BR; this.volT = 0; }
    this.path = null;
    this.ev('recv', { i: p.i, vol });
  }

  // Appelé en temps réel : une volée se joue avant que le ballon ne touche le sol.
  volley(dtReal, span) {
    if (this.phase !== 'aim' || this.volT <= 0) return;
    this.volT -= dtReal / (span || 2.6);
    if (this.volT <= 0) { this.volT = 0; this.b.y = BR; this.ev('bounce', { v: 2 }); }
    else this.b.y = BR + (this.volY - BR) * (1 - Math.pow(1 - this.volT, 2.4));
  }
  canVolley() { return this.volT > 0 && this.b.y > .5; }

  step(dt) {
    while (dt > 1e-6) { const h = Math.min(dt, 1 / 60); this.sub(h); dt -= h; }
  }

  sub(dt) {
    this.t += dt; this.pt += dt;
    for (const p of this.P) { p.at += dt; if (p.down > 0) p.down -= dt; }
    const f = this[this.phase + 'Step'];
    if (f) f.call(this, dt);
    for (const p of this.P) p.ph += p.v * dt / stride(p.v);
  }

  mateStep(p, dt) {
    if (p.run) {
      const q = p.run[p.ri];
      if (!q) { p.run = null; return; }
      this.move(p, q.x, q.z, 7.4 * this.pk.vit, dt, p.ri < p.run.length - 1 ? 0 : 1);
      if (hyp(q.x - p.x, q.z - p.z) < (p.ri < p.run.length - 1 ? .9 : .25)) { p.ri++; if (p.ri >= p.run.length) p.run = null; }
      this.faceMove(p, dt);
    } else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
  }

  defStep(p, dt) {
    const L = this.L, b = this.b;
    if (p.type === 'p') {
      this.move(p, b.x, b.z, p.psp, dt, 0); this.faceMove(p, dt);
    } else if (p.type === 'm') {
      const m = this.P[p.mark], d = hyp(m.x, m.z) || 1;
      this.move(p, m.x - m.x / d * 1.9, m.z - m.z / d * 1.9, L.dsp * .9, dt);
      if (p.v > 2) this.faceMove(p, dt); else this.faceBall(p, dt);
    } else if (p.type === 'r') {
      const q = p.rk ? p.rb : p.ra;
      this.move(p, q.x, q.z, 3.4, dt); this.faceMove(p, dt);
      if (hyp(q.x - p.x, q.z - p.z) < .4) p.rk = 1 - p.rk;
    } else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
  }

  aimStep(dt) {
    const b = this.b, c = this.P[this.c];
    const sd = c.lf ? -.30 : .30; this.move(c, b.x - this.aim.x * .55 + this.aim.z * sd, b.z - this.aim.z * .55 - this.aim.x * sd, 6, dt); // ballon côté pied fort
    this.face(c, Math.atan2(this.aim.x, this.aim.z), dt, 14);
    for (const p of this.P) {
      if (p.i === this.c) continue;
      if (p.team === 0) this.mateStep(p, dt);
      else if (p.role === 'k') { if (p.down <= 0) this.placeKeeper(dt); }
      else {
        this.defStep(p, dt);
        if (hyp(p.x - b.x, p.z - b.z) < 1.05) { this.play(p, 'slide'); this.play(c, 'fall'); return this.fail('tacle', p.i); }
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
      const d = hyp(a.X[i] - p.x, a.Z[i] - p.z) - .7;
      if (d <= this.L.dsp * Math.max(0, t - .06)) return { x: a.X[i], z: a.Z[i] };
    }
    return null;
  }

  flyStep(dt) {
    const a = this.path, b = this.b, px = b.x, pz = b.z, S = this.S;
    this.ft += dt;
    const o = this.off, mr = this.pk.effv * dt;
    o.x += clamp(o.tx - o.x, -mr, mr); o.y += clamp(o.ty - o.y, -mr * .6, mr * .6);
    const q = pathAt(a, this.ft), env = Math.min(1, this.ft / a.dur * 1.6);
    b.x = q.x + o.x * env; b.z = q.z; b.y = Math.max(BR, q.y + o.y * env);
    if (a.shot) S.bend = Math.max(S.bend, Math.abs(o.x));
    this.bv.x = (b.x - px) / dt; this.bv.z = (b.z - pz) / dt;
    const ci = q.i;

    for (const p of this.P) {
      if (p.role === 'k') continue;
      if (p.i === this.last && this.recv !== p.i) { this.move(p, p.x, p.z, 0, dt); continue; }
      if (p.team === 0) {
        if (p.i === this.recv) {
          const tx = a.ex + o.x, tz = a.ez;
          this.move(p, tx, tz, 7.8 * this.pk.vit, dt); if (p.v > 2.5) this.faceMove(p, dt); else this.faceBall(p, dt);
          const d = hyp(p.x - b.x, p.z - b.z);
          if (d < 1 && b.y < 1.75 && this.ft > a.dur * .4 && ((ci > N * .9) || hyp(p.x - tx, p.z - tz) > hyp(p.x - b.x, p.z - b.z) + 1.5 || this.ft > a.dur * .97)) return this.receive(p);
        } else this.mateStep(p, dt);
        continue;
      }
      // défenseurs
      p.react -= dt;
      const d = hyp(p.x - b.x, p.z - b.z);
      if (b.y < 2.25 || p.nearSet) { if (d < p.near) { p.near = d; p.nearY = b.y; p.nearSet = true; } }
      else if (d < 1.1 && !p.over) { p.over = true; S.sombrero++; this.ev('sombrero', { i: p.i }); }
      if (p.type === 'w') {
        if (a.shot && p.react < 0 && p.anim !== 'jump' && d < 14) this.play(p, 'jump');
        const jy = p.anim === 'jump' ? Math.max(0, Math.sin(Math.min(1, p.at / .62) * Math.PI)) * .5 : 0; p.y = jy;
        if (d < .62 && b.y < 2.3 + jy && b.y > jy - .1) { this.loose(-this.bv.x * .15, 2.5, Math.abs(this.bv.z) * .3); this.ev('block', { i: p.i }); return; }
        continue;
      }
      if (p.react <= 0) {
        if (p.tx === null) { const it = this.intercept(p); if (it) { p.tx = it.x; p.tz = it.z; p.hot = true; } else { p.tx = NaN; } }
        if (p.tx === p.tx) this.move(p, p.tx, p.tz, this.L.dsp * 1.05, dt);
        else if (this.recv >= 0) { const r = this.P[this.recv], gd = hyp(a.ex, a.ez) || 1; this.move(p, a.ex - a.ex / gd * 2.2, a.ez - a.ez / gd * 2.2, this.L.dsp * .8, dt); }
        else this.move(p, p.x, p.z, 0, dt);
        if (p.v > 1.5) this.faceMove(p, dt); else this.faceBall(p, dt);
      } else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
      if (!p.nut && d < .85 && b.y < 2.05) {
        const vl = hyp(this.bv.x, this.bv.z) || 1;
        const perp = Math.abs((p.x - b.x) * this.bv.z - (p.z - b.z) * this.bv.x) / vl;
        if (b.y < .5 && perp < .27 && p.v < .9) { p.nut = true; S.nut++; this.ev('nut', { i: p.i }); }
        else {
          this.play(p, b.y > 1.2 ? 'jump' : 'slide');
          this.bv.x = 0; this.bv.z = 0; this.b.y = Math.min(b.y, 1.2);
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
      if (d < 1.1 && b.y < 2.7) { this.play(k, 'catch'); return this.fail('gardien', k.i); }
    }
    if (this.phase !== 'fly') return;

    if (this.ft >= a.dur) {
      if (a.shot) return this.atGoal();
      const i = N - 1, vx = (a.X[i] - a.X[i - 3]), vz = (a.Z[i] - a.Z[i - 3]), l = hyp(vx, vz) || 1, v = a.high ? 6 : 9;
      this.loose(vx / l * v, a.high ? 3 : 0, vz / l * v);
    }
  }

  keeperShot(k, dt) {
    const a = this.path, b = this.b, rem = a.dur - this.ft, o = this.off;
    if (!k.commit) {
      // lit la trajectoire : se laisse tromper par la courbe et par l'effet donné ensuite
      let j = N - 1; while (j > 0 && a.Z[j] < k.z) j--; // là où le ballon passera devant lui
      const gx = a.X[j] + o.x - clamp(a.curve * .22, -k.trick, k.trick) + k.err;
      if (this.ft > k.wait) { this.move(k, clamp(gx, -GW + .5, GW - .5), a.high ? .45 : k.z, k.fast * (a.high ? 1.1 : .7), dt); } else this.move(k, k.x, k.z, 0, dt);
      this.faceBall(k, dt);
      if (rem <= k.read * k.far) {
        k.commit = true;
        const gy = a.Y[j];
        k.guess = { x: gx, y: clamp(gy + o.y, .2, 3.25) };
        const reach = Math.min(k.reach + (k.far - 1), k.dive * Math.max(.05, Math.min(rem, a.dur - .1)));
        k.d = clamp(k.guess.x - k.x, -reach, reach); k.x0 = k.x; k.T = Math.max(.12, rem);
        this.play(k, Math.abs(k.d) > .75 ? 'dive' : (k.guess.y > 1.7 ? 'jump' : 'catch'), k.d, k.guess.y);
        k.vx = k.vz = 0; k.v = 0; k.down = 1.5;
      }
    } else {
      if (!k.done) { // en plein vol, il corrige encore un peu : l'effet tardif ne suffit plus à le battre
        let j = N - 1; while (j > 0 && a.Z[j] < k.z) j--; const c = k.fix * dt, w = a.X[j] + o.x - k.x0;
        if (Math.abs(k.d) > .3 && Math.sign(w) === Math.sign(k.d)) k.d += clamp(clamp(w, -k.reach - .4, k.reach + .4) - k.d, -c, c); k.guess.y += clamp(clamp(a.Y[j] + o.y, .2, 3.25) - k.guess.y, -c, c); k.ax = k.d; k.ay = k.guess.y;
      }
      const u = clamp(k.at / k.T, 0, 1.25), e = u < 1 ? 1 - (1 - u) * (1 - u) : 1;
      k.x = k.x0 + k.d * .6 * e;
      this.face(k, 0, dt, 12);
      if (!k.done && b.z <= k.z + .1) {
        k.done = true;
        const hx = k.x0 + k.d, hy = clamp(k.guess.y, .25, 3.25), lo = Math.abs(k.d) < .75;
        const x1 = lo ? k.x0 : k.x0 + k.d * .3, y1 = lo ? .3 : lerp(.8, hy, .5), x2 = lo ? k.x0 + k.d * .7 : hx, y2 = lo ? Math.max(1.9, hy) : hy;
        const vx = x2 - x1, vy = y2 - y1, m = vx * vx + vy * vy || 1, s = clamp(((b.x - x1) * vx + (b.y - y1) * vy) / m, 0, 1);
        const d = hyp(b.x - (x1 + vx * s), b.y - (y1 + vy * s));
        k.miss = d;
        if (d < .33 * k.hand) { this.held = true; return this.fail('arret', k.i); }
        if (d < .62 * k.hand) {
          const side = Math.sign(b.x - k.x0) || 1;
          this.ev('parry', { i: k.i }); S_reb(this);
          this.loose(side * 7.5, 3.5, 5);
        }
      }
    }
  }

  atGoal() {
    const b = this.b, r = BR + .06, S = this.S;
    b.z = 0; S.ex = b.x; S.ey = b.y;
    const inX = Math.abs(b.x), post = Math.abs(inX - GW) < r && b.y < GH + r, bar = Math.abs(b.y - GH) < r && inX < GW + r;
    if (post || bar) {
      this.ev('post', { bar }); S_reb(this);
      this.loose((post ? Math.sign(b.x) * (inX > GW ? 1 : -1) * 4 : this.bv.x * .3), bar ? (b.y > GH ? 5 : -1) : 2, 8.5);
      return;
    }
    if (inX < GW && b.y < GH) return this.score();
    this.fly = true;
    this.bv.y = 2; this.ev('wide', {});
    this.fail('acote', -1);
  }

  score() {
    this.phase = 'goal'; this.pt = 0;
    this.bv.y = this.path ? -.5 : 0;
    this.ev('goal', { x: this.b.x, y: this.b.y, scorer: this.last });
    const c = this.P[this.last]; this.cel = c.cel || ['plane', 'knees', 'cheer', 'point', 'plane', 'cross'][(this.last * 7 + this.S.passes + this.P.length) % 6];
  }

  loose(vx, vy, vz) {
    this.phase = 'loose'; this.pt = 0; this.path = null; this.recv = -1;
    this.bv.x = vx; this.bv.y = vy; this.bv.z = vz;
    for (const p of this.P) { p.tx = null; p.near = 9; }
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
    const near = t => this.P.filter(p => p.team === t && p.role === 'f').sort((m, n) => hyp(m.x - b.x, m.z - b.z) - hyp(n.x - b.x, n.z - b.z)).slice(0, 2);
    const go = near(0).concat(near(1));
    for (const p of this.P) {
      p.y = Math.max(0, p.y - dt * 2);
      if (p.role === 'k') {
        if (p.down <= 0) this.placeKeeper(dt); else if (p.commit) { const u = clamp(p.at / p.T, 0, 1.25), e = u < 1 ? 1 - (1 - u) * (1 - u) : 1; p.x = p.x0 + p.d * .6 * e; }
        if (p.down <= 0 && hyp(p.x - b.x, p.z - b.z) < 1.1 && b.y < 2) { this.play(p, 'catch'); return this.fail('gardien', p.i); }
        continue;
      }
      if (go.includes(p) && this.pt > .12 + (p.team ? this.L.react * .8 : .1)) {
        this.move(p, fx, fz, p.team ? this.L.dsp : 7.4, dt, 0); this.faceMove(p, dt);
        if (this.pt > .22 && hyp(p.x - b.x, p.z - b.z) < .85 && b.y < 1.5) {
          if (p.team === 0) return this.receive(p);
          this.play(p, 'slide'); return this.fail('perdu', p.i);
        }
      } else if (p.team === 0) this.mateStep(p, dt);
      else { this.move(p, p.x, p.z, 0, dt); this.faceBall(p, dt); }
    }
    if (b.z < 0) {
      if (Math.abs(b.x) < GW && b.y < GH) { this.S.ex = b.x; this.S.ey = b.y; return this.score(); }
      return this.fail('sortie', -1);
    }
    if (Math.abs(b.x) > FX + .5 || b.z > 62) return this.fail('sortie', -1);
    if (this.pt > 6) return this.fail('perdu', -1);
  }

  goalStep(dt) {
    const b = this.b, v = this.bv;
    this.ballFree(dt);
    // le filet retient le ballon
    const back = -(1 + .9 * (1 - clamp(b.y / GH, 0, 1)));
    if (b.z < back + BR) { b.z = back + BR; v.z = Math.abs(v.z) * .06; v.x *= .3; if (!this.net) { this.net = true; this.ev('net', { x: b.x, y: b.y }); } }
    if (Math.abs(b.x) > GW - BR) { b.x = Math.sign(b.x) * (GW - BR); v.x *= -.1; }
    if (b.y > GH - .2 && b.z < 0) { b.y = GH - .2; v.y = Math.min(0, v.y); }
    const c = this.P[this.last], side = c.x > 0 ? 1 : -1, cx = c.cx ?? (c.cx = clamp(c.x + side * 6, -17, 17)), cz = c.cz ?? (c.cz = clamp(c.z - 5, 4, 22));
    for (const p of this.P) {
      p.y = Math.max(0, p.y - dt * 2);
      if (p.role === 'k') { if (p.commit && p.at < p.T * 1.3) { const u = clamp(p.at / p.T, 0, 1), e = 1 - (1 - u) * (1 - u); p.x = p.x0 + p.d * .6 * e; } continue; }
      if (p.team === 0) {
        if (p === c) {
          const d = hyp(cx - p.x, cz - p.z);
          if (this.pt < .35) this.move(p, p.x, p.z, 0, dt);
          else if (d > .5 && !p.cd) { this.move(p, cx, cz, 7.2, dt, 0); this.faceMove(p, dt); if (this.cel === 'plane' && p.anim !== 'plane') this.play(p, 'plane'); else if (this.cel !== 'plane' && p.anim !== 'move') this.play(p, 'move'); if (this.cel === 'knees' && d < 3.6) { p.cd = 1; this.play(p, 'knees'); } }
          else {
            if (!p.cd) { p.cd = 1; this.play(p, this.cel === 'plane' ? 'cheer' : this.cel); }
            const s = Math.max(0, p.v - 6 * dt), k = p.v ? s / p.v : 0; p.vx *= k; p.vz *= k; p.v = s; p.x += p.vx * dt; p.z += p.vz * dt;
            this.face(p, .35 * -side, dt, 5);
          }
        } else if (this.pt > .5) {
          const an = p.i * 2.1, tx = cx + Math.sin(an) * 1.7, tz = cz + Math.cos(an) * 1.5 - .3;
          this.move(p, tx, tz, 6.6, dt); if (p.v > 1.5) this.faceMove(p, dt); else { this.face(p, Math.atan2(c.x - p.x, c.z - p.z), dt); if (p.anim !== 'cheer') this.play(p, 'cheer'); }
        } else this.move(p, p.x, p.z, 0, dt);
      } else {
        this.move(p, p.x, p.z, 0, dt);
        if (this.pt > .5 && p.anim !== 'sad') this.play(p, 'sad');
      }
    }
  }

  failStep(dt) {
    const b = this.b;
    if (this.held) { const k = this.P[this.k]; b.x = k.x + (k.d || 0) * .4; b.z = k.z + .3; b.y = Math.max(BR, (k.guess ? k.guess.y : 1) - this.pt * 2.4); if (k.at < k.T * 1.3) { const u = clamp(k.at / k.T, 0, 1); k.x = k.x0 + k.d * .6 * (1 - (1 - u) * (1 - u)); } }
    else if (this.why === 'gardien') { const k = this.P[this.k]; b.x = lerp(b.x, k.x + Math.sin(k.yaw) * .45, dt * 14); b.z = lerp(b.z, k.z + Math.cos(k.yaw) * .45, dt * 14); b.y = lerp(b.y, 1.2, dt * 14); }
    else if (this.why === 'interception' || this.why === 'tacle' || this.why === 'perdu') { this.ballFree(dt); }
    else { this.ballFree(dt); if (b.z < -9) { b.z = -9; this.bv.z *= -.3; } }
    for (const p of this.P) {
      p.y = Math.max(0, p.y - dt * 2);
      if (p.role === 'k') continue;
      this.move(p, p.x, p.z, 0, dt);
      if (p.team === 0 && this.pt > .45 && p.anim !== 'sad' && p.anim !== 'fall') this.play(p, 'sad');
    }
  }
}
function S_reb(s) { s.S.rebound = true; }

/* ------------------------------------------------------------------ */
// Joueur automatique : sert à garantir qu'une situation est gagnable.
function options(s, wide) {
  const b = s.b, o = [], vol = s.canVolley();
  const mk = (ex, ez, goalY, curve, high, extra) => {
    const dx = ex - b.x, dz = ez - b.z, pts = [];
    for (let i = 1; i < 10; i++) { const u = i / 10, k = curve * 4 * u * (1 - u); pts.push({ x: b.x + dx * u - dz * k, z: Math.max(.2, b.z + dz * u + dx * k) }); }
    if (goalY === null) pts.push({ x: ex, z: ez });
    const p = makePath({ x: b.x, y: b.y, z: b.z, pts, goal: goalY === null ? null : { x: ex, y: goalY }, high, volley: vol && goalY !== null });
    if (p) o.push(Object.assign({ path: p }, extra));
  };
  if (b.z < 30) {
    for (const x of [-3.9, 3.9, -2.4, 2.4]) for (const y of [.45, 2.5]) for (const c of [0, .07, -.07, .14, -.14]) mk(x, 0, y, c, false, { k: 'tir' });
    for (const x of [-3.7, 3.7, 0]) for (const c of [0, .08, -.08]) mk(x, 0, 2.3, c, true, { k: 'louche' });
  }
  for (const p of s.P) {
    if (p.team !== 0 || p.i === s.c) continue;
    for (const [ox, oz] of wide ? [[0, 0], [0, -4], [3, -3], [-3, -3], [0, -8]] : [[0, 0], [0, -4]])
      for (const h of [false, true]) for (const c of h ? [0] : [0, .09, -.09, .18, -.18]) {
        const x = p.x + ox, z = p.z + oz; if (z < 2) continue;
        mk(x, z, null, c, h, { k: 'passe', to: p.i });
      }
  }
  return o;
}
function runOut(s, bend) { let g = 0; do { s.step(1 / 40); g++; if (bend && s.phase === 'fly' && s.P[s.k].commit) s.off.tx = bend; } while ((s.phase === 'fly' || s.phase === 'loose') && g < 400); return s.phase; }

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
        c.kick(o.path); const ph = runOut(c), L = st.len + o.path.len;
        if (o.k !== 'passe') { R.shots++; if (ph === 'goal') R.shotWins++; }
        if (ph === 'goal') { R.wins++; if (!R.best || L < R.best.len) R.best = { len: L, passes: c.S.passes, steps: st.steps.concat(o.k + (o.to ?? '')), S: c.S }; if (opt.first) { R.tried = max + 1; return; } }
        else if (ph === 'aim' && d > 1 && !(R.best && L > R.best.len * 1.3)) rec(c, d - 1, L, st.steps.concat(o.k + (o.to ?? '') + (o.path.high ? 'H' : '')));
      }
    }
  })(sim, opt.depth, 0, []);
  return R;
}

root.TG = Object.assign(root.TG || {}, { options, runOut, Sim, stride, makePath, pathAt, solve, rng, clamp, lerp, hyp, resample, smooth, plen, GW, GH, BR, FX, N });
})(typeof window !== 'undefined' ? window : globalThis);
