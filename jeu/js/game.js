// KickLine Soccer — boucle de jeu, caméra, dessin au doigt, modes et menus.
(async function () {
'use strict';
const T = window.TG, THREE = window.THREE;
const { Sim, makePath, clamp, lerp, hyp, GW, GH, BR, N, LEVELS, VENUES, GOALS, RANKS, WHY, VIS, snd } = T;
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------------- Sauvegarde (sur cet appareil) ---------------- */
const KEY = T.Partie.KEY;
const NEUVE = (() => { try { return !localStorage.getItem(KEY); } catch (e) { return false; } })(); // toute première ouverture : langue, tutoriel, carrière expliquée (menus.js)
const save = {}, keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
function charge() { // remplit save, le même objet pour tout le jeu, avec la partie gardée sur l'appareil
  for (const k in save) delete save[k];
  Object.assign(save, { st: {}, best: { g: 0, s: 0 }, day: { d: '', g: 0 }, kit: 0, ink: 0, snd: true, seen: {}, av: null, car: null, useClub: true, q: 'auto' }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  if (save.car) { if (save.car.v !== 2) try { localStorage.setItem(KEY + '-v1', JSON.stringify(save.car)); } catch (e) {} T.Car.migrate(save.car); } // copie de secours des anciennes parties, puis mise à niveau
  save.av = Object.assign({}, T.DEF_AV, save.av || {}); if (!save.seen?.nom && (save.av.name === 'Génie' || save.av.name === 'Toi')) save.av.name = ''; // « Génie » était mis à sa place : on lui demande son nom (nommer dans menus.js)
  T.Langue.genre(save.av.f);
}
charge();
const tenue = n => { const V = save.car && save.car.vi; return V && V.cap && !save.av.cap && !(n && n.t === 'N') ? Object.assign({}, save.av, { cap: 1 }) : save.av; }; // le capitaine porte le brassard
const bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
const stars = () => Object.values(save.st).reduce((a, b) => a + bits(b), 0);
const unlocked = i => i === 0 || (save.st[i - 1] & 1);
const nextLevel = () => { for (let i = 0; i < LEVELS.length; i++) if (!(save.st[i] & 1)) return i; return LEVELS.length - 1; };
const rank = () => { const s = stars(); let r = RANKS[0][1]; for (const [n, t] of RANKS) if (s >= n) r = t; return r; };

const KITS = [
  { n: 'Vermillon', c: 0, shirt: '#e0381b', shorts: '#fff3df', socks: '#e0381b', num: '#fff6e3' },
  { n: 'Craie', c: 4, shirt: '#fbf6ea', shorts: '#1c3034', socks: '#fbf6ea', num: '#d8341a' },
  { n: 'Lagon', c: 9, shirt: '#0fa3b1', shorts: '#fbf6ea', socks: '#0fa3b1', num: '#fbf6ea' },
  { n: 'Soleil', c: 16, shirt: '#f7b32b', shorts: '#1c3034', socks: '#f7b32b', num: '#1c3034' },
  { n: 'Bitume', c: 24, shirt: '#22282b', shorts: '#22282b', socks: '#e0381b', num: '#ff7a55', sleeve: '#e0381b' },
  { n: 'Grenadine', c: 34, shirt: '#8d1737', shorts: '#fbf6ea', socks: '#8d1737', num: '#ffd6b8', sleeve: '#f29c7e' },
  { n: 'Glacier', c: 46, shirt: '#b9dff0', shorts: '#1f5b83', socks: '#b9dff0', num: '#1f5b83', sleeve: '#1f5b83' },
  { n: 'Génie', c: 60, shirt: '#f0d9a0', shorts: '#15110d', socks: '#f0d9a0', num: '#15110d', sleeve: '#15110d', boots: '#f0b429' }
];
const INKS = [{ n: 'Rouge', c: 0, k: '#ff4a26' }, { n: 'Craie', c: 6, k: '#fffaf0' }, { n: 'Mer', c: 12, k: '#12b8d0' }, { n: 'Jaune', c: 20, k: '#ffc21f' }, { n: 'Rose', c: 30, k: '#ff5c9a' }, { n: 'Or', c: 50, k: '#e9b949' }];
const THEM = [{ shirt: '#1f5a86', shorts: '#f4f7f8', socks: '#1f5a86', num: '#fff' }, { shirt: '#27323a', shorts: '#27323a', socks: '#27323a', num: '#fff' }, { shirt: '#f3efe2', shorts: '#2b2f33', socks: '#f3efe2', num: '#2b2f33' }, { shirt: '#6b3fa0', shorts: '#fff', socks: '#6b3fa0', num: '#fff' }];
const dist3 = (a, b) => { const p = new THREE.Color(a), q = new THREE.Color(b); return Math.hypot(p.r ** .45 - q.r ** .45, p.g ** .45 - q.g ** .45, p.b ** .45 - q.b ** .45); };
KITS.forEach(k => { k.b = k.sleeve || k.num; k.pt = 0; k.sp = 'CRAIE'; k.k2 = k.num; }); THEM.forEach((k, i) => { k.b = k.num; k.pt = [0, 0, 1, 0][i]; k.k2 = k.num; if (i === 2) k.b = '#2b2f33'; });
const myClub = () => save.car ? T.Car.club(save.car, save.car.club) : null;
const kits = v => { const us = save.car && save.useClub ? T.kitOf(myClub()) : KITS[save.kit]; let b = THEM[0], bd = -1; for (const t of THEM) { const d = Math.min(dist3(t.shirt, us.shirt) * 1.2, dist3(t.shirt, VIS[v].turf[0]) * 1.6); if (d > bd) { bd = d; b = t; } } return { us, them: b, gk: { shirt: dist3('#f2c230', us.shirt) > .35 ? '#f2c230' : '#e66a9c', b: '#1b2326', pt: 0, num: '#15191b', k2: '#1b2326', shorts: '#1b2326', socks: dist3('#f2c230', us.shirt) > .35 ? '#f2c230' : '#e66a9c' } }; };

/* ---------------- Icônes ---------------- */
const svg = (d, o) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o || ''}>${d}</svg>`;
const I = {
  voir: svg('<path d="M8 5.500v13l10.500-6.500Z"/>'), cam: svg('<path d="M3 8.500A1.500 1.500 0 0 1 4.500 7H7l1.500-2h7L17 7h2.500A1.500 1.500 0 0 1 21 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500Z"/><circle cx="12" cy="12.800" r="3.300"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), back: svg('<path d="M15 5 8 12l7 7"/>'), son: svg('<path d="M4 10v4h4l5 4V6L8 10Z"/><path d="M17 9c1.500 2 1.500 4 0 6M19.500 6.500c3 3.500 3 7.500 0 11"/>'), mute: svg('<path d="M4 10v4h4l5 4V6L8 10Z"/><path d="m17 10 4 4m0-4-4 4"/>'),
  sol: '<svg viewBox="0 0 30 26" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"><path d="M2 21h26M5 14h15m-5-5 6 5-6 5"/></svg>', lob: '<svg viewBox="0 0 30 26" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"><path d="M2 23h26M4 17C8 1 20 1 24 15m-6-3 6.500 4L27 9"/></svg>'
};
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.800 3.100 6.600 7.200.9-5.300 5 1.400 7.200L12 18l-6.400 3.500L7 14.300l-5.300-5 7.200-.9Z" fill="${on ? '#f0a92b' : '#0000'}" stroke="${on ? '#b8720c' : '#8a9696'}" stroke-width="1.600" stroke-linejoin="round"/></svg>`;

/* ---------------- Rendu ---------------- */
try { await Promise.race([Promise.all(['italic 800 60px Kanit', '700 40px "Barlow Condensed"', '600 16px Barlow'].map(f => document.fonts.load(f, 'KickLine Soccer é'))), new Promise(r => setTimeout(r, 3500))]); } catch (e) {}
let R; try { R = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('loadT').textContent = 'Ce navigateur n’affiche pas la 3D. Essaie avec Chrome ou Safari à jour.'; return; }
$('loadB').style.setProperty('--p', '35%'); await T.loadImages([['plis', 'img/plis.webp'], ['peau', 'img/peau.webp'], ['cheveux', 'img/cheveux.webp', 1], ['tatouages', 'img/tatouages.webp', 1], ['public', 'img/public.webp'], ...[0, 1, 2, 3].map(i => ['sol-' + i, `img/sol-${i}.webp`, 1]), ...[0, 1, 2, 3, 4].map(i => ['decor-' + i, `img/decor-${i}.webp`])]); if (T.TX.plis) { T.TX.plis.colorSpace = THREE.NoColorSpace; } for (const k of ['cheveux', 'tatouages']) if (T.TX[k]) { T.TX[k].colorSpace = THREE.NoColorSpace; T.TX[k].wrapS = T.TX[k].wrapT = THREE.MirroredRepeatWrapping; T.TX[k].anisotropy = 4; } if (T.TX.peau) { T.TX.peau.colorSpace = THREE.NoColorSpace; T.TX.peau.flipY = false; T.TX.peau.anisotropy = 4; } $('loadB').style.setProperty('--p', '65%');
try { await T.loadHumans(() => { $('loadT').textContent = 'Les joueurs s’échauffent…'; $('loadB').style.setProperty('--p', '92%'); }); } catch (e) { $('loadT').textContent = 'Le chargement a échoué. Vérifie ta connexion et rouvre la page.'; return; }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
let pr = 1, W = 1, H = 1;
// Qualité : 0 fluide, 1 équilibré, 2 beau. En automatique, le jeu mesure et ajuste tout seul.
const DPR = window.devicePixelRatio || 1, mob = matchMedia('(pointer:coarse)').matches; const palier = () => save.q === 'auto' ? (save.qa ?? (mob ? 1 : 2)) : +save.q; let Q = palier();
function quality(q, keepPr) { Q = q; if (!keepPr) pr = Math.min(DPR, [1, 1.4, 2][q]); R.shadowMap.enabled = q > 0; squad.lodD = [6.5, 11, 17][q]; world.quality(q); scene.traverse(o => { if (o.material && !o.isSprite) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); size(); warmUp(); }
// Prépare tous les programmes graphiques d'avance : pas d'à-coup au premier but
function warmUp() { try { R.compile(scene, cam); } catch (e) {} }
const cam = new THREE.PerspectiveCamera(46, 1, .3, 700), world = new T.World(R), squad = new T.Squad(world.scene), scene = world.scene;
// Traits fins : même largeur à l'écran de près comme de loin. sol : l'ombre d'une balle levée, sur la pelouse.
const OPT = .88, line = new T.Ribbon(scene, { max: N, px: 7.4, order: 6, op: OPT }), sol = new T.Ribbon(scene, { max: N, px: 5, order: 5, dash: 1, color: '#ffffff', op: .5 }), runL = new T.Ribbon(scene, { max: 24, px: 6, order: 5, dash: 1, color: '#fffaf0', op: .85 }), sent = new T.Ribbon(scene, { max: 24, px: 5, order: 3, dash: 1, color: '#fffaf0', op: .75 }), demoL = new T.Ribbon(scene, { max: N, px: 6.5, order: 6, dash: 1, color: '#fffaf0' }), TRS = [line, sol, runL, sent, demoL];
const cacheTrait = () => { line.hide(); sol.hide(); world.cible.visible = world.fils.visible = world.chev.visible = world.croixM.visible = false; world.mGhost.count = 0; G.pv.r = G.pv.q = null; G.lt = null; };
// Ce que fera celui qui reçoit (Sim.prise), dit en deux mots à côté du geste
const PRISE = ['dans sa course', 'il s’ouvre', 'dos au but', 'il se retourne', 'il laisse filer', 'dans les pieds', 'en l’air', 'il remise'];
const disp = [], tag = heroTag();
// Ligne de hors-jeu, tracée au sol pendant la visée
const offL = new THREE.Mesh(new THREE.PlaneGeometry(56, .09).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe04a', transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); offL.visible = false; offL.renderOrder = 1; scene.add(offL);
function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; W = w; H = h; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = 47; cam.updateProjectionMatrix(); if (G.sim && G.sim.phase === 'aim') G.cam = null; }
// Étiquette au-dessus de l'avatar
// Au-dessus de son joueur : une petite étoile dorée, toujours là pendant le jeu (demandée par l'utilisateur) ; pendant la visée, son nom avec l'étoile dedans.
function etoile(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * .47 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; }
function heroTag() {
  const S = (w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, sizeAttenuation: false })); s.renderOrder = o; return { s, t, g: c.getContext('2d') }; };
  const n = S(256, 84, 8), e = S(64, 64, 8), G = new THREE.Group(), or = '#ffcf3a', g = n.g; G.add(n.s, e.s); G.visible = false; scene.add(G); G.nom = n.s; G.star = e.s; n.s.scale.set(.115, .115 * 84 / 256, 1); e.s.scale.set(.030, .030, 1);
  etoile(e.g, 32, 34, 25); e.g.strokeStyle = 'rgba(28,30,20,.85)'; e.g.lineWidth = 9; e.g.stroke(); e.g.fillStyle = or; e.g.fill(); e.t.needsUpdate = true;
  G.userData.draw = (m, k) => { g.clearRect(0, 0, 256, 84); g.font = '700 40px "Barlow Condensed","Arial Narrow",sans-serif'; const l = Math.min(168, g.measureText(m).width), w = l + 74; g.fillStyle = k; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 6, w, 50, 14) : g.rect(128 - w / 2, 6, w, 50); g.fill(); g.beginPath(); g.moveTo(114, 55); g.lineTo(142, 55); g.lineTo(128, 74); g.fill(); g.fillStyle = T.lum(k) > .45 ? '#1c3034' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 128 + 18, 33, 168); etoile(g, 128 - w / 2 + 28, 32, 16); g.strokeStyle = 'rgba(28,30,20,.7)'; g.lineWidth = 5; g.stroke(); g.fillStyle = or; g.fill(); n.t.needsUpdate = true; };
  return G;
}
const tint = () => { const k = INKS[save.ink].k; line.color(k); const k2 = k === '#fffaf0' ? '#ffcf3f' : k; for (const r of [runL, sent, demoL]) r.color(k2); /* blanc sur le sable, la course d'un coéquipier ne se voyait pas */ world.trail.color(k); world.cadre.material.color.set(k); document.documentElement.style.setProperty('--k', k === '#fffaf0' ? '#e9dfc8' : k); };

/* ---------------- État ---------------- */
const G = { scr: 'home', mode: 'career', sim: null, L: null, draw: null, ts: 0, rec: [], recT: 0, cam: null, cp: V3(0, 3, 20), cl: V3(0, 1, 0), t: 0, n: 0, score: 0, vars: 1, over: false, calls: 0, shake: 0, wind: 0, pv: { q: null, r: null, i: -1, x: 0, y: 0, z: 0, ex: 0, ez: 0, qx: 0, qz: 0 }, cs: { s: null, h: 0, i: -1, L: null, q: null, t: 0, tir: 0, n: 0, nt: 0, b: 0, bi: -1, w: 0, c: '' } };
let F = [], homeP = [];

/* ---------------- Caméra ---------------- */
const pc = new THREE.PerspectiveCamera(), v3 = V3(), fwd = V3(), rgt = V3(), up = V3(0, 1, 0), upv = V3(), AX = ['x', 'y', 'z'];
// Vues au choix : p = inclinaison, max = inclinaison la plus forte, d = distance la plus courte
const VUES = [{ n: 'Vue télé', p: .50, max: .80, d: 13 }, { n: 'Vue épaule', p: .23, max: .30, d: 9 }, { n: 'Vue tactique', p: .92, max: 1.05, d: 18 }], ZMIN = .65, ZMAX = 1.9;
// Aux abords de la surface, la caméra descend toute seule derrière le porteur et choisit la meilleure vue (procheCam). f : 0 = vue d'ensemble, 1 = on y est. G.vt : on y est ; G.vx : choix à la main pour cette occasion (1 vue large, 2 de dos).
const TIR = { p: .34, max: .44, d: 15 }, lisse = u => u * u * (3 - 2 * u), auPres = () => G.vx < 0 ? 0 : G.vx || (save.vt === 0 ? 1 : save.vt === 2 ? 2 : 0), PRES = ['Vue auto', 'Vue large', 'Vue de dos'];
function presF(s, x, z) {
  if (s.L.kind === 'pen') return 1; const e = (G.vt ? 3 : 0) + 5 * (G.gk || 0); // une fois en place, elle y reste un peu : pas de va-et-vient. G.gk : il dribble, on le suit de plus près
  return lisse(clamp((31 + e - hyp(x * .6, z)) / 7, 0, 1));
}
const tirF = (s, x, z) => auPres() === 1 ? 0 : presF(s, x, z);
const vue = () => save.vue | 0, zoom = () => clamp((camL() ? G.zt : save.zm) || 1, ZMIN, ZMAX); // au tutoriel, le zoom d'essai (G.zt) ne change pas celui du joueur
// Angle de l'objectif. Debout, le téléphone est étroit : en jeu on ouvre plus grand pour voir ses coéquipiers.
const fovJeu = () => 55, fovVue = () => 47;
// Cherche la distance et le centre qui font tenir tous les points dans la zone utile de l'écran.
function frame(pts, dx, dz, vw, d0, d1, pp = 0) { // pp : plongée en plus
  const q = vw === 3 ? TIR : VUES[vw || 0], pmax = q.max + pp; let pitch = q.p + pp; const fj = fovJeu(); pc.fov = fj; pc.aspect = cam.aspect; pc.updateProjectionMatrix();
  const c = V3(); for (const p of pts) c.add(v3.set(p[0], p[1], p[2])); c.multiplyScalar(1 / pts.length); const cx = c.x, cz = c.z;
  let D = 26; fwd.set(dx, 0, dz).normalize(); rgt.set(-fwd.z, 0, fwd.x);
  const tv = Math.tan(fj * Math.PI / 360), th = tv * cam.aspect, top = .64, bot = ($('tip').classList.contains('on') ? -.64 + Math.min(.3, 170 / H) : -.64), sx = .87 * (vw === 1 ? .8 : vw === 3 ? .76 : 1);
  for (let k = 0; k < 16; k++) {
    pc.position.copy(c).addScaledVector(fwd, -D * Math.cos(pitch)); pc.position.y = c.y + D * Math.sin(pitch); pc.lookAt(c); pc.updateMatrixWorld();
    let a = 9, b = -9, e = 9, f = -9; for (const p of pts) { v3.set(p[0], p[1], p[2]).project(pc); if (v3.x < a) a = v3.x; if (v3.x > b) b = v3.x; if (v3.y < e) e = v3.y; if (v3.y > f) f = v3.y; }
    const kw = (b - a) / (2 * sx), kh = (f - e) / (top - bot), k2 = Math.max(kw, kh); if (kw > kh) pitch = Math.min(pmax, pitch + (kw - kh) * .12); D = clamp(D * clamp(k2, .75, 1.3), Math.max(d0 || 0, q.d), d1 || 60);
    c.addScaledVector(rgt, (a + b) / 2 * D * th * .8); c.addScaledVector(fwd, ((e + f) / 2 - (top + bot) / 2) * D * tv / Math.sin(pitch) * .6); c.x = clamp(c.x, cx - 22, cx + 22); c.z = clamp(c.z, cz - 22, cz + 22);
  }
  pc.position.copy(c).addScaledVector(fwd, -D * Math.cos(pitch)); pc.position.y = c.y + D * Math.sin(pitch);
  return { p: pc.position.clone(), l: c.clone() };
}
// Zoom : on se rapproche en gardant le ballon au même endroit de l'écran.
function zoomed(c, bx, bz, k = 1) { const z = 1 + (zoom() - 1) * k; if (Math.abs(z - 1) < .01) return c; const dx = c.p.x - c.l.x, dy = c.p.y - c.l.y, dz = c.p.z - c.l.z; if (z > 1) c.l.lerp(v3.set(bx, 0, bz), 1 - 1 / z); c.p.set(c.l.x + dx / z, c.l.y + dy / z, c.l.z + dz / z); return c; }
// La distance ne fait pas l'accordéon : pendant une occasion on ne garde qu'une partie de chaque rapprochement, autour du ballon, qui reste au même endroit de l'écran.
function stable(c, x, z) {
  if (!G.sim || !G.sim.L.tac) return c; const d = c.p.distanceTo(c.l), m = 31; G.zr = Math.max(G.zr || 0, Math.min(d, m)); if (d >= G.zr) return c;
  const f = lerp(G.zr, d, .5) / d; v3.set(x, 0, z); c.p.sub(v3).multiplyScalar(f).add(v3); c.l.sub(v3).multiplyScalar(f).add(v3); return c;
}
// De loin, on cadre le jeu devant soi ; près du but, la cage aussi.
const wide1 = (s, bx, bz) => s.L.tac && Math.abs(bx) > 22 && bz < 5 ? Math.atan2(-bx, bz - 5) : 0; // corner en vue épaule
// fo : part de la vue de frappe imposée. Pendant qu'on a le ballon, elle glisse peu à peu (G.fs) : on se rapproche en marchant, jamais d'un bond.
function aimCam(bx, bz, skip, fo) {
  const f = fo ?? tirF(G.sim, bx, bz); if (f <= 0) return jeuCam(bx, bz, skip); const c = procheCam(bx, bz, skip); c.f = f; if (f >= 1) return c; const d = jeuCam(bx, bz, skip); d.p.lerp(c.p, f); d.l.lerp(c.l, f); d.f = f; return d;
}
// Combien de monde entre le ballon et la cage : 0 = la voie est libre, on se met juste derrière ; 1 = c'est bouché, on monte pour voir à qui passer. Près de la cage, on reste toujours en bas.
function foule(s, x, z) {
  if (s.L.kind === 'cf' || s.L.kind === 'pen' || z < 1) return 0; let n = 0; for (const p of s.P) if (p.team === 1 && p.role === 'f' && p.z < z - .5 && p.z > 0) { const k = p.z / z; n += clamp((3.9 * (1 - k) + 1.6 - Math.abs(p.x - x * k)) / 1.4, 0, 1); }
  return clamp((n - .5) / 1.8, 0, 1) * clamp((z - 8) / 6, 0, 1) * (1 - .7 * (G.gk || 0));
}
/* La meilleure vue près du but, sans jamais couper : tout glisse d'une vue à l'autre.
   En face, voie libre : juste derrière, la cage entière. Du monde devant : plus haut, avec les coéquipiers proches. De l'aile : derrière lui, tourné vers la surface. Corner, coup franc excentré, touche : derrière le tireur, avec toute la surface. */
