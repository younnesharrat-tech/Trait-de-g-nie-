// KickLine Soccer — les cinq stades, le but, le public, le ballon, les traits et les effets.
(function (root) {
'use strict';
const T = root.TG, THREE = root.THREE;
const { clamp, lerp, GW, GH, BR, LZ, rng } = T, MZ = LZ / 2, BV = .128; // MZ : milieu du terrain ; BV : rayon du ballon à l'image (un vrai : 11 cm)

const V = [
  { sky: ['#38406a', '#4e5471', '#6c5e6d', '#b87052'], fog: '#b87650', fd: [55, 190], hemi: ['#ffd9b8', '#5d6b55', 1.55], sun: ['#ffc080', 3.3, [-17, 17, 13]], turf: ['#47703a', '#527e42'], tm: '#21403a', line: '#f6eedd', out: '#445c30', led: ['#b5260f', '#fff3df'], fans: ['#c9381c', '#f3ead6', '#2a5d63', '#d8973c', '#39434a'] },
  { sky: ['#2c86d2', '#4aa6e2', '#9fd4ee', '#d9f0f2'], fog: '#cfe6e6', fd: [80, 240], hemi: ['#eaf7ff', '#d9b98a', 1.6], sun: ['#fff0d2', 3.3, [14, 26, 12]], turf: ['#e7bf88', '#dfb67d'], tm: '#ecb87d', line: '#1c6fa8', out: '#e6bf8b', led: ['#0f6f8c', '#fff6df'], fans: ['#e85f3f', '#fff6df', '#1295a5', '#f0c044', '#d8477a'] },
  { sky: ['#9488e2', '#b9aef5', '#dcb4ec', '#ffdbe6'], fog: '#d9cfe6', fd: [60, 200], hemi: ['#f3ecff', '#b9c4e2', 1.65], sun: ['#ffe0d6', 2.7, [-16, 17, 12]], turf: ['#dfe6f5', '#d2dcef'], tm: '#cad7ee', line: '#c9301a', out: '#e6e8f4', led: ['#21586f', '#ffffff'], fans: ['#c9381c', '#21586f', '#e0a530', '#ffffff', '#4d7f55'] },
  { sky: ['#00091c', '#000c26', '#00102e', '#16324e'], fog: '#17304a', fd: [70, 190], hemi: ['#d3e4ff', '#3d5a30', 1.35], sun: ['#f6fbff', 3.1, [10, 30, 14]], turf: ['#355f33', '#3f6e3b'], tm: '#346e02', line: '#ffffff', out: '#244a1c', led: ['#071a2e', '#bfe6ff'], fans: ['#c9381c', '#f3ead6', '#b23020', '#2f6d86', '#d8933b'], night: 1 },
  { sky: ['#4c1c2c', '#8d323c', '#a8342e', '#ffa050'], fog: '#a84a34', fd: [70, 200], hemi: ['#ffc9a4', '#4d5a2c', 1.45], sun: ['#ffc48a', 3.5, [-16, 20, 14]], turf: ['#37702f', '#418038'], tm: '#346e02', line: '#fff4e2', out: '#2c4a1c', led: ['#fff3df', '#b5260f'], fans: ['#c9301a', '#fff0d8', '#c9301a', '#fff0d8', '#8e1a12'], night: 1, final: 1 }
];
// Images découpées dans les planches reçues : décors, public, sols, plis de tissu
const TX = {};
T.loadImages = list => Promise.all(list.map(([k, url, rep]) => new Promise(ok => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = rep ? 8 : 2; t.needsUpdate = true; TX[k] = t; ok(); }; im.onerror = () => ok(); im.src = url; })));
T.TX = TX;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
const lam = (color, o) => new THREE.MeshLambertMaterial(Object.assign({ color }, o));

