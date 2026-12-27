// KickLine Soccer — sons synthétisés : frappe, public (rumeur, chants, mains, tambour), vagues, vent, pluie, sifflet, filet, crayon.
(function (root) {
'use strict';
let ac = null, out = null, noise = null, crowd = null, crowdF = null, pen = null, on = true, base = .05, bus = null, nat = null, natF = null;
const B = {}, st = { v: -2, mt: 0, nat: 0, ch: null, next: 0, sw: 0, i: 0 }; // B : sons de foule fabriqués une fois ; st : ambiance en cours

function start() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
  try { ac = new AC(); } catch (e) { return; }
  ac.resume && ac.resume().catch(() => {});
  out = ac.createGain(); out.gain.value = on ? .9 : 0;
  const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
  const n = ac.sampleRate * 3; noise = ac.createBuffer(1, n, ac.sampleRate); const d = noise.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = l * .6 + w * .4; d[i] = l * 1.4; }
  // rumeur de la foule
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; crowdF = ac.createBiquadFilter(); crowdF.type = 'bandpass'; crowdF.frequency.value = 520; crowdF.Q.value = .55; crowd = ac.createGain(); crowd.gain.value = .05;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .23; lg.gain.value = .014; lfo.connect(lg); lg.connect(crowd.gain); lfo.start();
  s.connect(crowdF); crowdF.connect(crowd); crowd.connect(out); s.start();
  // vent, vagues ou pluie selon le stade ; bus = chants de la tribune
  const w = ac.createBufferSource(); w.buffer = noise; w.loop = true; w.playbackRate.value = .8; natF = ac.createBiquadFilter(); natF.type = 'lowpass'; natF.frequency.value = 500; nat = ac.createGain(); nat.gain.value = 0; w.connect(natF); natF.connect(nat); nat.connect(out); w.start();
  bus = ac.createGain(); bus.gain.value = 1; bus.connect(out); setTimeout(foule, 500);
  // crayon qui gratte
  const p = ac.createBufferSource(); p.buffer = noise; p.loop = true; p.playbackRate.value = 1.7; const pf = ac.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 3400; pf.Q.value = 1.1; pen = ac.createGain(); pen.gain.value = 0; p.connect(pf); pf.connect(pen); pen.connect(out); p.start();
}
const env = (v, a, d, t) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; };
const tone = (f0, f1, v, a, d, type, dl) => { const t = ac.currentTime + (dl || 0), o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d); o.connect(env(v, a, d, t)); o.start(t); o.stop(t + a + d + .05); };
const hiss = (f, q, v, a, d, type, dl, f1) => { const t = ac.currentTime + (dl || 0), s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + a + d); b.Q.value = q; s.connect(b); b.connect(env(v, a, d, t)); s.start(t, Math.random() * 2); s.stop(t + a + d + .05); };

/* ---------- La tribune : voix, mains et tambour, calculés une seule fois en tâche de fond ----------
   Un chant = notes [demi-tons depuis la3, durée en temps] chantées par une vingtaine de voix désaccordées, filtrées comme un « oh » ; mains et tambour en temps. Airs originaux. */