function procheCam(x, z, skip) {
  const s = G.sim, dos = auPres() === 2, arr = s.phase === 'aim' && (s.mort() || s.main()) && s.L.kind !== 'cf' && s.L.kind !== 'pen' && skip !== undefined, h = dos || arr ? 0 : G.hv ?? foule(s, x, z), ax = Math.abs(x);
  const w = arr ? clamp((ax - 9) / 4, 0, 1) : clamp((Math.atan2(ax, Math.max(.1, z)) - .72) / .45, 0, 1) * clamp((ax - 5) / 3.5, 0, 1) * clamp((21 - z) / 5, 0, 1), c0 = skip >= 0 ? s.P[skip] : null, pts = [[x, 0, z], [x, 2, z + .6], [x - 1.7, 0, z], [x + 1.7, 0, z], [-GW, GH, 0], [GW, GH, 0], [-GW, 0, 0], [GW, 0, 0]];
  let a = clamp(Math.atan2(-x * .55, z + 1), -.7, .7); if (w) a = lerp(a, Math.atan2(-x, z - 5) * (arr ? 1 : .78), w); if (arr && c0) pts.push([c0.x, 0, c0.z], [c0.x, 2, c0.z]);
  const k = Math.max(h * .7, w * (arr ? .92 : .85), s.L.tac || dos ? 0 : .6), ce = arr || dos || !s.L.tac ? 0 : clamp((ax - 10) / 3, 0, 1) * clamp((22 - z) / 4, 0, 1); /* position de centre : ceux qui attendent devant la cage sont à l'image, sinon on ne peut pas les viser */ if (k > 0 || ce > 0) for (const p of s.P) if (p.team === 0 && !p.g && !p.bg && p.i !== skip) { const d = hyp(p.x - x, p.z - z), q = ce * clamp((11 - Math.abs(p.x)) / 2.5, 0, 1) * clamp((15 - p.z) / 2.5, 0, 1), g = Math.max(q, k * clamp((z + (w ? 14 : 5) - p.z) / 4, 0, 1) * (arr ? 1 : clamp((24 - d) / 6, 0, 1))); if (g <= 0) continue; const m = Math.max(7 + (arr ? ax * .85 : 12) * w, 26 * q), u = clamp(p.x - x, -m, m), qx = x + u * g, qz = lerp(z, p.z, g); pts.push([qx, 0, qz], [qx, 2 * g, qz]); }
  const c = frame(pts, Math.sin(a), -Math.cos(a), 3, 0, 0, .2 * h + (arr ? .16 : .06) * w); c.p.x += Math.cos(a) * .5; c.p.z += Math.sin(a) * .5; return zoomed(c, x, z, .5);
}
function jeuCam(bx, bz, skip) {
  const s = G.sim, vw = vue();
  const kl = clamp((bz - 30.2) / 5, 0, 1), xl = lerp(-GW, bx * .8 - 7, kl), xr = lerp(GW, bx * .8 + 7, kl), zl = lerp(0, bz - 19, kl), yl = GH * (1 - kl), pts = [[bx, 0, bz], [xl, yl, zl], [xr, yl, zl], [xl, 0, zl], [xr, 0, zl], [bx, 2, bz + .6], [bx - 1.7, 0, bz], [bx + 1.7, 0, bz]]; // de loin on cadre la suite du terrain, de près la cage ; entre les deux, passage progressif
  let fx = 0, fz = 0, n = 1;
  if (vw === 1) { const am = s.L.tac && bz < 14 ? 1.2 : .8, a = wide1(s, bx, bz) || clamp(Math.atan2(-bx * .85, bz), -am, am); const c = frame(pts, Math.sin(a), -Math.cos(a), 1); c.p.x += Math.cos(a) * .55; c.p.z += Math.sin(a) * .55; return zoomed(stable(c, bx, bz), bx, bz); } // dans le dos du joueur, face au but
  // derniers mètres : la caméra se rapproche. Le ballon et la cage restent entiers dans l'image, les coéquipiers éloignés comptent moins.
  const main = s.phase === 'aim' && s.main(), arr = s.L.tac && s.phase === 'aim' && (s.mort() || main) && skip !== undefined; if (main) for (let i = 1; i < 5; i++) pts[i] = [bx * (i & 1 ? .2 : .6), 0, Math.max(3, bz - (i < 3 ? 13 : 5))]; // touche : la zone de jeu, pas la cage // coup de pied arrêté : on voit le tireur et toute la surface
  const wide = s.L.tac ? Math.max(arr ? clamp((Math.abs(bx) - 9) / 4, 0, 1) : 0, clamp((Math.abs(bx) - 7) / 8, 0, 1) * clamp((19 - bz) / 8, 0, 1)) : 0; // de l'aile ou du corner, on regarde la surface de travers, depuis le poteau de corner
  const zf = (1 - wide) * (vw === 2 || !s.L.tac ? 0 : .05 * clamp((27 - bz) / 7, 0, 1) + .13 * clamp((16 - bz) / 7, 0, 1)), mx = bx * .5, mz = bz * .5;
  for (const p of s.P) if (p.team === 0 && !p.bg && p.i !== skip) { const w = Math.max(wide * clamp((bz + 16 - p.z) / 5, 0, 1), p.run ? 1 : clamp((bz + 8 - p.z) / 4, 0, 1)) * lerp(1, clamp((p.z - bz + 32) / 4, 0, 1), kl); if (w <= 0) continue; const q = p.run && p.run.length ? p.run[p.run.length - 1] : p, ec = 8.2 + 30 * wide, qx = s.L.tac ? clamp(q.x, bx - ec, bx + ec) : q.x; const g = 1 - (1 - zf) * w, px = lerp(qx, mx, g), pz = lerp(q.z, mz, g); pts.push([px, 0, pz], [px, 2, pz], [px + Math.sign(px - bx) * 1.1 * w, 1, pz]); if (p.ord && p.run) { const x = clamp(p.x, bx - ec, bx + ec); pts.push([x, 0, p.z], [x + Math.sign(x - bx) * 1.1, 2, p.z]); } /* relance : on voit courir celui qu'on a lancé */ if (q.z < bz) { const m = .5 * w * clamp((bz - q.z) / 2, 0, 1); fx += q.x * m; fz += q.z * m; n += m; } }
  if (arr) { const c = s.P[s.c]; pts.push([c.x, 0, c.z], [c.x, 2, c.z]); }
  // dans notre camp, on recule un peu : la défense et le gardien entrent dans l'image
  const own = s.L.tac ? clamp((bz - 42) / 14, 0, 1) : 0; if (own > 0) { pts.push([bx * .7, 0, Math.min(T.LZ, bz + 5 * own)], [bx * .8, 0, bz - 22 * own]); const g = bz > 58 && s.P.find(p => p.g && p.i !== s.c); if (g) pts.push([lerp(bx, g.x, clamp((bz - 58) / 6, 0, 1)), 0, lerp(bz, g.z, clamp((bz - 58) / 6, 0, 1))]); }
  let dx = fx / n - bx, dz = Math.min(-3, fz / n - bz); let a = clamp(Math.atan2(dx, -dz), -.62, .62) * (s.L.tac ? vw === 2 ? .15 : .2 : vw === 2 ? .4 : .8); /* l'image reste face au but : elle glisse avec le ballon au lieu de basculer à chaque passe */ if (wide) a = lerp(a, Math.atan2(-bx, bz - 5) * (arr ? vw === 2 ? .8 : 1 : .78), wide); // loin du but, la distance reste presque la même d'une passe à l'autre : pas de zoom avant puis arrière
  const tc = s.L.tac && vw !== 2; return zoomed(stable(frame(pts, Math.sin(a), -Math.cos(a), vw, tc ? 13 + 13 * clamp((bz - 20) / 12, 0, 1) + (10 * wide) : 0, tc ? 42 - 7 * clamp((bz - 45) / 15, 0, 1) : 0, arr && vw !== 2 ? wide * .24 : 0), bx, bz), bx, bz);
}
// La caméra a un élan : elle accélère et freine sans à-coup, même quand sa cible change d'un coup. k = vivacité.
const VP = V3(), VL = V3(), LP = V3();
function ressort(o, v, t, w, e, dt) { for (let i = 0; i < 3; i++) { const a = AX[i], x = o[a] - t[a], q = (v[a] + w * x) * dt; v[a] = (v[a] - w * q) * e; o[a] = t[a] + (x + q) * e; } }
function moveCam(p, l, k, dt) { k *= G.rp || 1; if (LP.distanceToSquared(G.cp) > 1e-6) { VP.set(0, 0, 0); VL.set(0, 0, 0); } const w = k * 2, e = Math.exp(-w * dt); ressort(G.cp, VP, p, w, e, dt); ressort(G.cl, VL, l, w, e, dt); LP.copy(G.cp); }
function freeze(dt) { const e = Math.exp(-dt * 30); if (LP.distanceToSquared(G.cp) > 1e-6) { VP.set(0, 0, 0); VL.set(0, 0, 0); } VP.multiplyScalar(e); VL.multiplyScalar(e); G.cp.addScaledVector(VP, dt); G.cl.addScaledVector(VL, dt); LP.copy(G.cp); }
// Même chose, mais le ballon ne sort jamais de l'image : s'il approche du bord, le regard tourne vers lui.
function suivre(p, l, k, dt, b) {
  moveCam(p, l, k, dt); fwd.subVectors(G.cl, G.cp); const d0 = fwd.length() || 1; fwd.multiplyScalar(1 / d0); rgt.set(-fwd.z, 0, fwd.x).normalize(); upv.crossVectors(rgt, fwd); v3.set(b.x, b.y, b.z).sub(G.cp);
  const d = v3.dot(fwd), tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect; if (d < 1) return; const x = v3.dot(rgt) / (d * th), y = v3.dot(upv) / (d * tv), mx = G.sim && G.sim.phase === 'fly' && G.sim.path.shot ? .84 : .74, ox = x - clamp(x, -mx, mx), oy = y - clamp(y, -.78, .60); G.ck = clamp((G.ck || 0) + (ox || oy ? dt : -dt) * 7, 0, 1); if (!ox && !oy) return; /* la correction s'installe en douceur */
  const q = (1 - Math.exp(-dt * 13 * G.ck)) * d0; G.cl.addScaledVector(rgt, ox * th * q).addScaledVector(upv, oy * tv * q);
}
function applyCam(dt) { cam.position.copy(G.cp); if (G.shake > 0 && !calm) { G.shake -= dt * 2.4; const s = Math.max(0, G.shake) ** 2 * .16; cam.position.x += Math.sin(G.t * 61) * s; cam.position.y += Math.sin(G.t * 83 + 1) * s; } cam.lookAt(G.cl); cam.updateMatrixWorld();
  // caméra hors du terrain (corner, relance du gardien) : on ne dessine pas la tribune qui se trouve devant l'objectif. Limite = le sol visible en bas de l'écran.
  let n = .3; if (Math.abs(cam.position.x) > 34.5 || cam.position.z > T.LZ + 6) { const y = cam.position.y, h = cam.fov * Math.PI / 360, i = Math.atan2(y - G.cl.y, hyp(cam.position.x - G.cl.x, cam.position.z - G.cl.z)) + h; if (y > 4 && i < 1.5) n = Math.max(.3, y / Math.sin(i) * Math.cos(h) * .97); }
  const S = world.side; if (S) { S[0].visible = cam.position.x > -34.5; S[1].visible = cam.position.x < 34.5; S[2].visible = cam.position.z < T.LZ + 6; }
  if (Math.abs(n - cam.near) > .02) { cam.near = n; cam.updateProjectionMatrix(); } }

/* ---------------- Projection doigt ↔ terrain ---------------- */
const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function pick(x, y) { nd.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(nd, cam); const o = ray.ray.origin, d = ray.ray.direction, t0 = -o.z / d.z, gx = o.x + d.x * t0, gy = o.y + d.y * t0; if (t0 > 0 && gy > .02 && o.z > 0) return { goal: true, x: gx, y: gy, near: Math.abs(gx) < GW + 2 && gy < GH + 2.2 }; if (d.y >= -.001) return null; const t = (BR - o.y) / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }
// Du poteau de corner ou de son propre camp, on ne vise pas la cage : le trait est une passe.
const loinDuBut = s => s.b.z > 50 || Math.abs(s.b.x) > GW && Math.atan2(Math.abs(s.b.x) - GW, Math.max(.1, s.b.z)) > 1.28;
function toScreen(x, y, z) { v3.set(x, y, z).project(cam); return { x: (v3.x + 1) / 2 * W, y: (1 - v3.y) / 2 * H, v: v3.z < 1 }; }

/* ---------------- Lancement d'une action ---------------- */
const isEnd = () => G.mode === 'end' || G.mode === 'day', isM = () => G.mode === 'match';
// Tenues, noms et visages des deux équipes
function habille(s, L) { const M = G.mode === 'match' && G.match, c0 = save.car, kt = M ? M.kits : kits(L.v); $('hud').style.setProperty('--ma', kt.us.shirt); $('hud').style.setProperty('--mn', kt.us.num || '#fff'); if (L.hero !== undefined && s.hero === undefined) s.hero = L.hero >= 0 ? L.hero : 0; squad.setup(s.P, kt, M ? M.seed : 11 + (G.mode === 'career' || G.mode === 'tuto' ? G.lv * 13 : G.seed + G.n * 5), { hero: s.hero, av: tenue(M && M.n), us: M ? T.duo(M.usC, M.oppC).us : c0 && save.useClub ? T.squadOf(myClub()) : null, them: M ? T.duo(M.usC, M.oppC).them : null }); if (M && M.g % 2 && s.P[s.hero]) s.P[s.hero].cel = T.CELEB[(M.seed + M.g * 3 + (M.n.j || 0)) % T.CELEB.length][0]; /* sa fête à lui au premier but, puis ça change */ }
function begin(L, opt) {
  opt = opt || {}; if (G.qNext !== undefined) { const q = G.qNext; G.qNext = undefined; if (q !== Q) { quality(q, true); save.qa = q; keep(); } } G.L = L; const s = G.sim = new Sim(L); G.draw = G.pend = G.att = null; G.po = 0; anneau(); G.cs.s = null; world.croixM.visible = world.fleche.visible = false; G.rec = []; G.recT = 0; G.over = false; G.playT = 0; G.tm = G.par = 0; G.replay = null; G.rew = null; G.lastRun = null; G.acted = false; G.settle = 0; G.wind = 0; G.cz = 0; G.vent = 0; G.slowTold = false;
  G.fly = 0; squad.group.visible = world.ballM.visible = world.shade.visible = true; fingers.clear(); G.pz = null; stage(L.v); const M = G.mode === 'match' && G.match; s.hero = L.hero >= 0 && L.hero !== undefined ? L.hero : 0; 
  if (L.faute && (isEnd() || M && M.n && T.Car.peno(M.n))) s.L.faute = 2; G.vie = null; habille(s, L); G.sf = 0; G.rp = 1; G.ph0 = G.out = G.os = null; s.rec = L.tac && (isM() || isEnd()) ? 1 : 0;
  if (s.phase === 'aim') { if (L.tac || L.kind === 'pen') s.place0(); else { const c = s.P[s.c]; if (c.lf) { c.x = s.b.x - s.aim.x * .55 - s.aim.z * .30; c.z = s.b.z - s.aim.z * .55 + s.aim.x * .30; } } } disp.length = 0; tag.userData.draw(T.tr(save.av.name || 'Toi'), INKS[save.ink].k); world.conf.visible = false; world.cOn = 0; world.calme(); world.hype = .35;
  line.px = 7.4; cacheTrait(); runL.hide(); sent.hide(); demoL.hide(); snap();
  $('tip').classList.remove('on'); $('ici').className = ''; G.pq = ''; if (L.tip && (G.mode === 'career' || G.mode === 'tuto')) dis(L.tip, L.pq);
  if (G.mode !== 'tuto') { G.ex = null; cine(); } $('bCam').classList.remove('pulse'); G.zt = G.zd = 1; G.zx = 0; G.vb = -1; G.zr = G.vx = G.vd = G.gk = G.gt1 = 0; G.vt = false; G.hv = null; G.cam = aimCam(s.b.x, s.b.z, s.c); G.fc = -1;
  G.cp.copy(G.cam.p).add(V3(s.b.x > 0 ? -3 : 3, 3.5, 6)); G.cl.copy(G.cam.l); G.c0 = G.c1 = G.cf = G.intro = null; if (isM() && L.tac && !calm && s.phase === 'aim') entree(s); // on arrive en se rapprochant, le ballon déjà à l'image
  gesture(null); hud();
  $('mid').innerHTML = ''; snd.play('whistle');
}
// Entrée en scène : la caméra glisse autour du ballon, ou descend de la tribune, jusqu'à la vue de jeu. Toucher l'écran y va tout de suite.
function entree(s) {
  const b = s.b, m = s.mort(), mn = s.main(), sd = b.x > 0 ? 1 : -1, k = m ? 0 : 1 + (G.ni = (G.ni ?? G.match.seed % 3) + 1) % 3, I = G.intro = { t: 0, d: m ? 1.6 : 1.4, p: V3(), l: V3() };
  const lg = Math.abs(b.x) > 8; if (k === 3 && !lg) { I.p.set(b.x * .6, 15, b.z + 25); I.l.set(b.x, 0, b.z - 9); } // d'en haut, comme depuis la tribune
  else { // la vue de jeu, un peu plus près, plus bas et tournée : la caméra glisse autour du ballon jusqu'à sa place, sans grand zoom
    const f = mn || m || lg ? .78 : .68, w = lg ? -sd * .16 : (k === 2 ? -1 : 1) * sd * (m ? .24 : .4), /* sur le côté, on ne regarde jamais vers la tribune */ q = (V, o) => { const x = o.x - b.x, z = o.z - b.z; V.set(b.x + (x * Math.cos(w) - z * Math.sin(w)) * f, o.y * f * (V === I.p ? .74 : 1), b.z + (x * Math.sin(w) + z * Math.cos(w)) * f); }; q(I.p, G.cam.p); q(I.l, G.cam.l);
  }
  G.cp.copy(I.p); G.cl.copy(I.l);
}
let envV = -1;
function stage(v) { finSacre(); const n = world.v !== v; world.venue(v); world.meteo(G.mode === 'match' && G.match ? G.match.mt : 0); if (n) world.quality(Q); const ek = v + world.mt * 10; if (Q > 0 && envV !== ek) { envV = ek; const e = world.env(); squad.env = e; squad.setEnv(e); } else if (Q > 0 && squad.env) { for (const h of squad.h) if (h.mB.envMap !== squad.env) squad.setEnv(squad.env, h); } if (n) warmUp(); }
// Prochaine action calculée en arrière-plan ; repli sur le fil principal si besoin
let wk = null, wid = 0; const wait = {}; try { wk = new Worker('js/worker.js'); wk.onmessage = e => { const f = wait[e.data.id]; delete wait[e.data.id]; if (f) f(e.data.L); }; wk.onerror = () => { wk = null; for (const i in wait) { const f = wait[i]; delete wait[i]; f(null); } }; } catch (e) { wk = null; }
function make(q) { const main = () => q.n === undefined ? T.action(q.h, q.seed, q.o) : T.endless(q.n, q.seed); return new Promise(ok => { if (!wk) return setTimeout(() => ok(main()), 0); const id = ++wid; wait[id] = L => ok(L || main()); wk.postMessage(Object.assign({ id }, q)); setTimeout(() => { if (wait[id]) { delete wait[id]; ok(main()); } }, 4000); }); }
function snap() { G.snap = { s: G.sim.clone(), at: G.rec.length }; }
// VAR coupée à la demande du joueur ; T.VAR = true la remet partout (rewind, compteurs, boutons).
T.VAR = false;
function startLevel(i, again) { G.mode = 'career'; G.lv = i; G.vars = T.VAR ? 2 : 0; G.tries = again ? G.tries + 1 : 1; show('hud'); begin(LEVELS[i]); }
function startEndless(day) { const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; G.mode = day ? 'day' : 'end'; G.dayK = k; G.seed = day ? d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate() : Math.floor(Math.random() * 1e6); G.n = 0; G.score = 0; G.vars = T.VAR ? 1 : 0; show('hud'); begin(T.endless(0, G.seed)); G.nx = make({ n: 1, seed: G.seed }); if (!save.seen.end) { save.seen.end = 1; keep(); dis('Une action ratée et c’est fini.'); } }
// Faute sifflée : on enchaîne sur le coup franc ou le penalty, à l'endroit de la faute.
// Une occasion peut rebondir : ballon dévié derrière la ligne = corner, dégagé sur le côté = touche. Deux fois au plus.
// Notre propre tir qui finit derrière la ligne, même touché en route : occasion perdue, jamais de corner (s.lt : le dernier geste était un tir). Un corner vient d'une passe, d'un centre ou d'un dribble dévié par eux.
function suiteJeu() { const s = G.sim, o = G.out; if (!s.L.tac || !(isM() || isEnd()) || isM() && G.match.so || s.why !== 'sortie' || s.tl !== 1 || !o || (G.sf | 0) >= 2) return null; return o[1] < 1 ? s.lt ? null : 'corner' : Math.abs(o[0]) > 29 && o[1] < 40 ? 'touche' : null; }
function coupFranc(k) { const s = G.sim, x = k ? G.out[0] : s.b.x, z = k ? G.out[1] : s.b.z, M = G.match, sf = (G.sf | 0) + 1, g = isM() ? T.UI.faute(x, z, k, sf) : make({ h: 1 - Math.exp(-G.n / 11), seed: G.seed + G.n * 7919 + 77, o: { v: G.L.v, n: Math.max(4, G.n), kind: k || (z < 14.5 && Math.abs(x) < 16.5 ? 'pen' : Math.abs(x) > 12 ? 'cfx' : 'cf'), at: [x, z] } }); g.then(L => { if (G.match === M && G.scr === 'hud' && G.sim === s) wipe(() => { if (G.sim === s) { begin(L); G.sf = sf; G.sim.rec = 0; if (k && L.txt) call(k === 'corner' ? 'Corner !' : 'Touche pour nous'); } }); }); }
const ended = ok => !ok && G.sim.why === 'faute' ? coupFranc() : !ok && suiteJeu() ? coupFranc(suiteJeu()) : isM() ? T.UI.after(ok) : G.mode === 'tuto' ? tutoEnd(ok ? 'goal' : G.sim.why === 'arret' || G.par ? 'arret' : 'fail') : ok ? won() : lost();
// Tutoriel : dix actions d'une traite, chacune avec son exemple. On refait l'étape jusqu'à réussir le geste. Depuis la liste, on peut n'en refaire qu'une (G.seul).
// Une consigne = le geste à faire, en gros ; en dessous, à quoi il sert. Deux phrases courtes, jamais un bloc.
const insec = t => t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // un « : » ne part jamais seul à la ligne
function dis(t, p, r) { const e = $('tip'), n = !r && G.mode === 'tuto' && G.L && G.L.et && !G.tw ? G.ex ? Math.min(2, G.ex.i + 1) : G.ek > 0 ? 2 : 1 : 0; e.innerHTML = `${n ? `<i translate="no">${n}/2</i>` : ''}<b>${insec(t)}</b>${p ? `<small>${insec(p)}</small>` : ''}`; e.classList.add('on'); } // geste en deux temps (relance, une touche, tête) : 1/2 puis 2/2
const LT = ['n', 'tip', 'pq', 'no', 'ok', 'dq', 'cam', 'gk', 'vol', 'dri', 'but', 'et', 'ep', 'ex', 'large']; // ce qui fait la leçon, à part la situation
const leconDe = (L, Q) => { for (const k of LT) L[k] = Q[k]; L.faute = 0; return L; };
// m : 0 = l'exemple d'abord, 1 = on recommence sans exemple, 2 = l'exemple vient d'être montré, à lui.
function startTuto(i, done, m) {
  refait(); G.mode = 'tuto'; G.bg = false; G.match = null; G.lv = i; G.tf = m === 1 ? G.tf + 1 : m === 2 || G.ree ? G.tf : 0; G.ree = 0; if (done) { G.td = done; G.seul = G.tout = 0; } const Q = T.TUTO[i], L = leconDe(Object.assign({}, Q.L || (Q.L = Q.mk())), Q);
  G.ek = 0; G.xp = null; G.ex = L.ex && !m ? { i: 0, ph: 0, u: 0, t: 0, x: 0, y: 0, f: '', ok: false } : null; show('hud'); begin(L); G.tw = 0; G.tc = 0; G.vu = m === 2 ? 1 : 0; if (L.large || L.dq === 'tete') { G.vx = -1; G.cam = null; } cine(); if (G.ex) dis(L.tip); if (m === 2) call('À toi !', 0, 1);
}
// Le tutoriel a été refait (tv 4 : un seul parcours de dix actions) : tout est à revoir une fois, même pour qui avait fini l'ancien.
function refait() { if ((save.seen.tv | 0) >= 4) return; save.seen.tv = 4; save.seen.tl = 0; keep(); }
// Le ballon est toujours à nous, le geste reste à faire : la consigne et le doigt reviennent.
function rappel(f) { if (!G.L.dq || !G.acted) return; G.tc = 1; G.acted = false; G.dem = null; G.playT = 0; G.ek = 0; dis(G.L.tip, f ? G.L.no : G.L.pq); }
// Leçon qui n'est pas un dribble : l'appui a trop duré, on le dit tout de suite. Lever le doigt annule.
function tropLong() { if (G.mode === 'tuto' && !G.ex && G.L.dq && !G.L.dri) dis('Appui long : c’est le dribble !', 'Pour une passe ou un tir, trace tout de suite, sans attendre.'); }
// Étape caméra : le bouton suffit, on dit ce qu'il a fait.
function tutoCam(v) { if (G.tw) return; if (!G.ek) { G.vb = v; return call(PRES[v]); } /* bouton touché avant d'avoir zoomé : c'est retenu */ dis(`${PRES[v]} : ${['la caméra choisit pour toi', 'tu vois tout le monde', 'juste derrière ton joueur'][v]}.`, 'Près du but, elle se place seule. Ce bouton choisit à sa place.'); tutoEnd('vue'); }
const fait = i => (save.seen.tl | 0) >> T.TUTO[i].b & 1, resteE = () => { for (let i = 0; i < T.TUTO.length; i++) if (!fait(i)) return i; return -1; };
function tutoEnd(f) {
  if (G.tw) return; const L = G.L, i = G.lv, ok = L.ok(G.sim.S, f, G.sim.path || G.tp, G.sim); if (G.ex) { const X = G.ex; X.ok = X.ok || !!ok; if (X.i >= L.ex.length && !X.f && !(f === 'cash' && L.dq === 'tete')) { X.f = f; X.u = 0; } return; }
  if (!ok && f === 'recv' && G.draw && L.dq === 'cash') return; /* le ballon arrive pendant qu'il trace encore : on attend la fin de son geste */ if (!ok && f === 'recv' && L.dq !== 'cash' && L.dq !== 'tete') return rappel(1); if (!ok && f === 'porte') return rappel(1); if (!ok && (f === 'remise' || f === 'cash')) return;
  const go = (fn, ms) => { const S0 = G.sim, la = () => G.mode === 'tuto' && G.sim === S0; /* rien si le joueur est déjà passé à autre chose */ G.tw = 1; setTimeout(() => { if (la() && G.tw) wipe(() => { if (la()) fn(); }); }, ms); }, apres = () => { let k = i + 1; if (!G.tout) while (k < T.TUTO.length && fait(k)) k++; /* déjà réussies : on ne les refait pas */ G.seul ? tutoList() : k < T.TUTO.length ? startTuto(k) : tutoCard(); };
  if (!ok) { const las = G.tf >= 3; if (las) dis('Pas grave, on continue.', 'Tu pourras y revenir depuis le menu Tutoriel.', 1); else dis(f === 'fail' && T.POURQUOI[raison(G.sim)] || (L.dq === 'courbe' && G.tp && G.tp.shot && f !== 'fail' ? 'Trait trop droit' : f === 'arret' ? 'Le gardien l’a eue' : 'Presque !'), L.no, 1); return go(las ? apres : () => { if (G.tf === 1 && L.ex) { G.tf = 2; G.ree = 1; startTuto(i, null, 0); } else startTuto(i, null, 1); }, las ? 2200 : 2000); } /* raté deux fois : on revoit l'exemple */
  save.seen.tl = save.seen.tl | 1 << T.TUTO[i].b; keep(); $('bCam').classList.remove('pulse'); call('Bien joué !'); snd.play('star', i % 3); go(apres, f === 'goal' ? 500 : f === 'vue' ? 2200 : 900);
}
const raison = s => s.contre ? 'contre' : s.why === 'sortie' && s.lt && G.par ? 'arret' : s.why === 'tacle' && G.po ? 'dribble' : s.why; // G.po : il dribblait quand on lui a pris le ballon
// « Comment jouer » : sept gestes et cinq repères, un dessin chacun. Au même endroit partout : fin du tutoriel, liste des gestes, pause.
const sv = x => `<svg viewBox="0 0 64 48" aria-hidden="true"><rect width="64" height="48" rx="10" fill="#3f7a3a"/>${x}</svg>`, bal = (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#fff" stroke="#10252a" stroke-width="1.6"/>`, bon = (x, y, c) => `<circle cx="${x}" cy="${y - 7}" r="3.6" fill="${c}"/><path d="M${x - 4.6} ${y + 6}v-5a4.6 4.6 0 0 1 9.2 0v5z" fill="${c}"/>`, doi = (x, y) => `<path d="M${x} ${y}c-2.6 0-3 2-3 3.400v8l-2.600-2c-2-1.300-4 .8-2.700 2.700l5.300 7.900h9c2-3 2.600-6 2.600-9.500 0-3-1.600-3.600-3.600-3.800l-2-.3V${y + 3.4}c0-1.400-.4-3.400-3-3.400z" fill="#ffe2c4" stroke="#10252a" stroke-width="1.6"/>`, tr = d => `<path d="${d}" fill="none" stroke="#fff6e3" stroke-width="2.600" stroke-linecap="round"/>`, cer = (x, y, c) => `<ellipse cx="${x}" cy="${y + 6}" rx="10" ry="4" fill="none" stroke="${c}" stroke-width="2.600"/>`;
const GESTES = [
  [sv(tr('M14 32C26 32 34 24 46 14') + bal(12, 33) + bon(53, 13, '#ffcf3f') + doi(17, 24)), 'Trace tout de suite : passe ou tir', 'Jusqu’à un coéquipier : passe. Jusque dans la cage : tir.'],
  [sv(`<path d="M17 27C17 17 28 11 50 11" fill="none" stroke="#fff6e3" stroke-width="2.600" stroke-dasharray="5 4" stroke-linecap="round"/>` + tr('M44 6l7 5-6 6') + bon(15, 26, '#ffcf3f') + doi(21, 25)), 'Relance : trace depuis un coéquipier', 'Il court le long du trait pour recevoir ta passe.'],
  [sv(tr('M10 38L28 28') + tr('M32 25L50 12') + bal(20, 32.5) + bon(30, 25, '#ffcf3f') + bon(55, 13, '#ffcf3f') + doi(34, 27)), 'Une touche : trace pendant la passe', 'Le ballon roule encore ? Trace la suite depuis celui qui va recevoir.'],
  [sv(`<path d="M14 30C24 32 28 26 33 18L52 20" fill="none" stroke="#fff6e3" stroke-width="2.600" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="14" cy="30" r="10.500" fill="none" stroke="#ffcf3f" stroke-width="3"/>` + bal(14, 30) + bon(35, 38, '#dfe8ec') + doi(17, 27)), 'Appui long, puis trace : dribble', 'L’anneau se remplit, ton joueur suit ton trait. Angle sec : crochet.'],
  [sv(`<path d="M12 34Q31-8 52 20" fill="none" stroke="#fff6e3" stroke-width="2.600" stroke-dasharray="1 5" stroke-linecap="round"/>` + bal(12, 35) + bon(32, 32, '#dfe8ec') + bon(54, 28, '#ffcf3f')), 'Trace à travers un défenseur', 'Le ballon se lève et passe au-dessus de lui.'],
  [sv(`<path d="M10 38Q14 6 31 11" fill="none" stroke="#fff6e3" stroke-width="2.600" stroke-dasharray="1 5" stroke-linecap="round"/>` + tr('M36 11L52 24') + `<path d="M46 40V18H60V40" fill="none" stroke="#fff6e3" stroke-width="2.600"/>` + bon(33, 28, '#ffcf3f') + bal(33, 10) + doi(38, 20)), 'Centre et tête', 'Trace vers un coéquipier devant le but. Le temps s’arrête : trace de sa tête jusque dans la cage.'],
  [sv(tr('M16 32C30 34 46 26 42 16S24 12 18 22') + tr('M17 15l1 7 7-1') + bal(12, 33)), 'Changé d’avis ?', 'Reviens sur le ballon et lâche. Joueur déjà lancé : lances-en un autre.']], REPERES = [
  [sv(cer(32, 24, '#ffd23f') + bon(32, 22, '#ffcf3f')), 'Cercle jaune : hors-jeu', 'Attends qu’il redevienne blanc pour lui passer.'],
  [sv(cer(32, 24, '#ff4a33') + bon(32, 22, '#dfe8ec')), 'Rouge : attention', 'Cercle : il vient sur toi. Croix : tu perdrais le ballon là.'],
  [sv(`<circle cx="50" cy="24" r="10" fill="#ffcf3f" stroke="#fff" stroke-width="2"/><text x="50" y="28.500" font-size="12" font-weight="800" text-anchor="middle" fill="#10252a">9</text>` + tr('M12 24h20') + tr('M27 19l5 5-5 5')), 'Numéro au bord de l’écran', 'Un coéquipier plus loin : touche-le, il reçoit la passe.'],
  [sv(tr('M12 38V14H52V38') + `<path d="M22 14V38M32 14V38M42 14V38M12 22H52M12 30H52" stroke="#fff6e3" stroke-width=".8" opacity=".55"/>` + bon(32, 30, '#b58cff') + bal(45, 36)), 'Ton gardien a le ballon', 'Joue vite : s’il la perd, c’est but contre toi.'],
  [sv(`<rect x="14" y="15" width="36" height="24" rx="5" fill="#fff6e3"/><path d="M25 15l3-5h8l3 5z" fill="#fff6e3"/><circle cx="32" cy="27" r="7.5" fill="#3f7a3a"/><circle cx="32" cy="27" r="3.4" fill="#fff6e3"/>`), 'La caméra se place seule', 'Pour changer de vue : l’appareil photo, en haut. Pour zoomer : deux doigts.']];
const lignes = L => `<div class="reg">${L.map(l => `${l[0]}<p><b>${insec(l[1])}</b>${insec(l[2])}</p>`).join('')}</div>`;
function aideCard(retour) { card(`<h2>Comment jouer</h2>${lignes(GESTES)}${lignes(REPERES)}<div class="acts"><button class="btn red w" id="aO">${retour ? 'Retour' : 'Compris'}</button></div>`); on('aO', () => { snd.play('tap'); retour(); }); }
function tutoCard() { G.tw = 0; G.ex = null; cine(); card(`<h2>Tu sais jouer</h2><p>En match, cinq repères pour t’aider :</p>${lignes(REPERES)}<div class="acts"><button class="btn w" id="aA">Revoir une action</button><button class="btn red w" id="aO">C’est parti</button></div>`); on('aA', tutoList); on('aO', tutoOut); }
// Un seul parcours : un bouton pour le suivre, et les dix actions numérotées pour en revoir une.
function tutoList() {
  G.tw = 0; G.ex = null; G.seul = 0; cine(); refait(); const e = resteE(), n = T.TUTO.length;
  card(`<h2>Tutoriel</h2><button class="btn red w ess" id="aA"><b>${e < 0 ? 'Tout revoir' : e ? 'Continuer' : 'Commencer'}</b><small>${e > 0 ? `Action ${e + 1} sur ${n} : ${T.TUTO[e].n.toLowerCase()}` : `${n} actions, avec un exemple à chaque fois`}</small></button><div class="lec">${T.TUTO.map((l, i) => `<button data-l="${i}"${fait(i) ? ' class="ok"' : ''}><i>${fait(i) ? '✓' : i + 1}</i>${l.n}</button>`).join('')}</div><div class="acts"><button class="btn w" id="aR">Comment jouer, en images</button><button class="btn w" id="aO">${G.td ? save.deb ? 'Passer' : 'Aller au match' : 'Retour'}</button></div>`); on('aR', () => aideCard(tutoList));
  const go = (i, k) => { G.seul = k; wipe(() => startTuto(i)); }; on('aO', () => G.td || G.mode === 'tuto' ? tutoOut() : home()); on('aA', () => { G.tout = e < 0; go(Math.max(0, e), 0); }); $('card').querySelector('.lec').onclick = e => { const b = e.target.closest('button'); if (b) { snd.play('tap'); go(+b.dataset.l, 1); } };
}
function tutoOut() { G.ex = null; cine(); $('bCam').classList.remove('pulse'); const d = G.td; G.td = null; G.tw = 0; G.mode = 'career'; G.paused = false; if (d) d(); else wipe(home); }
function wipe(fn) { G.wiping = 1; setTimeout(() => { G.wiping = 0; }, 900); const w = $('wipe'); w.className = ''; void w.offsetWidth; w.className = 'in'; setTimeout(() => { fn(); let k = 0; const o = () => { if (k++) return; w.className = 'out'; setTimeout(() => { w.className = ''; }, 280); }; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(o, 30))); setTimeout(o, 700); }, calm ? 20 : 240); }