/* ---------- Trait : ruban face caméra, grain de craie ---------- */
class Ribbon {
  constructor(scene, o) {
    this.max = o.max || 64; this.w = o.w || .3; this.px = o.px || 0; this.kp = .002; // px : largeur à l'écran, la même partout ; kp : mètres par pixel à un mètre
    const g = this.g = new THREE.BufferGeometry(), n = this.max * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const ix = []; for (let i = 0; i < this.max - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: !o.over, side: THREE.DoubleSide,
      uniforms: { col: { value: new THREE.Color(o.color || '#fff') }, t: { value: 0 }, dash: { value: o.dash ? 1 : 0 }, op: { value: o.op ?? 1 }, solid: { value: o.solid ? 1 : 0 }, cut: { value: 0 }, fin: { value: o.px ? 1 : 0 } },
      vertexShader: 'attribute vec3 a;varying vec3 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: `uniform vec3 col;uniform float t,dash,op,solid,fin,cut;varying vec3 v;
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){float e=abs(v.y);
        if(fin>.5){float b=smoothstep(1.0,.62,e),c=smoothstep(.70,.40,e),f=cut>0.0?smoothstep(cut,cut+1.4,v.x):1.0;if(dash>.5){float d=step(1.5,dash),q=fract((v.x-t*1.6)/(.62+.3*d));f*=smoothstep(.0,.12,q)*smoothstep(.60+.16*d,.48+.2*d,q);}
         float g=smoothstep(.0,1.0,sin(v.x*1.1-t*7.0))*max(0.0,1.0-dash);gl_FragColor=vec4(mix(vec3(.02,.05,.04),mix(col,vec3(1.0),.05+g*.26),c),mix(b*.22,.82+.18*g,c)*op*v.z*f);
         #include <colorspace_fragment>
         return;}
        float al=smoothstep(1.0,.62,e);
        float n=h(floor(vec2(v.x*26.0,v.y*7.0)));al*=mix(.72+.28*step(.22,n+(1.0-e)*.5),1.0,solid);
        if(dash>.5){float f=fract((v.x-t*2.6)/1.5);al*=smoothstep(.0,.08,f)*smoothstep(.62,.54,f);}
        float w=.5+.5*sin(v.x*.9-t*8.0);vec3 c=mix(col,vec3(1.0),pow(w,6.0)*.55*(1.0-solid));
        gl_FragColor=vec4(c,al*op*v.z);
        #include <colorspace_fragment>
        }`
    });
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order || 3; this.mesh.visible = false; scene.add(this.mesh);
  }
  // pts : tableau plat [x,y,z,…] ; fade : fonction 0..1 → opacité
  set(pts, n, cam, fade, taper) {
    n = Math.min(n, this.max); if (n < 2) { this.mesh.visible = false; return; }
    const P = this.g.attributes.position.array, A = this.g.attributes.a.array; let L = 0;
    for (let i = 0; i < n; i++) {
      const j = i * 3, a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3;
      const tx = pts[b] - pts[a], ty = pts[b + 1] - pts[a + 1], tz = pts[b + 2] - pts[a + 2];
      const vx = cam.x - pts[j], vy = cam.y - pts[j + 1], vz = cam.z - pts[j + 2];
      let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const l = Math.hypot(sx, sy, sz) || 1;
      const u = i / (n - 1), w = (this.px ? this.px * this.kp * Math.hypot(vx, vy, vz) : this.w) * .5 * (taper ? taper(u) : 1) / l; sx *= w; sy *= w; sz *= w;
      if (i) L += Math.hypot(pts[j] - pts[j - 3], pts[j + 1] - pts[j - 2], pts[j + 2] - pts[j - 1]);
      const q = i * 6, f = fade ? fade(u) : 1;
      P[q] = pts[j] + sx; P[q + 1] = pts[j + 1] + sy; P[q + 2] = pts[j + 2] + sz; P[q + 3] = pts[j] - sx; P[q + 4] = pts[j + 1] - sy; P[q + 5] = pts[j + 2] - sz;
      A[q] = L; A[q + 1] = 1; A[q + 2] = f; A[q + 3] = L; A[q + 4] = -1; A[q + 5] = f;
    }
    this.g.setDrawRange(0, (n - 1) * 6); this.g.attributes.position.needsUpdate = true; this.g.attributes.a.needsUpdate = true; this.mesh.visible = true;
  }
  hide() { this.mesh.visible = false; }
  color(c) { this.m.uniforms.col.value.set(c); }
}

function soft(inner, outer) { const [c, g] = canvas(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, inner); r.addColorStop(.35, inner.replace(/[\d.]+\)$/, '.45)')); r.addColorStop(1, outer || 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex(c); }

class World {
  constructor(renderer) {
    this.r = renderer; const s = this.scene = new THREE.Scene();
    this.t = 0; this.hype = .25; this.v = -1; this.set = null; this.mt = 0; this.gt = { value: new THREE.Color(1, 1, 1) }; this.gr = { value: 0 }; this.wet = { value: 0 }; this.wc = { value: new THREE.Color() }; this.dim = { value: 1 };
    this.hemi = new THREE.HemisphereLight('#fff', '#456', 1.2); s.add(this.hemi);
    const d = this.sun = new THREE.DirectionalLight('#fff', 2.6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .03;
    const c = d.shadow.camera; c.left = -19; c.right = 19; c.top = 22; c.bottom = -22; c.near = 1; c.far = 80; s.add(d, d.target);
    this.glow = soft('rgba(255,255,255,1)');
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { gt: this.gt, gr: this.gr, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, d: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform vec3 a,b,c,d,gt;uniform float gr;varying vec3 p;void main(){float h=p.y;vec3 k=mix(d,c,smoothstep(-.02,.09,h));k=mix(k,b,smoothstep(.07,.26,h));k=mix(k,a,smoothstep(.24,.7,h));k=mix(k,dot(k,vec3(.3,.59,.11))*gt,gr);gl_FragColor=vec4(k,1.0);\n#include <colorspace_fragment>\n}'
    })); this.sky.renderOrder = -10; s.add(this.sky);
    this.goal(); this.ball(); this.marks(); this.fx();
  }

  // Décor : une seule image, enroulée et répétée en miroir autour du terrain
  wall(g, i, o) {
    const t = TX['decor-' + i]; if (!t) return; if (o.bo) t.wrapS = THREE.RepeatWrapping; // bo : image qui se répète sans miroir (outils/images/boucle.py)
    const R0 = o.r || 66, rep = o.rep || 4, h = 2 * Math.PI * R0 / rep / (t.image.width / t.image.height); const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { gt: this.gt, gr: this.gr, t: { value: t }, rep: { value: rep }, br: { value: o.br || 1 }, sh: { value: o.sh || 0 }, bo: { value: o.bo || 0 } },
      vertexShader: 'varying vec3 p;varying float v;void main(){p=position;v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'uniform sampler2D t;uniform vec3 gt;uniform float rep,br,sh,bo,gr;varying vec3 p;varying float v;void main(){float a=atan(p.x,-p.z)/6.2831853*rep+.5+sh;float u=bo>.5?a:1.0-abs(mod(a,2.0)-1.0);vec4 c=textureGrad(t,vec2(u,v),vec2(dFdx(p.x)*.012,0.0),vec2(0.0,dFdy(v)));c.rgb=mix(c.rgb,dot(c.rgb,vec3(.3,.59,.11))*gt,gr);gl_FragColor=vec4(c.rgb*br,1.0-smoothstep(.80,1.0,v));\n#include <colorspace_fragment>\n}' });
    const q = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, h, 72, 1, true), m); q.position.set(0, h / 2 + (o.y || 0), MZ); q.scale.z = (R0 + MZ - 22) / R0; q.renderOrder = -5; // ovale : même recul qu'avant derrière la cage, terrain entier à l'intérieur
    g.add(q); return h;
  }

  /* ---------- But et filet ---------- */
  goal() {
    const g = this.goalG = new THREE.Group(), m = this.postM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35 });
    const bar = (len, x, y, z, rz, rx, r) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r || .07, r || .07, len, 12), m); q.position.set(x, y, z); q.rotation.set(rx || 0, 0, rz || 0); q.castShadow = true; g.add(q); return q; };
    const w = GW + .07, h = GH + .065;
    bar(h, -w, h / 2, 0); bar(h, w, h / 2, 0); bar(w * 2 + .14, 0, h, 0, Math.PI / 2);
    for (const s of [-w, w]) bar(-T.FZ.ZT, s, h - .02, T.FZ.ZT / 2, 0, Math.PI / 2, .026);
    { const Z = T.FZ, r = .03, X = w; for (const s of [-X, X]) { bar(-Z.ZB, s, r, Z.ZB / 2, 0, Math.PI / 2, r); bar(Math.hypot(h, Z.ZB - Z.ZT), s, h / 2, (Z.ZT + Z.ZB) / 2, 0, Math.atan2(Z.ZT - Z.ZB, h), .022); } bar(X * 2, 0, r, Z.ZB, Math.PI / 2, 0, r); } // cadre au sol et haubans
    const f = this.filet = new T.Filet(), q = new THREE.Mesh(f.g, f.m); q.renderOrder = 2; q.frustumCulled = false; g.add(q); this.nt = 1;
    this.scene.add(g); { const b = this.goalB = g.clone(); b.rotation.y = Math.PI; b.position.z = LZ; b.children.forEach(o => { o.frustumCulled = true; o.castShadow = false; }); this.scene.add(b); } // notre cage, de l'autre côté
  }
  hitNet(x, y, p) { this.filet.secoue(x, y, p || 1); }
  calme() { this.filet.raz(); this.nt = 1; }
  netStep(dt) { const b = this.ballM; const n = b.position.z > MZ; this.bp.x = n ? -b.position.x : b.position.x; this.bp.y = this.by; this.bp.z = n ? LZ - b.position.z : b.position.z; /* les deux cages partagent la même toile : la nôtre est tournée d'un demi-tour */ this.filet.step(dt * this.nt, this.bp, this.t); } // nt : vitesse du temps (ralenti)

  /* ---------- Ballon ---------- */
  ball() {
    const W = 512, H = 256, [c, g] = canvas(W, H), im = g.createImageData(W, H), f = (1 + Math.sqrt(5)) / 2, v = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
    const l = Math.hypot(1, f); for (const p of v) for (let i = 0; i < 3; i++) p[i] /= l;
    this.ballImg = (A, B, C) => {
      const col = s => { const q = new THREE.Color(s); return [q.r, q.g, q.b].map(x => Math.round(255 * Math.pow(x, 1 / 2.2))); }, ca = col(A), cb = col(B), cc = col(C);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const th = (j + .5) / H * Math.PI, ph = (i + .5) / W * Math.PI * 2, x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
        let m = -1, n = -1, k = 0; for (let q = 0; q < 12; q++) { const d = x * v[q][0] + y * v[q][1] + z * v[q][2]; if (d > m) { n = m; m = d; k = q; } else if (d > n) n = d; }
        const o = (j * W + i) * 4, pent = m > .925, seam = Math.abs(m - n) < .02 && !pent || Math.abs(m - .925) < .008;
        const u = pent ? (k % 3 ? cb : cc) : seam ? [150, 146, 138] : ca; im.data[o] = u[0]; im.data[o + 1] = u[1]; im.data[o + 2] = u[2]; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0); this.ballM.material.map.needsUpdate = true;
    };
    this.ballM = new THREE.Mesh(new THREE.SphereGeometry(BV, 24, 16), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .4 })); this.ballM.castShadow = true; this.scene.add(this.ballM);
    this.ballImg('#ffffff', '#171412', '#d8341a');
    this.trail = new Ribbon(this.scene, { max: 34, w: BV * 1.7, order: 4, solid: 1 }); this.tp = new Float32Array(34 * 3); this.tn = 0;
    this.shade = new THREE.Mesh(new THREE.CircleGeometry(.19, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); this.shade.rotation.x = -Math.PI / 2; this.shade.renderOrder = 1; this.scene.add(this.shade);
    this.q = new THREE.Quaternion(); this.ax = new THREE.Vector3(); this.bp = { x: 0, y: -9, z: 0 }; this.by = -9;
  }
  setBall(x, y, z, dt, cam, trailOn) {
    const b = this.ballM, dx = x - b.position.x, dz = z - b.position.z, d = Math.hypot(dx, dz);
    if (this.spin !== null && this.spin !== undefined && y > .3 && this.sdt > 0) { // en l'air : l'effet du pied, sans aucune rotation pour une flottante
      const s = this.spin, k = Math.hypot(1.2, s) || 1; if (s === 0 || d < 1e-4) { /* flottante */ } else { this.ax.set(-dz / d * 1.2 / k, -s / k, dx / d * 1.2 / k); this.q.setFromAxisAngle(this.ax, this.sdt * (9 + Math.min(4, Math.abs(s)) * 5)); b.quaternion.premultiply(this.q); }
    } else if (d > 1e-4 && d < 4) { this.ax.set(dz / d, 0, -dx / d); this.q.setFromAxisAngle(this.ax, d / BR * .7); b.quaternion.premultiply(this.q); }
    b.position.set(x, y - BR + BV, z); this.by = y; this.shade.position.set(x, .03, z); this.shade.scale.setScalar(clamp(1.25 - y * .12, .5, 1.25)); this.shade.material.opacity = clamp(.34 - y * .03, .1, .34);
    if (d > 4) this.tn = 0;
    const P = this.tp, n = 34;
    if (trailOn && d > .02) { if (this.tn < n) this.tn++; P.copyWithin(3, 0, (n - 1) * 3); P[0] = x; P[1] = y - BR + BV; P[2] = z; } else if (this.tn > 0 && dt > 0) this.tn = Math.max(0, this.tn - 1);
    if (this.tn > 2) this.trail.set(P, this.tn, cam, u => (1 - u) * (1 - u) * .55, u => 1 - u * .85); else this.trail.hide();
  }

  /* ---------- Cercles au sol ---------- */
  marks() {
    const ring = (inner) => { const [c, g] = canvas(128, 128); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 57, 0, 7); g.stroke(); if (inner) { const q = g.createRadialGradient(64, 64, 20, 64, 64, 56); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.30)'); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); } return tex(c); };
    // point d'arrivée : un anneau fin, quatre crans et le point où le ballon touchera
    const cible = () => { const [c, g] = canvas(256, 256); g.translate(128, 128); g.lineCap = 'round'; for (const [s, w] of [['rgba(5,14,10,.42)', 26], ['#fff', 13]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, -84); g.lineTo(0, -112); g.stroke(); g.rotate(Math.PI / 2); } g.fillStyle = s; g.beginPath(); g.arc(0, 0, w > 20 ? 30 : 21, 0, 7); g.fill(); } return tex(c); };
    this.cible = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: cible(), transparent: true, depthWrite: false, depthTest: false })); this.cible.renderOrder = 7; this.cible.visible = false; this.scene.add(this.cible);
    // Le pouce cache l'endroit visé : deux fils dans le plan de la cage dépassent de chaque côté et donnent la hauteur et le côté exacts. Un seul maillage, huit sommets déplacés.
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]); this.fils = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); this.fils.frustumCulled = false; this.fils.renderOrder = 6; this.fils.visible = false; this.scene.add(this.fils); }
    { const [c, g] = canvas(128, 128); g.lineJoin = g.lineCap = 'round'; for (const [s, w] of [['rgba(5,14,10,.42)', 30], ['#fff', 15]]) { g.strokeStyle = s; g.lineWidth = w; for (const o of [0, 34]) { g.beginPath(); g.moveTo(32, 24 + o); g.lineTo(64, 54 + o); g.lineTo(96, 24 + o); g.stroke(); } } this.chev = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, depthTest: false })); this.chev.renderOrder = 7; this.chev.visible = false; this.scene.add(this.chev); }
    const pg = new THREE.PlaneGeometry(2, 2); pg.rotateX(-Math.PI / 2);
    const im = (t, col, op) => { const m = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 24); m.renderOrder = 1; m.frustumCulled = false; m.count = 0; this.scene.add(m); return m; };
    { const [c, g] = canvas(128, 128); g.lineCap = 'round'; for (const [s, w] of [['#1a0d0a', 40], ['#ff3b26', 26], ['#fff', 9]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(32, 32); g.lineTo(96, 96); g.moveTo(96, 32); g.lineTo(32, 96); g.stroke(); } this.croixM = this.pancarte(tex(c), 8); }
    { const [c, g] = canvas(128, 128); g.lineJoin = 'round'; for (const [s, w] of [['#10252a', 26], ['#fff6e3', 12]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(26, 34); g.lineTo(102, 34); g.lineTo(64, 96); g.closePath(); g.stroke(); } g.fillStyle = '#fff6e3'; g.fill(); this.fleche = this.pancarte(tex(c), 7); }
    { const a = [], q = (x0, y0, x1, y1) => a.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x0, y1, 0), e = .1, X = GW + .3, Y = GH + .3; for (const k of [-1, 1]) { const x = k * X; q(Math.min(x, x - k * 1.3), Y, Math.max(x, x - k * 1.3), Y + e); q(x - e / 2, Y - .85, x + e / 2, Y + e); q(x - e / 2, .02, x + e / 2, .85); } // la cage qui invite : ses coins, dans la couleur du trait
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); this.cadre = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); this.cadre.position.z = .1; this.cadre.visible = false; this.cadre.renderOrder = 6; this.scene.add(this.cadre); }
    this.mMate = im(ring(1), '#ffffff', .82); this.mDef = im(ring(0), '#ff4a2e', .55); this.mGhost = im(ring(1), '#ffffff', .95); this.mOff = im(ring(1), '#ffe04a', .85); this.mBut = im(ring(1), '#ffd23f', 1); this.mx = new THREE.Matrix4();
    { const [c, g] = canvas(128, 128), q = g.createRadialGradient(64, 64, 4, 64, 64, 58); q.addColorStop(0, 'rgba(255,196,48,.62)'); q.addColorStop(.7, 'rgba(255,190,40,.40)'); q.addColorStop(1, 'rgba(255,186,34,.30)'); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,214,96,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke();
      this.orM = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false })); this.orM.renderOrder = 1; this.orM.visible = false; this.scene.add(this.orM); }
  }
  // Sens de la prise de balle : un chevron au sol, à la sortie du contrôle.
  sens(x, z, y, r, col) { const f = this.chev; f.visible = true; f.material.color.set(col); f.scale.setScalar(r); f.position.set(x, .05, z); f.rotation.set(-Math.PI / 2, 0, y); }
  // Où le ballon arrive : à plat sur la pelouse (passe), ou debout dans la cage (tir). r : taille ; col : couleur
  pancarte(map, o) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); m.renderOrder = o; m.visible = false; this.scene.add(m); return m; } // petite image toujours face à l'objectif
  montre(m, x, y, z, r, cam) { m.visible = true; m.position.set(x, y, z); m.scale.setScalar(r); m.quaternion.copy(cam.quaternion); }
  mire(x, y, e, col) { // e : demi-épaisseur en mètres
    this.fils.material.color.set(col);
    const f = this.fils, w = 3.9, h = 2.6; if (Math.abs(x) > w || y > h) { f.visible = false; return; } const p = f.geometry.attributes.position, a = p.array, v = (i, X, Y) => { a[i * 3] = X; a[i * 3 + 1] = Y; a[i * 3 + 2] = .06; };
    v(0, -w, y - e); v(1, w, y - e); v(2, -w, y + e); v(3, w, y + e); v(4, x - e, 0); v(5, x + e, 0); v(6, x - e, h); v(7, x + e, h); p.needsUpdate = true; f.visible = true;
  }
  viseur(x, y, z, r, col, cam) { const c = this.cible; c.visible = true; c.material.color.set(col); c.scale.setScalar(r); c.position.set(x, y, z); if (y > .1 || z < .1) c.quaternion.copy(cam.quaternion); else c.rotation.set(-Math.PI / 2, 0, 0); }
  dore(x, z, r, o) { const m = this.orM; m.visible = o > .02; m.position.set(x, .03, z); m.scale.set(r, 1, r); m.material.opacity = o; } // rond doré sous celui qui a le ballon
  putMarks(m, list) { m.count = Math.min(24, list.length); for (let i = 0; i < m.count; i++) { const p = list[i]; this.mx.makeScale(p.r, 1, p.r).setPosition(p.x, .035, p.z); m.setMatrixAt(i, this.mx); } m.instanceMatrix.needsUpdate = true; }

  /* ---------- Confettis, poussière ---------- */
  fx() {
    const n = this.cn = 170, m = this.conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .27), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); m.frustumCulled = false; m.visible = false; this.scene.add(m);
    for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color('#fff'));
    this.cp = Array.from({ length: n }, () => ({ x: 0, y: -1, z: 0, vx: 0, vy: 0, vz: 0, r: 0, s: 1 })); this.co = new THREE.Object3D(); this.cOn = 0;
    this.puffs = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 5; this.scene.add(s); return { s, t: 9 }; });
  }
  confetti(x, z, cols, o) { // o : { x, z, w } deux canons de part et d'autre d'un autre endroit que la cage
    this.cOn = 5; this.conf.visible = true; const c = new THREE.Color();
    this.cp.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.x = (o ? o.x + s * o.w : s * (GW + 2.2)) + Math.random() - .5; p.y = .3; p.z = (o ? o.z : 0) - 1 + Math.random() * 2; const k = 6 + Math.random() * 9; p.vx = -s * (1.5 + Math.random() * 6); p.vy = 7 + Math.random() * 9; p.vz = o ? (Math.random() - .85) * 4 : k * .75; p.r = Math.random() * 6; p.s = 4 + Math.random() * 9; this.conf.setColorAt(i, c.set(cols[i % cols.length])); });
    this.conf.instanceColor.needsUpdate = true;
  }
  puff(x, y, z, n, col, up) {
    let k = 0; for (const p of this.puffs) { if (k >= n) break; if (p.t < p.l) continue; k++; const a = Math.random() * 6.3; p.t = 0; p.l = .45 + Math.random() * .4; p.x = x; p.y = y; p.z = z; p.vx = Math.cos(a) * 1.7; p.vz = Math.sin(a) * 1.7 + .8; p.vy = (up || 1.2) * (.6 + Math.random()); p.k = .5 + Math.random() * .6; p.s.material.color.set(col); p.s.visible = true; }
  }

  /* ---------- Stades ---------- */
  venue(i) {
    if (this.v === i) return; this.v = i; const C = this.C = V[i], s = this.scene;
    if (this.set) { s.remove(this.set); this.set.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.material) { for (const m of [].concat(o.material)) { if (m.map && m.map !== this.glow && !Object.values(TX).includes(m.map)) m.map.dispose(); m.dispose(); } } }); }
    this.crowds = []; this.side = null; const g = this.set = new THREE.Group(); s.add(g); this.tick = []; this.crowdU = { t: { value: 0 }, h: { value: .25 } };
    const u = this.sky.material.uniforms; ['a', 'b', 'c', 'd'].forEach((k, j) => u[k].value.set(C.sky[j]));
    s.fog = new THREE.Fog(C.fog, C.fd[0], C.fd[1]);
    this.hemi.color.set(C.hemi[0]); this.hemi.groundColor.set(C.hemi[1]); this.hemi.intensity = C.hemi[2]; this.sun.color.set(C.sun[0]); this.sun.intensity = C.sun[1]; this.sd = C.sun[2];
    this.ballImg(i === 2 ? '#ff7a1f' : '#ffffff', i === 2 ? '#2a1208' : '#171412', i === 2 ? '#fff2e0' : '#d8341a');
    this.ground(g, C, i); this.led(g, C, i); this.corners(g, C);
    [this.quartier, this.plage, this.station, this.stade, this.stade][i].call(this, g, C, rng(31 + i)); this.mt = -1; this.meteo(0);
  }

  // Temps du match : 0 normal, 1 pluie, 2 nocturne. Tout se joue dans les shaders : aucune allocation, deux dessins de plus sous la pluie.
  meteo(k) {
    k = k || 0; if (this.mt === k) return; this.mt = k; const C = this.C, i = this.v, H = this.hemi, L = this.sun, F = this.scene.fog, q = new THREE.Color(); H.color.set(C.hemi[0]); H.groundColor.set(C.hemi[1]); H.intensity = C.hemi[2]; L.color.set(C.sun[0]); L.intensity = C.sun[1]; F.color.set(C.fog); F.near = C.fd[0]; F.far = C.fd[1]; this.gr.value = this.wet.value = 0; this.dim.value = 1;
    if (k === 3) { this.gt.value.setRGB(.13, .17, .42); this.gr.value = .88; H.color.set('#9db4ea'); H.groundColor.set('#141b30'); H.intensity *= .52; L.color.set('#fff0d2'); L.intensity *= .92; F.color.set('#0a1024'); this.dim.value = .30; } // la salle se tait : cérémonie du Trait d'or, une seule lumière
    if (k === 1) { const n = C.night; this.gt.value.setRGB(...(n ? [.86, .98, 1.12] : [.62, .72, .84])); this.gr.value = n ? .55 : .8; H.color.lerp(q.set('#c4d3e2'), .75); L.color.lerp(q.set('#dbe7f2'), .8); L.intensity *= n ? .8 : .55; H.intensity *= n ? 1 : 1.06; F.color.lerp(q.set(n ? '#22364a' : '#67757f'), .8); F.near *= .6; F.far *= .8; this.wet.value = 1; this.wc.value.set(i === 4 ? '#b98a7c' : n ? '#8fa6bd' : '#8d9ca8'); }
    if (k === 2) { this.gt.value.setRGB(.24, .36, .78); this.gr.value = .9; H.color.set('#b9cdf2'); H.groundColor.lerp(q.set('#1a2740'), .6); const c = i ? 1 : 1.3; H.intensity *= .46 * c; L.color.set('#f1f5ff'); L.intensity *= .66 * c; F.color.set('#101a36'); F.near = 34; F.far = 118; }
    if (k === 1 && !this.rain) this.pluie(); if (this.rain) this.rain.visible = this.spl.visible = k === 1; if (k === 2 && !this.mats) this.projos(); if (this.mats) this.mats.visible = k === 2;
  }
  // Quatre mâts de projecteurs pour les nocturnes : deux dessins
  projos() {
    const g = this.mats = new THREE.Group(), q = [], P = []; for (const s of [-1, 1]) for (const z of [-13, LZ + 13]) { const x = s * 27, d = z < 0 ? 1 : -1, m = new THREE.CylinderGeometry(.16, .26, 15, 7); m.translate(x, 7.5, z); q.push(m); const b = new THREE.BoxGeometry(4.6, 2.2, .3); b.rotateX(d * .35); b.translate(x, 15.4, z); q.push(b); for (let i = 0; i < 8; i++) P.push(x + (i % 4 - 1.5) * 1.1, 15.4 + (i < 4 ? .5 : -.5), z + d * (i < 4 ? .75 : .45)); }
    g.add(new THREE.Mesh(T.mergeGeo(q), new THREE.MeshBasicMaterial({ color: '#141c2c', fog: false }))); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.add(new THREE.Points(h, new THREE.PointsMaterial({ map: this.glow, color: '#ffffff', size: 4.6, toneMapped: false, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); g.children[1].renderOrder = 5; this.scene.add(g);
  }
  pluie() {
    const n = 520, P = new Float32Array(n * 6), E = new Float32Array(n * 2), r = rng(8); for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(); P.set([a, b, c, a, b, c], i * 6); E[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(E, 1)); const U = this.rU = { t: { value: 0 }, c: { value: new THREE.Vector3() }, px: { value: 1 } };
    this.rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: 'uniform float t;uniform vec3 c;attribute float e;varying float a;void main(){vec3 B=vec3(24.0,12.0,26.0),o=vec3(c.x,6.0,c.z);vec3 w=position*B+vec3(1.9*t,-17.0*t*(.85+.3*fract(position.x*91.0)),0.0);vec3 q=fract((w-o)/B)*B+o-B*.5;q+=e*vec3(-.09,.85,0.0);vec4 m=viewMatrix*vec4(q,1.0);a=smoothstep(1.0,3.5,-m.z)*smoothstep(26.0,9.0,-m.z)*(1.0-e*.75);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.88,.94,1.0,a*.62);}' }));
    const m = 150, Q = new Float32Array(m * 3); for (let i = 0; i < m * 3; i++) Q[i] = r(); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(Q, 3));
    this.spl = new THREE.Points(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, // ronds dans l'eau : chaque goutte change de place à chaque cycle
      vertexShader: 'uniform float t,px;uniform vec3 c;varying float a;void main(){float k=t*2.6+position.y*7.0,l=fract(k),n=floor(k);vec2 z=fract(vec2(position.x,position.z)+vec2(n*.618,n*.755));vec3 q=vec3(c.x+(z.x-.5)*20.0,.03,c.z+(z.y-.5)*24.0);vec4 m=viewMatrix*vec4(q,1.0);a=(1.0-l)*smoothstep(1.5,4.0,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=px*(.10+.34*l)/max(1.0,-m.z);}',
      fragmentShader: 'varying float a;void main(){vec2 p=gl_PointCoord*2.0-1.0;p.y*=2.1;float d=length(p);float r=smoothstep(.55,.85,d)*smoothstep(1.0,.85,d);if(r<.02)discard;gl_FragColor=vec4(.88,.94,1.0,r*a*.6);}' }));
    for (const o of [this.rain, this.spl]) { o.frustumCulled = false; o.renderOrder = 6; this.scene.add(o); }
  }

  ground(g, C, i) {
    // une seule image pour une moitié de terrain, retournée pour l'autre : même finesse qu'avant, sans mémoire en plus
    const S = 2048, W0 = 68, H0 = MZ + 12, kx = S / W0, kz = S / H0, [c, x] = canvas(S, S), r = rng(4), X = v => (v + 34) * kx, Z = v => (v + 12) * kz, k = kx, B0 = MZ / 8;
    for (let b = -3; b < 8; b++) { x.fillStyle = C.turf[(b + 4) % 2]; x.fillRect(0, Z(b * B0), S, B0 * kz + 1); }
    if (i === 0) { x.fillStyle = 'rgba(255,255,255,.035)'; for (let a = 0; a < 9000; a++) x.fillRect(r() * S, r() * S, 3, 3); x.fillStyle = 'rgba(0,30,25,.07)'; for (let a = 0; a < 9000; a++) x.fillRect(r() * S, r() * S, 3, 5); }
    else if (i === 1 || i === 2) {
      const dk = i === 1 ? '168,120,60' : '120,150,180', lt = i === 1 ? '255,240,205' : '255,255,255';
      for (let a = 0; a < 2600; a++) { const px = r() * S, py = r() * S, w = 8 + r() * 26; x.fillStyle = `rgba(${dk},${.05 + r() * .07})`; x.beginPath(); x.ellipse(px, py, w, w * .38, r() * .5 - .25, 0, 7); x.fill(); x.fillStyle = `rgba(${lt},${.12 + r() * .14})`; x.beginPath(); x.ellipse(px, py - w * .3, w * .85, w * .2, 0, 0, 7); x.fill(); }
    } else for (let a = 0; a < 26000; a++) { x.fillStyle = r() < .5 ? 'rgba(255,255,190,.045)' : 'rgba(0,40,10,.075)'; x.fillRect(r() * S, r() * S, 2, 5 + r() * 7); }
    x.strokeStyle = C.line; x.globalAlpha = i === 0 ? .9 : .94; x.lineJoin = 'round'; x.save(); x.scale(kx, kz); x.translate(34, 12); x.lineWidth = .15; // en mètres
    x.strokeRect(-30, 0, 60, MZ + 5); x.strokeRect(-16.5, 0, 33, 14.5); x.strokeRect(-8, 0, 16, 5); x.beginPath(); x.moveTo(-30, MZ); x.lineTo(30, MZ); x.stroke();
    x.beginPath(); x.arc(0, MZ, 8.5, Math.PI, 2 * Math.PI); x.stroke(); x.beginPath(); x.arc(0, 9.8, 7.6, Math.asin(4.7 / 7.6), Math.PI - Math.asin(4.7 / 7.6)); x.stroke();
    for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 30, 0, 1.1, s > 0 ? Math.PI / 2 : 0, s > 0 ? Math.PI : Math.PI / 2); x.stroke(); }
    x.fillStyle = C.line; x.globalAlpha *= .5; x.beginPath(); x.arc(0, 9.8, .1, 0, 7); x.fill(); /* petit et pâle : on le prenait pour un ballon */ x.globalAlpha *= 2; x.beginPath(); x.arc(0, MZ, .15, 0, 7); x.fill(); x.restore(); x.globalAlpha = 1;
    const geo = new THREE.PlaneGeometry(W0, H0), mat = this.turfMat(tex(c), i), m = new THREE.Mesh(geo, mat), m2 = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, MZ - H0 / 2); m2.rotation.set(-Math.PI / 2, 0, Math.PI); m2.position.set(0, 0, MZ + H0 / 2); m.receiveShadow = m2.receiveShadow = true; g.add(m, m2); this.turf = m;
    m.material.map.anisotropy = this.r.capabilities.getMaxAnisotropy();
    const o = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), lam(C.out)); o.rotation.x = -Math.PI / 2; o.position.set(0, -.05, MZ); g.add(o);
  }

  // Matière du sol : photo de gazon, sable ou neige, plus marquée de près
  turfMat(map, i) {
    const d = TX['sol-' + (i > 3 ? 3 : i)], m = lam('#fff', { map }); if (!d) return m; const mean = new THREE.Color(this.C.tm), f = i === 2 ? '.9' : i === 1 ? '.85' : '.62'; d.anisotropy = 4;
    // Le sol couvre presque tout l'écran : au palier 0, une seule lecture d'image
    m.onBeforeCompile = s => { const low = this.ql === 0; s.uniforms.dt = { value: d }; s.uniforms.tm = { value: mean }; s.uniforms.wet = this.wet; s.uniforms.wc = this.wc; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dt;uniform vec3 tm,wc;uniform float wet;').replace('#include <opaque_fragment>', 'if(wet>0.0){float fr=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);outgoingLight=outgoingLight*(1.0-wet*.26)+wc*wet*fr*.30;}\n#include <opaque_fragment>').replace('#include <map_fragment>', `#include <map_fragment>
      { float ds=length(vViewPosition);float k=mix(1.0,.30,smoothstep(6.0,38.0,ds));vec3 q=texture2D(dt,vMapUv*22.0).rgb/tm;q=vec3(mix(dot(q,vec3(.3,.6,.1)),q.g,.4));${low ? '' : 'float q2=dot(texture2D(dt,vMapUv.yx*3.1+.37).rgb/tm,vec3(.333));'}diffuseColor.rgb*=mix(vec3(1.0),clamp(q,.35,2.1),k*${f})${low ? '' : '*mix(.90,1.10,clamp(q2-.5,0.0,1.0))'};}`); };
    m.customProgramCacheKey = () => 'sol' + i + (this.ql === 0 ? 'l' : ''); return m;
  }

  led(g, C, i) {
    const [c, x] = canvas(2048, 96); x.fillStyle = C.led[0]; x.fillRect(0, 0, 2048, 96); x.fillStyle = C.led[1]; x.textBaseline = 'middle';
    x.font = 'italic 800 60px Kanit, Arial, sans-serif'; x.fillText('KickLine Soccer', 40, 52); x.font = '700 58px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('LIVE INK', 620, 52); x.fillText('THE LAST PASS', 1000, 52); x.fillText('CHALK & SONS', 1580, 52);
    for (const px of [560, 940, 1520, 1970]) { x.beginPath(); x.arc(px, 50, 13, 0, 7); x.fill(); }
    const mk = (len) => { const t = tex(c, [len / 26, 1]); this.tick.push(dt => { t.offset.x += dt * .018; }); return C.night ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : lam('#fff', { map: t }); };
    const top = lam('#22282a'), b = (len, px, pz, ry) => { const m = mk(len), q = new THREE.Mesh(new THREE.BoxGeometry(len, .95, .22), [top, top, top, top, m, m]); q.position.set(px, .5, pz); q.rotation.y = ry; q.castShadow = false; g.add(q); };
    b(65, 0, -5, 0); b(65, 0, LZ + 5, Math.PI); b(LZ + 8, -32.6, MZ, Math.PI / 2); b(LZ + 8, 32.6, MZ, -Math.PI / 2);
  }

  // Tribune : gradins + public instancié
  stand(g, C, o) {
    const G = new THREE.Group(); G.position.set(o.x, 0, o.z); G.rotation.y = o.ry; g.add(G);
    const st = [], sy = .72, sz = 1.05; for (let r = 0; r < o.rows; r++) { const b = new THREE.BoxGeometry(o.w, sy, sz + .02); b.translate(0, o.y + sy * (r + .5), -r * sz); st.push(b); if (r === 0 && o.y > .4) { const f = new THREE.BoxGeometry(o.w, o.y + sy * r, .2); f.translate(0, (o.y + sy * r) / 2, -r * sz + .1); st.push(f); } }
    G.add(new THREE.Mesh(T.mergeGeo(st), lam(o.col || '#5c6a6c')));
    const r = rng(o.seed || 3), gap = o.gap || .62, n = Math.floor(o.w / gap), list = [], seats = [], ais = 14;
    for (let a = 0; a < o.rows; a++) for (let b = 0; b < n; b++) { if (b % ais === 0) continue; const x = (b + .5) * o.w / n - o.w / 2, y = o.y + sy * (a + 1), z = -a * sz; if (r() < (o.fill || .93)) list.push([x + (r() - .5) * .16, y, z + (r() - .5) * .2]); else seats.push([x, y, z - .2]); }
    { const sg = new THREE.BoxGeometry(.46, .42, .1); sg.translate(0, .32, 0); const im = new THREE.InstancedMesh(sg, lam(o.seat || '#b8402e'), Math.max(1, seats.length)); seats.forEach((p, i) => im.setMatrixAt(i, this.mx.makeTranslation(p[0], p[1], p[2]))); im.computeBoundingSphere(); im.userData.keep = false; G.add(im); }
    { const ag = [], aw = .5; for (let b = 0; b < n; b += ais) for (let a = 0; a < o.rows; a++) for (const h of [0, .36]) { const q = new THREE.BoxGeometry(aw, .05, .3); q.translate((b + .5) * o.w / n - o.w / 2, o.y + sy * a + sy * (h ? .5 : 1) + .03, -a * sz + (h ? .62 : .2)); ag.push(q); } G.add(new THREE.Mesh(T.mergeGeo(ag), lam('#c9cdc6'))); }
    this.people(G, C, list, r, o.block);
    if (o.roof) { const q = new THREE.Mesh(new THREE.BoxGeometry(o.w + 3, .35, o.rows * sz + 3), lam(o.roof)); q.position.set(0, o.y + o.rows * sy + 5.6, -o.rows * sz / 2 + 1); q.rotation.x = -.09; G.add(q); for (const s of [-1, -.33, .33, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 14, 8), lam('#9aa5a5')); p.position.set(s * o.w / 2, 7, -o.rows * sz - .2); G.add(p); } }
    return G;
  }
  // Public : personnes découpées dans la planche (deux triangles chacune), hauts et pantalons recolorés
  people(G, C, list, r, block) {
    const a = TX.public; if (!list.length || !a) return; if (!this.pq) { this.pq = new THREE.PlaneGeometry(.95, 2.04); this.pq.translate(0, 1.0, 0); a.generateMipmaps = true; a.anisotropy = 4; }
    const U = this.crowdU, hm = new THREE.Color(C.hemi[0]).multiplyScalar(C.night ? .52 : .62), sn = new THREE.Color(C.sun[0]).multiplyScalar(C.night ? .42 : .55);
    const M = new THREE.ShaderMaterial({ uniforms: { at: { value: a }, ut: U.t, uh: U.h, dim: this.dim, la: { value: hm }, ls: { value: sn }, fc: { value: new THREE.Color(C.fog) }, fd: { value: new THREE.Vector2(C.fd[0], C.fd[1]) } }, side: THREE.DoubleSide,
      vertexShader: `uniform float ut,uh;varying vec2 u;varying vec3 vc;varying vec3 jn;varying float dz,hy,tn;
        float h(float n){return fract(sin(n)*43758.5453);}
        void main(){vec4 b=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);float id=h(b.x*12.9+b.z*78.2+b.y*37.7),i2=h(id*91.7+3.1),i3=h(i2*57.3+1.7);vec3 c=cameraPosition-b.xyz;vec3 rt=normalize(vec3(c.z,0.0,-c.x));float sc=.90+.12*i2;
        float q=sin(ut*(3.2+id*2.4)+id*40.0);float up=step(1.0-uh*.86,.5+.5*sin(ut*(.7+i2)+id*60.0)+(uh-.5)*.35);float jp=max(0.0,q)*uh*.24*(.3+up);
        vec3 p=b.xyz+rt*(position.x*sc+q*.03*position.y)+vec3(0.0,position.y*sc+jp,0.0);float col=floor(id*4.999);float fx=i2>.5?1.0-uv.x:uv.x;u=vec2((col+fx)/5.0,.5+(uv.y+1.0-up)*.25);
        vc=instanceColor;jn=i3<.4?vec3(.55,.75,1.0):i3<.7?vec3(.28,.30,.34):i3<.88?vec3(1.5,1.2,.75):vec3(.7,.7,.72);tn=.86+.28*i3;hy=position.y*.5;vec4 mv=viewMatrix*vec4(p,1.0);dz=-mv.z;gl_Position=projectionMatrix*mv;float nr=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.0);if(nr>1.0&&min(-(viewMatrix*b).z,-(viewMatrix*(b+vec4(0.0,2.1,0.0,0.0))).z)<nr)gl_Position=vec4(2.0,2.0,2.0,1.0);}` /* un spectateur coupé par le plan proche de la caméra n'est pas dessiné du tout */,
      fragmentShader: `uniform sampler2D at;uniform float dim;uniform vec3 la,ls,fc;uniform vec2 fd;varying vec2 u;varying vec3 vc,jn;varying float dz,hy,tn;
        void main(){vec4 t=texture2D(at,u);if(t.a<.5)discard;vec2 m=texture2D(at,u-vec2(0.0,.5)).rg;float g=dot(t.rgb,vec3(.3,.6,.1));vec3 c=t.rgb*tn;c=mix(c,vc*g*4.6,m.r);c=mix(c,jn*g*2.2,m.g*.85);c*=la+ls*(.35+.75*hy);c*=.62+.38*smoothstep(.05,.45,hy);c=mix(c,fc,smoothstep(fd.x,fd.y,dz)*.8);gl_FragColor=vec4(c*dim,1.0);
        #include <colorspace_fragment>
        }` });
    const A = new THREE.InstancedMesh(this.pq, M, list.length), c = new THREE.Color(), m = this.mx, hf = a => a[Math.floor(r() * a.length)];
    list.forEach((p, i) => { A.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])); const col = block ? block(p[0], p[1], r) : hf(C.fans); A.setColorAt(i, c.set(col).multiplyScalar(.78 + r() * .34)); }); A.computeBoundingSphere(); A.userData.keep = true; A.userData.full = list.length; G.add(A); (this.crowds = this.crowds || []).push(A); A.count = Math.round(list.length * (this.ql === 0 ? .7 : 1));
  }
  sprite(g, x, y, z, w, col, op, add) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: col, transparent: true, opacity: op, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.position.set(x, y, z); s.scale.set(w, w, 1); g.add(s); return s; }

  // Muret, grillage et poteaux autour d'un petit terrain
  fence(g, col, wallc) {
    const [f, y] = canvas(64, 64); y.strokeStyle = 'rgba(225,230,225,.85)'; y.lineWidth = 3; y.beginPath(); y.moveTo(0, 0); y.lineTo(64, 64); y.moveTo(64, 0); y.lineTo(0, 64); y.stroke(); const ps = [], ws = [];
    const run = (w, px, pz, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.6), new THREE.MeshBasicMaterial({ map: tex(f, [w / .5, 7]), transparent: true, side: THREE.DoubleSide, opacity: .42, depthWrite: false })); q.position.set(px, 2.7, pz); q.rotation.y = ry; g.add(q); const b = new THREE.BoxGeometry(w, .9, .3); b.rotateY(ry); b.translate(px, .45, pz); ws.push(b); const n = Math.round(w / 6); for (let i = 0; i <= n; i++) { const d = (i / n - .5) * w, c = new THREE.CylinderGeometry(.06, .06, 4.6, 6); c.translate(px + d * Math.cos(ry), 2.3, pz - d * Math.sin(ry)); ps.push(c); } };
    { const l = LZ + 23; run(72, 0, -11.5, 0); run(l, -36, MZ, Math.PI / 2); run(l, 36, MZ, Math.PI / 2); run(72, 0, LZ + 11.5, 0); } g.add(new THREE.Mesh(T.mergeGeo(ps), lam(col)), new THREE.Mesh(T.mergeGeo(ws), lam(wallc)));
  }
  edge(g, C, r, back, side) { const L = []; for (let i = 0; i < back; i++) L.push([(r() - .5) * 60, 0, -6.6 - r() * 4]); for (let i = 0; i < side; i++) L.push([(i % 2 ? 1 : -1) * (33.6 + r() * 1.7), 0, r() * (LZ + 6) - 3]); for (let i = 0; i < back / 2; i++) L.push([(r() - .5) * 60, 0, LZ + 6.6 + r() * 4]); this.people(g, C, L, r); }

  quartier(g, C, r) {
    this.wall(g, 0, { y: -.4, r: 60, rep: 6 }); this.fence(g, '#5a5f5a', '#8b7666');
    for (const px of [-22, 22]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(.12, .18, 12, 8), lam('#3f4a48')); q.position.set(px, 6, -10.6); g.add(q); const h = new THREE.Mesh(new THREE.BoxGeometry(2.2, .4, .5), new THREE.MeshBasicMaterial({ color: '#fff0c4', toneMapped: false })); h.position.set(px, 12, -10.4); g.add(h); this.sprite(g, px, 12, -9.8, 8, '#ffdf9a', .7, 1); }
    this.edge(g, C, r, 62, 54);
  }

  plage(g, C, r) {
    this.wall(g, 1, { y: -1.2, r: 62, rep: 11, bo: 1 });
    const leaf = new THREE.PlaneGeometry(.95, 4.2, 2, 7); { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 2.1) / 4.2, w = Math.sin(Math.min(1, v * 1.15 + .08) * Math.PI) * .95 + .05; p.setXYZ(i, p.getX(i) * w, .9 * v - 2.3 * v * v - Math.abs(p.getX(i)) * .35, v * 4); } leaf.computeVertexNormals(); }
    const hid = [], haut = [10, 11, 11, 10, 10, 11], tr = [], pos = [[-38, 8, 10, 0], [38, 12, 11, 3], [-38, 34, 11, .4], [38, 38, 10, 2.8], [-38, 62, 10, .2], [38, 68, 11, 3.1]], lv = new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ color: '#3b7d2c', side: THREE.DoubleSide }), pos.length * 11), o = new THREE.Object3D(); o.rotation.order = 'YXZ';
    pos.forEach(([px, pz, h, ry], k) => { const cs = Math.cos(ry), sn = Math.sin(ry), P = new THREE.CatmullRomCurve3([[0, 0], [.4, h * .4], [1.5, h * .8], [2.4, h]].map(q => new THREE.Vector3(px + q[0] * cs, q[1], pz - q[0] * sn))); tr.push(new THREE.TubeGeometry(P, 10, .2, 7)); for (let i = 0; i < 11; i++) { o.position.set(px + 2.4 * cs, h, pz - 2.4 * sn); o.rotation.set(-.1 + r() * .3, i / 11 * 6.283 + r() * .3, 0); o.scale.setScalar(.95 + r() * .35); o.updateMatrix(); lv.setMatrixAt(k * 11 + i, o.matrix); } }); lv.castShadow = true; lv.computeBoundingSphere(); const tk = new THREE.Mesh(T.mergeGeo(tr), lam('#7d5a3a')); tk.castShadow = true; g.add(lv, tk);
    this.tick.push((dt, t, cam) => { const c = cam.position, m = lv.instanceMatrix.array; let ch = 0; pos.forEach(([px, pz], k) => { const v = Math.hypot(px - c.x, pz - c.z) > 17 ? 1 : 0; if (hid[k] === v) return; hid[k] = v; ch = 1; for (let i = 0; i < 11; i++) m[(k * 11 + i) * 16 + 13] = v ? haut[k] : -60; }); if (ch) lv.instanceMatrix.needsUpdate = true; }); // une palme ne passe jamais devant la caméra
    this.edge(g, C, r, 56, 44);
  }

  station(g, C, r) {
    this.wall(g, 2, { y: -3, r: 62, rep: 6 });
    const fir = T.mergeGeo([[2.1, 3, 2.3], [1.65, 2.7, 4], [1.15, 2.3, 5.6]].map(a => { const q = new THREE.ConeGeometry(a[0], a[1], 10); q.translate(0, a[2], 0); return q; })), cap = T.mergeGeo([[1.75, 1.5, 3.12], [1.3, 1.35, 4.75], [.82, 1.2, 6.22]].map(a => { const q = new THREE.ConeGeometry(a[0] * .98, a[1], 10); q.translate(0, a[2], 0); return q; })), tk = new THREE.CylinderGeometry(.25, .32, 1.4, 6); tk.translate(0, .6, 0);
    const F = []; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; F.push([s * (40 + r() * 8), r() * (LZ + 12) - 8, .8 + r() * .7]); } const add = (geo, col) => { const m = new THREE.InstancedMesh(geo, lam(col), F.length), o = new THREE.Object3D(); F.forEach((f, i) => { o.position.set(f[0], 0, f[1]); o.scale.setScalar(f[2]); o.rotation.y = i; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.computeBoundingSphere(); g.add(m); }; add(fir, '#24493f'); add(cap, '#eef2fb'); add(tk, '#54392b');
    const bk = []; for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, b = i < 12; const q = new THREE.SphereGeometry(1, 12, 7); q.scale(2 + r() * 3, .8 + r() * .8, 1.4 + r()); q.translate(b ? s * (6 + r() * 30) : s * (36 + r() * 2), -.2, b ? -9 - r() * 3 : r() * LZ); bk.push(q); } g.add(new THREE.Mesh(T.mergeGeo(bk), lam('#eaeefa')));
    this.edge(g, C, r, 62, 44);
    const n = 300, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = (r() - .5) * 60; P[i * 3 + 1] = r() * 26; P[i * 3 + 2] = r() * 66 - 16; } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); const sn = new THREE.Points(pg, new THREE.PointsMaterial({ map: this.glow, color: '#ffffff', size: .3, transparent: true, depthWrite: false, opacity: .95 })); sn.frustumCulled = false; g.add(sn);
    this.tick.push((dt, t) => { for (let i = 0; i < n; i++) { P[i * 3 + 1] -= dt * (1.5 + (i % 7) * .16); P[i * 3] += Math.sin(t + i) * dt * .5; if (P[i * 3 + 1] < 0) P[i * 3 + 1] = 26; const z = P[i * 3 + 2], c = this.camZ || 20; if (z > c + 8) P[i * 3 + 2] = z - 66; else if (z < c - 58) P[i * 3 + 2] = z + 66; } // la neige tombe là où on regarde
      pg.attributes.position.needsUpdate = true; });
  }

  stade(g, C, r) {
    const fin = C.final, red = '#c9301a', wh = '#fff0d8', col = fin ? '#4f2a26' : '#25323a', seat = fin ? '#8e1a12' : '#27566b'; const tifo = (x, y) => { const k = Math.floor((x + 60) / 3.4) + Math.floor(y / 1.45); return k % 2 ? red : wh; };
    this.wall(g, fin ? 4 : 3, { y: 6, r: 54, rep: 6, br: fin ? 1 : 1.15 });
    this.stand(g, C, { x: 0, z: -9.6, w: 62, rows: 10, ry: 0, y: .9, seed: 5, col, seat, block: fin ? tifo : null });
    const S = this.side = [-1, 1, 0].map(() => { const q = new THREE.Group(); g.add(q); return q; }); // tribunes gauche, droite et derrière notre but : cachées quand la caméra est derrière elles
    for (const s of [-1, 1]) this.stand(S[s < 0 ? 0 : 1], C, { x: s * 36, z: MZ, w: LZ + 6, rows: 8, ry: -s * Math.PI / 2, y: .9, seed: 11 + s, col, seat, fill: .85, gap: .92 });
    { const q = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const b = new THREE.BoxGeometry(17, 1.25 * (i + 1), 1.1); b.translate(0, .62 * (i + 1), 2.4 - i * 1.1); b.rotateY(-s * .66); b.translate(s * 37.5, .6, -15); q.push(b); const e = b.clone(); e.rotateY(Math.PI); e.translate(0, 0, LZ); q.push(e); } g.add(new THREE.Mesh(T.mergeGeo(q), lam(col))); } // angles fermés : on ne voit plus la pelouse derrière
    this.stand(S[2], C, { x: 0, z: LZ + 9.6, w: 62, rows: 7, ry: Math.PI, y: .9, seed: 17, col, seat, fill: .7, gap: .95 });
    const fg = new THREE.PlaneGeometry(3.4, 2.1, 10, 3); fg.translate(1.7, 0, 0); const FL = []; for (let i = 0; i < (fin ? 12 : 6); i++) { const q = new THREE.Group(), [c, x] = canvas(96, 60), k = i % 3; x.fillStyle = k ? red : wh; x.fillRect(0, 0, 96, 60); x.fillStyle = k ? wh : red; if (k === 1) x.fillRect(0, 20, 96, 20); else if (k === 2) { x.beginPath(); x.arc(48, 30, 16, 0, 7); x.fill(); } else x.fillRect(32, 0, 32, 60); const m = new THREE.Mesh(fg.clone(), new THREE.MeshLambertMaterial({ map: tex(c), side: THREE.DoubleSide })); m.position.y = 3.6; q.add(m); const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 4.8, 5), lam('#e8e2d2')); p.position.y = 2.2; q.add(p); const row = 1 + Math.floor(r() * 8); q.position.set((r() - .5) * 52, .9 + row * .72, -9.4 - row * 1.05); g.add(q); FL.push([q, m, r() * 6]); }
    this.tick.push((dt, t) => { for (const [q, m, o] of FL) { q.rotation.z = Math.sin(t * 2.2 + o) * (.16 + this.hype * .3); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 2 - t * 6 + o) * .16 * x / 1.6); } p.needsUpdate = true; } });
    if (fin) for (const px of [-18, 19]) for (let i = 0; i < 3; i++) { const s = this.sprite(g, px, 6, -12, 5, i % 2 ? '#e0452a' : '#ff9a70', .3), o = i / 3 + px; this.tick.push((dt, t) => { const q = (((t * .16 + o) % 1) + 1) % 1; s.position.set(px + Math.sin(q * 5 + px) * 1.8 + q * 3, 5.4 + q * 13, -12 - q * 3); s.scale.setScalar(3 + q * 11); s.material.opacity = .30 * (1 - q) * Math.min(1, q * 8); }); }
  }

  // Public aux couleurs des deux clubs
  tintFans(a, b, c) { const r = rng(5), q = new THREE.Color(), N = ['#3a464a', '#c9c4b6', '#7d8a8c', '#23292c']; for (const A of this.crowds || []) { const n = A.userData.full; for (let i = 0; i < n; i++) { const u = r(), col = u < .46 ? a : u < .72 ? b : u < .80 ? c : N[Math.floor(r() * 4)]; A.setColorAt(i, q.set(col).multiplyScalar(.78 + r() * .34)); } A.instanceColor.needsUpdate = true; } }
  corners(g, C) {
    const f = new THREE.MeshLambertMaterial({ color: C.fans[0], side: THREE.DoubleSide }), ps = [], sg = new THREE.PlaneGeometry(.62, .42, 6, 2), FL = []; sg.translate(.31, 0, 0);
    for (const s of [-1, 1]) for (const z of [0, LZ]) { const q = new THREE.CylinderGeometry(.03, .03, 1.7, 6); q.translate(s * 30, .85, z); ps.push(q); const m = new THREE.Mesh(sg, f); m.position.set(s * 30, 1.46, z); g.add(m); FL.push(m); }
    const p = new THREE.Mesh(T.mergeGeo(ps), lam('#f4f1e6')); p.castShadow = true; g.add(p); const a = sg.attributes.position;
    this.tick.push((dt, t) => { FL.forEach((m, i) => { m.rotation.y = Math.sin(t * 1.3 + i) * .4 - .3; }); for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 9 - t * 8) * .07 * a.getX(i)); a.needsUpdate = true; });
  }
  // Petite carte d'environnement tirée du ciel et du terrain : reflets doux sur les joueurs et le ballon
  env() { const C = this.C, s = new THREE.Scene(), u = this.sky.material; const k = new THREE.Mesh(new THREE.SphereGeometry(50, 16, 10), u); s.add(k); const f = new THREE.Mesh(new THREE.CircleGeometry(48, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.turf[0]).multiplyScalar(.5) })); f.rotation.x = -Math.PI / 2; f.position.y = -3; s.add(f); const L = new THREE.Mesh(new THREE.SphereGeometry(C.night ? 3 : 5, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.sun[0]).multiplyScalar(6) })); L.position.set(...C.sun[2]); s.add(L); if (C.night) for (const x of [-30, 30]) { const q = L.clone(); q.position.set(x, 24, -14); s.add(q); } const G = new THREE.PMREMGenerator(this.r), t = G.fromScene(s, .02, .5, 100); G.dispose(); if (this.et) this.et.dispose(); this.et = t; this.ballM.material.envMap = t.texture; this.ballM.material.envMapIntensity = .8; this.ballM.material.needsUpdate = true; this.postM.envMap = t.texture; this.postM.needsUpdate = true; return t.texture; }
  quality(q) { this.ql = q; for (const A of this.crowds || []) A.count = Math.round(A.userData.full * (q === 0 ? .6 : 1)); const s = this.sun.shadow, z = q > 1 ? 1536 : 1024; if (s.mapSize.x !== z) { s.mapSize.set(z, z); if (s.map) { s.map.dispose(); s.map = null; } } }

  focus(x, z) { const s = this.sun, d = this.sd; s.target.position.set(x, 0, z); s.position.set(x + d[0], d[1], z + d[2]); }

  update(dt, cam) {
    this.t += dt; this.camZ = cam.position.z; const U = this.crowdU; if (U) { U.t.value = this.t; U.h.value += (this.hype - U.h.value) * Math.min(1, dt * 5); }
    this.hype += (.22 - this.hype) * Math.min(1, dt * .45);
    if (this.mt === 1) { const U = this.rU, e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; U.t.value = this.t % 600; U.c.value.set(cam.position.x - e[8] / l * 13, 0, cam.position.z - e[10] / l * 13); U.px.value = this.r.domElement.height * 1.15; this.rain.geometry.setDrawRange(0, this.ql === 0 ? 360 : 1040); this.spl.geometry.setDrawRange(0, this.ql === 0 ? 50 : 150); }
    if (this.tick) for (const f of this.tick) f(dt, this.t, cam);
    this.netStep(dt); this.sky.position.copy(cam.position); this.trail.m.uniforms.t.value = this.t;
    if (this.cOn > 0) {
      this.cOn -= dt; const o = this.co; if (this.cOn <= 0) this.conf.visible = false;
      this.cp.forEach((p, i) => { p.vy = Math.max(-2.3, p.vy - 13 * dt); p.vx *= 1 - dt * 1.1; p.vz *= 1 - dt * 1.1; p.x += p.vx * dt + Math.sin(this.t * 3 + i) * dt * .6; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .04) { p.y = .04; p.vx = p.vz = 0; } else p.r += p.s * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.y < .05 ? Math.PI / 2 : p.r, p.r * .7, p.r * .3); o.updateMatrix(); this.conf.setMatrixAt(i, o.matrix); }); this.conf.instanceMatrix.needsUpdate = true;
    }
    for (const p of this.puffs) { if (!p.s.visible) continue; p.t += dt; const u = p.t / p.l; if (u >= 1) { p.s.visible = false; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 2 * dt; p.s.position.set(p.x, Math.max(.1, p.y), p.z); p.s.scale.setScalar(p.k * (1 + u * 2.4)); p.s.material.opacity = (1 - u) * .55; }
  }
}

Object.assign(T, { World, Ribbon, VIS: V });
})(window);