const CH = {
  a: { bpm: 126, l: 16, n: [[3, 1], [5, 1], [7, 2], [5, 1], [3, 1], [0, 2], [3, 1], [5, 1], [7, 1], [10, 1], [7, 4]], m: [], d: [0, 2, 4, 6, 8, 10, 12, 14] },
  b: { bpm: 132, l: 12, n: [[7, .5], [7, .5], [10, 1], [7, 1], [5, 1], [3, 2], [0, .5], [3, .5], [5, 1], [5, 1], [3, 3]], m: [2, 4, 5, 6, 10, 11], d: [0, 2, 4, 6, 8, 10] },
  c: { bpm: 118, l: 16, n: [[0, 3], [3, 1], [5, 3], [3, 1], [7, 3], [5, 1], [3, 4]], m: [], d: [0, 1.5, 2, 4, 5.5, 6, 8, 9.5, 10, 12, 13] },
  m: { bpm: 128, l: 16, n: [], m: [0, 1, 2, 2.5, 3, 4, 5, 6, 6.5, 7, 8, 9, 10, 10.5, 11, 12, 13, 14, 14.5, 15], d: [0, 4, 8, 12] },
  t: { bpm: 112, l: 8, n: [], m: [], d: [0, .5, 1, 2, 2.5, 3, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5] },
  o: { bpm: 120, l: 5, n: [[7, 5]], m: [], d: [] }
};
function rend(c, ok) {
  const OC = root.OfflineAudioContext || root.webkitOfflineAudioContext; if (!OC) return; const sr = 22050, q = 60 / c.bpm; const len = c.l * q + 2.2; let o; try { o = new OC(1, Math.ceil(len * sr), sr); } catch (e) { return; }
  const nb = o.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; const G = v => { const g = o.createGain(); g.gain.value = v; return g; }, F = (t, f, Q) => { const b = o.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = Q; return b; }, src = (t, d) => { const s = o.createBufferSource(); s.buffer = nb; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + d); return s; };
  // la tribune résonne
  const ir = o.createBuffer(1, sr * 1.3, sr), id = ir.getChannelData(0); for (let i = 0; i < id.length; i++) id[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / id.length, 3.2); const cv = o.createConvolver(); cv.buffer = ir; const dry = G(.55), wet = G(.5), mix = G(1); mix.connect(dry); dry.connect(o.destination); mix.connect(cv); cv.connect(wet); wet.connect(o.destination);
  const vx = G(1); for (const [f, Q, v] of [[430, 4, 1], [820, 5, .62], [2500, 6, .10]]) { const b = F('bandpass', f, Q), g = G(v); vx.connect(b); b.connect(g); g.connect(mix); }
  for (let k = 0; k < 20; k++) { let t = .05; const dt = (Math.random() - .5) * 46, late = Math.random() * .07, oct = k % 3 === 0 ? -12 : k % 7 === 0 ? 12 : 0, w = o.createOscillator(), g = G(0), vb = o.createOscillator(), vg = G(3 + Math.random() * 5); w.type = 'sawtooth'; w.detune.value = dt; vb.frequency.value = 4.5 + Math.random() * 1.8; vb.connect(vg); vg.connect(w.detune); vb.start(0);
    for (const [n, d] of c.n) { const a = t + late, e = t + d * q; w.frequency.setValueAtTime(110 * Math.pow(2, (n + oct + 12) / 12) * .985, a); w.frequency.linearRampToValueAtTime(110 * Math.pow(2, (n + oct + 12) / 12), a + .07); g.gain.setTargetAtTime(.05, a, .035); g.gain.setTargetAtTime(.012, e - .07, .03); t = e; } g.gain.setTargetAtTime(0, t, .08); w.connect(g); g.connect(vx); if (c.n.length) { w.start(0); w.stop(t + .8); } }
  for (const m of c.m) for (let k = 0; k < 9; k++) { const t = .05 + m * q + Math.random() * .035, b = F('bandpass', 1100 + Math.random() * 900, 1.6), g = G(0); g.gain.setValueAtTime(.09 + Math.random() * .08, t); g.gain.exponentialRampToValueAtTime(.0004, t + .07 + Math.random() * .04); src(t, .14).connect(b); b.connect(g); g.connect(mix); }
  for (const m of c.d) { const t = .05 + m * q, w = o.createOscillator(), g = G(0); w.frequency.setValueAtTime(118, t); w.frequency.exponentialRampToValueAtTime(62, t + .14); g.gain.setValueAtTime(.34, t); g.gain.exponentialRampToValueAtTime(.0006, t + .34); w.connect(g); g.connect(mix); w.start(t); w.stop(t + .4); const h = G(0); h.gain.setValueAtTime(.05, t); h.gain.exponentialRampToValueAtTime(.0004, t + .05); const lp = F('lowpass', 900, .6); src(t, .1).connect(lp); lp.connect(h); h.connect(mix); }
  const fin = b => { const d = b.getChannelData(0); let p = .001; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= .9 / p; ok(b); }; let done = 0; o.oncomplete = e => { if (!done++) fin(e.renderedBuffer); }; const p = o.startRendering(); if (p && p.then) p.then(b => { if (!done++) fin(b); }).catch(() => {});
}
function foule() { const L = Object.keys(CH); let i = 0; const f = () => { const k = L[i++]; if (k) rend(CH[k], b => { B[k] = b; setTimeout(f, 120); }); }; f(); }
function chant(k, v, r) { if (!ac || !on || !B[k] || st.ch) return; const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime, n = r || 1, d = CH[k].l * 60 / CH[k].bpm; f.type = 'lowpass'; f.frequency.value = 2600; g.gain.value = v; f.connect(g); g.connect(bus); s.buffer = B[k]; s.loop = n > 1; s.loopStart = 0; s.loopEnd = d; s.connect(f); s.start(t); if (n > 1) { s.stop(t + d * n); g.gain.setValueAtTime(v, t + d * n - .5); g.gain.linearRampToValueAtTime(0, t + d * n); } st.ch = s; s.onended = () => { if (st.ch === s) st.ch = null; }; }
function chut(d) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(d, ac.currentTime, .35); }
// Appelé plusieurs fois par seconde. v : stade ou -1 (menus) ; mt : temps ; x : danger de 0 à 1 ; jeu : on vise ou ça joue ; vie : entre deux occasions
function vie(v, mt, x, jeu) {
  if (!ac || !crowd) return; const t = ac.currentTime, big = v > 2, C = [.032, .026, .024, .062, .075][v] || .03, b = C * (1 + (jeu ? .9 * x : .15)); if (Math.abs(b - base) > .003) { base = b; if (t > st.sw) crowd.gain.setTargetAtTime(b, t, .5); }
  if (st.v !== v || st.mt !== mt) { st.v = v; st.mt = mt; st.next = t + 2 + Math.random() * 3; const p = mt === 1; natF.type = p ? 'highpass' : 'lowpass'; natF.frequency.value = p ? 2400 : v === 1 ? 420 : 300; st.nat = p ? .05 : v === 1 ? .10 : v === 2 ? .075 : 0; }
  nat.gain.setTargetAtTime(st.nat * (st.mt === 1 ? 1 : .55 + .45 * Math.sin(t * (v === 1 ? .75 : .4))), t, .4); // les vagues vont et viennent, le vent souffle
  chut(jeu ? .5 - .3 * x : 1);
  if (v >= 0 && t > st.next && !st.ch) { const L = big ? jeu ? ['m', 't', 'a'] : ['a', 'b', 'c', 'm', 't'] : jeu ? ['m'] : ['m', 'b', 'm']; chant(L[(st.i++ + Math.floor(t)) % L.length], big ? .17 : .06, 2); st.next = t + (big ? 11 : 20) + Math.random() * 12; }
}