/* ---------------- HUD ---------------- */
function hud() {
  const L = G.L, o = $('obj'); if (isM()) { T.UI.score(o); $('pts').innerHTML = ''; return; } o.firstChild.textContent = isEnd() ? (G.mode === 'day' ? 'Défi du jour' : 'Sans fin') : L.n; o.lastChild.textContent = G.mode === 'tuto' ? G.ex ? `Exemple · ${G.lv + 1} sur ${T.TUTO.length}` : `Action ${G.lv + 1} sur ${T.TUTO.length}` : isEnd() ? VENUES[L.v].n : GOALS[L.o][0];
  $('pts').innerHTML = isEnd() ? `<b>${G.n}</b>${G.score.toLocaleString('fr-FR')} pts` : '';
}
const L_tac = s => s.L.tac && !s.mort();
let gName = ''; function gesture(P) { let n = P ? T.nomGeste(P) : ''; const nn = P && P.coupe && !G.pend; if (P && P.hj) n = 'Hors-jeu !'; else if (nn) n = P.cond ? 'Pris' : P.shot ? 'Bouché' : 'Coupé'; else if (P && P.cond) n = T.auPied(P) + (P.passe ? ' : ça passe !' : ''); else if (P && P.mot) n = P.mot; else if (P && P.pr && G.mode === 'tuto') n = ''; /* au début, un mot de moins */ else if (P && P.pr) n = PRISE[P.pr.k][0].toUpperCase() + PRISE[P.pr.k].slice(1); else if (P && P.tour && !G.pend && n !== 'Bouché') n += ' · demi-tour'; else if (P && P.mq && n !== 'Bouché') n += ' · masquée'; mot(n); }
function mot(n) { if (n === gName) return; gName = n; const e = $('geste'); e.classList.toggle('on', !!n); if (n) { e.textContent = { 'Bouché': 'Tir bloqué', 'Coupé': 'Passe coupée', 'Pris': 'Il te prend le ballon' }[n] || n; e.classList.toggle('non', n === 'Bouché' || n === 'Coupé' || n === 'Pris' || n === 'Hors-jeu !' || n === 'Relâche pour annuler'); } }

function call(t, pts, gros) { if (pts) G.score += pts; const jeu = !gros && G.L && G.L.tac, d = document.createElement('div'); d.className = jeu ? 'call jeu' : 'call'; $('mid').classList.toggle('jeu', !!jeu); if (jeu) $('mid').innerHTML = ''; d.textContent = t; if (pts && isEnd()) { const s = document.createElement('small'); s.textContent = '+' + pts; d.append(s); } const m = $('mid'); while (m.children.length > 1) m.firstChild.remove(); m.append(d); setTimeout(() => d.remove(), 1400); if (isEnd()) hud(); if (pts && isM()) G.match.style += pts / 100; }

