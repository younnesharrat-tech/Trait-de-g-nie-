/* Le filet : un vrai tissu de cordes. Accroché aux poteaux, à la barre et au cadre du bas, il pend, se creuse sous le ballon, ondule puis se calme.
   Une seule nappe : le toit puis le fond ; les deux côtés partagent leurs bords avec elle. Calcul à pas fixe, arrêté dès que plus rien ne bouge. */
(function (root) {
'use strict';
const T = root.TG = root.TG || {}, { GW, GH, BR } = T, THREE = root.THREE;
const W = GW + .07, H = GH + .06, ZT = -1.15, ZB = -2.05, NX = 28, NR = 4, NB = 10, NY = NR + NB; // colonnes, rangs du toit, rangs du fond
class Filet {
  constructor(px) {
    const id = [], P = this.P = [], pin = [], uv = [], ix = [], L = this.L = [], NO = [], n = (x, y, z, u, v, p, a, b, c) => { P.push(x, y, z); uv.push(u, v); pin.push(p ? 0 : 1); NO.push(a, b, c); return P.length / 3 - 1; };
    const LR = -ZT, LB = Math.hypot(H, ZB - ZT);
    for (let r = 0; r <= NY; r++) { id.push([]); for (let c = 0; c <= NX; c++) { const x = -W + 2 * W * c / NX, k = r <= NR ? r / NR : (r - NR) / NB, y = r <= NR ? H : H * (1 - k), z = r <= NR ? ZT * k : ZT + (ZB - ZT) * k; id[r].push(n(x, y, z, x, r <= NR ? LR * k : LR + LB * k, r === 0 || r === NY || r === NR && (c === 0 || c === NX) || c % 7 === 0 && r === NR, 0, r < NR ? 1 : 0, r < NR ? 0 : -1)); } } // les haubans tiennent le haut du fond
    const lien = (a, b, s) => { L.push(a, b, Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) * s); }, quad = (a, b, c, d) => ix.push(a, b, c, b, d, c);
    for (let r = 0; r <= NY; r++) for (let c = 0; c <= NX; c++) { if (c < NX && r && r < NY) lien(id[r][c], id[r][c + 1], 1.025); if (r < NY) lien(id[r][c], id[r + 1][c], 1.045); if (r < NY && c < NX) quad(id[r][c], id[r][c + 1], id[r + 1][c], id[r + 1][c + 1]); }
    for (const s of [0, NX]) { const x = s ? W : -W, m = []; for (let j = 0; j <= NB; j++) { m.push([]); for (let c = 0; c <= NR; c++) { const y = H * (1 - j / NB), zb = ZT + (ZB - ZT) * j / NB; m[j].push(c === NR ? id[NR + j][s] : j === 0 ? id[c][s] : n(x, y, zb * c / NR, zb * c / NR, y, c === 0 || j === NB, s ? 1 : -1, 0, 0)); } }
      for (let j = 0; j <= NB; j++) for (let c = 0; c <= NR; c++) { if (c < NR && j && j < NB) lien(m[j][c], m[j][c + 1], 1.03); if (j < NB && c < NR && c) lien(m[j][c], m[j + 1][c], 1.03); if (j < NB && c < NR) quad(m[j][c], m[j][c + 1], m[j + 1][c], m[j + 1][c + 1]); } }
    this.n = P.length / 3; this.p = new Float32Array(P); this.o = this.p.slice(); this.w = new Float32Array(pin); this.no = new Float32Array(NO); this.dans = false; // no : vers l'extérieur ; dans : le ballon est dans la cage
    this.ll = new Float32Array(L); this.nl = L.length / 3; this.acc = 0; this.calm = 0;
    const g = this.g = new THREE.BufferGeometry(); this.at = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, -1), 6);
    this.b = { x: 0, y: -9, z: 0 }; this.b1 = { x: 0, y: -9, z: 0 }; for (let i = 0; i < 260; i++) this.pas(1 / 90, null); this.o.set(this.p); this.repos = this.p.slice(); this.dort = true; // il pend déjà quand le stade s'ouvre
    // mailles tracées dans le shader : toujours au moins un trait d'écran d'épaisseur, jamais de scintillement ni de filet qui disparaît au loin
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, col: { value: new THREE.Color('#ffffff') }, br: { value: .012 } },
      vertexShader: 'uniform float t;uniform float br;varying vec2 u;varying vec3 q;void main(){u=uv;vec3 p=position;float k=sin(3.14159*clamp(p.y/2.6,0.0,1.0));p.z+=br*k*sin(p.x*1.7+t*1.9)*step(.2,-p.z);vec4 m=modelViewMatrix*vec4(p,1.0);q=m.xyz;gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform vec3 col;varying vec2 u;varying vec3 q;
        void main(){vec2 g=u/.145,w=fwidth(g),d=abs(fract(g-.5)-.5);vec2 e=max(vec2(.052),w*.62);vec2 l=smoothstep(e+w*.55,max(e-w*.55,0.0),d);l*=clamp(vec2(.052)/w*2.6,.34,1.0);
        vec3 n=normalize(cross(dFdx(q),dFdy(q)));float f=abs(n.z),s=.74+.26*abs(n.y)+.12*(1.0-f);float a=max(l.x,l.y);a=max(a*.86,.055+.10*(1.0-f));
        gl_FragColor=vec4(col*min(s,1.0),a);
        #include <colorspace_fragment>
        }` });
  }
  // Un pas : inertie, poids, frottement de l'air, puis les cordes et le ballon.
  pas(h, b) {
    const p = this.p, o = this.o, w = this.w, n = this.n, l = this.ll, m = this.nl, f = Math.exp(-1.9 * h), g = 3.4 * h * h, R = BR + .07, N = this.no; let e = 0;
    for (let i = 0; i < n; i++) { if (!w[i]) continue; const j = i * 3, x = p[j], y = p[j + 1], z = p[j + 2], vx = (x - o[j]) * f, vy = (y - o[j + 1]) * f, vz = (z - o[j + 2]) * f; o[j] = x; o[j + 1] = y; o[j + 2] = z; p[j] = x + vx; p[j + 1] = Math.max(.02, y + vy - g); p[j + 2] = z + vz; const q = vx * vx + vy * vy + vz * vz; if (q > e) e = q; }
    for (let k = 0; k < 3; k++) {
      if (b) for (let i = 0; i < n; i++) { // la maille reste toujours du bon côté du ballon, même s'il file à cent à l'heure
        if (!w[i]) continue; const j = i * 3, x = p[j] - b.x, y = p[j + 1] - b.y, z = p[j + 2] - b.z, d = x * x + y * y + z * z; if (d > 1) continue; const s = this.dans ? 1 : -1, a = N[j] * s, c = N[j + 1] * s, e3 = N[j + 2] * s, al = x * a + y * c + z * e3, q = R * R - (d - al * al); if (q <= 0) continue; const u = Math.sqrt(q) - al; if (u <= 0 || !this.dans && u > .45) continue; p[j] += a * u; p[j + 1] = Math.max(.02, p[j + 1] + c * u); p[j + 2] += e3 * u;
      }
      for (let i = 0; i < m; i++) { const a = l[i * 3] * 3, c = l[i * 3 + 1] * 3, wa = w[a / 3], wc = w[c / 3], s = wa + wc; if (!s) continue; const x = p[c] - p[a], y = p[c + 1] - p[a + 1], z = p[c + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z), t = l[i * 3 + 2]; if (d <= t) continue; const q = (d - t) / d / s * .92; p[a] += x * q * wa; p[a + 1] += y * q * wa; p[a + 2] += z * q * wa; p[c] -= x * q * wc; p[c + 1] -= y * q * wc; p[c + 2] -= z * q * wc; }
    }
    return e / (h * h);
  }
  // dt : temps du jeu (ralenti compris) ; b : position du ballon
  step(dt, b, t) {
    this.m.uniforms.t.value = t % 1000; const q = this.b1, dx = b.x - q.x, dy = b.y - q.y, dz = b.z - q.z, saut = dx * dx + dy * dy + dz * dz > 9, pres = b.z < .35 && b.z > ZB - 1.4 && Math.abs(b.x) < W + .6 && b.y < H + .6;
    if (b.z > 0 || saut) this.dans = Math.abs(b.x) < W && b.y < H; else if (Math.abs(b.x) > W + .9 || b.y > H + .9) this.dans = false; // décidé devant la ligne, gardé tant qu'il est derrière
    if (saut || dt <= 0) { q.x = b.x; q.y = b.y; q.z = b.z; if (dt <= 0) return; }
    if (pres && dx * dx + dy * dy + dz * dz > 1e-7) { this.dort = false; this.calm = 0; } if (this.dort) { q.x = b.x; q.y = b.y; q.z = b.z; return; }
    const h = 1 / 90; this.acc = Math.min(.07, this.acc + dt); const n = Math.floor(this.acc / h); this.acc -= n * h; if (!n) return; const c = this.b; let e = 0;
    for (let i = 1; i <= n; i++) { const u = i / n; c.x = q.x + (b.x - q.x) * u; c.y = q.y + (b.y - q.y) * u; c.z = q.z + (b.z - q.z) * u; e = this.pas(h, pres && !saut ? c : null); }
    q.x = b.x; q.y = b.y; q.z = b.z; this.at.needsUpdate = true; if (e < .0025) { if ((this.calm += n * h) > .6) this.dort = true; } else this.calm = 0;
  }
  // Une secousse : poteau, barre, ballon qui frôle. x, y : endroit ; f : force
  secoue(x, y, f) { const p = this.p, o = this.o; for (let i = 0; i < this.n; i++) { if (!this.w[i]) continue; const j = i * 3, a = p[j] - x, b = p[j + 1] - y, q = Math.exp(-(a * a + b * b) * .5) * f * .011; o[j + 2] += q; o[j + 1] += q * .3; } this.dort = false; this.calm = 0; }
  raz() { this.p.set(this.repos); this.o.set(this.repos); this.at.needsUpdate = true; this.dort = true; this.b1.y = -9; }
}
Object.assign(T, { Filet, FZ: { W, H, ZT, ZB } });
})(typeof window !== 'undefined' ? window : globalThis);