const FX = {
  kick(p) { p = p || .6; tone(170, 48, .55 * p + .2, .002, .13); hiss(1700, .7, .35 * p, .001, .06); },
  recv() { tone(210, 90, .25, .002, .08); },
  bounce(p) { tone(150, 70, .16 * (p || 1), .002, .09); },
  tap() { tone(620, 760, .1, .003, .06, 'triangle'); },
  toggle() { tone(420, 840, .1, .003, .09, 'triangle'); },
  graze() { hiss(900, 1.2, .3, .03, .2, 'bandpass', 0, 3600); tone(880, 1320, .09, .01, .16, 'triangle', .03); },
  net() { hiss(2600, .6, .5, .01, .34, 'highpass', 0, 5000); },
  post() { tone(1180, 1120, .4, .001, .9, 'sine'); tone(2790, 2700, .16, .001, .5); tone(210, 80, .4, .001, .1); },
  save() { tone(130, 60, .4, .002, .12); hiss(700, .8, .3, .002, .1); FX.ooh(); },
  whistle() { for (const d of [0, .16]) { const t = ac.currentTime + d, o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(); o.type = 'square'; o.frequency.value = 2350; m.frequency.value = 34; mg.gain.value = 90; m.connect(mg); mg.connect(o.frequency); const g = env(.05, .012, d ? .38 : .1, t); o.connect(g); o.start(t); m.start(t); o.stop(t + .6); m.stop(t + .6); } },
  ooh() { swell(.17, .12, 1.1, 430); },
  goal() { swell(.5, .1, 4, 760); if (st.ch) try { st.ch.stop(); } catch (e) {} st.ch = null; bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setValueAtTime(1, ac.currentTime); chant('o', st.v > 2 ? .34 : .16); st.next = ac.currentTime + 2.6; for (const [f, d] of [[392, 0], [523, .1], [659, .2], [784, .3]]) { tone(f, f, .13, .01, .34, 'triangle', d); tone(f * 2, f * 2, .05, .01, .3, 'sine', d); } },
  contre(dom) { // but adverse : à domicile la tribune gronde puis se tait, à l'extérieur elle explose
    const t = ac.currentTime; if (st.ch) try { st.ch.stop(); } catch (e) {} st.ch = null; st.next = t + (dom ? 9 : 5);
    if (dom) { swell(.13, .08, 1.5, 250); tone(150, 88, .09, .12, 1.1, 'sawtooth'); tone(113, 70, .07, .16, 1.2, 'sawtooth', .05); } else { swell(.3, .1, 2.6, 640); bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(1, t); chant('o', st.v > 2 ? .2 : .09); } },
  star(i) { const f = [523, 659, 880][i] || 880; tone(f, f * 1.01, .2, .006, .4, 'triangle'); tone(f * 2, f * 2, .08, .006, .3); },
  rewind() { hiss(500, 2, .3, .02, .75, 'bandpass', 0, 4200); tone(140, 900, .1, .02, .7, 'sawtooth'); },
  // Fanfare originale : cuivres (deux dents de scie désaccordées, filtrées), timbales
  sacre(doux) { const C = (f, dl, d, v) => { const t = ac.currentTime + dl, b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'lowpass'; b.Q.value = .7; b.frequency.setValueAtTime(f * 1.4, t); b.frequency.linearRampToValueAtTime(f * 5, t + .07); b.frequency.exponentialRampToValueAtTime(f * 2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .035); g.gain.setValueAtTime(v * .85, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d + .12); b.connect(g); g.connect(out); for (const c of [-5, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(b); o.start(t); o.stop(t + d + .15); } }, q = doux ? .3 : .19;
    const M = doux ? [[262, 0, 3], [330, 3, 3], [392, 6, 5]] : [[392, 0, 1], [392, 1, .8], [523, 2, 2], [494, 4, 1], [523, 5, 1], [587, 6, 2], [659, 8, 6]]; for (const [f, a, d] of M) { C(f, a * q, d * q, doux ? .035 : .075); C(f * .75, a * q, d * q, doux ? .025 : .05); C(f / 2, a * q, d * q, doux ? .03 : .055); } if (!doux) for (const a of [0, 2, 4, 6, 8]) tone(98, 62, .3, .004, .5, 'sine', a * q); },
  flash() { hiss(5200, .8, .10, .001, .05, 'highpass'); },
  best() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, .01, .3, 'triangle', i * .09)); }
};
function swell(v, a, d, f) { const t = ac.currentTime, g = crowd.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(.02, g.value), t); g.linearRampToValueAtTime(v, t + a + .12); g.setTargetAtTime(base, t + a + d * .4, d * .4); st.sw = t + a + d; crowdF.frequency.cancelScheduledValues(t); crowdF.frequency.setValueAtTime(crowdF.frequency.value, t); crowdF.frequency.linearRampToValueAtTime(f, t + a + .15); crowdF.frequency.setTargetAtTime(520, t + a + d * .5, d * .4); }

root.TG = Object.assign(root.TG || {}, {
  snd: {
    start, play(n, a) { if (ac && on && FX[n]) try { FX[n](a); } catch (e) {} },
    vie(v, mt, x, jeu) { try { vie(v, mt, x, jeu); } catch (e) {} }, get tribune() { return B; },
    pen(v) { if (pen) pen.gain.setTargetAtTime(on ? Math.min(.16, v) : 0, ac.currentTime, .03); },
    set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .9 : 0, ac.currentTime, .03); }, get on() { return on; },
    pause(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); }
  }
});
})(window);