/* ---------------- Dessin ---------------- */
const camL = () => G.mode === 'tuto' && !!G.L && !!G.L.cam; // action « Zoom et caméra » : zoomer, puis toucher le bouton ; le ballon attend
const canDraw = () => !G.tw && !camL() && !G.pend && G.scr === 'hud' && G.sim && G.sim.phase === 'aim' && !G.rew && !G.replay && !G.paused;
// Pendant qu'une passe est en route, on trace déjà la suite depuis le receveur : il jouera en une touche. VU = le jeu tel qu'il sera à l'arrivée (Sim.futur).
const enVol = () => !G.tw && G.scr === 'hud' && G.sim && G.sim.phase === 'fly' && !G.rew && !G.replay && !G.paused && !G.over && (G.mode !== 'tuto' || G.L.vol) ? G.sim.futur() : null, traceVol = d => d && d.vol && G.sim && G.sim.phase === 'fly';
const finOrdre = () => { if (G.ordre) { G.ordre = 0; cacheTrait(); } };
const fingers = new Map();
function dropDraw() { G.draw = null; anneau(); G.ordre = 0; gesture(null); snd.pen(0); cacheTrait(); runL.hide(); world.putMarks(world.mGhost, []); }
const spread = () => { const [a, b] = [...fingers.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
function setZoom(z) { if (camL()) { G.zt = clamp(z, ZMIN, ZMAX); if (!G.ex) G.zx = Math.max(G.zx, Math.abs(Math.log(G.zt / G.zd))); G.cam = null; return; } save.zm = clamp(z, ZMIN, ZMAX); if (Math.abs(save.zm - 1) < .04) save.zm = 1; G.cam = null; }
// Deuxième doigt posé : zoom. Un trait déjà bien avancé n'est pas interrompu par une paume.
function pinchDown(e) { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (G.scr !== 'hud' || !G.sim || G.paused || fingers.size !== 2 || G.sim.phase !== 'aim' && !(G.draw && G.draw.vol)) return false; const d = G.draw; if (d && (d.far || 0) > 60) return false; if (d) dropDraw(); G.pz = { d: spread(), z: zoom() }; if (camL()) G.zd = zoom(); return true; }
function pinchMove(e) { const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; } if (!G.pz) return false; if (fingers.size === 2) setZoom(G.pz.z * spread() / G.pz.d); return true; }
function pinchUp(e) { fingers.delete(e.pointerId); if (!G.pz) return false; if (!fingers.size) { G.pz = null; keep(); zoomFait(); } return true; }
// Tutoriel : il a vraiment zoomé (dans un sens ou dans l'autre), on passe au bouton de l'appareil photo.
function zoomFait(f) { if (!camL() || G.ex || G.tw || G.ek || G.zx < .13 && !f) return; G.ek = 1; G.playT = .3; snd.play('star', 0); if (G.vb >= 0) return tutoCam(G.vb); $('bCam').classList.add('pulse'); dis(G.L.et[1], ''); }
// Bouton caméra. Près du but : auto, vue large, vue de dos, pour cette occasion. Loin du but : les trois vues du match, gardées en mémoire.
function nextView() {
  const s = G.sim, near = s && s.phase === 'aim' && s.L.kind !== 'pen' && presF(s, s.b.x, s.b.z) > .5; G.zr = 0; G.cam = null; if (G.draw) dropDraw(); snd.play('tap');
  if (near) { const o = [0, 1, 2], v = o[(o.indexOf(auPres()) + 1) % 3]; G.vx = v || (save.vt === 0 || save.vt === 2 ? -1 : 0); G.zt = 1; save.seen.cam = 9; $('bCam').classList.remove('pulse'); keep(); if (camL()) return tutoCam(v); return call(PRES[v]); }
  save.vue = ((save.vue | 0) + 1) % VUES.length; save.zm = 1; keep(); call(VUES[save.vue].n); if (!save.seen.zoom && G.mode !== 'tuto') { save.seen.zoom = 1; keep(); setTimeout(() => G.scr === 'hud' && call('Deux doigts pour zoomer'), 900); }
}
// Écart au sol entre le doigt qui se pose et le ballon : T.redresse le fait fondre le long du trait.
function pose(x, y, b, m = 9) { const p = pick(x, y); return !p || p.goal || hyp(p.x - b.x, p.z - b.z) > m ? null : { x: p.x - b.x, z: p.z - b.z }; }
/* Une seule règle, partout, dans toutes les vues. Le doigt se pose n'importe où : le trait part toujours du ballon.
   Il part tout de suite : passe ou tir, jamais un dribble. Il attend sans bouger (TEN secondes, un anneau se remplit) puis trace : dribble, le joueur garde le ballon et suit le trait.
   G.draw : h = durée de l'appui, dri = 1 l'appui long a été fait, ox et oy = écart en pixels entre le doigt et le bout du trait, ko = ce qu'il en reste. */
const TEN = .3, SEUIL = 11, dribblable = s => s.dribblable() && !camL() && !(G.mode === 'tuto' && (G.L.vol || G.L.dq === 'lance'));
function anneau(x, y, k, ok) { const e = $('ten'); if (k === undefined) { if (G.an0) { G.an0 = 0; e.setAttribute('class', ''); } return; } if (!G.an0) { G.an0 = 1; e.setAttribute('class', 'on'); } if (ok !== (G.an0 > 1)) { G.an0 = ok ? 2 : 1; e.setAttribute('class', ok ? 'on ok' : 'on'); } e.style.transform = `translate(${x}px,${y}px)`; e.lastElementChild.style.strokeDashoffset = 1 - k; }
// À chaque image : le doigt est-il posé sans bouger ? L'anneau se remplit autour de lui.
function tenu(dt) {
  const a = G.att; if (a && !G.draw && (canDraw() || enVol())) { G.att = null; down({ pointerId: a.id, clientX: a.x, clientY: a.y, att: 1 }); } // doigt déjà posé quand le ballon arrive : il compte
  const d = G.draw; if (!d) return G.demo ? 0 : anneau(); if (d.dri) return (d.far || 0) < 16 ? anneau(d.cx, d.cy, 1, true) : anneau();
  const s = G.sim; if (d.k === 'run' || s.phase !== 'aim' || (d.far || 0) >= SEUIL || d.an || !dribblable(s)) { d.h = 0; return anneau(); } /* tant que le ballon roule, attendre ne compte pas : le trait joue toujours le ballon. L'appui compte quand le ballon est là, et jamais sur un coéquipier : c'est une relance */ const v = s;
  if (d.hx === undefined || Math.hypot(d.cx - d.hx, d.cy - d.hy) > 8) { if (d.hx !== undefined) d.h = 0; d.hx = d.cx; d.hy = d.cy; } d.h = (d.h || 0) + dt; /* il bouge, même lentement : ce n'est pas un appui long */ if (d.h < TEN) return d.h > .07 ? anneau(d.cx, d.cy, (d.h - .07) / (TEN - .07), false) : 0; if (d.re && !lacheOrdre(d)) return anneau();
  const b = toScreen(v.b.x, v.b.y, v.b.z); Object.assign(d, { k: 'ball', dri: 1, x: d.cx, y: d.cy, ox: b.x - d.cx, oy: b.y - d.cy, ko: 1, o: null, near: true, pts: [], goal: null, path: null, far: 0, fb: 0, pr: 0, px: 0, t0: performance.now(), t1: 0, tire: false, tl: 0 }); d.lx = d.ly = undefined;
  try { navigator.vibrate && navigator.vibrate(16); } catch (e) {} snd.play('star', 0); mot('Dribble : trace !'); DM[0].x = v.b.x; DM[0].z = v.b.z; world.mGhost.material.color.set(INKS[save.ink].k); world.putMarks(world.mGhost, DM); tropLong();
}
const DM = [{ x: 0, z: 0, r: .8 }];
// Où en est le bout du trait ? Sous le doigt pour une passe ou un tir (posé loin du ballon, il le rejoint en chemin) ; pour un dribble, il copie le mouvement du doigt depuis le ballon.
const BT = { x: 0, y: 0 }; function bout(d, x, y) {
  if (!d.ko) { BT.x = x; BT.y = y; return BT; } if (!d.dri) { const hx = x - (d.rx ?? d.x), hy = y - (d.ry ?? d.y), h = Math.hypot(hx, hy); d.rx = x; d.ry = y; if (h > .01) d.ko = Math.max(0, d.ko - h / d.od * lerp(1.9, .86, clamp((hx * d.ox + hy * d.oy) / (h * d.od) * .5 + .5, 0, 1))); } BT.x = x + d.ox * d.ko; BT.y = y + d.oy * d.ko; return BT; }
function nouveau(e, x, y, b, db, o) { const d = G.draw = Object.assign({ k: 'ball', id: e.pointerId, pts: [], goal: null, x, y, cx: x, cy: y, near: db < 60, far: 0, t0: performance.now(), t1: 0, px: 0 }, o); if (db > 80 && !d.re) { const q = toScreen(b.x, b.y, b.z); d.o = null; d.ox = q.x - x; d.oy = q.y - y; d.od = Math.max(1, Math.hypot(d.ox, d.oy)); d.ko = 1; } return prise(e); }
function prise(e) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
// À quelle distance du ballon le doigt se pose-t-il ? Sur le joueur qui l'a, c'est pareil : de près, son corps le cache. La même règle dans toutes les vues.
function surBallon(s, b, x, y) { const c = s.P[s.c], d = Math.hypot(b.x - x, b.y - y); if (!c) return d; const p = toScreen(c.x, 0, c.z), h = toScreen(c.x, 1.8, c.z), X = h.x - p.x, Y = h.y - p.y, u = clamp(((x - p.x) * X + (y - p.y) * Y) / (X * X + Y * Y || 1), 0, 1); return Math.min(d, Math.hypot(p.x + X * u - x, p.y + Y * u - y) + 40); }
// Pendant qu'une passe roule : le ballon lui-même, ou le corps de celui qui l'attend, valent son point d'arrivée. Distance corrigée pour garder un seul seuil.
function surPasse(s, x, y) { const b = toScreen(s.b.x, s.b.y, s.b.z), p = s.P[s.recv]; let d = Math.hypot(b.x - x, b.y - y) + 20; if (p) { const a = toScreen(p.x, 0, p.z), h = toScreen(p.x, 1.8, p.z), X = h.x - a.x, Y = h.y - a.y, u = clamp(((x - a.x) * X + (y - a.y) * Y) / (X * X + Y * Y || 1), 0, 1); d = Math.min(d, Math.hypot(a.x + X * u - x, a.y + Y * u - y) + 40); } return d; }
// Un nouveau geste commence avant que la passe parte : elle est oubliée, et le trait commence là où est le ballon.
function lacheOrdre(d) { const s = G.sim; if (!s.renonce()) { dropDraw(); return false; } G.pend = null; G.lt = null; cacheTrait(); gesture(null); d.re = 0; d.av = 1; d.o = pose(d.x, d.y, s.b); d.t0 = performance.now(); snd.play('tap'); return true; }
function reprendre(d, x, y) { return Math.hypot(x - d.x, y - d.y) < 16 ? false : lacheOrdre(d); }
function down(e) {
  if (G.ex && !e.ex) { if (G.ex.t > .5) finEx(); return; } if (!e.att && pinchDown(e) || G.pz) return;
  if (!e.ex) snd.start(); if (G.replay) return endReplay(); if (G.scr !== 'hud' || !G.sim || G.paused) return; const x = e.clientX, y = e.clientY, s = G.sim;
  if (G.over && (s.phase === 'fail' && G.tm > .5 || isM() && s.phase === 'goal' && G.tm > 1.3)) { G.tm = 9; return; } // on touche l'écran : on passe à la suite
  if (s.phase === 'fly' && s.path.shot) { G.bend = { id: e.pointerId, x, y, ox: s.off.tx, oy: s.off.ty }; return; }
  // La passe n'est pas encore partie : un nouveau trait depuis le ballon la remplace (reprendre). Tant que le doigt n'a pas bougé, rien n'est changé.
  if (G.pend && !G.draw && s.renoncable() && !G.tw && G.scr === 'hud') { if (s.suite && surGB(x, y) >= 0) { s.renonce(); G.pend = null; } else { const b = toScreen(s.b.x, s.b.y, s.b.z); if (surBallon(s, b, x, y) < 88) return nouveau(e, x, y, s.b, 0, { re: 1 }); } }
  { const F = !G.draw && enVol(); if (F) { const b = toScreen(F.b.x, F.b.y, F.b.z), db = Math.min(Math.hypot(b.x - x, b.y - y), surPasse(s, x, y)), av = G.ordre; finOrdre(); s.cash = null; return nouveau(e, x, y, F.b, db, { o: pose(x, y, F.b, 40), vol: 1, av }); } }
  if (!canDraw()) { if (!G.draw && !G.tw && !G.over) { G.att = { id: e.pointerId, x, y }; prise(e); } return; } if (G.intro) { G.intro = null; G.cp.copy(G.cam.p); G.cl.copy(G.cam.l); applyCam(0); } if (G.draw) return; { const i = surGB(x, y); if (i >= 0) { const P = versLui(i); if (P) { snd.play('tap'); shoot(P); } return; } }

  const b = toScreen(s.b.x, s.b.y, s.b.z), db = surBallon(s, b, x, y); let best = null, bd = 1e9;
  if (G.mode === 'tuto' ? G.L.dq === 'lance' : G.mode !== 'career' || G.lv >= 4) for (const p of s.P) if (p.team === 0 && p.i !== s.c) { const a = toScreen(p.x, 0, p.z), h = toScreen(p.x, 2.2, p.z), u = clamp((y - h.y) / (a.y - h.y || 1), 0, 1), d = Math.hypot(lerp(h.x, a.x, u) - x, lerp(h.y, a.y, u) - y); if (d < bd) { bd = d; best = p; } }
  if (best && bd < 40 && bd < db - 6) { G.draw = { k: 'run', id: e.pointerId, i: best.i, pts: [], x, y, cx: x, cy: y, len: 0, far: 0 }; prise(e); mot('Relance : fais-le courir'); DM[0].x = best.x; DM[0].z = best.z; world.mGhost.material.color.set(INKS[save.ink].k); world.putMarks(world.mGhost, DM); } else nouveau(e, x, y, s.b, db, { o: pose(x, y, s.b) });
}
// Pour un dribble, un doigt levé vers la cage reste sur la pelouse : on dribble jusqu'à la ligne.
function auSol(x, y) { const p = pick(x, y); return p && p.goal ? { x: p.x, z: 1.3 } : p; }
function ajoute(d, s, x, y) {
  d.cx = x; d.cy = y; d.far = Math.max(d.far || 0, Math.hypot(x - d.x, y - d.y)); const q = bout(d, x, y); if (d.far < (d.dri ? 6 : SEUIL)) return; const p = d.dri ? auSol(q.x, q.y) : pick(q.x, q.y); if (!p) return; if (p.goal && loinDuBut(d.vol && s.phase === 'fly' && enVol() || s)) return;
  if (d.k === 'run') { if (p.goal) return; const z = clamp(p.z, 1.2, T.LZ - 2), l = d.pts[d.pts.length - 1]; if (!l || hyp(l.x - p.x, l.z - z) > .35) d.pts.push({ x: clamp(p.x, -29, 29), z }); }
  else if (p.goal) { if (p.near) d.goal = { x: p.x, y: clamp(p.y, BR, GH + 2) }; }
  else { // revenir en arrière sur le terrain efface la visée du but
    if (d.goal && p.z > 1.5) d.goal = null; if (p.z < .3) return; const l = d.pts[d.pts.length - 1]; if (!l || hyp(l.x - p.x, l.z - p.z) > (s.L.tac ? .14 : .3)) d.pts.push({ x: clamp(p.x, -30, 30), z: Math.min(p.z, T.LZ - 1) }); }
}
function move(e) {
  if (pinchMove(e)) return;
  const x = e.clientX, y = e.clientY, s = G.sim;
  if (G.bend && G.bend.id === e.pointerId && s && s.phase === 'fly') { const k = Math.min(W, 520); s.off.tx = clamp(G.bend.ox + (x - G.bend.x) / k * 6.5, -s.pk.eff, s.pk.eff); s.off.ty = clamp(G.bend.oy - (y - G.bend.y) / k * 3.5, -.6, .6); return; }
  if (G.att && G.att.id === e.pointerId) { G.att.x = x; G.att.y = y; return; } const d = G.draw; if (d && d.re && d.id === e.pointerId) { d.cx = x; d.cy = y; if (!reprendre(d, x, y)) return; } if (!d || d.id !== e.pointerId || !canDraw() && !(traceVol(d) && enVol())) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e], n0 = d.pts.length, g0 = d.goal;
  for (const q of evs.length ? evs : [e]) ajoute(d, s, q.clientX, q.clientY);
  if (d.k === 'ball' && annule(d, x, y)) return;
  const h = Math.hypot(x - (d.lx ?? x), y - (d.ly ?? y)); fixe(d, h, n0, g0); d.lx = x; d.ly = y; if (!d.px) d.t0 = d.t1 || d.t0; d.px += h; d.t1 = performance.now(); snd.pen(h * .012); d.tick = 5; preview();
}
// Un doigt qui se lève glisse de quelques pixels. Quand il s'est posé sur sa cible avant de partir, c'est cet endroit-là qui compte (d.fx : dernier moment où il était presque immobile).
function fixe(d, h, n, g) { const t = performance.now(), dt = t - d.t1; if (d.t1 && d.path && (dt > 60 || h < dt * .05)) d.fx = { n, g, x: d.lx, y: d.ly, t }; }
function leve(d, x, y) { if ((d.fin || d.vi >= 0) && !d.an) { d.fix = 1; preview(); } const f = d.fx; if (!f || performance.now() - f.t > 130) return; const e = Math.hypot(x - f.x, y - f.y); if (e < 1 || e > 20 || f.n > d.pts.length) return; d.pts.length = f.n; d.goal = f.g; preview(); }
// Ramener le doigt sur le ballon annule : le trait s'efface, on le dit, et repartir commence un nouveau trait. d.pr = le doigt est passé par le ballon, d.fb = jusqu'où il en est allé (px).
function annule(d, x, y) {
  const s = traceVol(d) ? enVol() : G.sim; if (!s) return false; const b = d.dri ? d : toScreen(s.b.x, s.b.y, s.b.z), e = Math.hypot(b.x - x, b.y - y) + (d.dri ? 18 : 0); /* dribble : c'est l'endroit de l'appui qui compte */ if (d.near || e < 56) d.pr = 1; if (d.pr) d.fb = Math.max(d.fb || 0, e);
  if (e < 56 && d.fb > 84) { if (!d.an) { d.an = 1; d.fe = !!d.tire && s === G.sim && G.mode !== 'tuto' && s.peutFeinter(); snd.play('tap'); } d.pts = []; d.goal = d.path = d.fx = d.ya = null; d.px = 0; d.lx = x; d.ly = y; d.t0 = d.t1 = performance.now(); G.pv.r = G.pv.q = null; cacheTrait(); world.putMarks(world.mGhost, []); world.croixM.visible = false; mot(d.fe ? 'Relâche : feinte' : 'Relâche pour annuler'); return true; }
  if (d.an) { if (e < 66) return true; d.an = d.tire = d.tl = 0; d.fb = e; d.o = d.dri ? null : pose(x, y, s.b); d.ko = d.dri; d.pts = []; } return false;
}
const flat = new Float32Array(N * 3);
// Le trait se lève et retombe en douceur sous le doigt : jamais d'un coup du sol à la cloche. Balle levée : son ombre court sur la pelouse, on lit la distance.
let UC = 9, UP = .28; const alpha = u => Math.min(1, u * 14) * (.74 + .26 * u) * (u > UC ? UP : 1), large = u => .72 + .28 * u;
function dessine(d, dt) {
  const P = d.path; if (!P) return; const k = dt ? 1 - Math.exp(-dt * 17) : 0, Z = d.zt || (d.zt = { x: new Float32Array(N), y: Float32Array.from(P.Y), z: new Float32Array(N), l: new Float32Array(N), n: 0 }), X = Z.x, Y = Z.y, L = Z.l; let m = 0, l = 0, j = 1; const lo = L[N - 1];
  for (let i = 0; i < N; i++) { // le corps du trait glisse vers sa nouvelle forme, à longueur égale ; le bout, lui, reste sous le doigt
    if (i) l += hyp(P.X[i] - P.X[i - 1], P.Z[i] - P.Z[i - 1]); const u = i / (N - 1), w = (1 - k) * clamp((1 - u) * 3.2, 0, 1); let ox = 0, oz = 0;
    if (Z.n) { while (j < N - 1 && L[j] < l) j++; const q = clamp((l - L[j - 1]) / (L[j] - L[j - 1] || 1), 0, 1), r = w * clamp(1 - (l - lo) / 3, 0, 1); ox = (X[j - 1] + (X[j] - X[j - 1]) * q - (l > lo ? Z.px : P.X[i])) * r; oz = (Z.z[j - 1] + (Z.z[j] - Z.z[j - 1]) * q - (l > lo ? Z.pz : P.Z[i])) * r; if (l <= lo) { Z.px = P.X[i]; Z.pz = P.Z[i]; } }
    flat[i * 3] = P.X[i] + ox; flat[i * 3 + 2] = P.Z[i] + oz; { const e = P.Y[i] - Y[i], g = clamp(e * (1 - Math.exp(-dt * 12)), -13 * dt, 13 * dt), v = clamp((1 - u) * 6, 0, 1); Y[i] += e + (g - e) * v; m = Math.max(m, Y[i]); } /* la hauteur monte et descend sans bond */ flat[i * 3 + 1] = Y[i] + .02;
  }
  l = 0; for (let i = 0; i < N; i++) { X[i] = flat[i * 3]; Z.z[i] = flat[i * 3 + 2]; if (i) l += hyp(X[i] - X[i - 1], Z.z[i] - Z.z[i - 1]); L[i] = l; } Z.n = 1;
  { const v = d.path.coupe ? -3 : d.vi >= 0 ? d.vi : d.fin ? -2 : -1; if (v !== d.pv) { d.pv = v; d.pf = v === -3 ? 1 : 0; } d.pf = Math.min(1, d.pf + dt * 7); UP = (P.cond ? .6 : .28) * d.pf; } /* la partie prolongée apparaît en douceur */ UC = d.uc; line.m.uniforms.op.value = OPT; line.m.uniforms.cut.value = 0; G.lt = null; line.set(flat, N, cam.position, alpha, large);
  if (m > .35 && !P.shot || P.high) { for (let i = 0; i < N; i++) flat[i * 3 + 1] = .05; sol.set(flat, N, cam.position); } else sol.hide();
}
// Le doigt levé, le trait ne disparaît pas d'un coup : il pâlit, et le ballon l'avale en avançant.
function laisse(P) { line.mesh.visible = true; line.m.uniforms.dash.value = 0; G.lt = { o: 1, P }; }
function efface(s, dt) {
  const q = G.lt; if (!q || G.draw) return; const U = line.m.uniforms, v = s.phase === 'fly' && s.path; if (v) { const i = T.pathAt(s.path, s.ft).i, A = line.g.attributes.a.array; U.cut.value = Math.max(.01, A[Math.min(i + 1, N - 1) * 6]); q.o -= dt * G.ts * 1.5; } else if (!s.prep && !G.pend) q.o -= dt * 5; else q.o = Math.max(.7, q.o - dt * 2);
  if (q.o <= 0) { G.lt = null; line.hide(); return; } U.op.value = OPT * q.o;
}
function trim(pts, sx, sz, max) { let L = 0, px = sx, pz = sz; for (let i = 0; i < pts.length; i++) { const d = hyp(pts[i].x - px, pts[i].z - pz); if (L + d > max) return pts.slice(0, i); L += d; px = pts[i].x; pz = pts[i].z; } return pts; }
// Petit tic dans la main quand le trait accroche un coéquipier ou entre dans la cage (téléphones qui le permettent).
function accroche(d, k) { if (d.ac === k) return; d.ac = k; if (k !== -1) try { navigator.vibrate && navigator.vibrate(6); } catch (e) {} }
function preview() {
  const d = G.draw; if (!d) return; const fl = traceVol(d), s = fl ? enVol() : G.sim; if (!s) return;
  if (d.k === 'run') {
    const p = s.P[d.i]; if (!d.pts.length) return; const pts = trim(d.pts, p.x, p.z, 36); if (pts.length < d.pts.length) d.pts = pts; if (!pts.length) return;
    const q = T.smooth(T.resample([{ x: p.x, z: p.z }].concat(pts), 24), 3); d.len = T.plen(q); q.forEach((o, i) => { flat[i * 3] = o.x; flat[i * 3 + 1] = .1; flat[i * 3 + 2] = o.z; }); runL.set(flat, 24, cam.position); if (d.len > 2) mot('Relance'); return;
  }
  let pts = d.pts, goal = d.dri ? null : d.goal, vl = null; if (!pts.length && !goal) return;
  // trait lâché juste devant la cage, sans coéquipier à cet endroit : c'est une frappe
  if (!goal && !d.dri && pts.length > 1 && !loinDuBut(s)) { const e = pts[pts.length - 1]; if (e.z < 5 && !s.P.some(p => p.team === 0 && p.i !== s.c && hyp(p.x - e.x, p.z - e.z) < 3)) goal = T.versCage(pts); }
  if (goal) goal = T.viser(goal, s.L.va);
  pts = T.redresse(pts, d.o, goal);
  // levé avant d'arriver, le trait est prolongé tout droit vers la cage ou le coéquipier qu'il montre (T.vise) : la partie prolongée est plus pâle
  const V0 = !goal && !d.dri && pts.length && s.L.tac && !s.main() ? T.vise(s, d.pts, loinDuBut(s), d.vi) : null, tm = performance.now(), dt = clamp((tm - (d.tv ?? tm - 17)) / 1000, 0, .1), e0 = pts[pts.length - 1]; d.tv = tm; let fin = V0 && V0.goal ? e0 : null; d.vi = V0 && V0.i >= 0 ? V0.i : -1; if (V0 && V0.goal) { const g = T.viser(V0.goal, s.L.va), k = !d.vg ? 1 : d.fix ? 0 : 1 - Math.exp(-dt * 9); goal = d.vg = { x: lerp(d.vg ? d.vg.x : 0, g.x, k), y: lerp(d.vg ? d.vg.y : 0, g.y, k) }; } else d.vg = null; { const i = V0 && V0.i >= 0, k = d.fix ? 1 : 1 - Math.exp(-dt * 16); d.vx = goal ? 0 : lerp(d.vx || 0, i ? V0.x - e0.x : 0, k); d.vz = goal ? 0 : lerp(d.vz || 0, i ? V0.z - e0.z : 0, k); } // l'arrivée devinée pousse au bout du doigt et glisse, elle ne saute pas ; au lâcher (d.fix), elle est exacte
  // vitesse du doigt, en hauteurs d'écran par seconde : trait vif = frappe puissante
  // passe : l'arrivée du trait s'aimante un peu vers le coéquipier visé
  if (!goal && pts.length && hyp(d.vx, d.vz) > .12 && !(V0 && V0.deb)) { fin = e0; pts = pts.concat([{ x: e0.x + d.vx, z: e0.z + d.vz }]); } if ((G.L.endless || d.vi >= 0) && !d.dri && !goal && pts.length > 1) { const e = pts[pts.length - 1], m = T.aimant(s, e, cam.position.distanceTo(v3.set(e.x, 0, e.z)) * .028); if (m) { vl = m.vl; pts = pts.slice(); pts[pts.length - 1] = m; } }
  let pw = d.fs ?? clamp((d.px / H / Math.max(.06, (d.t1 - d.t0) / 1000) - .4) / 1.8, 0, 1); if (G.mode === 'tuto' && G.L.dq === 'tete' && !d.vol) pw = Math.min(pw, .42); /* leçon du centre : même un doigt pressé lève le ballon */
  const P = d.path = T.geste(s, { pts, goal, pw, dri: d.dri, volley: s.canVolley() && !!goal }); if (P) P.vl = vl; // écart entre le bout du trait et le receveur : il choisit le côté du contrôle
  if (!P) { cacheTrait(); return; } { const m = hyp(P.ex - s.b.x, P.ez - s.b.z) + (P.shot ? 1 : 0); if (m > (d.tl || 0)) { d.tl = m; d.tire = P.shot; } } /* au plus loin du trait, visait-il la cage ? */ P.cond = s.conduit(P); { const K0 = fl && !P.cond ? G.sim.touche1(P) : null, K = K0 || s.corps(P); P.st = K.st; P.mq = P.shot && !P.high && !P.volley && L_tac(s) && s.L.kind !== 'pen' && s.masque(P.X[0], P.Z[0]); P.tour = !fl && L_tac(s) && K.tt > .16; P.mot = !fl || P.cond ? '' : K0 ? P.shot ? P.volley ? '' : 'Reprise' : 'En une touche' : P.shot ? 'Contrôle, puis tir' : 'Contrôle, puis passe'; } line.m.uniforms.dash.value = P.cond ? 2 : 0; line.px = P.cond ? 9 : 7.4; { const r = P.shot || P.cond || !s.L.tac ? -1 : s.findReceiver(P); P.pr = r >= 0 && r !== s.c ? s.prise(P, r) : null; if (P.pr && P.pr.k === 7) P.to = P.pr.to; P.hj = !!P.pr && !s.libre() && s.P[r].z < s.offLine(); } const V = G.pv, cp = V.r === 'coupe' && hyp(V.ex - P.ex, V.ez - P.ez) < 2.2; P.coupe = cp; P.passe = P.cond && !cp && V.pris > 0 && V.r === 'ok' && hyp(V.ex - P.ex, V.ez - P.ez) < 1.6; let uc = 9; if (fin) { let m = 9; for (let i = 1; i < N; i++) { const e = hyp(P.X[i] - fin.x, P.Z[i] - fin.z); if (e < m) { m = e; uc = i / (N - 1); } } } if (cp) { let m = 9; for (let i = 1; i < N; i++) { const e = hyp(P.X[i] - V.x, P.Z[i] - V.z); if (e < m) { m = e; uc = Math.min(uc, i / (N - 1)); } } } gesture(P);
  d.uc = uc; d.fin = !!fin; dessine(d, d.ty === undefined ? 0 : G.t - d.ty); d.ty = G.t; s.setAim(P.X[5] - P.X[0], P.Z[5] - P.Z[0]);
  const g = []; d.recv = -1; const ink = INKS[save.ink].k, loin = clamp(cam.position.distanceTo(v3.set(P.ex, 0, P.ez)) / 24, .75, 1.9);
  if (P.shot) { world.viseur(P.ex, P.ey, .02, .30 * loin, ink, cam); world.mire(P.ex, P.ey, .027 * loin, ink); world.chev.visible = false; }
  else { world.fils.visible = false; const r = P.cond ? -1 : s.findReceiver(P); let ok = !!P.cond, hj = false; if (P.cond) { world.mGhost.material.color.set(ink); for (const c of P.cr) { const i = Math.min(N - 1, Math.round(c.s / P.len * (N - 1))); g.push({ x: P.X[i], z: P.Z[i], r: .42 * loin }); } } /* un rond à chaque crochet : on voit où il change de pied */ if (r >= 0) { const q = s.P[r]; ok = hyp(q.x - P.ex, q.z - P.ez) / 7.2 < P.dur + .42; hj = !s.libre() && r !== s.c && q.z < s.offLine(); d.recv = r; d.ok = ok; if (r !== s.c) { g.push({ x: q.x, z: q.z, r: .78 }); if (P.pr && P.pr.k === 7 && !hj) { const w = s.P[P.pr.to]; g.push({ x: w.x, z: w.z, r: .5 }); } world.mGhost.material.color.set(hj ? '#ffe04a' : ink); } } world.viseur(P.ex, .045, P.ez, .52 * loin, hj ? '#ffe04a' : ok ? ink : '#9aa5a3', cam); if (P.pr && ok && !hj && P.pr.k !== 2 && P.pr.k !== 5 && P.pr.k !== 6) { const q = 1.25 * loin; world.sens(P.ex + Math.sin(P.pr.a) * q, P.ez + Math.cos(P.pr.a) * q, P.pr.a, .55 * loin, ink); } else world.chev.visible = false; }
  accroche(d, P.shot ? -2 : P.cond ? 90 + P.cr.length : d.recv >= 0 && d.ok && d.recv !== s.c ? d.recv : -1); world.putMarks(world.mGhost, g); if (cp) world.montre(world.croixM, V.x, Math.max(.35, Math.min(V.y, 2.2)), V.z, .62 * loin, cam); else world.croixM.visible = false;
}
/* Clarté : pendant qu'on trace, une croix montre où le ballon sera coupé ; quand on ne trace pas, une flèche montre le coéquipier le mieux placé. Réglable (save.aide). */
const aideOn = () => save.aide !== 0;
function prevoir(s) { // la prévision avance de quelques pas par image, jamais tout d'un coup
  const V = G.pv, d = G.draw, P = d && d.k === 'ball' && d.path, n = Q ? 26 : 13; if (!P || !s.L.tac || s.phase !== 'aim' && !traceVol(d) || s.prep) return;
  if (!V.q) { V.q = new T.Prevu(s, P); V.qx = P.ex; V.qz = P.ez; } if (V.q.pas(n)) { const q = V.q; V.r = q.r; V.i = q.i; V.pris = q.pris; V.x = q.x; V.y = q.k.b.y; V.z = q.z; V.ex = V.qx; V.ez = V.qz; V.q = null; }
}
const non = () => false, SUIT = { duel: non, second: non, tir: non, centre: non, avance: non, dedouble: (s, p) => p.run, renverse: (s, p) => Math.abs(p.x - s.b.x) > 12, retrait: (s, p) => p.z > s.b.z - 1, vol: (s, p) => p.z < s.b.z - 2, contre: (s, p) => p.z < s.b.z - 2, vite: (s, p) => p.z < s.b.z - 2 };
const suit = (s, p) => { const f = !G.acted && SUIT[s.L.kind]; return !f || f(s, p); }; // sur le premier ballon, la flèche ne contredit jamais la consigne
function conseil(s, dt) {
  const K = G.cs, on = aideOn() && G.mode !== 'tuto' && !G.tw && s.L.tac && s.phase === 'aim' && !s.prep && !s.porte && !s.leurre && !G.draw && !G.pend && !G.over && !G.intro && G.scr === 'hud' && !s.L.so && s.L.kind !== 'pen' && s.L.kind !== 'cf'; if (K.s !== s || K.h !== s.hist.length + (G.acted ? 99 : 0)) { K.s = s; K.h = s.hist.length + (G.acted ? 99 : 0); K.i = -1; K.L = null; K.q = null; K.t = .2; K.tir = 0; K.w = 0; } if (on) K.w += dt; const vu = K.w > .9 + (s.L.h || 0) * 1.4; // le conseil n'arrive qu'après une hésitation, plus tard contre les gros
  if (on) {
    if (!K.L) { if ((K.t -= dt) < 0) { const l = s.libre() ? -9 : s.offLine(); K.L = []; K.b = -1e9; K.bi = -1; K.n = 0; K.nt = 0; if (!s.main() && hyp(s.b.x, s.b.z) < 19 && Math.abs(s.b.x) < s.b.z * 1.5 + 2) { K.L.push(-2, -3); if (s.b.z < 14) K.L.push(-4, -5); } if (!s.porte) for (const p of s.P) if (!p.team && !p.g && p.i !== s.c && p.z > l + .1) { const e = hyp(p.x - s.b.x, p.z - s.b.z); if (e > 4 && e < 30 && suit(s, p)) K.L.push(p.i); } } }
    else if (K.n >= K.L.length) { K.i = K.bi; K.tir = K.nt; K.L = null; K.t = .7; }
    else { const i = K.L[K.n]; if (!K.q) { const P = i < 0 ? T.geste(s, { pts: [], goal: { x: i === -2 ? -3 : i === -3 ? 3 : i === -4 ? -1.5 : 1.5, y: i > -4 ? .6 : 1.9 }, pw: .5, volley: s.canVolley() }) : versLui(i); if (P) K.q = new T.Prevu(s, P); else K.n++; }
      if (K.q && K.q.pas(Q ? 22 : 11)) { if (K.q.r === 'ok') { if (i < 0) K.nt = 1; else if (K.q.i === i) { const p = s.P[i]; const v = K.q.note(s) + (i === K.i ? 2.5 : 0); if (v > K.b) { K.b = v; K.bi = i; } } } K.q = null; K.n++; } }
  }
  { const w = s.phase === 'aim' && !G.draw && !s.prep && !G.over && G.scr === 'hud' && (on ? K.tir : G.mode === 'tuto' && s.L.tac && (G.L.dq === 'tir' || G.L.dq === 'courbe') && !G.pend) ? 1 : 0; G.ca = clamp((G.ca || 0) + (w ? dt * 3 : -dt * 7), 0, 1); world.cadre.visible = G.ca > 0; if (G.ca > 0) world.cadre.material.opacity = G.ca * (.62 + .3 * Math.sin(G.t * 4.2)); } // la frappe est ouverte : quatre coins s'allument autour de la cage
  if (G.hs !== s) { if (G.hc > 0) $('bCam').classList.remove('pulse'); G.hs = s; G.hc = 0; G.hd = 0; } if (on && !G.hd && G.mode !== 'tuto' && G.acted && K.w > .15 && (save.seen.cam | 0) < 3 && !auPres() && presF(s, s.b.x, s.b.z) > .9) { G.hd = 1; G.hc = 2.8; save.seen.cam = (save.seen.cam | 0) + 1; keep(); $('bCam').classList.add('pulse'); } if (G.hc > 0 && (G.hc -= dt) <= 0) $('bCam').classList.remove('pulse'); // les trois premières fois que la caméra se place toute seule, on montre le bouton qui en change
  const lp = on ? lancee(s) : null, p = lp || on && vu && !s.porte && !(K.tir && G.acted) && K.i >= 0 && s.P[K.i]; // un seul conseil à la fois ; le joueur qu'on vient de lancer passe avant
  if (p) world.montre(world.fleche, p.x, 2.75 + Math.abs(Math.sin(G.t * 3.4)) * .32, p.z, .34 * clamp(cam.position.distanceTo(v3.set(p.x, 2, p.z)) / 20, .8, 1.9), cam); else if (G.mode === 'tuto' && G.L.but && !G.tw && hyp(s.b.x - G.L.but[0], s.b.z - G.L.but[1]) > 4.5) { const Z = G.L.but; world.montre(world.fleche, Z[0], 1.5 + Math.abs(Math.sin(G.t * 3.4)) * .4, Z[1], .5, cam); } else world.fleche.visible = false;
  // la consigne du moment, sous le score, jusqu'au premier geste ; puis « Tire ! » quand la frappe est ouverte
  const t = TT.on && !G.draw ? G.mode === 'tuto' ? '' : teteNeuve() ? 'Le temps s’arrête : trace de sa tête jusque dans la cage.' : 'De la tête : trace vers la cage' : lp && !gName && (save.seen.rl | 0) < 6 ? 'Il court ! Maintenant, passe-lui le ballon.' : G.xp ? '' : !aideOn() || G.mode === 'tuto' || !s.L.tac || G.draw || G.over || G.scr !== 'hud' || gName ? G.over && G.scr === 'hud' ? G.pq : '' : s.phase === 'fly' && !s.path.shot && s.recv >= 0 && s.recv !== s.last && !s.cash && (save.seen.cash | 0) < 3 && G.acted ? 'Trace déjà la prochaine passe' : s.phase !== 'aim' || s.prep ? '' : !G.acted ? T.AIDE[s.L.kind] || '' : G.hc > 0 ? 'Autre vue : l’appareil photo, en haut' : K.tir && K.w > .25 ? 'Tu peux tirer !' : (save.seen.dri | 0) < 3 && !s.porte && K.w > 1 && dribblable(s) ? 'Appui long, puis trace : tu dribbles' : ''; if (t !== K.c) { K.c = t; const e = $('cons'); if (t) e.textContent = t; e.classList.toggle('on', !!t); }
}
function up_(e) {
  if (pinchUp(e)) return; if (camL() && !G.ek && !G.ex && !G.tw && !fingers.size) { G.att = null; return call('Deux doigts pour zoomer'); } // un seul doigt : on le dit
  if (G.bend && G.bend.id === e.pointerId) { G.bend = null; return; } if (G.att && G.att.id === e.pointerId) { G.att = null; return; } const d = G.draw; if (!d || d.id !== e.pointerId) return; if (d.re) { G.draw = null; return; } const mn = d.od && !d.dri ? 34 : 10; /* parti de loin, un effleurement ne lance rien */ if (traceVol(d) && e.type !== 'pointercancel') { leve(d, e.clientX, e.clientY); if ((d.far || 0) >= mn) preview(); const P = d.path; G.draw = null; snd.pen(0); if ((d.far || 0) < mn || d.an || !P || P.len < (d.dri ? 1.2 : 2) || !G.sim.prepare(P)) { cacheTrait(); world.putMarks(world.mGhost, []); gesture(null); if (d.av) { mot('Passe annulée'); G.gt = .7; } return; } if (TT.on && !e.ex) { save.seen.tt = Math.min(9, (save.seen.tt | 0) + 1); keep(); } G.ordre = 1; G.acted = true; world.chev.visible = world.croixM.visible = false; return gesture(P); } G.draw = null; snd.pen(0); runL.hide(); cacheTrait(); world.putMarks(world.mGhost, []); if (!canDraw() || e.type === 'pointercancel') return; const s = G.sim;
  if ((d.far || 0) < mn || d.an) { gesture(null); if (d.k === 'run') return explique(d.i); if (d.av) { mot('Passe annulée'); G.gt = .7; } if (d.an && d.fe && s.feinter()) { G.acted = true; $('tip').classList.remove('on'); return; } return; }
  if (d.k === 'run') { if (d.len > 2) { s.sendRun(d.i, d.pts); sent.set(flat, 24, cam.position); G.lastRun = { i: d.i, n: 1 }; G.ln = { s, i: d.i, h: s.hist.length }; save.seen.rl = Math.min(9, (save.seen.rl | 0) + 1); G.acted = true; snd.play('tap'); if (G.mode === 'tuto') { G.acted = false; G.playT = 0; } else $('tip').classList.remove('on'); G.gt = .4; } else mot(''); return; }
  if (d.k === 'ball') { G.draw = d; leve(d, e.clientX, e.clientY); G.draw = null; cacheTrait(); }
  { const i = d.k === 'ball' && !d.dri && s.prep === null ? surGB(e.clientX, e.clientY) : -1; if (i >= 0) { const P = versLui(i); if (P) shoot(P); return; } }
  const P = d.path, b = toScreen(s.b.x, s.b.y, s.b.z); if (!P || !d.dri && Math.hypot(e.clientX - b.x, e.clientY - b.y) < 34 && P.len < 5 || s.L.tac && s.mort() && P.len < 4) return gesture(null); shoot(P, d.k === 'ball' && d.zt); // un tout petit trait sur un coup de pied arrêté : le doigt a glissé, on ne joue pas
}
// Le doigt se lève : le corps se tourne s'il le faut, prend son élan, et le ballon ne s'en va qu'à l'impact du pied (Sim.strike).
// Toucher un coéquipier sans rien tracer : on dit à quoi ça sert, et un doigt montre le geste depuis lui, jusqu'au prochain toucher.
function explique(i) { mot(''); G.xp = { s: G.sim, i, t: 0 }; dis('Relance : fais-le courir', 'Garde le doigt sur lui, trace son chemin et lâche. Ensuite, passe-lui le ballon.'); }
// Le coéquipier qu'on vient de lancer, tant que le ballon n'a pas bougé : la flèche le montre, il attend la passe.
const lancee = s => { const l = G.ln; return l && l.s === s && l.h === s.hist.length && s.phase === 'aim' && !s.prep && l.i !== s.c ? s.P[l.i] : null; };
function shoot(P, vu) { const s = G.sim; s.strike(P); if (s.porte) { gesture(P); G.gt = .7; G.acted = true; if (G.mode !== 'tuto' && (save.seen.dri | 0) < 3) { save.seen.dri = (save.seen.dri | 0) + 1; keep(); } $('tip').classList.remove('on'); return; } if (!s.prep) return; if (vu) laisse(P); G.pend = { P }; gesture(P); G.acted = true; $('tip').classList.remove('on'); }
// Événement 'kick' : c'est l'instant où le pied touche le ballon.
function impact(Q) { const s = G.sim, P = s.path || Q, b = s.b; /* Q : le ballon peut être contré dans la même image, le trajet est alors déjà effacé */ G.pend = null; G.par = 0; finOrdre(); if (b.y < .4) world.puff(b.x, .15, b.z, 4, G.L.v === 1 ? '#f0d29b' : G.L.v === 2 ? '#ffffff' : '#a7cf9a', 1); depart(P); G.ts = 1; if (G.acted) { gesture(P); G.gt = .55; } G.tp = P; G.par = 0; }
// Passe en retrait : la pastille du bas de l'écran montre notre gardien quand il est hors de l'image. On la touche, ou on y finit son trait.
function retrait() { const s = G.sim, k = s && s.P.find(p => p.g); if (!k || k.i === s.c || s.phase !== 'aim' || s.mort() || s.prep || G.scr !== 'hud' || s.b.z < 34 || s.volT > 0) return null; const q = toScreen(k.x, 1, k.z); return q.v && q.y < H * .97 && q.y > 0 && q.x > 0 && q.x < W ? null : k; }
const surGB = (x, y) => { for (const E of EP) if (E.i >= 0 && Math.abs(x - E.x) < 34 && Math.abs(y - E.y) < 34) return E.i; const e = $('gb'); if (!e.classList.contains('on')) return -1; const r = e.getBoundingClientRect(); return x > r.left - 10 && x < r.right + 10 && y > r.top - 12 && y < r.bottom + 40 ? G.sim.P.findIndex(p => p.g) : -1; };
// La même chose vers un joueur lancé : la passe va au bout de sa course.
function versCourse(i, s) { const k = s.P[i], e = k.run && k.run[k.run.length - 1]; if (!e) return versLui(i, s); const b = s.b, pts = []; for (let j = 1; j < 9; j++) pts.push({ x: lerp(b.x, e.x, j / 8), z: lerp(b.z, e.z, j / 8) }); return T.geste(s, { pts, pw: .45 }); }
function versLui(i, s = G.sim) { const k = s.P[i], b = s.b, pts = [], x = k.x + k.vx * .35, z = k.z + k.vz * .35; for (let j = 1; j < 9; j++) pts.push({ x: lerp(b.x, x, j / 8), z: lerp(b.z, z, j / 8) }); return T.geste(s, { pts, pw: .45 }); }
const cv = $('cv'); cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up_); cv.addEventListener('pointercancel', up_); cv.addEventListener('wheel', e => { if (G.scr === 'hud' && G.sim && G.sim.phase === 'aim' && !G.draw) { e.preventDefault(); setZoom(zoom() * Math.exp(-e.deltaY * .0012)); clearTimeout(G.wh); G.wh = setTimeout(() => { keep(); zoomFait(); }, 400); } }, { passive: false }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.target === cv) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('keydown', e => { const s = G.sim; if (G.scr !== 'hud' || !s) return; if (e.key === 'Escape') pause(); if (s.phase === 'fly' && s.path.shot) { if (e.key === 'ArrowLeft') s.off.tx = -s.pk.eff; if (e.key === 'ArrowRight') s.off.tx = s.pk.eff; } });

/* ---------------- Viseur : le but vu de face pendant la visée ---------------- */

