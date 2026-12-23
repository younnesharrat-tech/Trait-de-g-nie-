// Trait de génie — sons synthétisés : frappe, public, sifflet, filet, crayon.
(function (root) {
'use strict';
let ac = null, out = null, noise = null, crowd = null, crowdF = null, pen = null, on = true;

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
  // crayon qui gratte
  const p = ac.createBufferSource(); p.buffer = noise; p.loop = true; p.playbackRate.value = 1.7; const pf = ac.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 3400; pf.Q.value = 1.1; pen = ac.createGain(); pen.gain.value = 0; p.connect(pf); pf.connect(pen); pen.connect(out); p.start();
}
const env = (v, a, d, t) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; };
const tone = (f0, f1, v, a, d, type, dl) => { const t = ac.currentTime + (dl || 0), o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d); o.connect(env(v, a, d, t)); o.start(t); o.stop(t + a + d + .05); };
const hiss = (f, q, v, a, d, type, dl, f1) => { const t = ac.currentTime + (dl || 0), s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac.createBiquadFilter(); b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + a + d); b.Q.value = q; s.connect(b); b.connect(env(v, a, d, t)); s.start(t, Math.random() * 2); s.stop(t + a + d + .05); };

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
  goal() { swell(.5, .1, 4, 760); for (const [f, d] of [[392, 0], [523, .1], [659, .2], [784, .3]]) { tone(f, f, .13, .01, .34, 'triangle', d); tone(f * 2, f * 2, .05, .01, .3, 'sine', d); } },
  star(i) { const f = [523, 659, 880][i] || 880; tone(f, f * 1.01, .2, .006, .4, 'triangle'); tone(f * 2, f * 2, .08, .006, .3); },
  rewind() { hiss(500, 2, .3, .02, .75, 'bandpass', 0, 4200); tone(140, 900, .1, .02, .7, 'sawtooth'); },
  best() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, .01, .3, 'triangle', i * .09)); }
};
function swell(v, a, d, f) { const t = ac.currentTime, g = crowd.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(.02, g.value), t); g.linearRampToValueAtTime(v, t + a + .12); g.setTargetAtTime(.05, t + a + d * .4, d * .4); crowdF.frequency.cancelScheduledValues(t); crowdF.frequency.setValueAtTime(crowdF.frequency.value, t); crowdF.frequency.linearRampToValueAtTime(f, t + a + .15); crowdF.frequency.setTargetAtTime(520, t + a + d * .5, d * .4); }

root.TG = Object.assign(root.TG || {}, {
  snd: {
    start, play(n, a) { if (ac && on && FX[n]) try { FX[n](a); } catch (e) {} },
    pen(v) { if (pen) pen.gain.setTargetAtTime(on ? Math.min(.16, v) : 0, ac.currentTime, .03); },
    set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .9 : 0, ac.currentTime, .03); }, get on() { return on; },
    pause(v) { if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); }
  }
});
})(window);