/* ---------------- Enregistrement ---------------- */
const AN = ['move', 'kick', 'dive', 'jump', 'catch', 'slide', 'fall', 'plane', 'knees', 'cheer', 'sad', 'pose', 'ctrl', 'cross', 'ear', 'spin', 'dance', 'point', 'pass', 'up', 'hold', 'throw', 'beat', 'clap', 'call', 'pique', 'heurt', 'poing', 'acc', 'coeur', 'ecran', 'touche', 'crochet', 'leurre'], ST = 16;
function record(dt) { const s = G.sim, n = s.P.length, l = 5 + n * ST, z = isM() && G.rec.length > 450 ? G.rec.shift() : null, a = z && z.length === l ? z : new Float32Array(l); G.recT += dt; a[0] = G.recT; a[1] = s.b.x; a[2] = s.b.y; a[3] = s.b.z; a[4] = s.phase === 'fly' && s.path && s.path.shot ? 1 : s.phase === 'goal' ? 2 : 0; s.P.forEach((p, i) => { const o = 5 + i * ST; a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = p.yaw; a[o + 4] = p.v; a[o + 5] = p.ph; a[o + 6] = AN.indexOf(p.anim); a[o + 7] = p.at; a[o + 8] = p.ax; a[o + 9] = p.ay; a[o + 10] = p.vx; a[o + 11] = p.vz; a[o + 12] = p.hb || 0; a[o + 13] = p.kx || 0; a[o + 14] = p.kz || 0; a[o + 15] = p.kd || 0; }); G.rec.push(a); if (G.rec.length > 5000) G.rec.shift(); }
const tmpF = [], tb = { x: 0, y: 0, z: 0 };
function decode(f) { const i = clamp(Math.floor(f), 0, G.rec.length - 1), j = Math.min(G.rec.length - 1, i + 1), u = f - i, a = G.rec[i], b = G.rec[j], P = G.sim.P; tb.x = lerp(a[1], b[1], u); tb.y = lerp(a[2], b[2], u); tb.z = lerp(a[3], b[3], u); tb.k = a[4]; for (let q = 0; q < P.length; q++) { const o = 5 + q * ST, t = tmpF[q] || (tmpF[q] = {}); t.i = q; t.team = P[q].team; t.lf = P[q].lf; t.wind = 0; t.x = lerp(a[o], b[o], u); t.y = lerp(a[o + 1], b[o + 1], u); t.z = lerp(a[o + 2], b[o + 2], u); let d = b[o + 3] - a[o + 3]; d = Math.atan2(Math.sin(d), Math.cos(d)); t.yaw = a[o + 3] + d * u; t.v = a[o + 4]; t.ph = lerp(a[o + 5], b[o + 5], u); t.anim = AN[a[o + 6]]; t.at = a[o + 7]; t.ax = a[o + 8]; t.ay = a[o + 9]; t.vx = a[o + 10]; t.vz = a[o + 11]; t.hb = a[o + 12]; t.kx = a[o + 13]; t.kz = a[o + 14]; t.kd = a[o + 15]; } return P.length; }

function rewind() { $('var').classList.add('on'); $('top').style.visibility = 'hidden'; snd.play('rewind'); G.rew = { t: 0, from: G.rec.length - 1, to: Math.max(0, G.snap.at - 1) }; show('hud'); }
function endRewind() { G.rew = null; $('var').classList.remove('on'); $('top').style.visibility = ''; G.sim = G.snap.s.clone(); G.rec.length = Math.min(G.rec.length, G.snap.at); G.recT = G.rec.length ? G.rec[G.rec.length - 1][0] : 0; G.over = false; G.tm = 0; G.cam = aimCam(G.sim.b.x, G.sim.b.z, G.sim.c); gesture(null); hud(); }
function startReplay() { if (G.rec.length < 5) return; G.replay = { side: G.rec[0][1] > 0 ? 1 : -1 }; world.conf.visible = false; world.cOn = 0; world.calme(); $('mid').innerHTML = ''; show(null); $('skip').style.display = 'flex'; }
function endReplay() { world.nt = 1; $('skip').style.display = 'none'; if (isM()) { if (G.replay.fin) return; G.replay.fin = 1; $('ral').classList.remove('on'); return ended(true); } G.replay = null; show('sheet'); }
/* Ralenti d'un but en match : le tir revu sous un ou deux angles, puis la suite. Un toucher le passe. Réglable (save.ral).
   Angles : 0 derrière le filet, 1 au ras du sol derrière le tireur, 2 de côté avec le ballon, 3 depuis le poteau. */
const ralOn = () => isM() && save.ral !== 0;
function beau(add, st) { const M = G.match; let n = add.some(a => a[0] === 'Pleine lucarne') || st === 10 ? 3 : [6, 7, 8].includes(st) ? 2 : add.length ? 1 : 0; if (M && M.min > 74 && Math.abs(M.us - M.them) < 2) n++; return n; }
let RV = null; // angles imposés par un test
function ralenti() {
  let i = G.rec.length - 1; while (i > 0 && G.rec[i][4] === 2) i--; const f = i; while (i > 0 && G.rec[i][4] === 1) i--; if (f - i < 6) return false; // i : dernière image avant l'impact
  const a = G.rec[i], b = G.rec[f], n = G.match.nr = (G.match.nr || 0) + 1, far = a[3] > 17, lat = Math.abs(a[1] - b[1]) > a[3] * 1.3, cv = Math.abs(G.tp && G.tp.curve || 0) > .8, L = [[0], [2], [1], [3], [1, 0], [2, 0], [0], [1, 3]], v = RV || L[lat ? 3 : cv ? n % 2 ? 2 : 4 : far ? [4, 5, 7][n % 3] : [0, 1, 3, 2][n % 4]];
  G.replay = { ral: 1, v, T: Math.max(G.rec[0][0], a[0] - .5), t0: a[0], t1: b[0], x0: a[1], z0: a[3], x1: b[1], y1: b[2], side: (a[1] - b[1] || 1) > 0 ? 1 : -1, lat, sp: clamp((b[0] - a[0]) / 1.9, .3, .55) };
  world.conf.visible = false; world.cOn = 0; world.calme(); world.trail.hide(); $('mid').innerHTML = ''; squad.saut(); show(null); $('skip').style.display = 'flex'; $('ral').classList.add('on'); return true;
}
function stepRalenti(dt) {
  const r = G.replay, E = Math.min(G.rec[G.rec.length - 1][0], r.t1 + (r.v[r.v.length - 1] ? .5 : .36)); offL.visible = tag.visible = false; let i = r.i || 0; while (i < G.rec.length - 2 && G.rec[i + 1][0] < r.T) i++; r.i = i; const a = G.rec[i], b = G.rec[i + 1]; decode(i + clamp((r.T - a[0]) / (b[0] - a[0] || 1), 0, 1));
  const vol = r.T > r.t0 && r.T < r.t1, sp = r.fin ? 0 : r.T < r.t0 ? .8 : vol ? r.sp : .5; r.T = Math.min(E, r.T + dt * sp); const u = clamp((r.T - r.t0) / (r.t1 - r.t0), 0, 1), v = r.v[r.v.length > 1 && u > .42 ? 1 : 0], k = tmpF[G.sim.k];
  if (!r.net && tb.z < -1.2) { r.net = 1; snd.play('net'); world.hype = 1.3; } if (!r.kk && r.T > r.t0) { r.kk = 1; snd.play('kick', .8); }
  const dx = r.x1 - r.x0, dz = -r.z0, n = hyp(dx, dz) || 1, ux = dx / n, uz = dz / n; if (v === 0) { A.set(clamp(r.x1 * .8, -3, 3), 1.5, -5.1); { const m = clamp((tb.z + 5) * .2, .55, 3); B.set(tb.x + clamp(k.x - tb.x, -m, m), Math.max(.8, tb.y * .6), Math.max(-.6, tb.z)); } }
  else if (v === 1) { const g = u * Math.min(.45, 7 / n); A.set(r.x0 - ux * (3.6 - g * n) - uz * r.side * 1.0, .8 + u * .5, r.z0 - uz * (3.6 - g * n) + ux * r.side * 1.0); B.set(lerp(tb.x, r.x1, .5), Math.max(1, tb.y), Math.min(tb.z - 1, lerp(r.z0, -1, .45 + u * .5))); }
  else if (v === 2) { const q = 7.5; A.set(tb.x + r.side * q * (.8 + .2 * u), 1.6, Math.max(1.5, tb.z + 3.2)); B.set(tb.x - r.side * 1.2, Math.max(.9, tb.y * .8), tb.z - 1.6); }
  else { A.set(r.side * (r.lat ? -1 : 1) * (GW + 3.2), 1.5, 2.4); B.set(tb.x + clamp(k.x - tb.x, -1.2, 1.2), Math.max(.9, tb.y * .7), tb.z * .9 + .2); }
  if (v !== 1 && u > .75) { // le ballon entre : on cadre ensemble le ballon et le gardien battu, jamais un filet vide
    const w = clamp((u - .75) * 4, 0, 1), mx = (tb.x + k.x) / 2, mz = (tb.z + k.z) / 2, hx = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, ax = A.x - mx, az = A.z - mz, l = hyp(ax, az) || 1, ec = Math.abs((tb.x - k.x) * az - (tb.z - k.z) * ax) / l / 2 + 1.1, D = Math.max(l, ec / hx + Math.abs((tb.x - k.x) * ax + (tb.z - k.z) * az) / l / 2);
    if (v) { A.x = lerp(A.x, mx + ax / l * D, w); A.z = lerp(A.z, mz + az / l * D, w); } B.x = lerp(B.x, mx, w); B.z = lerp(B.z, mz, w); B.y = lerp(B.y, .9, w);
    if (!v) { const m = Math.atan(hx) * .68, b = Math.atan2(tb.x - A.x, tb.z - A.z); B.x = A.x + Math.tan(clamp(Math.atan2(B.x - A.x, B.z - A.z), b - m, b + m)) * (B.z - A.z); }
  }
  r.A = (r.A || V3()).copy(A); r.B = (r.B || V3()).copy(B); if (r.c !== v) { r.c = v; G.cp.copy(A); G.cl.copy(B); if (cam.fov !== fovVue()) { cam.fov = fovVue(); cam.updateProjectionMatrix(); } applyCam(0); squad.saut(); } moveCam(A, B, v === 2 ? 9 : 7, dt); squad.clair = 0; squad.pres = v === 1 ? 0 : 2.6;
  world.nt = sp; squad.update(tmpF, Math.max(1e-4, dt * sp), tb, cam); world.setBall(tb.x, tb.y, tb.z, dt * sp, cam.position, false); world.putMarks(world.mMate, []); world.putMarks(world.mDef, []); world.focus(clamp(tb.x * .6, -8, 8), Math.max(6, tb.z - 5));
  if (r.T >= E - .02 && !r.fin) { r.w = (r.w || 0) + dt; if (r.w > .25) endReplay(); }
}

/* ---------------- Événements du moteur ---------------- */
function handle(ev) {
  const s = G.sim, S = s.S, b = s.b;
  switch (ev.e) {
    case 'kick': impact(ev.P); snd.play('kick', ev.shot ? 1 : .5); if (ev.shot) { G.shake = Math.max(G.shake, .12 + .22 * (s.path ? s.path.pw : 0)); G.hs = .05; } world.hype = Math.max(world.hype, ev.shot ? .8 : .4); try { navigator.vibrate && navigator.vibrate(ev.shot ? 22 : 10); } catch (e) {} { const n = { 6: ev.volley && 'Volée', 7: 'Tête !', 8: 'Talonnade !', 10: 'Retourné !' }[ev.st]; if (n && G.acted) call(n, 300); } break;
    case 'throw': snd.play('kick', .3); break;
    case 'cash': if (s.path) s.path.mot = ev.auto ? 'Il remise' : s.path.volley ? '' : ev.shot ? 'Reprise' : 'Une touche'; if (S.rebound) S.rebound = false; if (G.mode === 'tuto') tutoEnd(ev.auto ? 'remise' : 'cash'); if (!ev.auto && (save.seen.cash | 0) < 4) { save.seen.cash = (save.seen.cash | 0) + 1; keep(); } if (isEnd()) G.score += 80; break;
    case 'recv': if (S.rebound && G.mode !== 'tuto') { S.rebound = false; call('Ça continue !'); } if (G.mode === 'tuto') tutoEnd('recv'); gesture(null); snd.play('recv'); snap(); G.settle = Math.max(.32, (ev.T || 0) + .04); if (s.suite) { G.pend = { P: s.suite.path }; gesture(s.suite.path); } G.cam = aimCam(b.x, b.z, s.c); if (isEnd()) G.score += 50; if (ev.vol) call('Reprends-la !'); break;
    case 'porte': G.po = 1; snd.play('kick', .3); break;
    case 'pousse': G.po = 0; world.chev.visible = false; if (G.draw) dropDraw(); shoot(ev.P); break;
    case 'porteFin': G.po = 0; if (G.mode === 'tuto') tutoEnd('porte'); G.settle = .12; snap(); break;
    case 'feinte': if (ev.q !== undefined && ev.q < .42) break; snd.play('graze'); try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} if (!G.vent) { G.vent = 1; call('Dans le vent !'); } break; // une seule fois par occasion
    case 'leurre': snd.play('graze'); mot('Feinte'); break;
    case 'leurreFin': mot(''); snap(); break;
    case 'bounce': if (ev.v > 1.500) snd.play('bounce', Math.min(1, ev.v / 7)); if (ev.x !== undefined) world.puff(ev.x, .1, ev.z, 2, G.L.v === 1 ? '#f0d29b' : G.L.v === 2 ? '#ffffff' : '#a7cf9a', .8); break;
    case 'graze': if (isM() || G.mode === 'tuto' || G.L.tac && !(s.path && s.path.shot)) break; snd.play('graze'); call('Frôlé', 100); break;
    case 'nut': snd.play('graze'); call('Petit pont', 300); break;
    case 'sombrero': if (G.L.tac && !(s.path && s.path.shot)) break; snd.play('graze'); call('Sombrero', 250); break;
    case 'post': world.hitNet(b.x, b.y, 1.6); snd.play('post'); snd.play('ooh'); G.shake = .8; call(ev.dedans ? ev.bar ? 'Barre rentrante !' : 'Poteau rentrant !' : ev.bar ? 'La barre' : 'Poteau'); break;
    case 'parry': G.par = 1; gesture(null); snd.play('save'); call(ev.over ? 'Claquée au-dessus !' : 'Repoussé'); G.shake = Math.max(G.shake, .25); break;
    case 'block': snd.play('save'); call('Contré'); break;
    case 'wide': snd.play('ooh'); break;
    case 'faute': snd.play('whistle'); G.shake = Math.max(G.shake, .3); setTimeout(() => G.sim === s && call(ev.box ? 'Penalty !' : 'Coup franc'), 900); break;
    case 'net': snd.play('net'); if (ev.ext && s.why === 'acote') call(ev.y > GH ? 'Sur le toit du filet' : 'Petit filet !'); break;
    case 'goal': gesture(null); goal(ev); break;
    case 'contre': world.hype = isM() ? .1 : 1; G.shake = .4; if (isM()) { snd.play('contre', T.UI.dom()); T.UI.score($('obj')); } else { snd.play('net'); snd.play('ooh'); } call(isM() ? `But de ${s.P[ev.i].nm}` : 'But contre toi'); break;
    case 'recup': G.over = false; G.tm = 0; call('Repris !'); snd.play('kick', .4); world.hype = Math.max(world.hype, .8); break;
    case 'fail': { const w = raison(s), q = save.seen.pq || (save.seen.pq = {}), t = T.POURQUOI[w]; G.pq = ''; if (t && aideOn() && G.L.tac && (isM() || isEnd()) && (q[w] | 0) < 3) { q[w] = (q[w] | 0) + 1; keep(); G.pq = t; } } gesture(null); if (s.contre && isM()) T.UI.encaisse(s.P[s.contre.i].nm); G.out = [s.b.x, s.b.z]; G.os = suiteJeu(); if (G.os) call(suiteJeu() === 'corner' ? 'Dévié en corner !' : 'Dégagé en touche'); if (ev.why === 'horsjeu') call('Hors-jeu !'); else if (G.L.tac) { const t = { interception: 'Intercepté', tacle: 'Taclé', perdu: 'Ballon perdu', arret: 'Arrêt du gardien', gardien: 'Le gardien sort', acote: 'À côté', faute: 'Faute !' }[ev.why]; if (t && !(G.mode === 'tuto' && G.tw)) call(t); } G.over = true; G.tm = 0; if (ev.why === 'arret' || ev.why === 'gardien') snd.play('save'); else if (ev.why !== 'acote') snd.play('ooh'); if (G.draw) { G.draw = null; cacheTrait(); runL.hide(); snd.pen(0); world.putMarks(world.mGhost, []); } $('tip').classList.remove('on'); break;
  }
}
function goal() {
  const S = G.sim.S; G.over = true; G.tm = 0; world.hype = 1.500; snd.play('goal'); G.shake = .7; try { navigator.vibrate && navigator.vibrate([40, 40, 90]); } catch (e) {} world.confetti(0, 0, VIS[G.L.v].fans); const add = [];
  if (GOALS.lucarne[1](S)) add.push(['Pleine lucarne', 400]); if (S.tete === 2) add.push(['But de la tête', 250]); else if (S.volley) add.push(['Reprise parfaite', 200]); if (S.dist >= 22) add.push(['De très loin', 200]); if (S.curve > 1.500) add.push(['Enroulé', 250]); if (S.bend > .7) add.push(['Effet retard', 200]); if (S.high) add.push(['Louche', 200]); if (S.rebound) add.push(['Au rebond', 100]);
  G.beau = beau(add, G.sim.path ? G.sim.path.st : 0); if (isM()) T.UI.goal(add); if (isEnd()) { G.score += 500 + S.passes * 50; G.n++; if (T.VAR && G.n % 5 === 0 && G.vars < 2) { G.vars++; add.push(['VAR gagnée', 0]); } } call('But !', isEnd() ? 500 : 0, 1); add.slice(0, isEnd() ? 3 : 1).forEach((a, i) => setTimeout(() => G.sim && G.sim.phase === 'goal' && call(a[0], a[1], 1), 620 + i * 560));
  if (isEnd()) hud();
}

/* ---------------- Boucle ---------------- */
let fr = 0, fps = 60, last = 0, sdt = 1 / 60, qn = 0, qt = 0, warm = 0, good = 0;
function loop(now) {
  requestAnimationFrame(loop); const raw = Math.min(.1, (now - last) / 1000 || .016); last = now; if (document.hidden) return;
  // pas de temps lissé : les petites variations d'un affichage à l'autre ne se voient plus
  sdt = Math.abs(raw - sdt) > .02 ? raw : sdt + (raw - sdt) * .22; if (G.scr === 'club' || G.scr === 'map') return; // écran plein : la 3D se repose
  tick(sdt); fr++; const still = G.sim && !G.bg && G.sim.phase === 'aim' && G.ts < .03; R.shadowMap.autoUpdate = Q > 1 && !still; if (!R.shadowMap.autoUpdate && fr % (still ? 4 : 2) === 0) R.shadowMap.needsUpdate = true; R.render(scene, cam); fps += (1 / Math.max(raw, .001) - fps) * .04; if (++warm > 40) pace(raw);
}
let prev = 0, vain = 0, capped = false, keepQ = null;
function pace(raw) {
  qt += raw; if (++qn < 50) return; const a = qt / qn; qn = qt = 0; if (save.q !== 'auto' || G.wiping || capped) return;
  if (a > .0205) {
    good = 0; if (!keepQ) keepQ = [Q, pr]; if (prev && a > prev * .96) { if (++vain >= 3) { capped = true; pr = keepQ[1]; G.qNext = keepQ[0]; return size(); } } else vain = 0; prev = a; // affichage bridé par le téléphone : inutile de dégrader l'image
    if (pr > Math.min(DPR, 1.05)) { pr = Math.max(Math.min(DPR, 1), pr * .84); size(); } else if (Q > 0) { if (G.scr === 'hud') G.qNext = Q - 1; else quality(Q - 1, true); } else if (pr > .8 && a > .024) { pr = Math.max(.8, pr * .9); size(); }
  } else { prev = 0; vain = 0; if (a < .0172 && ++good > 8 && G.scr !== 'hud') { good = 0; const m = Math.min(DPR, [1, 1.4, 2][Q]); if (pr < m) { pr = Math.min(m, pr * 1.12); size(); } } }
}
function tick(raw) {
  G.t += raw; const dt = G.dt = Math.min(raw, .05); world.orM.visible = false;
  if (G.sac) stepSacre(dt); else if (G.rew) stepRewind(dt); else if (G.replay) stepReplay(dt); else if (G.fly) stepFly(dt); else if (G.bg || !G.sim) stepHome(dt); else stepPlay(dt); applyCam(dt); world.update(dt, cam); if ((G.sv = (G.sv || 0) - dt) < 0) { G.sv = .3; const s = G.sim, j = G.scr === 'hud' && s && !G.replay, z = j ? s.b.z : 40; snd.vie(G.bg || G.scr === 'club' ? -1 : world.v, world.mt, j && s.phase !== 'goal' ? clamp((30 - z) / 22, 0, 1) : 0, j); } { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / H * Math.max(1, Math.min(W, H) / 430); for (const r of TRS) { r.m.uniforms.t.value = G.t; r.kp = k; } }
}
function poser(s, dt, live) { for (let i = 0; i < s.P.length; i++) { const p = s.P[i], d = disp[i] || (disp[i] = { i, v: p.v }); d.x = p.x; d.y = p.y; d.z = p.z; d.yaw = p.yaw; d.ph = p.ph; d.anim = p.anim; d.at = p.at; d.ax = p.ax; d.ay = p.ay; d.hb = p.hb; d.kx = p.kx; d.kz = p.kz; d.kd = p.kd; d.vx = p.vx; d.vz = p.vz; d.team = p.team; d.wind = p.wind; d.dm = p.dm; d.lf = p.lf; d.v += (p.v * (p.role === 'k' ? 1 : live) - d.v) * Math.min(1, dt * 9); } }
// Entre deux occasions, le match continue : les deux équipes jouent au milieu (Sim.vie). Avant le coup d'envoi, on part d'une composition toute prête.
function vie(v) { let s = G.sim; G.vie = null; if (G.match && G.match.so) return; if (!s || !s.L.tac) { const L = T.decor(v); s = new Sim(L); habille(s, L); } disp.length = 0; G.vie = s; }
/* ---------- Sacre filmé (sacre.js) : un trophée gagné, ou le Trait d'or ----------
   o : { k trophée, or cérémonie, v stade, kit, them, team, c club ou nation, haut : ligne du haut, titre, sous }. Un toucher va droit au trophée levé ; « Continuer » appelle fait(). */
function sacre(o, fait) {
  wipe(() => {
    G.sim = G.vie = G.draw = G.replay = G.rew = null; G.fly = 0; G.bg = false; G.paused = false; stage(o.v); world.meteo(o.or ? 3 : 0); world.calme(); world.conf.visible = false; world.cOn = 0; cacheTrait(); sent.hide(); runL.hide(); offL.visible = false; for (const m of [world.mMate, world.mDef, world.mGhost, world.mBut]) world.putMarks(m, []);
    const k = Object.assign({}, kits(o.v)), P = T.Sacre.joueurs(o.or), c = o.c, e = $('sac'), f = $('saF'); k.us = o.kit; if (o.them) k.them = o.them; squad.setup(P, k, 77 + (o.graine | 0), { hero: 0, av: o.nat ? save.av : tenue(), us: o.team || null }); if (squad.env) for (const h of squad.h) if (h.mB.envMap !== squad.env) squad.setEnv(squad.env, h);
    squad.group.visible = true; squad.clair = squad.pres = 0; squad.lodD = [5, 6.5, 8.5][Q]; world.ballM.visible = world.shade.visible = false; world.tintFans(c.a, c.b, '#ffcf5a'); world.focus(0, T.Sacre.PZ); squad.saut();
    const dit = (h, t) => { e.className = 'scr on ' + (h || ''); $('saH').textContent = t || ''; };
    T.Sacre.monte({ k: o.k, or: o.or, a: c.a, b: c.b, crest: o.or ? null : T.crest(c), world, R, ql: Q, P, haut: innerHeight > innerWidth * 1.15, graine: 41 + (o.graine | 0), fx(n, nom) {
      if (n === 'leve') { snd.play('goal'); snd.play('sacre'); f.className = ''; void f.offsetWidth; f.className = 'on'; if (!calm) G.shake = .5; try { navigator.vibrate && navigator.vibrate([30, 60, 90]); } catch (x) {} return; }
      if (nom === 'grue' || nom === 'allee') snd.play('ooh'); if (nom === 'objet') { snd.play('sacre', 1); dit('nom', o.haut); } else if (nom === 'fete') { dit('fin', o.haut); $('saG').translate = !o.or; $('saG').textContent = o.titre; $('saS').textContent = o.sous || ''; } else dit('');
    } });
    G.sac = o; show('sac'); dit(''); e.onpointerdown = x => { snd.start(); if (!x.target.closest('button')) T.Sacre.passe(); }; on('saC', () => { e.onpointerdown = null; snd.play('tap'); fait(); });
  });
}
function finSacre() { if (!G.sac) return; G.sac = null; T.Sacre.fin(); squad.lodD = [6.5, 11, 17][Q]; world.conf.visible = false; world.cOn = 0; world.ballM.visible = world.shade.visible = true; squad.saut(); }
function stepSacre(dt) {
  tag.visible = false; world.trail.hide(); $('fx').classList.remove('slow'); const q = T.Sacre.pas(dt); if (!q) { G.sac = null; return; } if (cam.fov !== fovVue()) { cam.fov = fovVue(); cam.updateProjectionMatrix(); }
  G.cp.copy(q.a); G.cl.copy(q.b); if (q.cut) squad.saut(); applyCam(0); squad.update(T.Sacre.en.P, q.dt, null, cam); T.Sacre.apres(squad, q.dt); world.focus(0, T.Sacre.PZ);
}
// Survol du stade entre deux occasions
function stepFly(dt) { offL.visible = false; if (G.gb) { G.gb = false; $('gb').classList.remove('on'); } const a = Math.sin(G.t * .10) * .7, s = G.vie; squad.group.visible = world.ballM.visible = world.shade.visible = !!s; if (!s) squad.sh.count = 0; tag.visible = false; world.trail.hide(); world.orM.visible = false; $('fx').classList.remove('slow'); cacheTrait(); sent.hide(); demoL.hide(); $('hand').style.display = $('hand2').style.display = 'none'; world.putMarks(world.mMate, []); world.putMarks(world.mDef, []); if (s) { s.vie(dt); poser(s, dt, 1); squad.update(disp, dt, s.b, cam); world.spin = null; world.setBall(s.b.x, s.b.y, s.b.z, dt, cam.position, false); A.set(s.b.x * .5 + Math.sin(a) * 9, 10, s.b.z + 20); B.set(s.b.x * .75, .5, s.b.z - 7); world.focus(clamp(s.b.x * .6, -8, 8), s.b.z - 5); }
  else { A.set(Math.sin(a) * 27, 8.5, 6 + Math.cos(a) * 31); B.set(0, 4.5, -4); world.focus(0, 10); } if (G.fly === 1) { G.fly = 2; G.cp.copy(A); G.cl.copy(B); } moveCam(A, B, s ? 1.1 : 2, dt); }
/* Centre en l'air vers l'un des nôtres devant la cage : quand le ballon redescend sur lui, le temps s'arrête presque et on trace où va la tête (Sim.tete donne la qualité du centre : elle fait la puissance).
   Sans trait, au bout de TTE secondes, il la joue comme il peut : contrôle ou reprise. Dans le tutoriel et les trois premières fois (teteNeuve), le temps attend, et un doigt montre le trait de sa tête à la cage. */
const TTE = 3.4, teteNeuve = () => G.mode === 'tuto' || (save.seen.tt | 0) < 3, TT = T.tt = { s: null, h: -1, t: 0, q: 0, on: 0 };
function teteLa(s, dt) {
  const P = s.path; if (s.phase !== 'fly' || !P.te || s.cash || G.mode === 'tuto' && G.L.dq !== 'tete' || G.over) return TT.on = 0; if (TT.s !== s || TT.h !== s.hist.length) { TT.s = s; TT.h = s.hist.length; TT.t = 0; TT.q = -1; } if (P.dur - s.ft > .32) return TT.on = 0;
  if (TT.q === -1) { const h = s.tete(); TT.q = h ? h.q : -2; if (h) { G.acted = true; $('tip').classList.remove('on'); TT.c = TT.P = null; snd.play('star', 0); if (G.mode !== 'tuto') call(h.q > .68 ? 'Centre parfait !' : h.q > .36 ? 'Bon centre !' : 'Il est gêné !'); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} } } if (TT.q < 0) return TT.on = 0;
  if (!G.draw) TT.t += dt; const n = teteNeuve(), k = G.draw || TT.t < (G.mode === 'tuto' ? 1e9 : n ? 15 : TTE); if (k && !n) s.placeKeeper(dt * .3); /* le gardien, lui, continue de se replacer un peu */ return TT.on = k ? 1 : 0;
}
// La vue de la tête : dans le dos du joueur, la cage entière devant lui, le ballon qui arrive dans l'image.
function montreTete(s) {
  const F = s.futur(); if (!F) return null; const x = F.P[F.k].x > 0 ? -2.9 : 2.9; let m = null; for (const g of [[x, .9], [x, 1.8], [-x, .9], [-x, 1.8]]) { const P = T.geste(F, { pts: [], goal: { x: g[0], y: g[1] }, pw: .5, volley: true }); if (!P) continue; m = m || P; const j = new T.Prevu(s, P); j.pas(1e3); if (j.r !== 'coupe') return P; } return m;
}
function teteCam(s) { const P = s.path, x = P.ex, z = P.ez, b = s.b, a = clamp(Math.atan2(-x * .55, z + 1), -.7, .7), c = frame([[x - .6, 0, z], [x + .6, 2.3, z], [x + clamp(b.x - x, -2.7, 2.7), b.y + .2, clamp(b.z, z - 2, z + 1.5)], [-GW, 0, 0], [GW, 0, 0], [-GW, GH, 0], [GW, GH, 0]], Math.sin(a), -Math.cos(a), 3); return zoomed(c, x, z, .5); }
function stepPlay(dt) {
  const s = G.sim, L = G.L; let ts = 1;
  if (G.mode === 'tuto' && !L.tac && s.phase === 'loose' && s.pt > .45) tutoEnd(G.par ? 'arret' : 'fail'); // leçon : un ballon repoussé termine l'essai, on ne reste pas sans consigne
  if (G.mode === 'tuto' && L.but && !G.tw && !G.paused && !(G.ex && G.ex.f) && s.phase === 'aim' && hyp(s.b.x - L.but[0], s.b.z - L.but[1]) < 1.7) tutoEnd('zone'); // le cercle à atteindre, dans l'exemple aussi
  if (G.mode === 'tuto' && !G.ex && !G.tw && !G.paused) { // la consigne suit l'action
    if (!L.cam && L.et && !G.draw) { const k = L.dq === 'lance' ? +(s.S.runs > 0) : L.dq === 'tete' ? s.cash ? 2 : TT.on ? 1 : G.ek : s.phase === 'fly' && !s.path.shot && s.recv >= 0 ? s.cash ? 2 : 1 : 0; if (k !== G.ek) { G.ek = k; if (L.et[k]) dis(L.et[k], L.ep); else if (G.acted) $('tip').classList.remove('on'); } }
  }
  if (!G.paused) {
    G.playT += dt; tenu(dt); const tete = teteLa(s, dt); if (tete && !G.draw) { const q = toScreen(s.path.ex, 1.8, s.path.ez); anneau(q.x, q.y, teteNeuve() ? 1 : 1 - TT.t / TTE, false); } if (G.pend && !s.prep && !s.suite && !s.tm) G.pend = null; if (G.draw && (G.draw.vol && s.phase !== 'fly' && s.phase !== 'aim' || G.draw.re && (!G.pend || s.phase !== 'aim'))) dropDraw(); s.attend = !!(G.draw && G.draw.vol); if (G.ordre && !s.cash && !s.suite && !G.pend && s.phase !== 'fly') finOrdre(); const drawing = !!G.draw, run = s.running(); s.vise = !!(G.draw && G.draw.k === 'ball' && G.draw.path);
    if (s.phase === 'aim') {
      if (G.pend && drawing) ts = .12; /* le doigt est revenu sur le ballon : le temps de retracer */ else if (G.pend || s.leurre) ts = 1; else if (s.porte) ts = drawing ? .2 : 1; else if (G.settle > 0) { G.settle -= dt; G.el = 1; ts = drawing ? .2 : s.volT > 0 ? .6 : 1; } else if (G.el > 0 && !drawing && !run && L.tac) { G.el -= dt; const e = 1 - G.el; ts = lerp(.85, L.slow, clamp(e * e * (3 - 2 * e), 0, 1)); } /* il court avec le ballon, puis le temps s'étire peu à peu */ else ts = run ? (drawing ? .16 : .62) : G.playT < (L.xa ? 1.6 : 1.1) && !G.acted ? (L.tac && L.slow ? .08 : 0) : drawing ? L.slow * (L.xa ? s.b.z < 22 ? .2 : .28 : .55) : L.slow;
      s.volley(dt, 2.7);
    } else if (s.phase === 'fly' && s.path.shot) { ts = G.bend || L.o === 'bend' ? .5 : s.ft < .1 ? 1 : .92; } // vitesse réelle ; ralenti seulement si le doigt donne de l'effet
    else if (tete) ts = (drawing ? .02 : .045) * clamp((s.path.dur - s.ft - .08) / .18, 0, 1); /* le ballon ralentit de plus en plus sans jamais arriver : il l'attend */ else if (s.phase === 'fly' && drawing) ts = G.ex ? .08 : L.dq === 'cash' ? .1 : .15; else if (s.phase === 'fly' && G.mode === 'tuto' && G.ex && L.ex[G.ex.i] && L.ex[G.ex.i].vol) ts = L.dq === 'tete' ? .8 : .09; else if (s.phase === 'fly' && L.dq === 'cash' && !s.cash) ts = .15; // il trace la suite avant que le ballon arrive
    else if (s.phase === 'goal') ts = s.pt < .34 ? .42 : 1; // le filet qui se gonfle se voit
    G.ts += (ts - G.ts) * Math.min(1, dt * (ts < G.ts ? s.phase === 'aim' && !drawing ? 6 : 16 : 10)); if (ts === 0 && G.ts < .01) G.ts = 0; if (G.hs > 0) { G.hs -= dt; if (!calm) G.ts = Math.min(G.ts, .25); } const sd = dt * G.ts; // très court temps d'arrêt à l'impact
    s.keeperLive(dt, drawing); if (sd > 0) { s.step(sd); if ((!isM() || T.VAR || ralOn() && !(s.phase === 'goal' && s.pt > 1.15)) && (s.phase !== 'aim' || G.ts > .02)) record(sd); } for (const ev of s.drain()) handle(ev);
      }
  const slow = !!G.draw && (s.phase === 'aim' || s.phase === 'fly') || (s.phase === 'fly' && s.path && s.path.shot); $('fx').classList.toggle('slow', slow); if (!G.paused && G.cz !== undefined && !(G.draw && s.phase === 'aim')) { const fv = s.cut2 ? fovVue() : fovJeu(); /* rien ne bouge pendant qu'on trace, pas même la focale : la visée glisserait sous le doigt */ if (Math.abs(cam.fov - fv) > .02) { cam.fov = s.cut2 ? fv : cam.fov + (fv - cam.fov) * Math.min(1, dt * 9); cam.updateProjectionMatrix(); } }
  // il se prépare pendant le dessin : genoux fléchis, bras écartés, les deux pieds au sol
  const c = s.P[s.c]; G.wind += ((G.draw && G.draw.k === 'ball' && G.draw.path ? 1 : 0) - G.wind) * Math.min(1, dt * 9); if (s.phase === 'aim') c.wind = s.prep ? 0 : G.wind;
  if (s.running()) { const p = s.P.find(q => q.team === 0 && q.run); if (p && s.phase === 'aim') { const q = [p.x, .09, p.z]; for (let i = p.ri; i < p.run.length; i++) q.push(p.run[i].x, .09, p.run[i].z); sent.set(q, q.length / 3, cam.position); } else sent.hide(); } else sent.hide();
  // temps arrêté : les joueurs se posent et respirent au lieu de rester figés en pleine foulée
  if (G.gt > 0 && (G.gt -= dt) <= 0 && (s.phase === 'fly' || s.phase === 'aim' && !G.draw)) gesture(null); // le nom du geste s'efface vite : il ne cache pas l'action
  poser(s, dt, G.ts > .03 || s.phase !== 'aim' ? 1 : 0);
  squad.update(disp, G.hs > 0 ? dt : Math.max(dt * .45, dt * G.ts), s.b, cam); { const h = s.P[s.hero]; tag.visible = !!h && (s.phase === 'aim' || s.phase === 'fly' || s.phase === 'loose') && !(TT.on && s.recv === s.hero); if (tag.visible) { tag.nom.visible = s.phase === 'aim' && !(s.hero === s.c && (G.vt || s.porte)); tag.star.visible = !tag.nom.visible; tag.position.set(h.x, (tag.nom.visible ? 2.42 : 2.36 + (h.y || 0) + (calm ? 0 : Math.sin(G.t * 3) * .03)), h.z); } } { // tenu par le gardien : le ballon est vraiment dans ses gants
    const kp = s.P[s.k], ho = s.L.tac && s.phase === 'fail' && !s.gone && (s.held || s.why === 'gardien'); G.hd = ho ? Math.min(1, (G.hd || 0) + dt * 9) : 0; if (ho && squad.hands(s.k, HB) || s.phase === 'aim' && s.main() && (!s.prep || s.prep.T - s.prep.t > .05) && squad.hands(s.c, HB) && (G.hd = 1)) { s.b.x = lerp(s.b.x, HB.x, G.hd); s.b.y = lerp(s.b.y, Math.max(BR, HB.y), G.hd); s.b.z = lerp(s.b.z, HB.z, G.hd); } void kp; }
  world.spin = s.phase === 'fly' && s.path ? s.path.flot ? 0 : s.path.curve || .01 : null; world.sdt = dt * G.ts; world.nt = G.ts; world.setBall(s.b.x, s.b.y, s.b.z, dt, cam.position, s.phase === 'fly' || s.phase === 'loose'); marks(s); pastille(s); camera(s, dt); if (G.cutF) { G.cutF = 0; applyCam(0); squad.saut(); squad.update(disp, 1e-4, s.b, cam); } if (G.ex) stepEx(s, dt); else demo(s, dt); world.focus(clamp(s.b.x * .6, -8, 8), Math.max(6, s.b.z - 5));
  if (G.draw && G.draw.path && G.draw.k === 'ball' && (s.phase === 'aim' || traceVol(G.draw))) { preview(); prevoir(s); } else efface(s, dt); conseil(s, dt); if (G.draw && --G.draw.tick < 0) snd.pen(0);
  if (G.over && !G.paused) { G.tm += dt; if (s.phase === 'goal' && G.tm > (G.mode === 'tuto' ? 1.6 : isEnd() ? 2.8 : isM() ? 4.1 : 3.4)) { G.over = false; if (ralOn() && G.tm < 8 && !G.match.so && G.beau > (G.match.lr ? 1 : 0) && ralenti()) G.match.lr = 1; else { if (isM()) G.match.lr = 0; ended(true); } } else if (s.phase === 'fail' && s.contre && G.tm < 9 && !(s.contre.e > 2 && s.contre.t > 2.2)) { /* on laisse voir le but */ } else if (s.phase === 'fail' && G.tm > (manqueS(s) ? 2.4 : (s.L.tac || s.L.kind === 'pen') && !s.tipped && (s.held || s.why === 'gardien') ? 2.5 : G.L.tac ? 1.5 : 1.05)) { G.over = false; ended(false); } }
}
// Coéquipiers hors de l'image : une pastille au bord de l'écran, avec leur numéro. On la touche, ou on y finit son trait, pour leur passer le ballon.
const EP = [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'ep'; e.innerHTML = '<i></i><b></b>'; $('hud').append(e); return { e, i: -1, x: -1, y: -1, n: '', c: '' }; });
function bords(s) {
  let n = 0; const V = []; if ((s.L.tac || G.mode === 'career') && s.phase === 'aim' && !s.prep && !(s.L.tac && s.mort()) && G.scr === 'hud' && G.mode !== 'tuto' && !G.over) { const l = s.libre() || !s.L.off ? -9 : s.offLine(); for (const p of s.P) { if (p.team || p.g || p.i === s.c || p.z < l || hyp(p.x - s.b.x, p.z - s.b.z) > 32) continue; const q = toScreen(p.x, 1, p.z); if (q.v && q.x > 6 && q.x < W - 6 && q.y > 58 && q.y < H - 12) continue; if (p.z > s.b.z + 14) continue; let a = (p.x - s.b.x) * rgtX() + (p.z - s.b.z) * rgtZ(); V.push([hyp(p.x - s.b.x, p.z - s.b.z) + (p.bg ? 9 : 0) + (p.z - s.b.z) * .5 - (G.cs.i === p.i && world.fleche.visible ? 40 : 0), p, a > 0 ? 1 : -1, q.v ? q.y : H * .8]); } V.sort((a, b) => a[0] - b[0]); }
  const py = [[], []]; for (const [, p, sd, y] of V) { if (n >= 2) break; let Y = clamp(y, 120, H - 150); const L = py[sd > 0 ? 1 : 0]; if (L.some(v => Math.abs(v - Y) < 52)) continue; L.push(Y); const E = EP[n++], x = sd > 0 ? W - 32 : 32; E.i = p.i; if (Math.abs(E.x - x) + Math.abs(E.y - Y) > 1.5) { E.x = x; E.y = Y; E.e.style.transform = `translate(${x - 22}px,${Y - 22 | 0}px)`; } const c = 'ep on' + (sd > 0 ? ' d' : '') + (G.draw && G.draw.recv === p.i ? ' v' : G.cs.i === p.i && world.fleche.visible ? ' c' : ''); if (E.c !== c) E.e.className = E.c = c; const t = '' + p.nu; if (E.n !== t) E.e.lastChild.textContent = E.n = t; }
  for (; n < 3; n++) if (EP[n].i >= 0) { EP[n].i = -1; EP[n].e.className = EP[n].c = 'ep'; }
}
const rgtX = () => -(G.cl.z - G.cp.z) / (hyp(G.cl.x - G.cp.x, G.cl.z - G.cp.z) || 1), rgtZ = () => (G.cl.x - G.cp.x) / (hyp(G.cl.x - G.cp.x, G.cl.z - G.cp.z) || 1);
function pastille(s) { bords(s); const k = s.L.tac ? retrait() : null, e = $('gb'); if (!!k !== (G.gb || false)) { G.gb = !!k; e.classList.toggle('on', G.gb); e.classList.toggle('haut', G.mode === 'tuto'); } if (k) { const x = clamp(W / 2 + (k.x - s.b.x) / 30 * W * .5, 74, W - 74) | 0; if (x !== G.gx) { G.gx = x; e.style.left = x + 'px'; } } }
function marks(s) {
  { const Z = G.mode === 'tuto' && !G.tw && G.L.but; if (Z || world.mBut.count) { BUT[0].x = Z ? Z[0] : 0; BUT[0].z = Z ? Z[1] : 0; BUT[0].r = 1.75 + Math.sin(G.t * 4) * .1; world.putMarks(world.mBut, Z ? BUT : RIEN); } }
  const aim = s.phase === 'aim', pu = 1 + Math.sin(G.t * 4) * .06, a = [], b = [], hj = [], lb = aim && s.libre(), ol = aim && !lb ? s.offLine() : 0; offL.visible = false;
  dore(s);
  if (aim && G.intro && G.intro.t < G.intro.d * .8) { world.putMarks(world.mMate, a); world.putMarks(world.mDef, b); tag.visible = false; return; } // pas de cercles pendant l'entrée en scène
  if (aim && !lb && s.L.kind !== 'pen') for (const p of s.P) if (p.team === 0 && !p.bg && p.i !== s.c && p.z < ol + 3.5) { offL.visible = true; offL.position.set(0, .04, ol + .3); }
  if (aim) for (const p of s.P) { if (p.team === 0 && p.i !== s.c && (!p.bg || p.z < s.b.z + 7)) (!lb && p.z < ol ? hj : a).push({ x: p.x, z: p.z, r: G.draw && G.draw.recv === p.i ? .01 : (p.bg ? .48 : .62) * pu }); else if (p.team === 1 && p.role === 'f' && (s.L.tac ? p.i === s.press && hyp(p.x - s.b.x, p.z - s.b.z) < 9 || G.draw && G.pv.r === 'coupe' && G.pv.i === p.i : !p.bg)) b.push({ x: p.x, z: p.z, r: p.type === 'w' ? .45 : p.type === 'p' || p.i === s.press ? .78 * pu : .58 }); }
  if (s.phase === 'fly' && s.L.tac && !s.path.shot && s.recv >= 0 && s.recv !== s.last && !s.cash && (G.mode !== 'tuto' || G.L.vol)) a.push({ x: s.path.ex, z: s.path.ez, r: G.draw ? .5 : .4 + (G.t * 1.6 % 1) * .5 });
  if (aim && !G.draw && !s.porte && hyp(s.b.x - s.P[s.c].x, s.b.z - s.P[s.c].z) > 1) a.push({ x: s.b.x, z: s.b.z, r: .32 + (G.t * 1.1 % 1) * .42 }); world.putMarks(world.mMate, a); world.putMarks(world.mDef, b); if (hj.length || world.mOff.count) world.putMarks(world.mOff, hj); // cercle jaune : hors-jeu pour l'instant
}
// Rond doré, très transparent, sous celui qui a le ballon (ou qui va le recevoir). Au début d'une occasion il se resserre sur lui, pour qu'on le trouve tout de suite.
const OR = { i: -1, t: 0, o: 0, x: 0, z: 0 };
function dore(s) {
  const f = s.phase === 'fly' && s.path && !s.path.shot && s.recv >= 0, i = s.phase === 'aim' ? s.c : f ? s.recv : -1, dt = G.dt || 1 / 60;
  if (i >= 0 && (i !== OR.i || s !== OR.s)) { OR.d = s !== OR.s; OR.s = s; OR.i = i; OR.t = 0; } OR.t += dt; const p = s.P[OR.i]; if (!p || s !== OR.s) { world.orM.visible = false; return; }
  const but = i < 0 ? 0 : f ? .34 : OR.d && OR.t < 2.2 ? .8 : .44; OR.o += (but - OR.o) * Math.min(1, dt * 8); const u = OR.d ? clamp(OR.t / .9, 0, 1) : clamp(OR.t / .25, 0, 1), e = 1 - (1 - u) * (1 - u) * (1 - u); world.dore(p.x, p.z, lerp(OR.d ? 3.4 : 1.2, .8, e), OR.o);
}
const RIEN = [], BUT = [{ x: 0, z: 0, r: 1 }];
const A = V3(), B = V3(), HB = { x: 0, y: 0, z: 0 };
// Le tireur vu de face, la cage et le gardien derrière lui : but fêté, ou occasion manquée.
function deFace(s, dt) {
  const p = s.P[s.last], k = s.P[s.k], bas = G.scr === 'sheet', px = p.x + p.vx * .2, pz = p.z + p.vz * .2 /* avance sur sa course : le ressort a un léger retard */, ux = px - k.x * .4, uz = Math.max(4, pz), n = hyp(ux, uz), sx = uz / n, sz = -ux / n; if (!s.cut) s.cut = (k.x - k.x * .4) * sx + k.z * sz > 0 ? 1 : -1;
  const d = (bas ? 10 : 6.6) - clamp(s.pt - 1, 0, 2) * .5, m = s.cut * .95, q = s.cut * (bas ? 0 : .5); A.set(px + ux / n * d + sx * m, 2.1, pz + uz / n * d + sz * m); squad.clair = d - .9; B.set(px + sx * q, bas ? -1.9 : 1.1, pz + sz * q); if (!s.cut2) return couper(s, 1); return moveCam(A, B, 5, dt);
}
/* Un but filmé comme à la télé : la cage d'abord, puis une suite de plans différente à chaque fois. On coupe quand il se passe quelque chose
   (le ballon retombe du filet, le buteur s'arrête pour fêter), pas à heure fixe. Plans : 1 de face, 2 à côté de lui dans sa course, 3 derrière le filet, 4 grue, 5 dans son dos. */
const SUITES = [[2, 1], [3, 1], [1, 4], [5, 1], [2, 4], [3, 2]];
const suite = s => { const loin = Math.abs(s.P[s.k].x - s.b.x) > 3.2, i = (G.match ? G.match.us * 5 + (G.match.seed | 0) % 97 : G.lv | 0) % SUITES.length, Q = SUITES[i]; return s.sq = loin && Q.includes(3) ? SUITES[Q[0] === 3 ? 3 : 0] : Q; }; // loin : le gardien est à l'autre bout de la cage, le plan derrière le filet ne montrerait que des mailles
function couper(s, k) { s.shot = k; s.cut2 = 1; s.t2 = s.pt; G.cp.copy(A); G.cl.copy(B); cam.fov = fovVue(); cam.updateProjectionMatrix(); G.cutF = 1; }
// Un coéquipier passe entre l'objectif et le buteur : la caméra tourne doucement autour du buteur pour garder son visage visible. À la coupe, elle choisit d'emblée le côté dégagé.
function gene(s, p, a, d, av) { let g = 0; for (const q of s.P) { if (q.team || q === p) continue; const x = q.x + (q.vx - p.vx) * av - p.x, z = q.z + (q.vz - p.vz) * av - p.z, e = hyp(x, z); if (e < .3 || e > d) continue; const w = T.wrap(Math.atan2(x, z) - a); if (Math.abs(w) < 1.3) g += Math.max(0, .5 + .5 * e / d - Math.abs(e * Math.sin(w))); } return g; }
function degage(s, p, neuf, dt) {
  const x = A.x - p.x, z = A.z - p.z, a = Math.atan2(x, z), d = hyp(x, z); if (neuf) { s.ob = s.ow = s.oc = 0; s.on2 = 0; }
  if ((s.on2 -= dt) <= 0) { s.on2 = .15; let b = 1e9, m = 0; for (let i = -8; i < 9; i++) { const o = i * .16, v = gene(s, p, a + o, d, 0) + gene(s, p, a + o, d, .45) + Math.abs(o) * .15 + (neuf ? 0 : Math.abs(o - s.ob) * .22); if (v < b) { b = v; m = o; } } s.oc = m; if (neuf) s.ob = m; }
  s.ow += (clamp((s.oc - s.ob) * 4, -1.7, 1.7) - s.ow) * Math.min(1, dt * 6); s.ob += s.ow * dt; A.x = p.x + Math.sin(a + s.ob) * d; A.z = p.z + Math.cos(a + s.ob) * d;
}
function filmBut(s, dt) {
  const p = s.P[s.last], F = s.fe, b = s.b, k = s.P[s.k], t = s.pt, Q = s.sq || suite(s); let n = s.nq | 0;
  if (n < Q.length - 1 && (Q[n] === 3 ? t > 1.25 : Q[n] === 1 ? p.cd && t > p.cd + .7 : p.cd && t > p.cd + .05)) s.nq = ++n; const v = Q[n], neuf = s.shot !== v;
  if (neuf) { let rx = F.x - p.x, rz = F.z - p.z; const l = hyp(rx, rz) || 1; rx /= l; rz /= l; if (l < 1) { rx = Math.sin(p.yaw); rz = Math.cos(p.yaw); } s.rx = rx; s.rz = rz; s.sd = rx < 0 ? 1 : -1; } // côté de la caméra : la cage reste derrière lui
  const u = t - (neuf ? t : s.t2), px = p.x + p.vx * .1, pz = p.z + p.vz * .1, nx = s.rz * s.sd, nz = -s.rx * s.sd;
  if (v === 2) { const d = 5.3; A.set(px + nx * d + s.rx * (1.5 - u * .5), 1.75, pz + nz * d + s.rz * (1.5 - u * .5)); B.set(px + s.rx * .35, .95, pz + s.rz * .35); squad.clair = d - .8; }
  else if (v === 5) { A.set(px - s.rx * 4.3 + nx * .9, 1.9, pz - s.rz * 4.3 + nz * .9); B.set(px + s.rx * 2.5, .9, pz + s.rz * 2.5); squad.clair = 3.6; squad.pres = 3.5; }
  else if (v === 3) { const m = clamp((b.z + 5) * .2, .6, 3), hx = Math.tan(fovVue() * Math.PI / 360) * cam.aspect; A.set(clamp(b.x * .7, -3, 3), 1.7, -5.3); B.set(b.x + clamp(k.x - b.x, -m, m), .75, .4); const w = Math.atan(hx) * .62, a = Math.atan2(b.x - A.x, b.z - A.z); B.x = A.x + Math.tan(clamp(Math.atan2(B.x - A.x, B.z - A.z), a - w, a + w)) * (B.z - A.z); squad.pres = 2; }
  else if (v === 4) { const q = clamp(u / 2.4, 0, 1), e = q * q * (3 - 2 * q), a = F.cam + (.45 - .5 * e) * s.sd, d = lerp(5.4, 12.5, e); A.set(p.x + Math.sin(a) * d, lerp(1.4, 6.6, e), p.z + Math.cos(a) * d); B.set(lerp(p.x, F.x, e), 1, lerp(p.z, F.z, e)); squad.clair = d - .9; }
  else { const a = F.cam + (.30 - u * .09) * s.sd, d = 5.7 - Math.min(u, 2.2) * .45; A.set(px + Math.sin(a) * d, 1.6, pz + Math.cos(a) * d); B.set(px, .98, pz); squad.clair = d - .8; }
  if (v === 1 || v === 2 || v === 4) degage(s, p, neuf, dt);
  if (neuf) return couper(s, v); return moveCam(A, B, v === 3 ? 4 : 8, dt);
}
const OU = { x: 0, y: 0, z: 0 }, manqueS = s => (s.L.tac || s.L.kind === 'pen') && !s.held && (s.why === 'acote' || s.why === 'sortie' || s.why === 'arret') && s.path && s.path.shot;
function camera(s, dt) {
  squad.clair = squad.pres = 0; const b = s.b, ph = s.phase, tir = ph === 'fly' && s.path.shot; G.cn = (G.cn || 0) - dt; const calc = G.cn <= 0; if (calc) G.cn = .12;
  if (ph !== G.ph0) { G.rp = G.ph0 && (ph === 'loose' || ph === 'aim') ? .35 : 1; G.ph0 = ph; } else G.rp = Math.min(1, G.rp + dt * 2.2); // changement de cadrage : le ressort se tend petit à petit
  if (G.gh !== s.hist.length) { G.gh = s.hist.length; G.gt1 = 0; } if (s.porte) G.gt1 = 1; G.gk = clamp((G.gk || 0) + (G.gt1 ? dt * 1.6 : -dt * 2), 0, 1); if (G.hv >= 0 && ph === 'aim' && !G.draw && !G.pend) G.hv += clamp(foule(s, b.x, b.z) - G.hv, -.7 * dt, .5 * dt); // la hauteur suit le monde devant lui, lentement
  if (ph === 'aim') { G.c0 = G.c1 = G.cf = null; // construction. Pendant le tracé l'image ne bouge plus, sinon le trait glisserait sous le doigt
    if (!G.cam) { G.cam = aimCam(b.x, b.z, s.c); G.fc = -1; } G.vt = (G.cam.f || 0) > .5; if (G.vt) G.vd = G.cam.p.distanceTo(G.cam.l); if (G.draw || G.pend) return freeze(dt); if (G.fc !== s.hist.length || !(G.fs >= 0)) { G.fc = s.hist.length; G.fs = G.cam.f || 0; G.fv = 0; G.hv = foule(s, b.x, b.z); } { const q = tirF(s, b.x, b.z) - G.fs, w = clamp(q * 2.4, -.62, .62); G.fv += clamp(w - G.fv, -1.5 * dt, 1.5 * dt); G.fs = clamp(G.fs + G.fv * dt, 0, 1); } if (calc && (s.running() || s.L.tac)) G.cam = aimCam(b.x, b.z, s.c, G.fs);
    if (G.intro) { const I = G.intro; I.t += dt; const u = clamp((I.t - .25) / (I.d - .25), 0, 1), e = u * u * (3 - 2 * u); if (u >= 1 || G.acted) G.intro = null; A.lerpVectors(I.p, G.cam.p, e); B.lerpVectors(I.l, G.cam.l, e); A.y += Math.sin(e * Math.PI) * 1.2; return moveCam(A, B, 11, dt); }
    return moveCam(G.cam.p, G.cam.l, G.pz || G.ex && camL() ? 14 : G.playT < 1.6 && !G.acted ? 2.6 : 3.6, dt);
  }
  if (ph === 'fly') { // passe ou tir : la caméra voyage avec le ballon et arrive en même temps que lui
    const P = s.path; if (!G.c0) depart(P); if (G.draw) return freeze(dt); if (TT.on) { if (!TT.c) TT.c = teteCam(s); G.vt = true; return moveCam(TT.c.p, TT.c.l, 9, dt); } if (!tir && calc) G.c1 = aimCam(P.ex, P.ez, s.recv);
    const u = tir ? clamp((s.ft + .07) / (P.dur + .07), 0, 1) : clamp(1 - (hyp(b.x - P.ex, b.z - P.ez) - s.path.len * .10 * clamp(s.ft / .35, 0, 1)) / (P.len || 1), 0, 1), e = u * u * (3 - 2 * u);
    // passe : en route, le ballon ET celui qui l'attend restent à l'image, pendant que l'angle tourne vers la vue d'arrivée
    if (!tir && s.L.tac && P.len > 5) {
      if (calc || !G.cm) { const r = s.recv >= 0 ? s.P[s.recv] : null, a0 = Math.atan2(G.c0.l.x - G.c0.p.x, G.c0.l.z - G.c0.p.z), a1 = Math.atan2(G.c1.l.x - G.c1.p.x, G.c1.l.z - G.c1.p.z), v = clamp((u - .3) / .7, 0, 1), a = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * v * v * (3 - 2 * v), rs = hyp(P.ex - b.x, P.ez - b.z), av = rs > 28 ? 28 / rs : 1, fx = b.x + (P.ex - b.x) * av, fz = b.z + (P.ez - b.z) * av, q = [[b.x, 0, b.z], [b.x, Math.min(u < .6 ? Math.max(b.y, G.ap) : b.y, 8.5) + .5, b.z], [fx - 1.5, 0, fz], [fx + 1.5, 2, fz]]; if (r && hyp(r.x - b.x, r.z - b.z) < 32) q.push([r.x - .8, 0, r.z], [r.x + .8, 2.1, r.z]); const g = lerp(G.c0.f, G.c1.f || 0, lisse(v)), sa = Math.sin(a), ca = Math.cos(a); G.cq = g < 1 ? stable(frame(q, sa, ca, vue(), 17, 44), b.x, b.z) : null; if (g > 0) { const t = frame(q, sa, ca, 3, 14, 44); if (G.cq) { G.cq.p.lerp(t.p, g); G.cq.l.lerp(t.l, g); } else G.cq = t; } if (!G.cm) G.cm = { p: G.cq.p.clone(), l: G.cq.l.clone() }; }
      { const k = 1 - Math.exp(-dt * 7); G.cm.p.lerp(G.cq.p, k); G.cm.l.lerp(G.cq.l, k); }
      const m = clamp(u / (vue() === 1 ? .3 : .4 - .16 * G.c0.f), 0, 1), n0 = .7 - .3 * (G.c1.f || 0), n = clamp((u - n0) / (1 - n0), 0, 1), em = m * m * (3 - 2 * m), en = n * n * (3 - 2 * n);
      A.lerpVectors(G.c0.p, G.cm.p, em).lerp(G.c1.p, en); B.lerpVectors(G.c0.l, G.cm.l, em).lerp(G.c1.l, en); return suivre(A, B, 5.2, dt, b);
    }
    A.lerpVectors(G.c0.p, G.c1.p, e); B.lerpVectors(G.c0.l, G.c1.l, e); return suivre(A, B, 5.2, dt, b);
  }
  if (ph === 'goal') {
    if (s.pt < (G.ex ? 9 : (s.sq || suite(s))[0] === 3 ? .10 : .95) && !s.shot) { if (!G.c1) G.c1 = cageCam(b.x, 1, s.P[s.k].x, 12); const e = clamp(s.pt / .9, 0, 1); A.lerpVectors(G.c1.p, G.c1.l, e * .07); B.copy(G.c1.l); B.y += e * 1.7; A.y -= e * 1.2; return suivre(A, B, 3.2, dt, b); } // la cage entière et le gardien battu, jamais un zoom dans un filet vide
    // puis le buteur de face, avec le gardien et sa cage derrière lui
    return s.fe && !(G.scr === 'sheet') ? filmBut(s, dt) : deFace(s, dt);
  }
  G.c0 = G.c1 = null;
  if (ph === 'loose') { // ballon repoussé : on le garde au milieu, avec le gardien et ceux qui courent dessus
    if (calc || !G.cf) G.cf = looseCam(s); return suivre(G.cf.p, G.cf.l, 3.8, dt, b);
  }
  G.cf = null; if (ph !== 'fail') return; const k = s.P[s.k];
  if (s.contre) { const w = s.P[s.contre.i], C = s.contre; if (C.e < 3 || !C.cam) { const x = clamp(w.x, -6, 6), z = Math.min(w.z, T.LZ - 3); C.cam = frame([[-GW + .4, 0, T.LZ], [GW - .4, 0, T.LZ], [0, GH, T.LZ + 1], [x - .5, 0, z], [x + .5, 2, z]], 0, -1, 0, 14, 42, -.24); } return suivre(C.cam.p, C.cam.l, C.e > 2 ? 1.4 : 2.6, dt, b); } // notre cage de derrière le filet, celui qui vient marquer en face
  if (s.L.tac && (s.held || s.why === 'gardien') && !s.gone) { A.set(k.x * .5 + (k.x > 0 ? -3.5 : 3.5), 4.2, k.z + 16); B.set(k.x * .8, 1.2, k.z); return suivre(A, B, 1.9, dt, b); }
  if (G.os) { OU.x = clamp(b.x, -31, 31); OU.y = b.y; OU.z = Math.max(-1.5, b.z); A.set(lerp(G.cp.x, OU.x * .7, .3), G.cp.y, Math.max(G.cp.z, OU.z + 12)); B.set(OU.x * .92, 1, OU.z + 1); return suivre(A, B, 1.8, dt, OU); } // corner ou touche pour nous : on suit le ballon qui sort
  if (manqueS(s)) { if (s.pt > (s.why === 'acote' ? .6 : .35)) return deFace(s, dt); A.copy(G.cp); B.set(lerp(G.cl.x, clamp(b.x, -5, 5), .5), 1.4, Math.min(G.cl.z, 1)); return moveCam(A, B, 1.6, dt); } // à côté : le ballon file, puis on voit le tireur se prendre la tête, jamais un coin vide
  if (s.why === 'acote' || s.why === 'sortie' || s.held) { A.copy(G.cp); B.set(lerp(G.cl.x, clamp(b.x, -9, 9), .6), 1.4, Math.min(G.cl.z, 1)); return moveCam(A, B, 1.6, dt); }
  A.set(lerp(G.cp.x, b.x, .3), G.cp.y, Math.max(G.cp.z, b.z + 11)); B.set(b.x, 1, b.z - 2); suivre(A, B, 2, dt, b); // ballon perdu : on recule avec celui qui repart
}
// Point de départ et d'arrivée du voyage
function depart(P) { const s = G.sim, k = s.P[s.k]; G.cm = null; G.hv = null; if (!P.shot) G.hv = foule(s, P.ex, P.ez); G.ap = 0; for (const y of P.Y) if (y > G.ap) G.ap = y; // le haut de la cloche doit tenir dans l'image
  G.c0 = { p: G.cp.clone(), l: G.cl.clone(), f: G.vt ? 1 : 0 }; G.c1 = P.shot ? cageCam(P.ex, P.ey, k.x, P.Z[0], P.X[0]) : aimCam(P.ex, P.ez, s.recv); }
// La cage vue de derrière la frappe : toujours entière, avec le gardien
function cageCam(x, y, kx, z, bx) { return frame([[-GW - .2, 0, 0], [GW + .2, 0, 0], [clamp(x, -6, 6), Math.max(GH, y + .3), 0], [kx, 0, 1.6], [kx, 2, 1.6], [clamp(x, -6, 6) * .7 + kx * .3, 0, 4.5]], -(bx || 0) * .5, -Math.max(6, z), G.vt ? 3 : vue(), G.vt ? G.vd * .9 : (G.zr || 0) * .72); }
function looseCam(s) { const b = s.b, v = s.bv, x = b.x + v.x * .35, z = Math.max(1, b.z + v.z * .35), k = s.P[s.k], q = [[x - 1, 0, z + 1], [x + 1, 1.8, z - 1], [b.x, Math.max(.2, b.y), b.z], [k.x, 0, k.z], [k.x, 2, k.z]]; for (const t of [0, 1]) { let m = null, d = 9; for (const p of s.P) if (p.team === t && p.role === 'f') { const e = hyp(p.x - x, p.z - z); if (e < d) { d = e; m = p; } } if (m) q.push([lerp(m.x, x, .3), 0, lerp(m.z, z, .3)]); } return frame(q, -x * .4, -Math.max(8, z), G.vt ? 3 : vue(), G.vt ? G.vd : (G.zr || 0) * .86, 44); } // ballon repoussé : on ne fonce pas dessus

// Démonstration du geste : un doigt trace la solution tant que le joueur n'a rien fait.
// Leçons fabriquées par le moteur : on cherche une fois un geste qui réussit vraiment, et c'est lui qu'on montre.
// Un dribble qui passe pour de vrai : du ballon au cercle, en contournant le défenseur de plus en plus large (T.Prevu le joue en avance).
function montreDri(s) {
  const b = s.b, Z = G.L.but, a = Math.atan2(Z[0] - b.x, Z[1] - b.z), l = hyp(Z[0] - b.x, Z[1] - b.z); let m = null; for (const e of [.26, .32, .2, .38, -.26, -.32, -.38]) { const pts = []; for (let i = 1; i < 25; i++) { const u = i / 24, w = Math.sin(u * Math.PI) * l * e; pts.push({ x: b.x + Math.sin(a) * l * u + Math.cos(a) * w, z: b.z + Math.cos(a) * l * u - Math.sin(a) * w }); } const P = T.geste(s, { pts, pw: .4, dri: 1 }); if (!P) continue; m = m || P; const V = new T.Prevu(s, P); let n = 0; while (!V.pas(80) && n++ < 9); if (V.r === 'ok') { P.brut = pts; return P; } } return m;
}
// Relance : d'abord la course d'un coéquipier, puis la passe à celui qu'on a lancé, une fois qu'il est arrivé.
function montreCourse(s) {
  if (!s.S.runs) { const E = G.L.ex[0], i = E.run !== s.c ? E.run : s.P.findIndex(p => !p.team && !p.g && p.i !== s.c), p = s.P[i]; return { s, r: 0, t: G.t, from: i, pts: i === E.run && s.hist.length < 2 ? E.pts : [[p.x * 1.15, p.z - 5], [p.x * .9, p.z - 9]] }; }
  const p = s.P.find(q => q.ord); return s.running() || !p || p.i === s.c ? { s, r: -1 } : { s, r: s.S.runs, t: G.t, P: versLui(p.i) };
}
function montrer(s, q) {
  if (q === 'zone') return montreDri(s); if (q === 'tete') { if (s.phase === 'fly') return montreTete(s); q = 'passe'; }
  if (q === 'passe') return versLui(s.hero !== s.c ? s.hero : s.P.findIndex(p => !p.team && !p.g && p.i !== s.c));
  if (q === 'cash') { const p = s.P[s.hero], b = s.b, pts = []; for (let i = 1; i < 9; i++) pts.push({ x: lerp(b.x, p.x - .3, i / 8), z: lerp(b.z, p.z + .2, i / 8) }); return T.geste(s, { pts, pw: .4 }); }
  if (q === 'courbe' && s.L.kind !== 'cf') { let m = null, bv = 0; for (const o of T.options(s)) { const P = o.path; if (!P.shot || P.high || Math.abs(P.curve) < 1.2) continue; let d = 9; for (const p of s.P) if (p.team && p.role === 'f') for (let i = 2; i < 49; i += 2) d = Math.min(d, hyp(P.X[i] - p.x, P.Z[i] - p.z)); if (d < 1) continue; const k = s.clone(); k.strike(P); if (T.runOut(k) !== 'goal') continue; const v = Math.min(Math.abs(P.curve), 3.4) + Math.min(d, 1.8); if (v > bv) { bv = v; m = P; } } if (m) return m; }
  const O = T.options(s).filter(o => o.path.shot && (q === 'tir' || Math.abs(o.path.curve) > 1.2)); let n = 0, m = 0, b = null; // un geste qui réussit tout de suite, mais aussi un peu plus tard
  for (let i = 0; i < O.length && n < 45; i++) { const o = O[i * 7 % O.length]; let v = 0; for (const w of [0, .3, .7]) { const k = s.clone(); for (let t = 0; t < w; t += .05) k.step(.05); if (k.phase !== 'aim') break; k.strike(o.path); n++; const r = T.runOut(k); if (r !== 'goal') break; v++; } if (v > m) { m = v; b = o.path; if (v > 2) break; } } return b;
}
/* Exemple joué à l'écran avant chaque leçon : un doigt montré appuie vraiment sur le jeu (down, move, up_), donc ce qu'on voit est exactement ce qui arrivera. Un toucher le passe.
   G.ex : i = geste en cours, ph = 0 il approche, 1 il appuie, 2 il glisse, 3 il se pose avant de se lever ; u = temps dans cette phase, X = chemin du doigt à l'écran, f = ce qui s'est passé, ok = la leçon l'aurait accepté. */
const DOI = { ex: 1, pointerId: 77, clientX: 0, clientY: 0, type: '' }; function doigtEx(k, x, y) { DOI.type = k; DOI.clientX = x; DOI.clientY = y; (k === 'pointerdown' ? down : k === 'pointermove' ? move : up_)(DOI); }
function cine() { const o = !!G.ex && G.mode === 'tuto'; $('hud').classList.toggle('cine', o); $('ici').className = ''; const b = $('bEx'); b.style.display = !o && G.mode === 'tuto' && G.L && G.L.ex ? '' : 'none'; if (!o) return; hud(); }
function finEx() { const X = G.ex; if (!X || X.z) return; X.z = 1; const i = G.lv; if (G.draw) dropDraw(); anneau(); $('hand').style.display = $('hand2').style.display = 'none'; $('ici').className = ''; wipe(() => { if (G.mode === 'tuto' && G.ex === X) startTuto(i, null, 2); }); }
function stepEx(s, dt) {
  const X = G.ex, L = G.L, E = L.ex[X.i], h = $('hand'), ici = $('ici'); demoL.hide(); if (G.paused || X.z || G.scr !== 'hud') return; X.t += dt; X.u += dt; $('tip').classList.add('on'); const dit = k => { const x = E.t && E.t[k]; if (x) dis(x); }, tt = E && E.q === 'tete';
  if (X.t > 17) return finEx(); if (E && E.zoom) return exZoom(X, E, dit); if (!E) { if (!X.f && s.phase === 'goal') tutoEnd('goal'); h.style.opacity = Math.max(0, 1 - X.u * 4); if (X.f ? X.u > (X.f === 'goal' ? 1.15 : X.f === 'cash' ? 1.5 : X.f === 'fail' ? .3 : .8) : X.u > (s.phase === 'loose' ? 1.8 : 5)) finEx(); return; }
  const e = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, F = tt ? s.phase === 'fly' && TT.on && s.futur() : E.vol ? s.phase === 'fly' && s.ft > .1 && s.futur() : s.phase === 'aim' && G.playT > .5 && canDraw() ? s : null;
  if (X.ph === 0) { // le doigt arrive au-dessus du ballon et laisse le temps de lire ; il n'appuie qu'au moment de tracer, sinon ce serait un dribble
    if (!F) { h.style.display = 'none'; X.u = 0; return; } { const p = E.run ? F.P[E.run] : null, b = p ? toScreen(p.x, .9, p.z) : toScreen(F.b.x, F.b.y, F.b.z); X.x = b.x; X.y = b.y; } if (X.u < .05 + dt) dit(0); else if (E.a && X.u > E.a * .55 && X.u - dt <= E.a * .55) dit(1); /* deux phrases à lire avant le geste */ const a = E.a || (L.dri ? .55 : E.vol || X.i ? .75 : 1.15), o = e(X.u / a); h.style.display = 'block'; h.style.opacity = o; h.style.transform = `translate(${X.x + (1 - o) * 26}px,${X.y + (1 - o) * 34}px)`; if (X.u < a) return;
    X.X = null; if (E.run) { const p = F.P[E.run], q = X.X = []; applyCam(0); const R = T.smooth(T.resample([{ x: p.x, z: p.z }].concat(E.pts.map(a => ({ x: a[0], z: a[1] }))), 20), 3); R.forEach((o, i) => { const c = toScreen(o.x, .9 * Math.max(0, 1 - i / 6), o.z); q.push(c.x, c.y); }); X.x = q[0]; X.y = q[1]; X.fs = .4; } else { const P = typeof E.q === 'number' ? versCourse(E.q, F) : montrer(s, E.q || L.dq); if (!P) return finEx(); const q = X.X = []; applyCam(0); if (P.brut) for (const e of [F.b].concat(P.brut)) { const o = toScreen(e.x, .1, e.z); q.push(o.x, o.y); } else for (let i = 0; i < 49; i += 2) { const o = toScreen(P.X[i], P.shot ? P.Y[i] : .1, P.Z[i]); q.push(o.x, o.y); } X.x = q[0]; X.y = q[1]; X.fs = P.dri ? P.pw : P.shot ? .42 : .4; }
    X.ph = 1; X.u = 0; X.o = 0; doigtEx('pointerdown', X.x, X.y); if (G.draw) G.draw.fs = X.fs;
  } else if (X.ph === 1) { if (L.dri ? G.draw && G.draw.dri && X.u > (G.lv ? .7 : 1.05) : X.u > .12) { /* dribble : l'anneau se remplit, puis il trace */ X.ph = 2; X.u = 0; X.n = 0; X.d = -1; X.s = 1; dit(1); } }
  else if (X.ph === 2) {
    { const q = X.X, n = q.length / 2 - 1, k = e(X.u / (L.dri ? 1.7 : E.vol ? .85 : 1.05)), f0 = L.dri ? k : k + (Math.min(1, X.u * 9) - k) * .1, f = f0 * n, i = Math.min(n - 1, Math.floor(f)), v = f - i; X.x = lerp(q[i * 2], q[i * 2 + 2], v); X.y = lerp(q[i * 2 + 1], q[i * 2 + 3], v); if (k >= 1) { X.ph = 3; X.u = 0; } }
    if (!G.draw) return finEx(); doigtEx('pointermove', X.x, X.y);
  } else if (X.u > .28) { doigtEx('pointerup', X.x, X.y); X.ph = 0; X.u = 0; dit(2); X.i++; ici.className = ''; if (L.ex[X.i]) h.style.display = 'none'; return; }
  const p = X.ph ? .84 + .16 * (1 - e(X.u * 9)) * (X.ph === 1 ? 1 : 0) : 1; h.style.opacity = 1; h.style.display = 'block'; h.style.transform = `translate(${X.x}px,${X.y}px) scale(${p})`; if (X.ph && !L.dri) { ici.style.left = X.x + 'px'; ici.style.top = X.y + 'px'; if (ici.className !== 'tenu') ici.className = 'tenu'; }
}
// Deux doigts écartés de d pixels, au milieu de l'écran, en biais comme une vraie main.
function deuxDoigts(d, o, a) { const x = W / 2, y = H * .46, u = d * .42, v = d * .27, h = $('hand'), g = $('hand2'); h.style.display = g.style.display = o > 0 ? 'block' : 'none'; h.style.opacity = g.style.opacity = o; h.style.transform = `translate(${x + u}px,${y - v}px) scale(${a})`; g.style.transform = `translate(${x - u}px,${y + v}px) scale(${-a},${a})`; }
const ZD = 96, ZT = [1, ZMAX, ZMAX, ZMIN, ZMIN], zoomA = (t, D) => { let i = 0; while (i < 3 && t > D[i]) t -= D[i++]; const u = clamp(t / D[i], 0, 1); return ZT[i] * Math.pow(ZT[i + 1] / ZT[i], u * u * (3 - 2 * u)); }, ZEX = [1.3, 1.1, 1.6, 1.2], ZDE = [.9, .35, .9, .3]; // écarter, tenir, resserrer, tenir
function exZoom(X, E, dit) { // l'exemple : deux doigts se posent, s'écartent, se resserrent ; l'image suit pour de vrai
  const t = X.t - E.a, z = t < 0 ? 1 : zoomA(t, ZEX), k = t < 0 ? 0 : t < ZEX[0] + ZEX[1] ? 1 : 2; if (X.k !== k) { X.k = k; dit(k); } if (Math.abs(z - zoom()) > .001) setZoom(z);
  deuxDoigts(ZD * z, clamp((X.t - .5) * 3, 0, 1) * clamp((ZEX[0] + ZEX[1] + ZEX[2] + ZEX[3] - t) * 5, 0, 1), t < -.25 ? 1 : .86); if (t > ZEX[0] + ZEX[1] + ZEX[2] + ZEX[3]) { X.ok = true; finEx(); }
}
// Le doigt parcourt un trajet en d secondes, le trait se dessine derrière lui ; puis il attend et recommence.
function montreTrait(P, t, d, h) { const u = clamp(t / d, 0, 1), q = T.pathAt(P, P.dur * u * u * (3 - 2 * u)), n = Math.max(2, q.i + 1), c = toScreen(q.x, q.y, q.z); h.style.display = 'block'; h.style.transform = `translate(${c.x}px,${c.y}px)`; for (let i = 0; i < n; i++) { flat[i * 3] = P.X[i]; flat[i * 3 + 1] = P.Y[i]; flat[i * 3 + 2] = P.Z[i]; } demoL.set(flat, n, cam.position); }
function demo(s, dt) {
  const L = G.L, h = $('hand'); h.style.opacity = 1;
  if (camL() && !G.ek) { const on = !G.tw && !G.paused && G.scr === 'hud' && !fingers.size && G.playT > 1, t = (G.playT - 1) % 3.2; demoL.hide(); deuxDoigts(ZD * zoomA(t - .3, ZDE), on ? clamp(t * 4, 0, 1) * clamp((2.9 - t) * 4, 0, 1) : 0, .9); if (G.playT > 30) zoomFait(1); return; } $('hand2').style.display = 'none';
  if (camL()) { const on = !G.tw && !G.paused && G.scr === 'hud' && G.playT > .8, r = on && $('bCam').getBoundingClientRect(); h.style.display = on ? 'block' : 'none'; demoL.hide(); if (on) h.style.transform = `translate(${r.left + r.width * .5}px,${r.top + r.height * .6 + Math.abs(Math.sin(G.t * 4)) * 8}px)`; return; } // le doigt montre le bouton
  if (G.mode === 'tuto' && L.dq === 'cash' && s.phase === 'fly' && s.path && !s.path.shot) { // la suite se trace pendant que la passe arrive
    const E = !s.cash && L.ex.find(e => e.vol); if (!G.dem || G.dem.v !== s.path || !E) { const F = E && s.futur(); G.dem = { v: s.path, t: G.t, P: F && s.recv !== E.q && versLui(E.q, F) }; } const P = G.dem.P; if (!P || G.draw || G.paused || G.scr !== 'hud') { h.style.display = 'none'; return demoL.hide(); }
    const e = clamp((G.t - G.dem.t) / .75 % 1.25, 0, 1), q = T.pathAt(P, P.dur * e), n = Math.max(2, q.i + 1), sc = toScreen(q.x, q.y, q.z); h.style.display = 'block'; h.style.transform = `translate(${sc.x}px,${sc.y}px)`; for (let i = 0; i < n; i++) { flat[i * 3] = P.X[i]; flat[i * 3 + 1] = P.Y[i]; flat[i * 3 + 2] = P.Z[i]; } demoL.set(flat, n, cam.position); return;
  }
  if (TT.on && teteNeuve()) { // la tête : le doigt part de lui et finit dans la cage
    if (G.draw || G.paused || G.scr !== 'hud' || TT.t < .5) { h.style.display = 'none'; return demoL.hide(); } const P = TT.P = TT.P || montreTete(s); if (!P) return; montreTrait(P, (TT.t - .5) % 2.6, 1.2, h); return;
  }
  if (G.xp) { // il vient de toucher un coéquipier sans tracer : le doigt montre une course depuis lui
    const X = G.xp, p = s.P[X.i]; X.t += dt; if (X.s !== s || s.phase !== 'aim' || G.draw || s.prep || X.t > 7) { G.xp = null; h.style.display = 'none'; demoL.hide(); if (G.mode !== 'tuto') $('tip').classList.remove('on'); return; }
    if (!X.P) { let bv = -1; for (const g of [-3.6, 3.6, -1.5, 1.5, 6, -6]) { const x1 = clamp(p.x + g, -26, 26), z1 = Math.max(2.5, p.z - 8); let d = 9; for (const q of s.P) if (q.team) for (const u of [.4, .7, 1]) d = Math.min(d, hyp(lerp(p.x, x1, u) - q.x, lerp(p.z, z1, u) - q.z)); if (d > bv + .3) { bv = d; X.P = makePath({ x: p.x, y: BR, z: p.z, pts: [{ x: lerp(p.x, x1, .35), z: lerp(p.z, z1, .5) }, { x: x1, z: z1 }] }); } } } /* vers l'espace le plus libre */ if (X.P) montreTrait(X.P, X.t % 2.4, 1.3, h); return;
  }
  let D = (G.mode === 'career' || G.mode === 'tuto') && L.demo; if (G.mode === 'tuto' && L.dq && s.phase === 'aim' && !G.acted && G.scr === 'hud' && !(G.tc && !G.dem && (G.settle > 0 || G.el > 0 || G.ts > .05))) { if (G.tc && !G.dem) G.playT = .5; /* étape enchaînée : on montre le geste une fois tout le monde posé */ if (!G.dem || G.dem.s !== s || L.dq === 'lance' && G.dem.r !== s.S.runs) G.dem = L.dq === 'lance' ? montreCourse(s) : { s, t: G.t, P: montrer(s, L.dq) }; D = (G.dem.P || G.dem.pts) && G.dem; } if (!D || G.paused || G.scr !== 'hud') { h.style.display = 'none'; demoL.hide(); return; }
  if (D.from === 'fly') { const on = s.phase === 'fly' && s.path.shot && !G.bend; h.style.display = on ? 'block' : 'none'; if (on) h.style.transform = `translate(${W / 2 + Math.sin(G.t * 5) * W * .22}px,${H * .74}px)`; if (on || !D.pts) return; }
  G.demo = 0; if (G.acted || G.draw || s.phase !== 'aim' || G.playT < (L.dq ? G.vu ? 2.6 : .5 : 1.5)) { h.style.display = 'none'; demoL.hide(); return; }
  const t0 = Math.max(0, G.playT - (L.dq ? G.vu ? 2.6 : .5 : 1.5)) % (L.dri ? 3.8 : 3), t = L.dri ? Math.max(0, t0 - .8) : t0, u = clamp((t - .2) / (D.fast ? .45 : 1.5), 0, 1), e = u * u * (3 - 2 * u); let q, P;
  const o = typeof D.from === 'number' ? s.P[D.from] : s.b; P = D.P || makePath({ x: o.x, y: BR, z: o.z, pts: D.pts.map(a => ({ x: a[0], z: a[1] })), goal: D.goal ? { x: D.goal[0], y: D.goal[1] } : null, high: D.from === 'lob' }); if (!P) return; q = T.pathAt(P, P.dur * e); const n = Math.max(2, q.i + 1), sc = toScreen(q.x, typeof D.from === 'number' ? 0 : q.y, q.z); h.style.display = t > 2.4 ? 'none' : 'block'; if (L.dri && t0 < 1.15) { G.demo = 1; anneau(sc.x, sc.y, clamp(t0 / .75, 0, 1), t0 > .75); } h.style.transform = `translate(${sc.x}px,${sc.y}px)`;
  for (let i = 0; i < n; i++) { flat[i * 3] = P.X[i]; flat[i * 3 + 1] = P.Y[i]; flat[i * 3 + 2] = P.Z[i]; } if (u > .04) demoL.set(flat, n, cam.position); else demoL.hide();
}
function stepRewind(dt) { tag.visible = false; const r = G.rew; r.t += dt / .95; const u = clamp(r.t, 0, 1), e = u * u * (3 - 2 * u), f = lerp(r.from, r.to, e); decode(f); squad.update(tmpF, dt * 2, tb, cam); world.setBall(tb.x, tb.y, tb.z, dt, cam.position, false); world.putMarks(world.mMate, []); world.putMarks(world.mDef, []); if (!r.cam) { const s = G.snap.s, o = G.sim; G.sim = s; r.cam = aimCam(s.b.x, s.b.z, s.c); G.sim = o; } moveCam(r.cam.p, r.cam.l, 4, dt); if (u >= 1) endRewind(); }
function stepReplay(dt) { if (G.replay.ral) return stepRalenti(dt); offL.visible = false;
  tag.visible = false;
  const r = G.replay, E = G.rec[G.rec.length - 1][0], T0 = G.rec[0][0]; if (r.T === undefined) { r.i = 0; r.T = T0; } while (r.i < G.rec.length - 2 && G.rec[r.i + 1][0] < r.T) r.i++; const a = G.rec[r.i], b = G.rec[Math.min(G.rec.length - 1, r.i + 1)], f = r.i + clamp((r.T - a[0]) / (b[0] - a[0] || 1), 0, 1); decode(f); r.T += dt * (tb.k === 1 ? .45 : tb.k === 2 && !r.g ? .5 : 1); if (tb.k === 2) r.gt = (r.gt || 0) + dt;
  world.nt = tb.k === 1 ? .45 : tb.k === 2 && !r.g ? .5 : 1; squad.update(tmpF, dt, tb, cam); world.setBall(tb.x, tb.y, tb.z, dt, cam.position, tb.k === 1); world.putMarks(world.mMate, []); world.putMarks(world.mDef, []); world.focus(clamp(tb.x * .6, -8, 8), Math.max(6, tb.z - 5));
  if (tb.k === 2 && !r.net && tb.z < -1.3) { r.net = 1; snd.play('net'); world.hype = 1.4; snd.play('goal'); world.confetti(0, 0, VIS[G.L.v].fans); }
  const m = tb.k ? 'g' : 's'; if (m === 's') { const q = 1.25; A.set(clamp(tb.x - r.side * 11 * q, -28, 28), 3.6, tb.z + 6.5 * q); B.set(tb.x + r.side * 1.5, 1.1, tb.z - 3); } else { A.set(-r.side * 7.4, 1.7, -2.6); const k = tmpF[G.sim.k]; B.set(lerp(tb.x * .8, k.x, .45), 1.2, Math.max(.8, lerp(tb.z, k.z, .45))); } if (r.m !== m) { r.m = m; G.cp.copy(A); G.cl.copy(B); } moveCam(A, B, 5, dt); if (r.T > E || r.gt > 2.4) endReplay();
}

/* ---------------- Scène d'accueil ---------------- */
// view : 'home', ou 'av' pour l'éditeur (visage, corps) — la caméra et la lumière servent le modèle
G.pv = { k: 'home', yaw: 0, zoom: 0 };
function homeScene(k) {
  G.fly = 0; G.vie = null; squad.group.visible = world.ballM.visible = world.shade.visible = true;
  stage(k && k.v !== undefined ? k.v : 0); homeP = [{ i: 0, team: 0, x: 0, z: 14, yaw: .12, anim: 'pose', calm: 1 }]; if (!k) homeP.push({ i: 1, team: 1, role: 'k', x: -.6, z: 1, yaw: 0, anim: 'move' }, { i: 2, team: 1, x: -4.6, z: 7, yaw: .4, anim: 'move' }, { i: 3, team: 1, x: 4.4, z: 5, yaw: -.4, anim: 'move' });
  homeP.forEach(p => Object.assign(p, { y: 0, v: 0, ph: p.i * .3, at: 9, ax: 0, ay: 0, wind: 0, role: p.role || 'f' })); dressHome(k && k.kit); tag.visible = false; world.conf.visible = false;
  const P = makePath({ x: .1, y: BR, z: 14.7, pts: [{ x: .9, z: 13.2 }, { x: 3.2, z: 10 }, { x: 2.8, z: 5 }], goal: { x: -2.9, y: 2.3 } }), q = []; for (let i = 0; i < N; i++) q.push(P.X[i], P.Y[i] + .03, P.Z[i]); G.homeL = q; world.hype = .3; cacheTrait(); line.px = 13; G.bg = true; G.pv = { k: k ? 'av' : 'home', yaw: 0, zoom: 0, part: 'corps' };
  G.cp.set(1.6, 1.5, 21.6); G.cl.set(.1, 1.05, 14);
}
function dressHome(kit) { const k = kits(0); if (kit) k.us = kit; squad.setup(homeP, k, 23, { hero: 0, av: tenue() }); if (squad.env) for (const h of squad.h) if (h.mB.envMap !== squad.env) squad.setEnv(squad.env, h); }
function stepHome(dt) {
  const h = homeP[0], av = G.pv.k === 'av'; h.at += dt; h.yaw = av ? G.pv.yaw + (G.pv.part === 'tete' ? .22 : .30) : .12; if (av && G.pv.cel) { h.anim = G.pv.cel; if (h.at > 3.2) h.at = 0; } else h.anim = av ? 'move' : 'pose'; squad.update(homeP, dt, null, cam); world.putMarks(world.mMate, []); world.putMarks(world.mDef, []); world.focus(0, 12); demoL.hide(); $('hand').style.display = $('hand2').style.display = 'none'; $('fx').classList.remove('slow');
  const foot = squad.h[0].b[save.av.foot ? 'anL' : 'anR'].matrixWorld.elements; if (av) { world.setBall(h.x + .62, BR, h.z - .25, dt, cam.position, false); cacheTrait(); } else { world.setBall(foot[12] + .02, BR, foot[14] + .10, dt, cam.position, false); line.set(G.homeL, N, cam.position, u => u < .02 ? 0 : 1); }
  if (av) { const f = G.pv.part === 'tete', hs = squad.h[0].scale / 1.225, d = f ? 2.15 : G.pv.part === 'nat' ? 8.4 : 6.6; A.set(0, f ? 2.03 * hs : 1.5, 14 + d); B.set(0, f ? 1.68 * hs : G.pv.part === 'nat' ? -1.05 : .12, 14); moveCam(A, B, 5, dt); return; }
  const a = calm ? 0 : Math.sin(G.t * .22) * .2, d = 7.2; A.set(Math.sin(a + .16) * d, 1.45, 14 + Math.cos(a) * d); B.set(0, .80, 14); moveCam(A, B, 2, dt);
}
{ let dx = null; cv.addEventListener('pointerdown', e => { if (G.bg && G.pv.k === 'av') dx = [e.clientX, G.pv.yaw]; }); cv.addEventListener('pointermove', e => { if (dx) G.pv.yaw = dx[1] + (e.clientX - dx[0]) * .011; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { dx = null; }); }

/* ---------------- Écrans ---------------- */
function show(id) { for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === id); G.scr = id; if (id === 'home') menu(); if (id === 'map') map(); }
function home() { offL.visible = false; G.sim = null; G.paused = false; G.draw = null; sent.hide(); runL.hide(); world.putMarks(world.mGhost, []); world.conf.visible = false; G.match = null; G.fly = 0; G.flow = 0; squad.group.visible = world.ballM.visible = world.shade.visible = true; homeScene(); show('home'); }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function menu() { T.UI.home(); }
function map() {
  $('rank').textContent = `${rank()} · ${stars()}/75`; const X = [11, 30, 50, 70, 89], Y = [66, 50, 68, 46, 64], n = nextLevel(), dark = [0, 0, 0, 0, 0];
  $('bands').innerHTML = VENUES.map((v, k) => { const on = unlocked(k * 5); return `<div class="band" style="background:linear-gradient(#10252a80,#10252a33 45%,#10252aa6),url(img/decor-${k}.webp);color:#fff6e3"><div class="wrap"><h3>${v.n}</h3><small>${v.s}</small></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" style="max-width:760px;margin:auto"><path d="M${X[0]} ${Y[0]}C20 ${Y[0]} 21 ${Y[1]} ${X[1]} ${Y[1]}S41 ${Y[2]} ${X[2]} ${Y[2]}S60 ${Y[3]} ${X[3]} ${Y[3]}S80 ${Y[4]} ${X[4]} ${Y[4]}" stroke="#fff6e3" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="${on ? .95 : .4}"/></svg><div class="wrap" style="position:absolute;inset:0">${[0, 1, 2, 3, 4].map(j => { const i = k * 5 + j, m = save.st[i] | 0, u = unlocked(i); return `<button class="lv ${u ? '' : 'off'} ${i === n && u ? 'now' : ''}" data-i="${i}" ${u ? '' : 'disabled'} style="left:${X[j]}%;top:${Y[j]}%" aria-label="Niveau ${i + 1}, ${LEVELS[i].n}${u ? '' : ', verrouillé'}"><i>${u ? i + 1 : '<span class="ic" style="width:30px;height:30px;background-position:66.666% 100%"></span>'}</i><em>${m ? [1, 2, 4].map(b => star(m & b)).join('') : ''}</em></button>`; }).join('')}</div></div>`; }).join('');
  requestAnimationFrame(() => { const e = $('bands').children[Math.floor(n / 5)]; if (e) $('bands').scrollTop = e.offsetTop - $('bands').offsetTop - 90; });
}
$('bands').addEventListener('click', e => { const b = e.target.closest('.lv'); if (b && !b.disabled) { snd.start(); snd.play('tap'); wipe(() => { G.bg = false; startLevel(+b.dataset.i); }); } });

const card = h => { $('card').innerHTML = h; show('sheet'); };
const on = (id, f) => { const e = $(id); if (e) e.onclick = () => { snd.start(); snd.play('tap'); f(e); }; };
const toMap = () => wipe(() => { homeScene(); G.sim = null; G.bg = true; show('map'); });
const again = () => wipe(() => { if (isEnd()) startEndless(G.mode === 'day'); else startLevel(G.lv, G.sim && G.sim.phase !== 'goal'); });
function won() {
  const S = G.sim.S, L = G.L;
  if (isEnd()) { const p = G.nx || make({ n: G.n, seed: G.seed }); return p.then(L => wipe(() => { show('hud'); begin(L); G.nx = make({ n: G.n + 1, seed: G.seed }); })); }
  const got = 1 | (GOALS[L.o][1](S) ? 2 : 0) | (G.tries === 1 ? 4 : 0), old = save.st[G.lv] | 0, before = stars(); save.st[G.lv] = old | got; keep(); const now = stars(), nk = KITS.find(k => k.c > before && k.c <= now), ni = INKS.find(k => k.c > before && k.c <= now);
  const r = [[1, 'But marqué'], [2, GOALS[L.o][0]], [4, 'Marque du premier coup']], lastL = G.lv === LEVELS.length - 1;
  card(`<h2>${got === 7 ? 'Trait de génie !' : bits(got) === 2 ? 'Superbe' : 'C’est au fond'}</h2><div class="stars">${r.map(([b, t], i) => `<div class="${got & b ? 'ok' : 'no'}">${star(got & b).replace('<svg', `<svg style="animation-delay:${.25 + i * .22}s"`)}<span>${t}</span></div>`).join('')}</div>${nk || ni ? `<p><b>Débloqué au vestiaire :</b> ${[nk && 'maillot ' + nk.n, ni && 'trait ' + ni.n].filter(Boolean).join(' et ')}.</p>` : ''}${lastL && !(old & 1) ? '<p>Tu as remporté la finale. Il reste des étoiles à prendre, et le mode sans fin.</p>' : ''}<div class="acts"><button class="btn red w" id="aN">${lastL ? 'Voir le parcours' : 'Niveau suivant'}</button><button class="btn" id="aR">Revoir l’action</button><button class="btn" id="aA">Rejouer</button><button class="btn ghost w" id="aM">Entraînement</button></div>`);
  [1, 2, 4].forEach((b, i) => { if (got & b) setTimeout(() => snd.play('star', i), 280 + i * 220); }); on('aN', () => lastL ? toMap() : wipe(() => startLevel(G.lv + 1))); on('aR', startReplay); on('aA', again); on('aM', toMap);
}
function lost() {
  const w = WHY[G.sim.why] || WHY.perdu, e = isEnd(); if (e && !G.vars) return finish();
  card(`<h2>${w[0]}</h2><p>${w[1]}</p>${e ? `<div class="big">${G.n}<span>but${G.n > 1 ? 's' : ''} · ${G.score.toLocaleString('fr-FR')} pts</span></div>` : ''}<div class="acts">${G.vars ? `<button class="btn red w" id="aV">VAR : revenir avant ce geste (${G.vars})</button>` : ''}${e ? '<button class="btn w" id="aF">Terminer la série</button>' : `<button class="btn ${G.vars ? '' : 'red w'}" id="aA">Recommencer</button><button class="btn ghost ${G.vars ? '' : 'w'}" id="aM">Entraînement</button>`}</div>`); on('aV', () => { G.vars--; rewind(); }); on('aA', again); on('aM', toMap); on('aF', finish);
}
function finish() {
  const day = G.mode === 'day', o = day ? (save.day.d === G.dayK ? save.day.g : 0) : save.best.g, rec = G.n > o && G.n > 0; if (day) save.day = { d: G.dayK, g: Math.max(o, G.n) }; else if (G.n > save.best.g || (G.n === save.best.g && G.score > save.best.s)) save.best = { g: G.n, s: G.score }; keep(); if (rec) snd.play('best'); const w = WHY[G.sim.contre ? 'contre' : G.sim.why] || WHY.perdu;
  card(`<h2>${rec ? 'Nouveau record' : 'Fin de la série'}</h2><div class="big">${G.n}<span>but${G.n > 1 ? 's' : ''} · ${G.score.toLocaleString('fr-FR')} pts</span></div><p>${w[0]}. ${w[1]}</p>${rec ? '' : `<p>${day ? 'Ton meilleur aujourd’hui' : 'Ton record'} : ${Math.max(o, G.n)} but${Math.max(o, G.n) > 1 ? 's' : ''}.</p>`}<div class="acts"><button class="btn red w" id="aA">Rejouer</button><button class="btn" id="aR">Revoir l’action</button><button class="btn ghost" id="aH">Accueil</button></div>`); on('aA', again); on('aR', startReplay); on('aH', () => wipe(home));
}
const revoir = () => { if (G.tw || G.ex) return; const i = G.lv; G.tw = 1; wipe(() => { G.paused = false; startTuto(i, null, 0); }); };
function pause() { if (G.scr !== 'hud' || !G.sim || G.rew || G.sim.phase === 'goal' || G.over || G.flow || G.tw) return; if (G.mode === 'tuto') { G.paused = true; G.draw = null; cacheTrait(); runL.hide(); card(`<h2>Pause</h2><p><b>${G.L.tip}</b> ${G.L.pq || ''}</p><div class="acts"><button class="btn red w" id="aP">Reprendre</button>${G.L.ex ? '<button class="btn w" id="aE">Revoir l’exemple</button>' : ''}<button class="btn" id="aN">${G.seul ? 'Autre action' : 'Action suivante'}</button><button class="btn" id="aM">Quitter</button></div>`); on('aP', () => { G.paused = false; show('hud'); }); if (G.L.ex) on('aE', revoir); on('aN', () => wipe(() => { G.paused = false; G.seul ? tutoList() : G.lv + 1 < T.TUTO.length ? startTuto(G.lv + 1) : tutoCard(); })); return on('aM', tutoOut); } if (isM()) { G.paused = true; G.draw = null; cacheTrait(); runL.hide(); world.putMarks(world.mGhost, []); return T.UI.pause(); } G.paused = true; G.draw = null; cacheTrait(); runL.hide(); world.putMarks(world.mGhost, []); pauseCard(); }
function pauseCard() { card(`<h2>Pause</h2><p>${isEnd() ? `${G.n} but${G.n > 1 ? 's' : ''} pour l’instant.` : `${G.L.n} — ${GOALS[G.L.o][0].toLowerCase()}.`}</p><div class="acts"><button class="btn red w" id="aP">Reprendre</button><button class="btn" id="aA">Recommencer</button><button class="btn" id="aS">${save.snd ? 'Couper le son' : 'Remettre le son'}</button><button class="btn w" id="aR">Comment jouer</button><button class="btn ghost w" id="aM">${isEnd() ? 'Accueil' : 'Entraînement'}</button></div>`); on('aP', () => { G.paused = false; show('hud'); }); on('aR', () => aideCard(pauseCard)); on('aA', () => { G.paused = false; again(); }); on('aS', e => { sound(); e.textContent = save.snd ? 'Couper le son' : 'Remettre le son'; }); on('aM', () => { G.paused = false; isEnd() ? wipe(home) : toMap(); }); }
function sound() { save.snd = !save.snd; keep(); snd.set(save.snd); }
const inkS = k => `<svg viewBox="0 0 48 48"><path d="M6 32C14 8 22 42 30 22S40 12 43 16" fill="none" stroke="#1c3034" stroke-width="11" stroke-linecap="round"/><path d="M6 32C14 8 22 42 30 22S40 12 43 16" fill="none" stroke="${k.k}" stroke-width="7.500" stroke-linecap="round"/></svg>`;
function locker() {
  const s = stars(), li = (A, cur, f, t) => `<div class="kits" data-t="${t}">${A.map((k, i) => `<button data-i="${i}" aria-pressed="${i === cur}" ${s >= k.c ? '' : 'disabled'}>${f(k)}<span>${s >= k.c ? k.n : k.c + ' étoiles'}</span></button>`).join('')}</div>`;
  card(`<h2>Vestiaire</h2><p>${s} étoile${s > 1 ? 's' : ''} gagnée${s > 1 ? 's' : ''} aux 25 niveaux. Ces tenues servent hors de la carrière de club.</p>${li(KITS, save.car && save.useClub ? -1 : save.kit, T.UI.jersey, 'kit')}${li(INKS, save.ink, inkS, 'ink')}<div class="acts">${save.car ? `<button class="btn w" id="aK">${save.useClub ? 'Tu portes le maillot de ton club' : 'Porter le maillot de mon club'}</button>` : ''}<button class="btn red w" id="aO">C’est bon</button></div>`); on('aO', training); on('aK', () => { save.useClub = true; keep(); dressHome(); locker(); }); for (const d of document.querySelectorAll('.kits')) d.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; snd.play('tap'); save[d.dataset.t] = +b.dataset.i; if (d.dataset.t === 'kit') save.useClub = false; keep(); tint(); dressHome(); for (const q of d.children) q.setAttribute('aria-pressed', q === b); };
}
function gestures() {
  const g = (d, t, x) => `<div><svg viewBox="0 0 64 50" fill="none" stroke="#fff6e3" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${d}</svg><p><b>${t}</b>${x}</p></div>`, ball = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff6e3" stroke="none"/>`, man = (x, y) => `<circle cx="${x}" cy="${y}" r="3.200" fill="#fff6e3" stroke="none"/><path d="M${x} ${y + 6}v7"/>`;
  card(`<h2>Gestes</h2><div class="gest">${g(ball(14, 40) + '<path d="M20 36C40 34 50 24 46 12m-6 4 6-6 5 7" stroke="#ff8a66"/>', 'Passer, tirer', 'Trace depuis le ballon. Finis dans le but pour frapper. Un trait vif donne une frappe puissante.')}${g(ball(10, 40) + '<path d="M15 34C22 6 46 6 52 32m-8-3 9 5 4-9" stroke="#ff8a66"/>', 'Passer par-dessus', 'Trace sur un défenseur, sans te presser : le ballon se lève. Trait vif : il reste au sol.')}${g(ball(27, 34) + man(17, 14) + '<path d="M5 45l12-6" stroke-dasharray="4 6"/><path d="M34 32C43 31 51 23 54 11m-8 5 8-6 4 9" stroke="#ff8a66"/>', 'Jouer en une touche', 'La passe est en route ? Trace déjà la suite depuis le receveur : il joue sans contrôle.')}${g(man(14, 28) + '<path d="M22 32C34 34 42 24 50 14m-9 1 10-3 0 10" stroke-dasharray="5 6"/>', 'Lancer un appel', 'Trace depuis un coéquipier. Son marqueur le suit.')}${g(ball(32, 14) + '<path d="M12 38h40M18 32l-7 6 7 6M46 32l7 6-7 6" stroke="#ff8a66"/>', 'Donner de l’effet', 'Courbe ton trait pour enrouler. Fais-le trembler pour une flottante. En plein vol, glisse le doigt : le ballon tourne.')}${g('<circle cx="24" cy="32" r="5"/><circle cx="40" cy="18" r="5"/><path d="M16 39 7 46m0-8v8h8M48 11l9-7m0 8V4h-8" stroke="#ff8a66"/>', 'Zoomer', 'Écarte deux doigts pour te rapprocher, resserre-les pour reculer. L’appareil photo change la vue.')}</div><p>Un ballon qui passe pile entre les jambes d’un défenseur immobile, c’est un petit pont. À un mètre de lui, il est frôlé.</p><div class="acts"><button class="btn red w" id="aO">Compris</button></div>`); on('aO', training);
}
// Entraînement : tout ce qui n'est pas la carrière
function training() {
  const g = save.best.g, d = save.day.d === today() ? save.day.g : -1, s_ = n => `${n} but${n > 1 ? 's' : ''}`, b = (id, t, x) => `<button class="tr" id="${id}"><b>${t}</b><span>${x}</span></button>`;
  card(`<h2>Entraînement</h2>${b('tNv', '25 niveaux', `${stars()} étoiles sur 75`)}${b('tE', 'Sans fin', g ? `Record : ${s_(g)}` : 'Une erreur, c’est fini')}${b('tD', 'Défi du jour', d < 0 ? 'La même série pour tout le monde' : `Aujourd’hui : ${s_(d)}`)}<div class="acts"><button class="btn" id="tG">Les gestes</button><button class="btn" id="tV">Vestiaire</button><button class="btn red w" id="aO">Retour</button></div>`);
  on('tNv', () => show('map')); on('tE', () => wipe(() => { G.bg = false; startEndless(false); })); on('tD', () => wipe(() => { G.bg = false; startEndless(true); })); on('tG', gestures); on('tV', locker); on('aO', () => show('home'));
}
$('bPause').innerHTML = I.pause; $('bBack').innerHTML = I.back; on('bPause', pause); $('bCam').innerHTML = I.cam; on('bCam', nextView); $('bEx').innerHTML = I.voir; on('bEx', revoir); on('bBack', () => { if (!G.bg) homeScene(); show('home'); training(); }); on('bTr', training); on('bHelp', tutoList); on('skip', endReplay);
document.addEventListener('visibilitychange', () => { snd.pause(document.hidden); if (document.hidden) pause(); }); addEventListener('resize', size); addEventListener('resize', () => { if (matchMedia('(orientation:landscape) and (max-height:520px) and (min-width:560px)').matches) pause(); }); new ResizeObserver(size).observe(document.body);

// Passe à l'autre partie, à une partie collée (j), ou à un jeu tout neuf s'il n'y en a pas (Réglages), sans recharger la page.
async function change(j, perd) {
  if (!(j ? T.Partie.prendre(j, perd) : T.Partie.echange())) return; const neuf = !T.Partie.lit(KEY); charge(); G.vx = 0; quality(palier()); tint(); snd.set(save.snd);
  await T.Langue.mettre(T.Langue.depart()); home(); if (neuf) T.UI.langues(null, 1); else T.UI.suiteDebut();
}
T.api = { change, reste: resteE, line, tutoCard, tutoList, aide: aideCard, angles: v => { RV = v; }, suites: SUITES, G, R, VUES, setZoom, zoom, show, card, on, wipe, begin, home, homeScene, dressHome, kits, myClub, save, keep, snd, call, make, rewind, endRewind, startReplay, sacre, vie, world, squad, stage, quality, tint, hud, INKS, KITS, stars, sound, I, get Q() { return Q; }, fps: () => Math.min(120, Math.round(fps)), fin: () => { G.sim = null; G.bg = true; } };
T.initUI();
quality(Q); tint(); snd.set(save.snd); home(); { const va = () => NEUVE ? T.UI.langues(null, 1) : T.UI.suiteDebut(); if (T.Appli.propose()) T.UI.installer(va); else va(); }
// Si la page se met à jour pendant une partie, on la reprend au début de l'action en cours.
try { const hot = window.claude && window.claude.hot; if (hot) { hot.snapshot(() => G.sim && !G.bg && !isM() && G.mode !== 'tuto' ? { m: G.mode, lv: G.lv, n: G.n, sc: G.score, sd: G.seed, va: G.vars, dk: G.dayK } : {}); hot.ready(d => { if (!d || !d.m) return; G.bg = false; if (d.m === 'career') startLevel(d.lv | 0); else { Object.assign(G, { mode: d.m, n: d.n, score: d.sc, seed: d.sd, vars: d.va, dayK: d.dk }); show('hud'); begin(T.endless(G.n, G.seed)); } }); } } catch (e) {} T.G = G; Object.assign(T.api, { tick, startTuto, training, startLevel, startEndless, render: () => R.render(scene, cam), cam, toScreen, R });
G.cp.copy(V3(1.2, 1.45, 21.6)); tick(.016); R.render(scene, cam); requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); }); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 450);
})();
