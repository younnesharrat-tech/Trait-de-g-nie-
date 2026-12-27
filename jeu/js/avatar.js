// KickLine Soccer — joueurs : maillage humain à squelette, matières, visages, tenues et animations.
(function (root) {
'use strict';
const T = root.TG, THREE = root.THREE;
const { clamp, lerp } = T, D = Math.PI / 180;

/* ================= Choix de l'avatar ================= */
const SKINS = ['#f6d3bb', '#eec09c', '#dfa67c', '#c98c62', '#b0754c', '#94603c', '#774a2d', '#5c3822', '#442819'];
const HAIRS = ['#120d0b', '#2a1a12', '#4a2e1c', '#6f4526', '#9a6a36', '#c99a55', '#e6cf96', '#8c3a1d', '#8d8d8d', '#e9e6df', '#b3202a', '#1f5fa8'];
const EYES = ['#4a2c17', '#6d4a22', '#5d7a3a', '#4f86b0', '#7d8b91'];
const STYLES = ['Crâne nu', 'Rasé', 'Dégradé', 'Court', 'Bouclé', 'Afro', 'Mèche', 'Crête', 'Dreads', 'Chignon', 'Mi-long', 'Tresses', 'Queue de cheval'];
const MESH = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BEARDS = ['Aucune', 'Barbe de 3 jours', 'Bouc', 'Moustache', 'Courte', 'Pleine'];
const CELEB = [['plane', 'L’avion'], ['knees', 'Glissade'], ['cheer', 'Poings au ciel'], ['cross', 'Bras croisés'], ['ear', 'J’entends rien'], ['spin', 'Saut tourné'], ['dance', 'La danse'], ['point', 'Doigts au ciel'], ['poing', 'La rage'], ['coeur', 'Le cœur']];
const DEF_AV = { name: '', num: 10, skin: 3, hair: 2, hc: 0, brow: 1, beard: 1, eye: 0, h: .5, w: .45, jaw: .5, nose: .5, foot: 0, boots: '#f4f4f0', boots2: '#d8341a', ls: 0, gl: 0, hb: 0, wr: 0, cap: 0, tat: 0, tm: 0, cel: 0 };
// f : 1 = femme, 0 = homme, absent = pas encore choisi. Joueuse : le même corps, retouché dans le shader (uC). Trois silhouettes, sobres : épaules, taille, hanches, poitrine sous le maillot, finesse des membres.
const SILS = ['Fine', 'Sportive', 'Solide'], SIL = [[1.15, .5, .8, -.0085], [1, 1.1, 1.1, -.0010], [.55, 1.45, 1.3, .0075]];
// Toute l'équipe et l'adversaire suivent : même graine, donc mêmes visages d'un match à l'autre.
const femme = L => { const s = Math.floor((L.s || .5) * 997), dk = L.skin > 4; return Object.assign({}, L, { f: 1, sil: s % 3, hair: (dk ? [11, 9, 12, 8, 11, 5, 12, 9] : [12, 9, 12, 10, 12, 9, 11, 3])[(s >> 2) % 8], beard: 0, brow: 0, jaw: L.jaw * .6, w: .2 + L.w * .5, h: L.h * .8 }); };

/* ================= Géométries ================= */
let DATA = null; const GEO = {};
const dec = (s, C) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new C(u.buffer); };
async function load(onp) {
  const r = await fetch('js/joueur.json'); if (!r.ok) throw new Error('joueur.json'); DATA = await r.json(); onp && onp();
  for (const k in DATA.mesh) build(k, DATA.mesh[k]);
}
function build(k, m) {
  const g = new THREE.BufferGeometry(), q = dec(m.p, Uint16Array), P = new Float32Array(m.n * 3); for (let i = 0; i < q.length; i++) P[i] = m.lo[i % 3] + q[i] / 65535 * m.s;
  let nr = dec(m.nr, Int8Array), ao = dec(m.ao, Uint8Array), ix = dec(m.i, Uint16Array), si, sw, pos = P, hd = DATA.bones.indexOf('head');
  if (m.si) { si = dec(m.si, Uint8Array); sw = dec(m.sw, Uint8Array); } else { si = new Uint8Array(m.n * 4); sw = new Uint8Array(m.n * 4); for (let i = 0; i < m.n; i++) { si[i * 4] = hd; sw[i * 4] = 255; } }
  if (k.startsWith('head')) { // globes oculaires
    const hi = k.endsWith('hi'), s = new THREE.SphereGeometry(.01147, hi ? 20 : 8, hi ? 14 : 6), sp = s.attributes.position.array, sn = s.attributes.normal.array, c = sp.length / 3, tot = m.n + c * 2;
    const p2 = new Float32Array(tot * 3), n2 = new Int8Array(tot * 3), a2 = new Uint8Array(tot), si2 = new Uint8Array(tot * 4), sw2 = new Uint8Array(tot * 4), i2 = new Uint16Array(ix.length + s.index.count * 2); p2.set(P); n2.set(nr); a2.set(ao); si2.set(si); sw2.set(sw); i2.set(ix);
    for (let e = 0; e < 2; e++) { const o = m.n + e * c; for (let i = 0; i < c; i++) { p2[(o + i) * 3] = sp[i * 3] + (e ? -.0296 : .0296); p2[(o + i) * 3 + 1] = sp[i * 3 + 1] + 1.683; p2[(o + i) * 3 + 2] = sp[i * 3 + 2] + .0615; for (let j = 0; j < 3; j++) n2[(o + i) * 3 + j] = sn[i * 3 + j] * 127; a2[o + i] = 255; si2[(o + i) * 4] = hd; sw2[(o + i) * 4] = 255; } for (let i = 0; i < s.index.count; i++) i2[ix.length + e * s.index.count + i] = s.index.array[i] + o; }
    pos = p2; nr = n2; ao = a2; si = si2; sw = sw2; ix = i2; const uv = new Uint16Array(tot * 2); uv.set(dec(m.uv, Uint16Array)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3, true)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); if (m.lk) g.setAttribute('lk', new THREE.BufferAttribute(dec(m.lk, Uint8Array), 4, true)); if (m.pt) g.setAttribute('part', new THREE.BufferAttribute(dec(m.pt, Uint8Array), 1)); GEO[k] = g;
  if (k.endsWith('_fu')) { GEO[k] = duvet(g, { hair4_fu: .0170, hair20_fu: .0062 }[k] || .006); g.dispose(); }
  if (k.endsWith('_lo')) GEO[k.slice(0, -2) + 'xs'] = far(g, k.startsWith('body') ? .055 : .042);
}
// Duvet vu de près : la coupe est empilée en couches de plus en plus trouées, on voit les cheveux dépasser
function duvet(g, l) {
  const S = 6, n = g.attributes.position.count, q = new THREE.BufferGeometry(), ix = g.index.array, I = new Uint16Array(ix.length * S), H = new Uint8Array(n * S * 2);
  for (const k in g.attributes) { const a = g.attributes[k], A = new a.array.constructor(a.array.length * S); for (let s = 0; s < S; s++) A.set(a.array, a.array.length * s); q.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, a.normalized)); }
  for (let s = 0; s < S; s++) { for (let i = 0; i < n; i++) { H[(s * n + i) * 2] = (s + 1) / S * 255; H[(s * n + i) * 2 + 1] = l / .02 * 255; } for (let i = 0; i < ix.length; i++) I[s * ix.length + i] = ix[i] + s * n; }
  q.setAttribute('sh', new THREE.BufferAttribute(H, 2, true)); q.setIndex(new THREE.BufferAttribute(I, 1)); return q;
}
// Joueurs lointains : mêmes sommets, regroupés par petits cubes ; les triangles écrasés disparaissent.
function far(g, c) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, pt = g.attributes.part && g.attributes.part.array, ix = g.index.array, M = new Map(), rep = new Uint16Array(p.length / 3), out = [];
  for (let i = 0; i < rep.length; i++) { const o = i * 3, k = Math.round(p[o] / c) + ',' + Math.round(p[o + 1] / c) + ',' + Math.round(p[o + 2] / c) + (n[o] > 0 ? 'a' : 'b') + (n[o + 2] > 0 ? 'a' : 'b') + (pt ? pt[i] : ''); if (!M.has(k)) M.set(k, i); rep[i] = M.get(k); }
  for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], d = rep[ix[i + 2]]; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new Uint16Array(out), 1)); return q;
}

/* ================= Matières ================= */
// ligne de cheveux : même formule que hl (sdf.c) et hln (tete.py)
const HLN = 'float hln(vec3 p){float th=atan(p.z,abs(p.x))*57.2958;float Y=th>62.0?mix(1.7445,1.7535,(th-62.0)/28.0):th>38.0?mix(1.722,1.7445,(th-38.0)/24.0):th>10.0?mix(1.672,1.722,smoothstep(6.0,40.0,th)):th>-12.0?mix(1.688,1.672,smoothstep(-12.0,10.0,th)):th>-40.0?mix(1.632,1.688,smoothstep(-40.0,-12.0,th)):mix(1.598,1.632,smoothstep(-90.0,-40.0,th));return p.y-Y;}';
const VS = s => '#ifdef BODY\nattribute float part;varying float vP;\n#endif\n#ifdef TETE\nvarying vec2 vF;\n#endif\n#ifdef CHEVEU\nuniform float uTp;attribute vec4 lk;varying vec4 vL;'+HLN+'\n#endif\n#ifdef DUVET\nattribute vec2 sh;varying vec2 vH;\n#endif\nattribute float ao;varying vec3 vR;varying float vAo;uniform vec4 uS,uC;\n' + s.replace('#include <begin_vertex>', `vec3 transformed=vec3(position);vR=position;vAo=ao;
#ifdef BODY
  vP=part;float sk=smoothstep(.16,.30,position.y)*(1.0-smoothstep(1.43,1.49,position.y));transformed+=normal*uS.x*sk;
  if(uC.x+uC.y>.0){float ax=abs(position.x),y=position.y,arm=smoothstep(-.012,.022,ax-max(.178,.068+(1.418-y)*.839))*step(.86,y),to=1.0-arm,hw=(y-1.13)/.105,hh=(y-.935)/.085,cx=(ax-.074)/.052,cy=(y-1.275)/.062;
   float wa=exp(-hw*hw)*to,hi=exp(-hh*hh)*to,ch=exp(-cx*cx-cy*cy)*smoothstep(.015,.075,position.z)*to;
   transformed.x*=1.0-.15*uC.x*wa+.065*uC.y*hi;transformed.z*=1.0-.08*uC.x*wa+.06*uC.y*hi;transformed.z+=.017*uC.z*ch;transformed+=normal*uC.w*sk;
   transformed.x-=sign(position.x)*.018*max(arm,smoothstep(.07,.165,ax)*smoothstep(1.24,1.38,y))*step(.86,y);}
#else
  float jw=1.0-smoothstep(1.595,1.668,position.y);float nk=smoothstep(1.52,1.57,position.y);transformed.x*=1.0+uS.y*jw*nk;
  float ns=(1.0-smoothstep(.016,.030,abs(position.x)))*smoothstep(.088,.099,position.z)*smoothstep(1.626,1.636,position.y)*(1.0-smoothstep(1.662,1.694,position.y));transformed.x*=1.0+uS.z*ns;transformed.z+=.004*uS.z*ns;
  #ifdef TETE
  if(uC.x>.0){float nq=smoothstep(1.43,1.49,position.y)*(1.0-smoothstep(1.545,1.60,position.y));transformed.x*=1.0-.11*nq;transformed.z=mix(transformed.z,-.012,.10*nq);}
  vF=uv;
  #endif
  #ifdef CHEVEU
  vL=lk;
  #ifdef DUVET
  vH=sh;float dl=sh.x*sh.y*.02*(position.y>1.668?smoothstep(.0,.030,hln(position)):1.0);transformed+=normal*dl;transformed.y-=sh.x*dl*.35;
  #endif
  // coupes courtes : l'épaisseur fond vers la ligne de cheveux au lieu de former un bord de casque
  float ct=1.0-smoothstep(.015,.065,position.z);float eh=hln(position);transformed-=normal*uTp*.013*step(1.668,position.y)*(1.0-smoothstep(.004+.026*ct*step(1.2,uTp),.030+.038*ct*step(1.2,uTp),eh));
  #endif
#endif`);
const COMMON = `varying vec3 vR;varying float vAo;float gR,gH;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float d){float w=fwidth(d)+1e-5;return clamp(.5-d/w,0.0,1.0);}
vec3 bmp(vec3 N,vec3 V,float h){vec3 sx=dFdx(V),sy=dFdy(V);vec3 r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
`;
const LIT = f => f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
  .replace('#include <aomap_fragment>', 'float aoo=mix(.42,1.0,vAo);\n#ifdef TETE\nreflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,(diffuseColor.rgb/max(dot(diffuseColor.rgb,vec3(.3,.6,.1)),.02))*dot(reflectedLight.indirectDiffuse,vec3(.3,.6,.1)),.7);\n#endif\nreflectedLight.indirectDiffuse*=aoo;reflectedLight.indirectSpecular*=aoo*aoo;reflectedLight.directDiffuse*=mix(.72,1.0,vAo);\n#ifdef CHEVEU\nreflectedLight.directSpecular*=gH;reflectedLight.indirectSpecular*=gH;\n#endif')
  .replace('#include <opaque_fragment>', 'float rd=dot(normalize(vViewPosition),normal);\n#ifdef CHEVEU\nrd=abs(rd);\n#endif\nfloat rf=pow(1.0-clamp(rd,0.0,1.0),3.5);outgoingLight+=uRim*rf*.22*(.35+.65*clamp(normal.y+.4,0.0,1.0))*(.25+.75*clamp(dot(diffuseColor.rgb,vec3(.6)),0.0,1.0));\n#include <opaque_fragment>');

const BODY = `varying float vP;uniform sampler2D uTa;uniform float uMo;uniform vec3 cA,cB,cSh,cSk,cSl,cK,cK2,cB1,cB2,cG,uRim;uniform vec4 uO,uO2;uniform sampler2D uPr,uFo;float gC;
float fold(vec3 p){float v=(p.y-.58)/.92;float f=texture2D(uFo,vec2(clamp(.25+p.x*.926,.01,.49),v)).r,b=texture2D(uFo,vec2(clamp(.75-p.x*.926,.51,.99),v)).r;return mix(mix(b,f,smoothstep(-.03,.03,p.z))*2.0,1.0,.9*smoothstep(1.22,1.33,p.y));}
vec3 kitc(vec3 p){float m=0.0,k=uO.x;
 if(k<.5)m=0.0;else if(k<1.5)m=aa(abs(fract(p.x*7.6+.5)-.5)-.25);else if(k<2.5)m=aa(abs(fract(p.y*7.0)-.5)-.25);else if(k<3.5)m=aa(-p.x);else if(k<4.5)m=aa(abs(p.y-1.20-p.x*1.15)-.062);
 else if(k<5.5)m=aa(abs(p.y-1.255-abs(p.x)*.62)-.036);else if(k<6.5)m=aa(abs(fract(p.x*17.0+.5)-.5)-.055);else if(k<7.5)m=smoothstep(1.32,.90,p.y);else if(k<8.5)m=aa(sin(p.x*46.0)*sin(p.y*46.0)*.03);
 else if(k<9.5)m=aa(1.375-p.y+abs(p.x)*.12);else if(k<10.5)m=aa(abs(p.x)-.052);else m=aa(abs(p.y-1.29)-.055);
 return mix(cA,cB,m);}
vec3 bodyc(vec3 p){float ax=abs(p.x);gR=.82;gC=0.0;vec3 skin=cSk*(.93+.10*ns3(p*26.0));
 if(vP<.5||(vP>1.5&&p.y>.75)){if(vP>1.5||(ax>.200&&ax>.075+(1.418-p.y)*.839)){float t=(ax-.170)*.6428-(p.y-1.418)*.766;
  if(vP<.5){gC=1.0;vec3 c=uO.y>.5?cSl:kitc(p);c=mix(c,uO.y>.5?cA:cB,aa(.161-t)*step(.5,uO2.w));if(uO2.x>.5&&p.x>0.0){vec3 br=dot(c,vec3(.3,.6,.1))>.34?vec3(.62,.03,.03):vec3(.95,.90,.74);c=mix(c,br,aa(abs(t-.105)-.027));c=mix(c,vec3(.02,.03,.04),aa(abs(abs(t-.105)-.027)-.0028));}return c;}
  if(t>.545){if(uO.w>.5){gR=.75;return cG;}gR=.55;return skin*vec3(1.03,.97,.95);}
  if(uO2.y>.5&&t>.475&&t<.522){return vec3(.95);}
  if(uO.z>.5){gR=.7;gC=.4;return (uO.y>.5?cSl:cA)*.94;}
  gR=.52;float tt=uO2.z;if(tt>.5&&(tt>1.5||p.x>0.0)&&t<.50){float w=(ax-.170)*.766+(p.y-1.418)*.6428,g=atan(abs(p.z+.004),w)/3.14159;float k=1.0-texture2D(uTa,vec2(g,(t-.165)/.16)).r;vec2 lu=vec2(.5+(p.z+.004)/.105,1.0-(t-.170)/.135);if(uMo>.5&&t<.31){float l=1.0-texture2D(uTa,clamp(lu,0.0,1.0)).g;k=l*step(0.0,w)*smoothstep(.0,.06,lu.x)*smoothstep(1.0,.94,lu.x)*smoothstep(.0,.05,lu.y);}skin=mix(skin,skin*.20+vec3(.010,.014,.022),smoothstep(.30,.72,k)*.82*smoothstep(.50,.47,t));}
  return skin;}
 gC=1.0;vec3 c=kitc(p);float co=aa(length(p.xz+vec2(0.0,.014))-.082)*step(1.44,p.y);vec2 uv=vec2((p.x+.17)/.34,(p.y-1.0)/.45);if(uv.x>0.0&&uv.x<1.0&&uv.y>0.0&&uv.y<1.0){vec4 t=texture2D(uPr,vec2(p.z>0.0?uv.x*.5:1.0-uv.x*.5,uv.y));c=mix(c,t.rgb/max(t.a,.001),t.a);}c=mix(c,uO2.w<.5?cA*.86:cB,co);c=mix(c,c*.55,aa(abs(length(p.xz+vec2(0.0,.014))-.082)-.0012)*step(1.44,p.y));return c;}
 if(vP<1.5){gC=.8;float s=aa(abs(p.z+.004)-.013)*step(.105,ax);return mix(cSh,cK2,s*step(p.y,.84));}
 if(p.y>.4545){gR=.52;return skin*(p.y<.55?vec3(1.0,.96,.94):vec3(1.0));}
 if(p.y>.107){gR=.9;gC=.3;float b=aa(abs(p.y-.405)-.012)+aa(abs(p.y-.372)-.006);vec3 c=mix(cK,cK2,clamp(b,0.0,1.0));return c*(.90+.10*sin(p.y*900.0)*(1.0-smoothstep(.0004,.0016,fwidth(p.y))));}
 gR=.38;if(p.y<.0215){return cB2*.8;}float st=aa(abs(fract((p.z*1.0+p.y*.55)*22.0)-.5)-.17)*step(-.012,p.z)*step(p.z,.062)*step(p.y,.070);vec3 c=mix(cB1,cB2,st);if(p.y>.088)c=cB2;float lc=aa(abs(fract(p.z*62.0)-.5)-.18)*step(.018,p.z)*step(p.z,.092)*aa(abs(ax-.128)-.013)*step(.052,p.y);c=mix(c,vec3(.96),lc);return c;}
`;
const HEAD = `uniform vec3 cSk,cH,cE,uRim;uniform vec4 uF,uC;uniform sampler2D uPe;varying vec2 vF;
${HLN}
vec3 headc(vec3 p){float ax=abs(p.x);vec3 ec=vec3(sign(p.x)*.0296,1.683,.0615);vec3 e=p-ec;float el=length(e);
 if(el<.01162&&p.z>.045){vec3 d=e/el;d.x-=sign(p.x)*.02;float a=length(d.xy);gR=.10;vec3 s=mix(vec3(.80,.77,.73),vec3(.62,.44,.40),smoothstep(.45,.95,a));float n=ns3(vec3(atan(d.y,d.x)*7.0,a*9.0,1.0));vec3 ir=cE*(.65+.75*n)*(1.0+.5*smoothstep(.40,.15,a));ir=mix(ir,cE*.18,smoothstep(.43,.50,a));s=mix(s,ir,1.0-smoothstep(.485,.525,a));s=mix(s,vec3(.008),1.0-smoothstep(.23,.265,a));s*=1.0-.62*smoothstep(.06,.42,d.y);if(length(d.xy-vec2(.15,.17))<.066)s=vec3(1.5);return s;}
 float n=ns3(p*300.0),n2=ns3(p*48.0);vec3 tn=pow(texture2D(uPe,vF).rgb,vec3(2.2))*1.6;tn=mix(vec3(1.0),tn,1.12);float dk=1.0-smoothstep(.05,.30,dot(cSk,vec3(.3,.6,.1)));tn=mix(tn,vec3(dot(tn,vec3(.33))),dk*.45);vec3 c=cSk*max(tn,vec3(.06))*(.96+.05*n2+.03*n);gR=.52-.10*smoothstep(.09,.115,p.z);
 c=mix(c,c*vec3(1.10,.88,.85),.5*exp(-(pow((ax-.040)/.018,2.0)+pow((p.y-1.648)/.017,2.0)))+.45*exp(-(pow(ax/.015,2.0)+pow((p.y-1.646)/.011,2.0)))*step(.085,p.z)+.25*step(.070,ax)*step(1.635,p.y)*(1.0-step(1.715,p.y)));
 float fe=step(.01,uC.x);float lash=(1.0-smoothstep(.0122+.0006*fe,.0137+.0011*fe,el))*step(.055,p.z)*step(1.6845,p.y);c=mix(c,vec3(.02,.014,.012),lash*.85);float ll=(1.0-smoothstep(.0118,.0126,el))*step(.055,p.z)*(1.0-step(1.6845,p.y));c=mix(c,c*.55,ll*.6);
 float lp=length(vec2(p.x/.0262,(p.y-1.6116)/.0098));float lm=(1.0-smoothstep(.72,1.0,lp))*step(.076,p.z);gR=mix(gR,.33,lm);c=mix(c,c*vec3(1.16,.78,.80),lm*.55*fe);
 float bu=clamp((ax-.0135)/.0435,0.0,1.0),by=1.6985+.0062*sin(bu*2.5)-.0050*bu*bu;float bw=(.0026+.0014*uF.y)*(1.0-.62*bu)*smoothstep(-.10,.16,bu+.02);float bn=ns3(vec3(p.x*1500.0+p.y*900.0*sign(p.x),p.y*420.0,p.z*200.0));float br=(1.0-smoothstep(bw*.45,bw*1.35,abs(p.y-by)+(bn-.5)*.0016))*smoothstep(.0115,.0150,ax)*(1.0-smoothstep(.053,.059,ax))*step(.035,p.z);c=mix(c,cH*.7,br*(.60+.36*bn));
 c*=1.0-.34*smoothstep(1.485,1.548,p.y)*(1.0-smoothstep(1.556,1.572,p.y))*smoothstep(-.035,.02,p.z)*(1.0-smoothstep(.045,.060,p.z));
 float hl=hln(p);float fd=uF.x*smoothstep(-.010,.005,hl+(ns3(p*vec3(700.0,260.0,700.0))-.5)*.010)*mix(smoothstep(-.050,.036,hl),1.0,max(uF.w,smoothstep(.030,.062,p.z)));float sc=fd*(.72+.42*ns3(p*620.0));c=mix(c,cH*.9,clamp(sc,0.0,.93));gR=mix(gR,.75,fd);
 float bt=uF.z;if(bt>.5){float jt=(ns3(p*380.0)-.5)*.006;float side=1.0-smoothstep(1.632,1.648,p.y+jt-.62*max(0.0,ax-.034));float low=smoothstep(1.556,1.576,p.y+jt-max(0.0,.070-p.z)*.45);float fr=smoothstep(-.016,.004,p.z+jt);float nol=smoothstep(.98,1.16,lp);float nos=smoothstep(.95,1.2,length(vec2(p.x/.0225,(p.y-1.6470)/.0150)));
  float jaw=side*low*fr*nol*nos;float mo=(1.0-smoothstep(.024,.033,ax))*smoothstep(1.6175,1.6205,p.y+ax*.16)*(1.0-smoothstep(1.6300,1.6350,p.y+jt*.5+ax*.10))*step(.075,p.z)*nol;float go=(1.0-smoothstep(.022,.032,ax+jt))*(1.0-smoothstep(1.598,1.604,p.y))*low*step(.03,p.z);
  float sb=step(.055,ax)*(1.0-smoothstep(1.695,1.71,p.y))*smoothstep(1.625,1.645,p.y)*(1.0-smoothstep(.008,.026,abs(p.z-.008)));float k=bt<1.5?max(jaw,sb*.6)*.40:bt<2.5?max(mo,go)*.84:bt<3.5?mo*.90:max(jaw,sb)*(bt<4.5?.78:.93);c=mix(c,cH*.8,clamp(k*(.62+.55*ns3(p*vec3(900.0,340.0,700.0))),0.0,.95));gR=mix(gR,.78,k);}
 return c;}
`;
const HAIR = `varying vec4 vL;uniform vec3 cH,uRim;uniform vec4 uF;uniform sampler2D uTr;uniform float uBo,uTp;${HLN}
// mèche par mèche : brins fins dans le sens du cheveu, chaque mèche a sa teinte, racine plus sombre
float brins(vec4 l){vec2 c=l.xy*2.0-1.0;float k=l.w*61.0;return .62*ns3(vec3(c*6.5+k,k+l.z*1.1))+.38*ns3(vec3(c*15.0-k,k+l.z*2.3));}
float meche(vec3 p){vec3 q=p-vec3(0.0,1.70,-.01);float a=atan(abs(q.x),q.z)/3.14159;if(uBo<.5)return texture2D(uTr,vec2(a*2.5,(q.y-length(q.xz)*.9)*5.0)).r;vec3 w=pow(abs(normalize(q)),vec3(4.0));w/=w.x+w.y+w.z;q*=9.0;return texture2D(uTr,q.zy).g*w.x+texture2D(uTr,q.xz).g*w.y+texture2D(uTr,q.xy).g*w.z;}`;
const inject = (m, key, def, frag, col, nrm, U) => {
  if (def) m.defines = Object.assign(m.defines || {}, def); m.customProgramCacheKey = () => key; m.userData.u = U;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = VS(s.vertexShader); s.fragmentShader = LIT(s.fragmentShader).replace('#include <common>', '#include <common>\n' + COMMON + frag).replace('#include <color_fragment>', col); if (nrm) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', nrm); };
  return m;
};
const C3 = c => ({ value: new THREE.Color(c) }), V4 = () => ({ value: new THREE.Vector4() });
let gy = null; const GREY = () => gy || (gy = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1), gy.needsUpdate = true, gy);
let nt = null; const NEUTRE = () => nt || (nt = new THREE.DataTexture(new Uint8Array([206, 206, 206, 255]), 1, 1), nt.needsUpdate = true, nt); // peau unie si l'image manque
const RIM = { value: new THREE.Color('#fff2d8') };

/* ================= Blason et flocage ================= */
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const lum = c => { const q = new THREE.Color(c); return q.r * .3 + q.g * .59 + q.b * .11; };
const crestCache = {};
function crestImg(k, done) { const s = k.crest; if (!s) return; let i = crestCache[s]; if (!i) { i = crestCache[s] = new Image(); i.src = s[0] === '<' ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : s; } if (i.complete && i.naturalWidth) done(i); else i.addEventListener('load', () => done(i), { once: true }); }
function print(k, num, name) {
  const c = cvs(512, 256), g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const F = '"Barlow Condensed","Arial Narrow",sans-serif', ol = lum(k.num) > .4 ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.5)';
  const txt = (s, x, y, w) => { if (k.pt) { g.strokeStyle = ol; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(s, x, y, w); } g.fillText(s, x, y, w); };
  g.fillStyle = k.num; g.textAlign = 'center'; g.textBaseline = 'middle'; if (k.sp) { g.font = `700 58px ${F}`; txt(k.sp, 128, 132, 190); } g.font = `700 50px ${F}`; txt(num, 82, 66);
  g.font = `700 ${name && name.length > 9 ? 32 : 38}px ${F}`; if (name) txt(name.toUpperCase(), 384, 40, 176); g.font = `700 158px ${F}`; txt(num, 384, 138);
  crestImg(k, i => { g.drawImage(i, 146, 28, 62, 72); t.needsUpdate = true; }); return t;
}

/* ================= Squelette ================= */
const PAR = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', shL: 'chest', elL: 'shL', haL: 'elL', shR: 'chest', elR: 'shR', haR: 'elR', thL: 'hips', knL: 'thL', anL: 'knL', toL: 'anL', thR: 'hips', knR: 'thR', anR: 'knR', toR: 'anR' };
const qe = new THREE.Euler(), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3(), ZERO = new THREE.Matrix4();
const FIX = { L: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -40 * D)), R: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 40 * D)) }, FIN = { L: FIX.L.clone().invert(), R: FIX.R.clone().invert() };

class Human {
  constructor(parent, tier) {
    const B = DATA.bones, J = DATA.joints; this.b = {}; const bones = B.map((n, i) => { const o = new THREE.Bone(); o.name = n; this.b[n] = o; return o; }); this.rest = J;
    B.forEach((n, i) => { const p = PAR[n]; if (p) { this.b[p].add(bones[i]); const q = J[B.indexOf(p)]; bones[i].position.set(J[i][0] - q[0], J[i][1] - q[1] - (n === 'neck' ? .019 : n === 'head' ? .017 : 0), J[i][2] - q[2]); } });
    this.root = new THREE.Object3D(); this.root.add(this.b.hips); this.skel = new THREE.Skeleton(bones, J.map(j => new THREE.Matrix4().makeTranslation(-j[0], -j[1], -j[2])));
    const uC = this.uC = V4(), uS = this.uS = V4(), U = this.U = { cA: C3('#fff'), cB: C3('#fff'), cSh: C3('#fff'), cSk: C3('#fff'), cSl: C3('#fff'), cK: C3('#fff'), cK2: C3('#fff'), cB1: C3('#fff'), cB2: C3('#fff'), cG: C3('#fff'), uO: V4(), uO2: V4(), uPr: { value: null }, uTa: { value: T.TX && T.TX.tatouages || GREY() }, uMo: { value: 0 }, uFo: { value: T.TX && T.TX.plis || GREY() }, uRim: RIM, uS, uC };
    const H = this.H = { cSk: U.cSk, cH: C3('#222'), cE: C3('#432'), uF: V4(), uPe: { value: T.TX && T.TX.peau || NEUTRE() }, uTr: { value: T.TX && T.TX.cheveux || GREY() }, uBo: { value: 0 }, uTp: { value: 0 }, uRim: RIM, uS, uC };
    const std = () => new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0 });
    this.mB = inject(std(), 'corps', { BODY: 1 }, BODY, 'diffuseColor.rgb=bodyc(vR);if(vP<1.5){float fo=fold(vR);diffuseColor.rgb*=clamp(1.0+(fo-1.0)*1.15,.66,1.40);}', null, U);
    this.mH = inject(std(), 'tete', { TETE: 1 }, HEAD, 'diffuseColor.rgb=headc(vR);', 'normal=bmp(normal,-vViewPosition,ns3(vR*340.0)*.00016*(1.0-smoothstep(.0006,.002,fwidth(vR.y))));', H);
    this.mC = inject(std(), 'cheveux', { CHEVEU: 1 }, HAIR, 'if((uTp>.5||uBo>1.5&&vL.w<.002)&&vR.y>1.6&&hln(vR)<(ns3(vR*vec3(900.0,300.0,900.0))-.35)*.014)discard;gR=.62;gH=1.0;float hs;if(uBo>1.5){float b0=brins(vL);if(vL.w<.002){vec3 q=vR-vec3(0.0,1.70,-.045);float a=atan(q.x,q.z);b0=.6*ns3(vec3(a*22.0,q.y*16.0,3.0))+.4*ns3(vec3(a*52.0,q.y*30.0,9.0));}hs=clamp((b0-.5)*1.5+.5,0.0,1.0);gH=.10+1.7*hs*hs;diffuseColor.rgb=cH*(.34+1.30*hs)*(.86+.30*fract(vL.w*37.0))*mix(.62,1.12,smoothstep(0.0,.45,vL.z))*(.42+.78*vAo);gR=uBo>2.5?.86:.52;if(uBo>2.5)diffuseColor.rgb*=.72+.5*ns3(vR*vec3(620.0,300.0,620.0));hs=.5;}else{hs=meche(vR);hs=clamp((hs-.5)*1.35+.5,0.0,1.0);gH=.25+1.3*hs*hs;diffuseColor.rgb=cH*(.28+1.45*hs)*(.72+.45*vAo);}', 'normal=bmp(normal,-vViewPosition,hs*.0022*(1.0-smoothstep(.0008,.004,fwidth(vR.y))));', H);
    this.mF = inject(std(), 'duvet', { CHEVEU: 1, DUVET: 1 }, 'varying vec2 vH;' + HAIR, 'float e0=mix(1050.0,430.0,smoothstep(.4,.8,vH.y));vec3 q0=vR*e0+1.6*ns3(vR*e0*.21);float n0=h31(floor(q0));if(n0<vH.x*.93+.05)discard;if(uTp>.5&&vR.y>1.668&&hln(vR)<.006)discard;gR=.7;gH=.35;diffuseColor.rgb=cH*(.34+.90*vH.x)*(.55+.80*h31(floor(q0)+7.0))*(.70+.60*ns3(vR*95.0))*(.6+.5*vAo);', null, H);
    this.mN = std();
    const mk = m => { const s = new THREE.SkinnedMesh(GEO.body_lo, m); s.bind(this.skel, ZERO); s.frustumCulled = false; s.castShadow = true; s.matrixAutoUpdate = false; parent.add(s); return s; };
    this.body = mk(this.mB); this.head = mk(this.mH); this.hair = mk(this.mC); this.beard = mk(this.mC); this.band = mk(this.mN); this.fur = mk(this.mF); this.furB = mk(this.mF); this.fur.castShadow = this.furB.castShadow = this.fur.visible = this.furB.visible = false; this.hair.castShadow = true; this.beard.castShadow = this.band.castShadow = false;
    this.pose = null; this.lod = ''; this.scale = 1; this.lean = 0; this.ly = 0;
  }
  dress(k, a, o) { // k : tenue du club, a : apparence, o : { num, name, gk }
    const U = this.U, H = this.H, s = (u, c) => u.value.set(c); this.a = a; s(U.cA, k.shirt); s(U.cB, k.b || k.num); s(U.cSh, k.shorts); s(U.cSl, k.sleeve || k.shirt); s(U.cK, k.socks); s(U.cK2, k.k2 || k.num); s(U.cB1, a.boots); s(U.cB2, a.boots2); s(U.cG, o.gk ? '#f4f1e6' : '#20262a'); U.cSk.value.set(SKINS[a.skin]);
    const L = o.gk || a.ls; U.uO.value.set(k.pt || 0, k.sleeve ? 1 : 0, L ? 1 : 0, o.gk || a.gl ? 1 : 0); U.uMo.value = a.tm || 0; H.uTp.value = a.hair === 2 ? 1.5 : a.hair === 4 ? 1 : 0; H.uBo.value = a.hair === 2 || a.hair === 4 || a.hair === 5 ? 1 : a.hair === 8 || a.hair === 11 ? 3 : 2; U.uO2.value.set(a.cap ? 1 : 0, a.wr ? 1 : 0, L ? 0 : a.tat || 0, k.trim === 0 ? 0 : 1);
    if (U.uPr.value) U.uPr.value.dispose(); U.uPr.value = print(k, String(o.num), o.name);
    s(H.cH, HAIRS[a.hc]); s(H.cE, EYES[a.eye]); const st = a.hair; H.uF.value.set(st === 0 ? 0 : st === 1 ? .84 : st === 2 ? .95 : st === 7 ? .55 : 1, a.f ? a.brow * .7 - .55 : a.brow, a.f ? 0 : a.beard, st === 1 || st === 7 || st > 2 ? 1 : 0);
    { const q = a.f ? SIL[a.sil ?? 1] : null; q ? this.uC.value.set(q[0], q[1], q[2], q[3]) : this.uC.value.set(0, 0, 0, 0); } this.uS.value.set((a.w - .42) * .022, (a.jaw - .5) * .26 - (a.f ? .12 : 0), (a.nose - .5) * .55, 0); this.scale = 1.225 * (a.f ? .905 + a.h * .08 : .955 + a.h * .09) * (o.gk ? 1.035 : 1); this.wide = 1 + (a.w - .45) * .09; this.mN.color.set(a.hbc || k.b || '#ffffff'); this.lod = '';
  }
  // t : finesse du corps ; p : 0 loin, 1 cheveux fins (6 m), 2 avec duvet (4,5 m, sauf qualité « Fluide »)
  setLod(t, p) { p = p || 0; if (this.lod === t && this.lp === p) return; this.lod = t; this.lp = p; const ht = t === 'xs' ? 'xs' : p ? 'hi' : 'lo'; const a = this.a, m = MESH[a.hair]; this.body.geometry = GEO['body_' + t]; this.head.geometry = GEO['head_' + t]; this.hair.visible = !!m; if (m) this.hair.geometry = GEO[`hair${m}_${ht}`]; this.beard.visible = a.beard === 5 && !a.f; this.beard.geometry = GEO['hair20_' + ht]; const fu = p > 1 && GEO[`hair${m}_fu`]; this.fur.visible = !!fu; if (fu) this.fur.geometry = fu; this.furB.visible = p > 1 && a.beard === 5 && !a.f; this.furB.geometry = GEO.hair20_fu; this.band.visible = !!a.hb && ![5, 7, 10].includes(a.hair); this.band.geometry = GEO['hair21_' + t]; }
  show(v) { this.body.visible = this.head.visible = v; if (!v) this.hair.visible = this.beard.visible = this.band.visible = this.fur.visible = this.furB.visible = false; else this.lod = ''; }
  free() { for (const m of [this.body, this.head, this.hair, this.beard, this.band, this.fur, this.furB]) m.parent && m.parent.remove(m); this.mB.dispose(); this.mH.dispose(); this.mC.dispose(); this.mF.dispose(); this.mN.dispose(); this.U.uPr.value && this.U.uPr.value.dispose(); this.skel.dispose(); }

  apply(p, f) {
    const b = this.b, e = (o, x, y, z) => { qe.set(x, y, z); o.quaternion.setFromEuler(qe); };
    this.root.position.set(f.x, f.y || 0, f.z); this.root.rotation.set(0, f.yaw, 0); const s = this.scale; this.root.scale.set(s * this.wide, s, s * this.wide);
    b.hips.position.set(0, .95 + p[0], 0); qe.set(p[1] + p[26], p[3], p[2], 'YXZ'); b.hips.quaternion.setFromEuler(qe); qe.order = 'XYZ';
    e(b.spine, p[5] * .5, p[6] * .45, p[7] * .5); e(b.chest, p[5] * .5, p[6] * .55, p[7] * .5); e(b.neck, p[8] * .4, p[9] * .45, 0); e(b.head, p[8] * .6, p[9] * .55, 0);
    for (let i = 0; i < 2; i++) {
      const S = i ? 'R' : 'L', o = 10 + i * 4, l = 18 + i * 4; e(b['sh' + S], p[o], p[o + 2], p[o + 1]); b['sh' + S].quaternion.multiply(FIX[S]);
      e(b['el' + S], p[o + 3], 0, 0); q1.copy(FIN[S]).multiply(b['el' + S].quaternion).multiply(FIX[S]); b['el' + S].quaternion.copy(q1);
      e(b['th' + S], p[l], 0, p[l + 1]); { const y = (p[28 + i] || 0) * .5; e(b['kn' + S], p[l + 2], y, 0); e(b['an' + S], p[l + 3], y, 0); } e(b['to' + S], clamp(-p[l + 3] * .7, -.5, .1), 0, 0);
    }
    this.root.updateMatrixWorld(true);
    // appui au sol : le pied le plus bas touche, le reste du corps ne passe jamais dessous
    let lo = 9, all = 9; for (const S of ['L', 'R']) { lo = Math.min(lo, v1.set(0, -.082, -.052).applyMatrix4(b['an' + S].matrixWorld).y, v1.set(0, -.025, .062).applyMatrix4(b['to' + S].matrixWorld).y); all = Math.min(all, b['ha' + S].matrixWorld.elements[13] - .06, b['kn' + S].matrixWorld.elements[13] - .07, b['el' + S].matrixWorld.elements[13] - .06, b['sh' + S].matrixWorld.elements[13] - .1); }
    all = Math.min(all, lo, b.hips.matrixWorld.elements[13] - .15, b.head.matrixWorld.elements[13] - .12); const fy = f.y || 0; let dy = -(lo - fy) * p[27]; if (all + dy < fy) dy = fy - all; dy += p[4] * s; if (dy) for (const k in b) b[k].matrixWorld.elements[13] += dy;
  }
}

/* ================= Animations ================= */
const NP = 30, Z28 = () => new Array(NP).fill(0);
// Poses de travail recyclées : rien n'est créé pendant le jeu (une vingtaine par joueur au plus, le tour en compte 160)
const POOL = Array.from({ length: 160 }, Z28); let pi = 0; const neuf = () => POOL[pi = (pi + 1) % 160], zero = () => neuf().fill(0), copie = a => { const r = neuf(); for (let i = 0; i < NP; i++) r[i] = a[i]; return r; };
// Clé d'animation → tableau complet
const IX = { hy: 0, rx: 1, rz: 2, py: 3, up: 4, sx: 5, sy: 6, sz: 7, nx: 8, ny: 9, lax: 10, laz: 11, lay: 12, le: 13, rax: 14, raz: 15, ray: 16, re: 17, lhx: 18, lhz: 19, lk: 20, lf: 21, rhx: 22, rhz: 23, rk: 24, rf: 25, px: 26, g: 27, ly: 28, ry: 29 }; // ly, ry : pied tourné vers l'extérieur ou l'intérieur
const K = o => { const a = Z28(); a[27] = 1; a[11] = .12; a[15] = -.12; a[13] = a[17] = -.25; for (const k in o) a[IX[k]] = o[k]; return a; };
const clip = (keys, loop) => { const k = keys.map(([t, o]) => [t, K(o)]), end = k[k.length - 1][0]; return t => { if (loop) t = loop[0] + ((t - loop[0]) % (loop[1] - loop[0]) + (loop[1] - loop[0])) % (loop[1] - loop[0]) * (t > loop[0] ? 1 : 0) + (t <= loop[0] ? t - loop[0] : 0); t = clamp(t, k[0][0], end); let i = 0; while (i < k.length - 2 && k[i + 1][0] <= t) i++; const a = k[i], b = k[Math.min(k.length - 1, i + 1)], h = b[0] - a[0] || 1, u = clamp((t - a[0]) / h, 0, 1), s = u * u * (3 - 2 * u), r = neuf(); for (let j = 0; j < NP; j++) r[j] = lerp(a[1][j], b[1][j], s); return r; }; };
const mirror = a => { const r = copie(a); for (let j = 0; j < 4; j++) { const s = j === 1 || j === 2 ? -1 : 1; r[10 + j] = a[14 + j] * s; r[14 + j] = a[10 + j] * s; } for (let j = 0; j < 4; j++) { const s = j === 1 ? -1 : 1; r[18 + j] = a[22 + j] * s; r[22 + j] = a[18 + j] * s; } for (const j of [2, 3, 6, 7, 9]) r[j] = -a[j]; r[28] = -a[29]; r[29] = -a[28]; return r; };
// Raccord entre deux gestes : au changement, on garde l'écart avec la pose affichée juste avant et il fond en un instant. Aucun membre ne saute, même quand un geste en coupe un autre.
function raccord(h, Q, f, dt) {
  const c = f.anim + (f.ax === undefined || !/^(kick|pass|ctrl)$/.test(f.anim) ? '' : f.ax * 2 + (f.ay ? 1 : 0)), V = h.av || (h.av = Z28()), E = h.ec || (h.ec = Z28()), y = f.y || 0;
  if (h.cle && (h.cle !== c || f.at < h.at0 - .04)) { for (let j = 0; j < NP; j++) E[j] = V[j] - Q[j]; h.ey = h.fy - y; h.et = 0; h.ed = f.at < 0 && f.at > -.3 ? clamp(-f.at * .95, .06, .16) : /^(up|cheer|sad|hold)$/.test(c) ? .32 : /^(dive|jump|catch|slide)$/.test(c) ? .09 : .15; } else if (!h.cle) h.ed = 0;
  if (h.et < h.ed) { const e = 1 - doux(h.et, 0, h.ed); for (let j = 0; j < NP; j++) Q[j] += E[j] * e; if (Q[4] < 0) Q[4] = 0; Q[21] = clamp(Q[21], -.7, 1); Q[25] = clamp(Q[25], -.7, 1); f.y = Math.max(0, y + h.ey * e); h.et += dt; }
  h.cle = c; h.at0 = f.at; h.fy = f.y || 0; for (let j = 0; j < NP; j++) V[j] = Q[j];
}
/* Buste et bras de chaque frappe, pour un droitier (inversé pour le pied gauche). Les jambes sont posées par `frappe` : pied d'appui planté à côté du ballon,
   pied de frappe amené sur le ballon à l'instant 0. Le bras opposé part en arrière pendant l'armé, puis revient fermer le geste. */
const BF = (t0, r, x, z, o) => { const q = o || {}; return clip([[t0, { py: -.10, sx: .10, nx: .22, lax: .1, laz: .45, le: -.6, rax: -.1, raz: -.35, re: -.8 }], [-.11, { py: -.50 * r, px: .14 * r, sx: .02 + x * .4, sy: .52 * r, sz: -.10 * r, nx: .34, ny: 0, lax: .45 * r, laz: .7 + .62 * r, le: -.25, rax: -.45 * r, raz: -.42 - .1 * r, re: -.65 }],
  [0, { py: -.02, px: -.04, sx: x, sy: .12 * r, sz: z, nx: .40, lax: -.25, laz: .55 + .55 * r, le: -.30, rax: .25 * r, raz: -.42 - .25 * r, re: -.45 }], [.09, { py: .42 * r, px: -.14 * r, sx: x * .85, sy: -.40 * r, sz: z * .9, nx: .30, lax: -.70 * r, laz: .45 + .40 * r, le: -.45, rax: .62 * r, raz: -.45 - .1 * r, re: -.4, up: q.up ? .02 : 0 }],
  [.20, { py: .55 * r, px: -.18 * r, sx: x * .6, sy: -.48 * r, sz: z * .6, nx: .12, lax: -.55 * r, laz: .40 + .25 * r, le: -.65, rax: .55 * r, raz: -.42, re: -.5, up: q.up || 0 }], [.36, { py: .2 * r, sx: .14, sy: -.15 * r, nx: .1, lax: -.1, laz: .42, le: -.8, rax: .1, raz: -.40, re: -.8, up: q.up ? .01 : 0 }], [.54, { sx: .08, nx: .1 }]]); };
const CL = {
  // il va frapper : appuis fléchis, bras écartés, les deux pieds au sol
  wind: K({ sx: .20, nx: .34, sy: .10, lax: .22, laz: .62, le: -.45, rax: .02, raz: -.52, re: -.70, lhx: -.40, lhz: .05, lk: .62, lf: -.22, rhx: -.14, rhz: -.08, rk: .50, rf: .02 }),
  f0: BF(-.18, .42, .18, -.06), f1: BF(-.26, 1, .26, -.20, { up: .07 }), f2: BF(-.24, .78, .16, -.15), f3: BF(-.24, .85, .10, -.24), f4: BF(-.24, .72, .22, .02), f5: BF(-.24, .75, -.12, -.20), f9: BF(-.26, .9, .28, -.12),
  // reprise de volée : tout le corps se couche du côté opposé pour monter la jambe
  f6: clip([[-.18, { py: -.2, sx: .05, laz: .6, raz: -.5, nx: .1 }], [-.08, { rz: .12, py: -.55, sx: 0, sy: .5, sz: .16, nx: .15, lax: .3, laz: 1.3, le: -.3, rax: -.4, raz: -.8, re: -.6 }], [0, { rz: .24, py: .05, sx: .05, sy: .1, sz: .26, nx: .2, lax: -.3, laz: 1.45, le: -.3, rax: .3, raz: -1.0, re: -.4 }], [.12, { rz: .24, py: .7, sx: .05, sy: -.4, sz: .22, lax: -.8, laz: 1.1, le: -.5, rax: .5, raz: -.8, re: -.5 }], [.34, { rz: .05, py: .35, sx: .1, laz: .6, raz: -.6, le: -.8, re: -.8 }], [.55, { sx: .08 }]]),
  // talonnade : le buste reste droit, coup d'œil par-dessus l'épaule
  f8: clip([[-.18, { sx: .10, laz: .4, raz: -.4 }], [-.05, { sx: .20, sy: -.15, ny: -.4, nx: .2, lax: -.2, laz: .7, le: -.6, rax: .2, raz: -.6, re: -.6 }], [.06, { sx: .16, sy: -.25, ny: -.7, nx: .1, lax: -.3, laz: .75, le: -.6, rax: .35, raz: -.6, re: -.6 }], [.30, { sx: .08, ny: -.5, laz: .4, raz: -.4 }], [.5, {}]]),
  // tête : il s'arme en arrière, puis fouette du front
  tete: clip([[-.26, { sx: .22, lhx: -.55, rhx: -.5, lk: 1.0, rk: .95, lf: -.4, rf: -.4, lax: .5, rax: .5, le: -.6, re: -.6 }], [-.12, { up: .5, sx: -.26, px: .12, nx: -.35, lax: -.8, rax: -.8, laz: .75, raz: -.75, le: -1.2, re: -1.2, lhx: .22, rhx: .30, lk: .75, rk: .95, lf: .5, rf: .5 }], [0, { up: 1, sx: .22, px: -.12, nx: .10, lax: .35, rax: .35, laz: .6, raz: -.6, le: -1.3, re: -1.3, lhx: -.25, rhx: -.15, lk: .5, rk: .55, lf: .5, rf: .5 }], [.09, { up: .9, sx: .42, px: -.14, nx: .32, lax: .55, rax: .55, laz: .5, raz: -.5, le: -1.1, re: -1.1, lhx: -.38, rhx: -.30, lk: .4, rk: .45, lf: .4, rf: .4 }], [.28, { up: 0, sx: .28, laz: .5, raz: -.5, lhx: -.5, rhx: -.45, lk: .85, rk: .8, lf: -.3, rf: -.3 }], [.55, { sx: .1, lhx: -.12, lk: .22, rhx: -.06, rk: .18 }]]),
  // retourné : il se couche dans l'air, la jambe droite passe au-dessus de lui, puis il retombe sur le dos et se relève
  ret: clip([[-.34, { sx: .15, lhx: -.7, rhx: -.6, lk: 1.2, rk: 1.1, lf: -.4, rf: -.4, lax: .5, rax: .5 }], [-.16, { rx: -.75, hy: .16, sx: -.05, nx: .2, lax: -.6, laz: 1.0, rax: -.6, raz: -1.0, lhx: -1.35, lk: .9, rhx: -.25, rk: .9, rf: .4, g: 0 }], [0, { rx: -1.42, hy: .28, sx: .15, nx: .3, lax: .2, laz: 1.2, rax: .2, raz: -1.2, lhx: -.75, lk: .8, rhx: -1.95, rk: .12, rf: .5, g: 0 }], [.12, { rx: -1.62, hy: .10, sx: .25, nx: .4, lax: .7, laz: 1.0, rax: .7, raz: -1.0, lhx: -1.2, lk: .9, rhx: -2.1, rk: .3, rf: .4, g: 0 }], [.34, { rx: -1.42, hy: -.74, sx: .3, nx: .5, lax: .9, laz: .9, rax: .9, raz: -.9, lhx: -1.1, lk: 1.4, rhx: -.9, rk: 1.0, g: 0 }], [.9, { rx: -1.35, hy: -.76, sx: .35, nx: .5, lax: .8, laz: .8, rax: .8, raz: -.8, lhx: -1.0, lk: 1.5, rhx: -.8, rk: 1.3, g: 0 }], [1.35, { rx: -.45, hy: -.55, sx: .5, lhx: -1.3, lk: 2.0, rhx: -.9, rk: 1.9, lax: .5, rax: .5, laz: .5, raz: -.5, g: .4 }], [1.75, { sx: .15, lhx: -.2, lk: .35, rhx: -.1, rk: .3 }]]),
  // contrôles : intérieur du pied, cuisse, poitrine
  ctrl: clip([[-.20, { sx: .10, nx: .25, laz: .4, raz: -.4 }], [0, { py: .10, sx: .18, sz: -.06, nx: .38, lax: -.1, laz: .75, le: -.45, rax: .15, raz: -.65, re: -.5, lhx: -.22, lk: .42, lf: -.18, rhx: -.55, rhz: -.16, rk: .65, rf: -.2 }], [.14, { py: .05, sx: .20, nx: .42, lax: 0, laz: .6, le: -.5, rax: .05, raz: -.55, re: -.5, lhx: -.26, lk: .48, lf: -.2, rhx: -.30, rhz: -.12, rk: .55, rf: -.1 }], [.34, { sx: .1, nx: .2, lhx: -.12, lk: .22, rhx: -.12, rk: .22 }]]),
  cuisse: clip([[-.20, { laz: .5, raz: -.5, nx: .1 }], [0, { px: -.05, sx: -.08, sz: -.08, nx: .35, lax: .05, laz: 1.0, le: -.5, rax: .1, raz: -1.0, re: -.5, lhx: -.10, lk: .22, lf: -.1, rhx: -1.35, rhz: -.08, rk: 1.45, rf: .3 }], [.16, { sx: .02, nx: .42, laz: .8, raz: -.8, le: -.5, re: -.5, lhx: -.14, lk: .26, lf: -.1, rhx: -.85, rk: 1.05, rf: .2 }], [.42, { sx: .12, nx: .3, lhx: -.16, lk: .28, rhx: -.12, rk: .24 }]]),
  poitrine: clip([[-.20, { laz: .5, raz: -.5, nx: -.1 }], [0, { px: .16, sx: -.42, nx: .30, lax: .25, laz: 1.15, le: -.7, rax: .25, raz: -1.15, re: -.7, lhx: -.42, lk: .62, lf: -.1, rhx: .05, rk: .45, rf: .1 }], [.16, { px: .05, sx: -.12, nx: .45, lax: .1, laz: .9, le: -.7, rax: .1, raz: -.9, re: -.7, lhx: -.35, lk: .6, lf: -.2, rhx: -.1, rk: .5 }], [.42, { sx: .16, nx: .3, lhx: -.16, lk: .3, rhx: -.12, rk: .26 }]]),
  // touche : ballon à deux mains au-dessus de la tête, dos cambré, puis tout le corps le jette
  lance: K({ sx: -.04, nx: -.05, lax: -2.72, laz: .06, rax: -2.72, raz: -.06, le: -.62, re: -.62 }),
  // il prend le trophée sur sa colonne, le serre contre lui, plie les jambes, puis le lève à bout de bras (sacre.js) ; ensuite il le brandit sans s'arrêter
  sacre: clip([[0, { sx: .02, nx: .10, lax: -.55, le: -.55, rax: -.55, re: -.55, lk: .08, rk: .06 }], [.42, { sx: .24, nx: .22, lax: -1.14, le: -.22, rax: -1.14, re: -.22, lk: .16, rk: .12, lhx: -.10, rhx: -.06 }], [.85, { sx: -.05, nx: .40, lax: -.34, le: -.98, rax: -.34, re: -.98, lk: .08, rk: .06 }], [1.15, { sx: -.05, nx: .12, ny: .26, lax: -.32, le: -1.02, rax: -.32, re: -1.02, lk: .08, rk: .06 }], [1.55, { sx: .30, nx: .16, lax: -.26, le: -.90, rax: -.26, re: -.90, lhx: -.62, rhx: -.56, lk: 1.10, rk: 1.02, lf: -.46, rf: -.46, lhz: .12, rhz: -.12 }], [1.95, { up: .16, sx: -.20, nx: -.42, lax: -2.86, le: -.12, rax: -2.86, re: -.12, lhx: .06, rhx: -.04, lk: .10, rk: .16, lf: .42, rf: .42, lhz: .12, rhz: -.12 }], [2.25, { sx: -.12, nx: -.34, lax: -2.80, le: -.20, rax: -2.80, re: -.20, lhx: -.10, rhx: -.06, lk: .22, rk: .16, lf: -.08, rf: -.08, lhz: .13, rhz: -.13 }], [2.6, { sx: -.14, sz: .05, nx: -.30, lax: -2.78, le: -.26, rax: -2.78, re: -.26, lhx: -.05, rhx: -.03, lk: .10, rk: .08, lhz: .13, rhz: -.13 }], [2.95, { up: .10, sx: -.16, sz: 0, nx: -.36, lax: -2.88, le: -.08, rax: -2.88, re: -.08, lhx: .02, rhx: 0, lk: .10, rk: .12, lf: .30, rf: .30, lhz: .14, rhz: -.14 }], [3.3, { sx: -.12, sz: -.05, nx: -.28, ny: -.2, lax: -2.74, le: -.32, rax: -2.74, re: -.32, lhx: -.14, rhx: -.14, lk: .28, rk: .28, lf: -.12, rf: -.12, lhz: .13, rhz: -.13 }], [3.65, { up: .08, sx: -.16, sz: 0, nx: -.34, ny: .15, lax: -2.88, le: -.08, rax: -2.88, re: -.08, lhx: .02, rhx: 0, lk: .10, rk: .12, lf: .26, rf: .26, lhz: .14, rhz: -.14 }], [4.0, { sx: -.14, sz: .05, nx: -.30, lax: -2.78, le: -.26, rax: -2.78, re: -.26, lhx: -.05, rhx: -.03, lk: .10, rk: .08, lhz: .13, rhz: -.13 }]], [2.6, 4.0]),
  jet: clip([[-.55, { sx: -.04, nx: -.05, lax: -2.72, laz: .06, rax: -2.72, raz: -.06, le: -.62, re: -.62 }], [-.24, { py: -.04, sx: -.30, nx: .10, lax: -3.0, laz: .04, rax: -3.0, raz: -.04, le: -1.25, re: -1.25 }], [0, { py: .02, sx: .20, nx: -.10, lax: -2.35, laz: .08, rax: -2.35, raz: -.08, le: -.18, re: -.18 }], [.16, { sx: .42, nx: -.20, lax: -1.35, laz: .16, rax: -1.35, raz: -.16, le: -.12, re: -.12 }], [.55, { sx: .06, lax: 0, laz: .16, rax: 0, raz: -.16, le: -.3, re: -.3 }]]),
  // il enroule son défenseur : semelle sur le ballon, bras écartés, épaules qui lancent le tour
  tour: clip([[-.20, { sx: .10, laz: .5, raz: -.5 }], [0, { py: .20, sx: .26, sy: .30, sz: -.08, nx: .35, lax: -.35, laz: 1.0, le: -.5, rax: .30, raz: -.9, re: -.6 }], [.22, { py: .05, sx: .30, sy: .45, sz: -.14, nx: .2, lax: -.6, laz: 1.15, le: -.45, rax: .5, raz: -1.0, re: -.6 }], [.44, { sx: .26, sy: .1, nx: .1, lax: -.2, laz: .8, le: -.8, rax: .2, raz: -.7, re: -.9 }], [.62, { sx: .16 }]]),
  // dos au défenseur : bassin bas, bras écartés, il sent l'adversaire et garde le ballon loin de lui
  ecran: t => K({ hy: -.05, sx: .26, sy: Math.sin(t * 2.1) * .10, sz: .07 + Math.sin(t * 1.3) * .03, nx: .12, ny: Math.sin(t * 1.7) * .45, lax: .34, laz: .95, le: -.75, rax: .20, raz: -.80, re: -.85 }),
  // debout, il pique le ballon du bout du pied ; bousculé, il perd l'équilibre mais ne tombe pas
  pique: clip([[0, { sx: .20, laz: .5, raz: -.5 }], [.10, { py: .25, sx: .30, sz: -.08, nx: .4, lax: -.35, laz: .8, le: -.4, rax: .35, raz: -.7, re: -.5 }], [.30, { sx: .22, nx: .3, laz: .6, raz: -.6 }], [.55, { sx: .12 }]]),
  heurt: clip([[0, { sx: .1 }], [.12, { rz: .10, sx: .45, sy: .30, sz: .18, nx: .1, lax: -.8, laz: 1.0, le: -.5, rax: .4, raz: -1.1, re: -.4 }], [.34, { rz: -.06, sx: .38, sy: -.2, sz: -.12, nx: .2, lax: .3, laz: .9, le: -.6, rax: -.7, raz: -.7, re: -.6 }], [.75, { sx: .14, nx: .2 }]]),
  // crochet : bassin bas, les épaules plongent du faux côté, puis tout le corps repart de l'autre en poussant sur la jambe d'appui
  crochet: clip([[-.20, { sx: .22, laz: .5, raz: -.5, le: -.8, re: -.8 }], [-.07, { hy: -.05, rz: -.13, sx: .34, sy: -.34, sz: -.24, nx: .10, ny: -.25, lax: -.55, laz: 1.05, le: -.45, rax: .45, raz: -.75, re: -.7 }], [.08, { hy: -.08, rz: .12, sx: .40, sy: .30, sz: .16, nx: .22, ny: .30, lax: .40, laz: .95, le: -.6, rax: -.65, raz: -1.1, re: -.4 }], [.24, { hy: -.03, rz: .06, sx: .36, sy: .12, sz: .06, nx: .10, lax: .5, laz: .55, le: -1.1, rax: -.7, raz: -.6, re: -1.0 }], [.42, { sx: .24 }]]),
  // feinte de frappe : il arme comme pour tirer, bras écartés, puis retient son pied et baisse les épaules
  leurre: clip([[-.05, { sx: .10, laz: .5, raz: -.5 }], [.14, { py: -.35, sx: .02, sy: .30, sz: .10, nx: .15, lax: -.75, laz: 1.25, le: -.3, rax: .55, raz: -.8, re: -.6, rhx: .62, rk: 1.25, rf: .4, lhx: -.22, lk: .35 }], [.24, { py: -.10, hy: -.04, sx: .22, sy: .05, nx: .30, lax: -.35, laz: 1.05, le: -.5, rax: .25, raz: -.8, re: -.7, rhx: .10, rk: .80, rf: .2, lhx: -.30, lk: .52 }], [.44, { sx: .20, nx: .2, laz: .5, raz: -.5 }]]),
  slide: clip([[0, { sx: .3, lhx: -.5, lk: .9, rhx: -.3, rk: .7, lax: .4, rax: -.4 }], [.16, { rx: -1.15, hy: -.62, sx: .6, sy: -.2, nx: .5, lax: .75, laz: .6, le: -.2, rax: -.5, raz: -.9, re: -.5, lhx: -.55, lk: 1.0, lhz: .15, rhx: -.20, rk: .05, rf: .5, g: 0 }], [1.3, { rx: -1.15, hy: -.66, sx: .62, sy: -.2, nx: .5, lax: .8, laz: .6, le: -.2, rax: -.4, raz: -.9, re: -.6, lhx: -.55, lk: 1.05, lhz: .2, rhx: -.18, rk: .10, rf: .5, g: 0 }], [1.9, { sx: .5, lhx: -1.2, lk: 1.9, rhx: -.6, rk: 1.2, lax: -.5, rax: -.5, le: -.6, re: -.6 }], [2.4, { sx: .1 }]]),
  fall: clip([[0, { sx: .2, lhx: -.2, lk: .5, rhx: .2, rk: .7 }], [.22, { rx: .8, hy: -.35, sx: .1, nx: -.4, lax: -1.7, laz: .4, le: -.6, rax: -1.8, raz: -.4, re: -.6, lhx: -.3, lk: .7, rhx: .3, rk: .9, g: 0 }], [.46, { rx: 1.45, hy: -.82, sx: .06, nx: -.35, lax: -2.5, laz: .6, le: -.7, rax: -2.4, raz: -.6, re: -.8, lhx: 0, lk: .5, rhx: .1, rk: .9, g: 0 }], [1.6, { rx: 1.45, hy: -.82, sx: -.1, nx: -.5, ny: .4, lax: -2.3, laz: .7, le: -1.2, rax: -2.3, raz: -.7, re: -1.2, lk: .3, rk: .6, g: 0 }]]),
  jump: clip([[0, { hy: 0, sx: .25, lhx: -.75, lk: 1.25, rhx: -.75, rk: 1.25, lf: -.4, rf: -.4, lax: .7, rax: .7, le: -.6, re: -.6 }], [.12, { up: .10, sx: .0, lax: -.7, rax: -.7, le: -1.1, re: -1.1, laz: .5, raz: -.5, lhx: .05, rhx: .05, lk: .1, rk: .1, lf: .6, rf: .6, nx: -.1 }], [.32, { up: .42, sx: -.08, nx: .1, lax: -.9, rax: -.9, le: -1.2, re: -1.2, laz: .55, raz: -.55, lhx: -.1, rhx: .2, lk: .6, rk: .9, lf: .5, rf: .5 }], [.56, { up: .04, lax: -.4, rax: -.4, le: -.7, re: -.7, lhx: -.3, rhx: -.3, lk: .5, rk: .5 }], [.72, { sx: .12, lhx: -.35, rhx: -.35, lk: .7, rk: .7, lf: -.3, rf: -.3 }]]),
  gkjump: clip([[0, { sx: .2, lhx: -.8, lk: 1.3, rhx: -.8, rk: 1.3, lf: -.45, rf: -.45, lax: -1.2, rax: -1.2, le: -.6, re: -.6 }], [.14, { up: .14, lax: -2.7, rax: -2.7, laz: .10, raz: -.10, le: -.12, re: -.12, lhx: .05, rhx: -.2, lk: .1, rk: .5, lf: .6, rf: .6, nx: -.45 }], [.34, { up: .46, sx: -.10, nx: -.4, lax: -2.95, rax: -2.95, laz: .08, raz: -.08, le: -.08, re: -.08, lhx: .1, rhx: -.55, lk: .3, rk: 1.1, lf: .5, rf: .5 }], [.60, { up: .03, lax: -2.4, rax: -2.4, le: -.4, re: -.4, lhx: -.3, rhx: -.3, lk: .5, rk: .5 }], [.8, { sx: .15, lax: -1, rax: -1, le: -.9, re: -.9, lhx: -.4, rhx: -.4, lk: .8, rk: .8, lf: -.4, rf: -.4 }]]),
  catch: clip([[0, { sx: .3, lhx: -.6, lk: 1.0, rhx: -.6, rk: 1.0, lf: -.35, rf: -.35, lax: -.7, rax: -.7, le: -.6, re: -.6 }], [.14, { sx: .75, nx: -.2, lhx: -1.0, lk: 1.5, rhx: -.75, rk: 1.45, lhz: .12, rhz: -.12, lf: -.5, rf: -.5, lax: -1.25, rax: -1.25, laz: -.06, raz: .06, le: -.55, re: -.55 }], [.7, { sx: .5, lhx: -.75, lk: 1.2, rhx: -.75, rk: 1.2, lf: -.45, rf: -.45, lax: -.95, rax: -.95, laz: -.25, raz: .25, le: -1.45, re: -1.45 }]]),
  // plongeon vers la gauche du gardien ; inversé pour l'autre côté
  diveH: clip([[0, { sx: .3, lhx: -.9, lk: 1.35, rhx: -.7, rk: 1.2, lf: -.45, rf: -.4, lax: -.9, rax: -.9, le: -.8, re: -.8 }], [.13, { rz: -.55, py: .15, sx: .1, lax: -2.2, rax: -2.3, laz: .5, raz: .15, le: -.3, re: -.3, lhx: -.3, lk: .55, rhx: -.1, rhz: -.35, rk: .35, lf: .3, rf: .5, g: .8 }], [.30, { rz: -1.32, up: .10, py: .25, sx: -.12, sz: -.12, nx: -.15, ny: .3, lax: -2.85, rax: -2.95, laz: .35, raz: .30, le: -.06, re: -.08, lhx: .15, lk: .25, lhz: .05, rhx: -.55, rhz: -.35, rk: 1.0, lf: .5, rf: .5, g: 0 }], [.48, { rz: -1.52, hy: -.50, py: .25, sx: -.05, sz: -.1, nx: -.15, lax: -2.85, rax: -2.8, laz: .12, raz: .2, le: -.1, re: -.15, lhx: .1, lk: .3, rhx: -.7, rhz: -.2, rk: 1.2, g: 0 }], [.70, { rz: -1.55, hy: -.735, py: .2, sx: .15, lax: -2.5, rax: -2.3, laz: -.06, raz: .1, le: -.5, re: -.6, lhx: -.2, lk: .55, rhx: -.9, rk: 1.4, g: 0 }], [1.6, { rz: -1.55, hy: -.735, py: .1, sx: .35, nx: .2, lax: -1.9, rax: -1.7, laz: -.08, le: -1.1, re: -1.1, lhx: -.5, lk: .9, rhx: -.9, rk: 1.5, g: 0 }]]),
  diveL: clip([[0, { sx: .35, lhx: -1.0, lk: 1.5, rhx: -.8, rk: 1.35, lf: -.5, rf: -.45, lax: -.9, rax: -.9, le: -.6, re: -.6 }], [.12, { rz: -.80, hy: -.30, sx: .25, py: .2, lax: -1.9, rax: -2.0, laz: .6, raz: .2, le: -.25, re: -.3, lhx: -.75, lk: 1.4, rhx: -.1, rhz: -.45, rk: .3, rf: .5, g: .5 }], [.27, { rz: -1.50, hy: -.63, py: .2, sx: .02, nx: -.1, lax: -2.7, rax: -2.6, laz: .08, raz: .3, le: -.05, re: -.1, lhx: -.25, lk: .8, rhx: .1, rhz: -.3, rk: .25, rf: .5, g: 0 }], [.55, { rz: -1.55, hy: -.735, py: .15, sx: .05, lax: -2.6, rax: -2.45, laz: -.06, raz: .15, le: -.2, re: -.3, lhx: -.3, lk: .8, rhx: -.15, rk: .45, g: 0 }], [1.5, { rz: -1.55, hy: -.735, py: .1, sx: .3, nx: .2, lax: -1.9, rax: -1.7, laz: -.08, le: -1.0, re: -1.0, lhx: -.5, lk: 1.0, rhx: -.6, rk: 1.1, g: 0 }]]),
  // il se relève (plongeon vers sa gauche) : sur le coude, sur un genou, puis debout, le ballon serré contre lui
  up: clip([[0, { rz: -1.52, hy: -.735, py: .1, sx: .35, nx: .2, lax: -1.5, rax: -1.4, laz: -.08, raz: -.05, le: -1.3, re: -1.4, lhx: -.6, lk: 1.1, rhx: -.9, rk: 1.5, g: 0 }], [.22, { rz: -.85, hy: -.58, sx: .5, nx: .1, lax: -1.0, rax: -1.1, laz: -.1, raz: .15, le: -1.5, re: -1.6, lhx: -1.0, lk: 1.75, rhx: -1.1, rk: 1.6, g: .3 }], [.42, { rz: -.25, hy: -.34, sx: .5, nx: -.1, lax: -.8, rax: -.8, laz: -.2, raz: .2, le: -1.7, re: -1.7, lhx: -1.25, lk: 1.5, lf: -.3, rhx: -.2, rk: 1.35, rf: .5 }], [.66, { sx: .22, nx: -.15, lax: -.12, rax: -.12, laz: -.16, raz: .16, le: -1.50, re: -1.50, lhx: -.45, lk: .6, lf: -.2, rhx: -.25, rk: .5, rf: -.2 }]]),
  hold: K({ sx: .12, nx: -.12, ny: .1, lax: -.12, rax: -.12, laz: -.16, raz: .16, le: -1.50, re: -1.50, lhx: -.22, lk: .34, lf: -.12, rhx: -.08, rk: .24, rf: -.12, lhz: .08, rhz: -.08 }),
  // relance à la main, bras droit par-dessus l'épaule
  throw: clip([[0, { py: -.45, sx: -.08, sy: -.35, nx: -.05, ny: .4, lax: -1.3, laz: .3, le: -.4, rax: .5, raz: -.9, re: -1.2, lhx: -.45, lk: .4, rhx: .25, rk: .55, rf: .3 }], [.16, { py: -.55, sx: -.16, sy: -.55, nx: 0, ny: .5, lax: -1.6, laz: .25, le: -.2, rax: .2, raz: -1.9, re: -1.1, lhx: -.75, lk: .55, rhx: .35, rk: .5, rf: .5 }], [.30, { py: .1, sx: .15, sy: .25, nx: -.1, lax: -.4, laz: .6, le: -.7, rax: -2.5, raz: -.5, re: -.25, lhx: -.5, lk: .55, lf: -.1, rhx: .45, rk: .5, rf: .6 }], [.48, { py: .45, sx: .45, sy: .5, nx: -.3, lax: .5, laz: .5, le: -.9, rax: -.9, raz: .2, re: -.2, lhx: -.45, lk: .6, rhx: .35, rk: .7, rf: .6 }], [.85, { sx: .15, nx: -.15, laz: .3, raz: -.3, lhx: -.2, lk: .35, rhx: -.05, rk: .3 }]]),
  // battu : à genoux, il frappe le sol puis regarde le filet
  beat: clip([[0, { rz: -1.52, hy: -.735, sx: .3, lax: -1.7, rax: -1.6, laz: -.08, le: -1, re: -1, lhx: -.5, lk: 1, rhx: -.7, rk: 1.2, g: 0 }], [.45, { rz: -.3, hy: -.42, sx: .7, nx: .4, lax: -.9, rax: -1.5, laz: .3, raz: -.2, le: -.4, re: -1.2, lhx: -.35, rhx: -.35, lk: 1.95, rk: 1.95, lf: .7, rf: .7, g: 0 }], [.70, { hy: -.42, sx: .95, nx: .5, lax: -1.1, rax: -2.2, laz: .3, raz: -.2, le: -.3, re: -.9, lhx: -.35, rhx: -.35, lk: 1.95, rk: 1.95, lf: .7, rf: .7, g: 0 }], [.84, { hy: -.42, sx: 1.05, nx: .5, lax: -1.1, rax: -1.0, laz: .3, raz: -.2, le: -.3, re: -.2, lhx: -.35, rhx: -.35, lk: 1.95, rk: 1.95, lf: .7, rf: .7, g: 0 }], [1.5, { hy: -.42, sx: .35, sy: .5, nx: .1, ny: .7, lax: -.2, rax: -.2, laz: .15, raz: -.15, le: -.5, re: -.5, lhx: -.05, rhx: -.05, lhz: .14, rhz: -.14, lk: 1.75, rk: 1.75, lf: .8, rf: .8, g: 0 }], [3, { hy: -.42, sx: .5, nx: .5, lax: -.4, rax: -.4, laz: .1, raz: -.1, le: -.6, re: -.6, lhx: -.05, rhx: -.05, lhz: .14, rhz: -.14, lk: 1.75, rk: 1.75, lf: .8, rf: .8, g: 0 }]]),
  // il tape dans ses gants, il place sa défense
  clap: t => { const s = Math.abs(Math.sin(t * 11)); return K({ sx: .22, nx: -.15, lax: -1.15, rax: -1.15, laz: -.05 + s * .32, raz: .05 - s * .32, le: -.95, re: -.95, lhx: -.4, lk: .65, lf: -.2, rhx: -.4, rk: .65, rf: -.2, lhz: .16, rhz: -.16 }); },
  call: clip([[0, {}], [.25, { sy: .3, ny: .35, sx: .06, nx: -.1, lax: -1.35, laz: .75, le: -.15, rax: -.5, raz: -.4, re: -1.4, lhx: -.25, lk: .4, rhx: -.2, rk: .35, lhz: .14, rhz: -.14 }], [.55, { sy: .35, ny: .4, sx: .06, nx: -.1, lax: -1.55, laz: .95, le: -.05, rax: -1.7, raz: -.5, re: -1.9, lhx: -.25, lk: .4, rhx: -.2, rk: .35, lhz: .14, rhz: -.14 }], [.95, { sx: .15, laz: .4, raz: -.4, lhx: -.4, rhx: -.4, lk: .6, rk: .6 }]]),
  // ballon à hauteur de poitrine : il l'enveloppe sans se baisser
  catchM: clip([[0, { sx: .1, lhx: -.45, lk: .7, rhx: -.4, rk: .65, lf: -.25, rf: -.25, lax: -1.2, rax: -1.2, laz: .05, raz: -.05, le: -.55, re: -.55 }], [.14, { sx: .05, nx: .1, lhx: -.35, lk: .55, rhx: -.3, rk: .5, lf: -.2, rf: -.2, lax: -.98, rax: -.98, laz: -.08, raz: .08, le: -.38, re: -.38 }], [.34, { sx: .32, nx: .25, lhx: -.45, lk: .7, rhx: -.35, rk: .6, lax: -.42, rax: -.42, laz: -.2, raz: .2, le: -1.35, re: -1.35 }], [.7, { sx: .2, lhx: -.3, lk: .45, rhx: -.2, rk: .4, lax: -.12, rax: -.12, laz: -.16, raz: .16, le: -1.50, re: -1.50 }]]),
  knees: clip([[0, { sx: .1, lhx: -.4, lk: .8, rhx: -.2, rk: .7, lax: .3, rax: .3 }], [.22, { sx: -.30, nx: -.35, lax: .25, laz: 1.25, le: -.5, rax: .25, raz: -1.25, re: -.5, lhx: -.10, rhx: -.10, lhz: .14, rhz: -.14, lk: 1.72, rk: 1.72, lf: .7, rf: .7, g: 0, hy: -.42 }], [1.4, { sx: -.42, nx: -.4, lax: -.3, laz: 1.7, le: -.9, rax: -.3, raz: -1.7, re: -.9, lhx: -.02, rhx: -.02, lhz: .16, rhz: -.16, lk: 1.80, rk: 1.80, lf: .8, rf: .8, g: 0, hy: -.42 }], [2.2, { sx: -.2, nx: -.3, lax: -2.6, laz: .45, le: -.3, rax: -2.6, raz: -.45, re: -.3, lhx: -.04, rhx: -.04, lhz: .16, rhz: -.16, lk: 1.75, rk: 1.75, lf: .8, rf: .8, g: 0, hy: -.42 }]]),
  cross: clip([[0, { lax: -.3, rax: -.3 }], [.35, { sx: -.10, nx: -.12, lax: -.30, laz: .02, lay: -1.18, le: -1.72, rax: -.48, raz: -.02, ray: 1.18, re: -1.62, lhz: .13, rhz: -.13, lk: .04, rk: .04 }], [3, { sx: -.12, nx: -.16, ny: .25, lax: -.30, laz: .02, lay: -1.18, le: -1.72, rax: -.48, raz: -.02, ray: 1.18, re: -1.62, lhz: .13, rhz: -.13, lk: .04, rk: .04 }]]),
  ear: clip([[0, {}], [.3, { sx: .14, sz: -.12, nx: .05, ny: -.45, lax: .2, laz: .4, le: -.8, rax: -1.9, raz: -.98, re: -2.05, lhx: -.25, lk: .3, rhx: .1, rk: .1, lhz: .06, rhz: -.1 }], [1.2, { sx: .2, sz: -.2, ny: -.6, lax: .25, laz: .4, le: -.8, rax: -1.92, raz: -1.0, re: -2.1, lhx: -.3, lk: .35, rhx: .1, rk: .1, lhz: .06, rhz: -.1 }], [2.4, { sx: .14, sz: .16, ny: .5, lax: -1.9, laz: .98, le: -2.1, rax: .2, raz: -.4, re: -.8, lhx: .1, lk: .1, rhx: -.3, rk: .35, lhz: .1, rhz: -.06 }]]),
  point: clip([[0, {}], [.3, { sx: -.14, nx: -.55, lax: -2.7, laz: .28, le: -.10, rax: -2.7, raz: -.28, re: -.10, lhz: .05, rhz: -.05 }], [1.4, { sx: -.18, nx: -.62, lax: -2.85, laz: .22, le: -.06, rax: -2.85, raz: -.22, re: -.06, lhz: .05, rhz: -.05 }], [2.6, { sx: .05, nx: .1, lax: -1.7, laz: -.2, le: -1.7, rax: -.2, re: -.4 }]]),
  las: clip([[0, {}], [.6, { sx: .16, nx: .34, lax: .1, rax: .1, lhx: -.04, lk: .08 }], [1.6, { sx: .24, nx: .52, lax: .16, rax: .16, lhx: -.08, lk: .14, rhx: .03, rk: .08 }]]),
  sad: clip([[0, {}], [.45, { sx: .12, nx: .12, lax: -2.15, laz: .72, le: -2.42, rax: -2.15, raz: -.72, re: -2.42, lhx: -.05, lk: .1, rhx: .05, rk: .06 }], [1.5, { sx: .34, nx: .35, lax: -2.05, laz: .68, le: -2.46, rax: -2.05, raz: -.68, re: -2.46, lhx: -.12, lk: .2, rhx: 0, rk: .1 }]]),
  pose: K({ py: -.10, sx: -.03, sy: .08, nx: .02, lax: -.30, laz: .02, lay: -1.18, le: -1.72, rax: -.48, raz: -.02, ray: 1.18, re: -1.62, lhx: .03, lhz: .10, lk: .02, rhx: -1.02, rhz: -.02, rk: 1.12, rf: -.12 }),
  idleA: K({ sx: .06, nx: .05, lax: .02, laz: .11, le: -.34, rax: .04, raz: -.11, re: -.38, lhx: -.11, lhz: .02, lk: .19, lf: -.08, rhx: -.03, rhz: -.04, rk: .12, rf: -.09 }),
  ready: K({ sx: .30, nx: -.12, lax: -.25, laz: .48, le: -.85, rax: -.18, raz: -.48, re: -.90, lhx: -.62, lhz: .16, lk: .92, lf: -.30, rhx: -.44, rhz: -.18, rk: .82, rf: -.38 }),
  gk: K({ sx: .34, nx: -.18, lax: -.58, laz: .62, le: -.78, rax: -.58, raz: -.62, re: -.78, lhx: -.66, lhz: .22, lk: 1.0, lf: -.34, rhx: -.66, rhz: -.22, rk: 1.0, rf: -.34 }),
  // en garde : bas sur les appuis, mains ouvertes, prêt à partir
  gkset: K({ sx: .50, nx: -.34, lax: -.72, laz: .82, le: -.62, rax: -.72, raz: -.82, re: -.62, lhx: -.98, lhz: .30, lk: 1.52, lf: -.54, rhx: -.98, rhz: -.30, rk: 1.52, rf: -.54 }),
  stand: K({ sx: .0, nx: 0, lax: .04, laz: .07, le: -.24, rax: .05, raz: -.07, re: -.28, lhx: -.03, lhz: .0, lk: .05, lf: -.02, rhx: -.02, rhz: -.02, rk: .06, rf: -.04 })
};
const mixP = (a, b, t) => { if (t <= 0) return a; const r = neuf(); for (let i = 0; i < NP; i++) r[i] = lerp(a[i], b[i], t); return r; };

/* Foulée. Les jambes ne suivent pas des courbes toutes faites : on place les pieds, puis on plie la jambe pour les atteindre.
   Un pied posé recule exactement à la vitesse du corps, donc il ne glisse pas. Le cycle avance avec la distance vraiment parcourue (Squad.update).
   q : sens du déplacement par rapport au regard (0 devant, π à reculons, ±π/2 de côté). Longueurs en unités du corps (divisées par sa taille). */
const AL = { L: 1, b: .5, sw: .7, F: .3, H: .9, a: 0, r: 0, sp: 0, sd: 0, bk: 0, up: .2, g: .8 };
const doux = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function allure(v, q, cr) { // réglages de la foulée pour cette vitesse et ce sens
  const A = AL, c = Math.cos(q), n = Math.abs(Math.sin(q)); A.r = doux(v, 1.5, 2.7); A.sp = clamp((v - 3.2) / 3.4, 0, 1); A.bk = doux(-c, .1, .7); A.sd = doux(n, .45, .85) * (1 - doux(v, 2.7, 3.8));
  A.L = (v < 1.8 ? .75 + .5 * v : 1.65 + .355 * (v - 1.8)) * (1 - .42 * A.sd) * (1 - .28 * A.bk); A.sw = Math.min(lerp(lerp(.76, .74 + .13 * A.sp, A.r), .36, Math.max(A.sd, A.bk * .7)), .6 * A.L); A.b = A.sw / A.L;
  A.F = A.sw * lerp(lerp(.43, .36, A.r), .5, Math.max(A.sd, A.bk)); A.H = lerp(.905, lerp(.885, .862, A.sp), A.r) - .055 * (cr || 0) - .07 * A.sd - .03 * A.bk; A.a = lerp(.014, -.032, A.r) * (1 - .4 * A.sd);
  A.up = lerp(lerp(.11, lerp(.24, .50, A.sp), A.r), .10 + .05 * A.r, Math.max(A.sd, A.bk * .8)); A.g = lerp(.85, .98, A.r) * (1 - A.sd) * (1 - A.bk); return A;
}
let PZ = 0, PY = 0, PG = 0; // pied : avance par rapport au bassin, hauteur de la cheville, inclinaison (positif = pointe en bas)
function pied(u, A) {
  u -= Math.floor(u); const w0 = lerp(.52, .46, A.r);
  if (u < A.b) { const w = u / A.b, e = clamp((w - w0) / (1 - w0), 0, 1), g = A.g * Math.pow(e, 1.35), h = (1 - A.r) * (1 - A.sd) * (1 - A.bk) * Math.max(0, 1 - w * 6) * -.26; PZ = A.F - A.sw * w + .107 * (1 - Math.cos(g)) + .058 * Math.sin(g); PY = .03 + .107 * Math.sin(g) + .058 * Math.cos(g); PG = g + h; return; }
  const w = (u - A.b) / (1 - A.b), z0 = A.F - A.sw + .107 * (1 - Math.cos(A.g)) + .058 * Math.sin(A.g), y0 = .03 + .107 * Math.sin(A.g) + .058 * Math.cos(A.g), k = A.L * (1 - A.b), m0 = -k * lerp(.35, .20, A.r), m1 = -k * lerp(.25, .13, A.r), w2 = w * w, w3 = w2 * w;
  PZ = (2 * w3 - 3 * w2 + 1) * z0 + (w3 - 2 * w2 + w) * m0 + (3 * w2 - 2 * w3) * A.F + (w3 - w2) * m1;
  const s = Math.sin(Math.PI * Math.pow(w, lerp(.80, .66, A.r))); PY = lerp(y0, .088, doux(w, 0, .8)) + A.up * Math.pow(Math.max(0, s), lerp(1, 1.25, A.sp)); // le talon remonte tôt, le genou passe devant, puis la jambe se déplie
  PG = w < .34 ? lerp(A.g, lerp(.45, .95 + .35 * A.sp, A.r) * (1 - A.sd) * (1 - A.bk), doux(w, 0, .34)) : lerp(lerp(.45, .95 + .35 * A.sp, A.r) * (1 - A.sd) * (1 - A.bk), lerp(-.26, -.10, A.r) * (1 - A.sd) * (1 - A.bk), doux(w, .34, 1));
}
// Plie chaque jambe pour que la cheville arrive sur le pied voulu, en tenant compte de l'inclinaison du bassin. w : part de foulée dans la pose.
const LA = .4251, LB = .4183;
// H, f, dt : le pied posé reste cloué là où il a touché l'herbe, même si le corps tourne ; au-delà de 24 cm il suit.
function jambes(P, ph, q, A, w, dec, H, f, dt) {
  const cq = Math.cos(q), sq = Math.sin(q), y = P[3], p = P[1] + P[26], r = P[2], cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), by = .95 + lerp(P[0], A.H + A.a * Math.cos(4 * Math.PI * (ph - A.b / 2)) - .93, w);
  P[0] = by - .95; P[27] *= 1 - w;
  for (let i = 0; i < 2; i++) {
    const S = i ? -1 : 1, l = 18 + i * 4; pied(ph + i * .5, A); const av = PZ + dec, y0 = PY - by; let x0 = S * lerp(lerp(.115, .075, A.r), .205, A.sd) + sq * av, z0 = cq * av - .012;
    if (H) {
      const k = H.lk[i], c = Math.cos(f.yaw) * H.scale, s = Math.sin(f.yaw) * H.scale, u = ph + i * .5; let ox = k.ox, oz = k.oz;
      if (u - Math.floor(u) < A.b) {
        if (!k.on) { k.on = true; k.x = f.x + c * (x0 + ox) + s * (z0 + oz); k.z = f.z - s * (x0 + ox) + c * (z0 + oz); }
        const s2 = H.scale * H.scale, dx = k.x - f.x, dz = k.z - f.z; ox = (c * dx - s * dz) / s2 - x0; oz = (s * dx + c * dz) / s2 - z0; const m = Math.sqrt(ox * ox + oz * oz); if (m > .24) { ox *= .24 / m; oz *= .24 / m; k.x = f.x + c * (x0 + ox) + s * (z0 + oz); k.z = f.z - s * (x0 + ox) + c * (z0 + oz); }
      } else { k.on = false; const e = Math.exp(-dt * 13); ox *= e; oz *= e; }
      k.ox = ox; k.oz = oz; x0 += ox; z0 += oz;
    }
    const x1 = cy * x0 - sy * z0, z1 = sy * x0 + cy * z0, y2 = cp * y0 + sp * z1, z2 = -sp * y0 + cp * z1; let x = cr * x1 + sr * y2 - S * .125, Y = -sr * x1 + cr * y2 + .02, z = z2 + .012; // dans le repère du bassin
    let d = Math.sqrt(x * x + Y * Y + z * z); const k = d > .838 ? .838 / d : 1; x *= k; Y *= k; z *= k; d *= k;
    const ck = clamp((d * d - LA * LA - LB * LB) / (2 * LA * LB), -.95, 1), kn = Math.acos(ck), e1 = LA + LB * ck, e2 = LB * Math.sin(kn), ab = Math.asin(clamp(x / Math.max(.1, e1), -.8, .8)), h = Math.atan2(z, -Y) + Math.atan2(e2, e1 * Math.cos(ab));
    P[l] = lerp(P[l], -h, w); P[l + 1] = lerp(P[l + 1], ab, w); P[l + 2] = lerp(P[l + 2], kn, w); P[l + 3] = lerp(P[l + 3], clamp(PG - (p - h + kn), -.55, .85), w);
  }
}
// Plie une jambe (i : 0 gauche, 1 droite) pour amener la cheville au point donné, dans le repère du joueur, en unités du corps. G : inclinaison du pied, tw : pied tourné.
function plie(P, i, X, Y, Z, G, w, tw) {
  const y = P[3], p = P[1] + P[26], r = P[2], cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), S = i ? -1 : 1, l = 18 + i * 4, y0 = Y - .95 - P[0];
  const x1 = cy * X - sy * Z, z1 = sy * X + cy * Z, y2 = cp * y0 + sp * z1, z2 = -sp * y0 + cp * z1; let x = cr * x1 + sr * y2 - S * .125, V = -sr * x1 + cr * y2 + .02, z = z2 + .012; { const m = -.12 + Math.max(0, z + .02) * 2.5; if (V > m) V = m; } // le pied ne passe jamais par-dessus la hanche : la jambe se retournerait
  let d = Math.sqrt(x * x + V * V + z * z); const k = d > .838 ? .838 / d : d < .32 ? .32 / (d || 1) : 1; x *= k; V *= k; z *= k; d *= k;
  const ck = clamp((d * d - LA * LA - LB * LB) / (2 * LA * LB), -.95, 1), kn = Math.acos(ck), e1 = LA + LB * ck, e2 = LB * Math.sin(kn), ab = Math.asin(clamp(x / Math.max(.1, e1), -.8, .8)), h = Math.atan2(z, -V) + Math.atan2(e2, e1 * Math.cos(ab));
  P[l] = lerp(P[l], -h, w); P[l + 1] = lerp(P[l + 1], ab, w); P[l + 2] = lerp(P[l + 2], kn, w); P[l + 3] = lerp(P[l + 3], clamp(G - (p - h + kn), -.6, .95), w); P[28 + i] = lerp(P[28 + i], clamp(tw, -1.3, 1.3), w);
}
/* Trajet du pied de frappe : [instant, avance, côté (+ vers le pied d'appui), hauteur de la cheville, pointe en bas, pied ouvert]. Repère : le ballon à l'impact, dans l'axe de son départ.
   a : pied d'appui [côté, avance]. hb dans les hauteurs négatives = hauteur du ballon (volée). */
const PF = [
  { a: [.29, -.05], k: [[-.22, -.85, -.10, .20, .5, .2], [-.10, -.74, -.08, .30, .5, .8], [0, -.24, -.01, .15, -.05, 1.2], [.07, .10, .01, .18, -.05, 1.15], [.18, .32, .04, .26, 0, .8], [.40, .28, 0, .13, 0, .2]] },
  { a: [.31, -.05], k: [[-.26, -1.48, -.10, .26, .8, .1], [-.13, -1.26, -.20, .74, 1.3, .2], [-.05, -.70, -.12, .38, 1.1, .25], [0, -.30, -.02, .18, .82, .2], [.05, .16, .04, .26, .8, .15], [.13, .86, .16, .78, .55, 0], [.24, 1.12, .22, .82, .3, 0], [.44, .95, .08, .20, 0, 0]] },
  { a: [.31, -.07], k: [[-.24, -1.18, -.10, .24, .7, .1], [-.12, -1.04, -.18, .54, 1.0, .5], [-.04, -.52, -.09, .28, .5, .9], [0, -.25, -.01, .16, .1, 1.0], [.06, .12, .04, .22, .1, .95], [.16, .66, .15, .52, .1, .6], [.27, .74, .18, .46, .1, .3], [.44, .5, .04, .14, 0, .1]] },
  { a: [.34, -.10], k: [[-.24, -1.18, -.16, .24, .7, .1], [-.12, -1.02, -.30, .56, 1.0, .4], [-.04, -.52, -.19, .28, .55, .7], [0, -.25, -.06, .14, .3, .8], [.06, .10, .10, .24, .25, .7], [.16, .54, .36, .62, .15, .4], [.27, .56, .46, .54, .1, .2], [.44, .45, .12, .15, 0, .1]] },
  { a: [.27, -.10], k: [[-.24, -1.18, -.06, .24, .7, .1], [-.12, -1.04, .02, .54, 1.1, -.1], [-.04, -.50, .06, .28, .85, -.4], [0, -.26, .05, .16, .6, -.55], [.06, .10, -.02, .25, .6, -.6], [.16, .48, -.22, .56, .4, -.45], [.27, .54, -.26, .48, .3, -.2], [.44, .45, -.06, .15, 0, 0]] },
  { a: [.32, -.16], k: [[-.24, -1.10, -.12, .24, .7, .1], [-.12, -.98, -.18, .48, .95, .4], [-.04, -.52, -.08, .20, .5, .5], [0, -.26, -.01, .10, .34, .5], [.06, .12, .04, .20, .3, .45], [.16, .70, .12, .74, .2, .3], [.28, .80, .14, .70, .2, .2], [.46, .55, .04, .16, 0, .1]] },
  { a: [.46, -.36], k: [[-.18, -.85, -.25, .40, .7, .2], [-.08, -.74, -.24, -.72, 1.0, .2], [0, -.27, -.03, -.98, .8, .1], [.06, .12, .12, -1.0, .75, .05], [.17, .44, .40, -.80, .5, 0], [.32, .42, .34, .35, .1, 0], [.44, .3, .1, .14, 0, 0]] },
  null,
  { a: [.29, -.06], k: [[-.18, -.35, -.05, .16, .2, .1], [-.11, .00, -.04, .44, .1, .05], [-.05, .32, -.01, .30, -.05, 0], [0, .25, 0, .15, -.10, 0], [.06, -.05, 0, .20, .2, 0], [.16, -.42, -.01, .38, .8, 0], [.30, -.30, 0, .22, .5, 0], [.42, -.1, 0, .12, .1, 0]] },
  { a: [.31, -.05], k: [[-.26, -1.30, -.10, .26, .8, .1], [-.13, -1.12, -.17, .66, 1.25, .2], [-.05, -.64, -.10, .36, 1.05, .25], [0, -.30, -.01, .19, .70, .2], [.05, .02, .01, .25, .7, .15], [.12, .22, .03, .34, .55, .1], [.24, .24, .02, .28, .3, 0], [.42, .22, 0, .13, 0, 0]] }
];
const KO = [0, 0, 0, 0, 0];
// Interpolation douce (tangentes communes d'un point au suivant) : le pied ne change pas de vitesse d'un coup.
function trajet(k, t) {
  const n = k.length; let i = 0; while (i < n - 2 && k[i + 1][0] <= t) i++; const a = k[i], b = k[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u, A = k[i ? i - 1 : 0], B = k[i + 2 < n ? i + 2 : n - 1], h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2;
  for (let j = 1; j < 6; j++) { const ma = i ? (b[j] - A[j]) / (b[0] - A[0]) * h : (b[j] - a[j]) * .5, mb = i + 2 < n ? (B[j] - a[j]) / (B[0] - a[0]) * h : 0; KO[j - 1] = h0 * a[j] + h1 * ma + h2 * b[j] + h3 * mb; } return KO;
}
// Jambes d'une frappe. Renvoie la part prise par le geste (0 : la foulée garde les jambes).
function frappe(P, f, H) {
  const t = f.at, T = PF[f.ax | 0]; if (!T || t > .5 || t < -.3 || f.kx === undefined) return; const s = f.ay ? -1 : 1, S = H.scale * (H.wide || 1), cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), fx = Math.sin(f.kd), fz = Math.cos(f.kd), lx = fz * s, lz = -fx * s, i = f.ay ? 0 : 1, t0 = T.k[0][0];
  const wk = doux(t, t0 - .02, t0 * .55) * (1 - doux(t, .24, .46)); let ws = doux(t, t0 - .02, -.12) * (1 - doux(t, .14, .34));
  // pied d'appui : posé avant l'impact, il ne bouge plus ; le talon se lève quand le corps passe devant
  const ax = f.kx + lx * T.a[0] + fx * T.a[1] - f.x, az = f.kz + lz * T.a[0] + fz * T.a[1] - f.z, X = (cy * ax - sy * az) / S, Z = (sy * ax + cy * az) / S, far = Math.sqrt(X * X + Z * Z); if (far > .95) ws *= 1 - doux(far, .95, 1.3);
  const w = Math.max(ws, wk), gp = doux(-Z, .05, .5) * .9, ya = .088 + .11 * Math.sin(gp) + .16 * (1 - doux(t, t0, -.12)); P[27] *= 1 - w;
  { const dx = X - (f.ay ? -.125 : .125), r = .800 * .800 - dx * dx - Z * Z, by = Math.min(.915, ya + .02 + Math.sqrt(Math.max(.2, r))); P[0] = lerp(P[0], by - .95, Math.max(ws, wk * .5)); } // le bassin descend pour que la jambe d'appui touche le sol
  const pel = f.yaw + P[3]; if (ws > 0) plie(P, 1 - i, X, ya, Z, gp, ws, clamp(wr(f.kd - s * .12 - pel), -.8, .8));
  if (wk > 0) { const q = trajet(T.k, t), hb = f.hb || .15; let h = q[2]; if (f.ax === 6) { const a = trajetH(T.k, t, hb); h = a; } const kx = f.kx + fx * q[0] + lx * q[1] - f.x, kz = f.kz + fz * q[0] + lz * q[1] - f.z; plie(P, i, (cy * kx - sy * kz) / S, Math.max(.09, h / H.scale), (sy * kx + cy * kz) / S, q[3], wk, wr(f.kd - s * q[4] - pel)); }
}
const wr = a => Math.atan2(Math.sin(a), Math.cos(a));
const trajetH = (k, t, hb) => { const y = q => q[3] < 0 ? -q[3] * hb : q[3]; let i = 0; while (i < k.length - 2 && k[i + 1][0] <= t) i++; return lerp(y(k[i]), y(k[i + 1]), doux(t, k[i][0], k[i + 1][0])); };
// Le pied va chercher le ballon : contrôle, ou défenseur qui le pique.
function versBallon(P, f, H, b, w, ouv) {
  const i = f.ay ? 0 : 1, s = f.ay ? -1 : 1, dx = b.x - f.x, dz = b.z - f.z, d = Math.sqrt(dx * dx + dz * dz); w *= 1 - doux(d, 1.0, 1.6); if (d < .05 || w <= .001) return; const S = H.scale * (H.wide || 1), k = Math.min(ouv ? .52 : .95, Math.max(.12, d - .19)) / d, cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), kx = dx * k, kz = dz * k;
  plie(P, i, (cy * kx - sy * kz) / S, clamp((b.y + .02) / H.scale, .10, .60), (sy * kx + cy * kz) / S, ouv ? -.1 : .1, w, ouv ? -s * 1.0 : 0); P[27] *= 1 - w * .5;
}
// Buste et bras d'un joueur qui se déplace, jambes comprises. st : attitude de repos (en garde pour un défenseur ou un gardien).
function gait(f, st) {
  const v = f.v / (f.s || 1), ph = f.ph, q = f.q || 0, cr = f.gk ? 1 : f.team && f.def !== 0 ? 1 - doux(f.v, 2.4, 4.4) : 0, A = allure(v, q, cr), P = zero(), r = A.r * (1 - A.sd * .6) * (1 - A.bk * .5), sp = A.sp;
  const c = Math.cos(2 * Math.PI * (ph + .04)), sn = Math.sin(2 * Math.PI * ph), hb = A.bk > .5 ? q - Math.sign(q) * Math.PI : q, h = clamp(hb, -1, 1) * (1 - A.sd) * (f.v > .4 ? 1 : 0);
  P[3] = c * lerp(.09, .20, r); P[6] = -c * lerp(.16, .40 + .08 * sp, r); P[7] = -sn * .035; P[2] = sn * .035 * r; P[26] = lerp(.02, lerp(.10, .25, sp), r) * (1 - A.bk * 1.3) * (1 - A.sd * .5); P[5] = lerp(.05, lerp(.14, .27, sp), r); P[8] = -lerp(.03, lerp(.18, .42, sp), r); // un sprinteur se penche, un trotteur presque pas
  const sw = lerp(.40, lerp(.70, 1.10, sp), r) * (1 - A.sd * .7); P[10] = c * sw + lerp(.02, .10, r); P[14] = -c * sw + lerp(.02, .10, r); P[11] = lerp(.12, .20, r) + .25 * A.sd; P[15] = -P[11]; P[12] = .25 * r; P[16] = -.25 * r;
  P[13] = -lerp(.30, 1.52, r) + .34 * c * r; P[17] = -lerp(.30, 1.52, r) - .34 * c * r;
  P[3] += h; P[6] -= h * .85; P[9] -= h * .1; // les hanches suivent la course, les épaules restent face au jeu
  if (cr > 0) for (let j = 5; j < 18; j++) if (j !== 6 && j !== 9) P[j] = lerp(P[j], st[j], cr * (.55 - .25 * r));
  P[27] = 1; jambes(P, ph, q, A, 1, 0); return P;
}

// Mélange le haut du corps seulement : bassin en rotation, buste, tête et bras. Les jambes continuent leur foulée.
function haut(P, p, k) { if (k <= 0) return; for (let j = 1; j < 18; j++) P[j] = lerp(P[j], p[j], k); P[26] = lerp(P[26], p[26], k); }
let act = 0; // part du geste (frappe, contrôle, plongeon…) dans la pose : le reste est de la foulée
function target(f, t) {
  const v = f.v, at = f.at, an = f.anim, i = f.i, br = Math.sin(t * 1.9 + i * 1.7), st = f.gk ? CL.gk : f.team === 1 && f.def !== 0 ? CL.ready : f.calm ? CL.stand : CL.idleA;
  let P; act = 0; if (v < .25) { P = copie(st); P[5] += br * .018; P[10] += br * .02; P[14] -= br * .02; if (f.gk || f.team) P[18] += Math.sin(t * 3.1 + i) * .02; }
  else { P = gait(f, st); if (v < .7) P = mixP(st, P, doux(v, .2, .7)); }
  if (f.dm > .02 && an === 'move') { const w = doux(f.dm, 0, 1), s = f.i & 1, o = s ? 14 : 10, e = Math.sin(t * 8.5 + i) * .16; P[o] = lerp(P[o], -2.55 + e, w); P[o + 1] = lerp(P[o + 1], s ? -.30 : .30, w); P[o + 2] *= 1 - w; P[o + 3] = lerp(P[o + 3], -.22 - e, w); P[8] -= .10 * w; } // il demande le ballon, bras levé
  if (f.gk && an === 'move' || an === 'clap' || an === 'call') { const b = Math.abs(Math.sin(t * 4.6 + i)); P[4] += b * .018; P[20] += (1 - b) * .10; P[24] += (1 - b) * .10; P[18] -= (1 - b) * .05; P[22] -= (1 - b) * .05; } // il rebondit sur ses appuis
  if (f.wind > .01) P = mixP(P, f.gk ? CL.gkset : f.lf ? mirror(CL.wind) : CL.wind, f.wind);
  const m2 = (p, k) => { act = Math.max(act, k); P = mixP(P, p, k); }; if (!COURT.test(an)) act = 1; if (f.wind > .01) act = Math.max(act, f.wind);
  switch (an) {
    case 'kick': case 'pass': { // buste et bras seulement : les jambes viennent de `frappe`
      const st = f.ax | 0, g = p => f.ay ? mirror(p) : p; if (st === 7) { if (at < .55) { act = 1; const p = CL.tete(at), hb = f.hb || 1.8, S = f.s || 1.22, up = p[4]; P = mixP(P, g(p), 1 - doux(at, .30, .55)); P[4] = up * clamp((hb - 1.98) / S, 0, .42) * (1 - doux(at, .2, .3)); const lo = clamp((1.98 - hb) / .5, 0, 1) * doux(at, -.26, -.05) * (1 - doux(at, .05, .3)); if (lo > 0) { P[18] -= lo * .55; P[22] -= lo * .55; P[20] = lerp(P[20], 1.25, lo); P[24] = lerp(P[24], 1.25, lo); P[19] = .1; P[23] = -.1; P[21] = P[25] = lerp(P[21], -.45, lo); } } break; }
      if (st === 10) { if (at < 1.75) { act = 1; P = mixP(P, g(CL.ret(at)), 1 - doux(at, 1.5, 1.75)); { const y = clamp(((f.hb || 1.4) - .98) / (f.s || 1.22), .26, .85) - .95; P[0] = at < 0 ? lerp(P[0], y, doux(at, -.27, -.03)) : at < .4 ? Math.min(P[0], lerp(y, -.74, clamp(at / .36, 0, 1) ** 2)) : P[0]; } } break; }
      const c = CL['f' + st] || CL.f2; if (at < .54) haut(P, g(c(at)), doux(at, -.30, -.12) * (1 - doux(at, .26, .54))); break;
    }
    case 'touche': if (f.ax) haut(P, CL.lance, doux(at, 0, .15)); else if (at < .55) haut(P, CL.jet(at), 1 - doux(at, .2, .55)); break;
    case 'ecran': haut(P, f.ay ? mirror(CL.ecran(at)) : CL.ecran(at), doux(at, 0, .2)); break;
    case 'ctrl': { if (f.ax === 3) { if (at < .62) haut(P, f.ay ? mirror(CL.tour(at)) : CL.tour(at), doux(at, -.1, .08) * (1 - doux(at, .42, .62))); break; } const c = f.ax === 2 ? CL.poitrine : f.ax === 1 ? CL.cuisse : CL.ctrl, e = f.ax ? .42 : .34; if (at < e) { const p = c(at), w = doux(at, -.20, -.02) * (1 - doux(at, e * .4, e)); m2(f.ay ? mirror(p) : p, w * clamp(1 - (v - 2) / 5, f.ax ? .6 : .35, 1)); } break; }
    case 'crochet': if (at < .42) haut(P, f.ay ? mirror(CL.crochet(at)) : CL.crochet(at), doux(at, -.20, -.08) * (1 - doux(at, .20, .42))); break;
    case 'leurre': if (at < .44) m2(f.ay ? mirror(CL.leurre(at)) : CL.leurre(at), doux(at, -.05, .06) * (1 - doux(at, .26, .44))); break;
    case 'pique': if (at < .55) haut(P, f.ay ? mirror(CL.pique(at)) : CL.pique(at), 1 - doux(at, .3, .55)); break; case 'heurt': if (at < .75) haut(P, i & 1 ? mirror(CL.heurt(at)) : CL.heurt(at), doux(at, 0, .06) * (1 - doux(at, .45, .75))); break;
    case 'dive': { const c = f.ay > .95 ? CL.diveH : CL.diveL, p = c(at); P = f.ax < 0 ? mirror(p) : p; break; }
    case 'jump': P = (f.gk ? CL.gkjump : CL.jump)(at); break;
    case 'catch': P = mixP(CL.catch(at), CL.catchM(at), clamp((f.ay - .55) / .5, 0, 1)); break;
    case 'up': if (at < .72) P = f.ax < 0 ? mirror(CL.up(at)) : CL.up(at); break; case 'hold': P = copie(CL.hold); P[5] += br * .02; break; case 'throw': if (at < .85) P = CL.throw(at); break; case 'beat': P = f.ax < 0 ? mirror(CL.beat(at)) : CL.beat(at); break;
    case 'clap': if (at < .9) P = mixP(P, CL.clap(at), clamp(at / .15, 0, 1) * clamp((.9 - at) / .2, 0, 1)); break; case 'call': if (at < .95) { const c = CL.call(at); P = mixP(P, f.ax < 0 ? mirror(c) : c, clamp(at / .12, 0, 1) * clamp((.95 - at) / .2, 0, 1)); } break; case 'slide': if (at < 2.4) P = CL.slide(at); break; case 'fall': P = CL.fall(at); break;
    case 'plane': { P[10] = .05; P[14] = .05; P[11] = 1.42 + Math.sin(t * 4) * .14; P[15] = -1.42 + Math.sin(t * 4) * .14; P[13] = P[17] = -.10; P[12] = P[16] = 0; P[7] = Math.sin(t * 4) * .13; P[8] = -.25; break; }
    case 'knees': P = CL.knees(at); break; case 'cross': P = CL.cross(at); break; case 'ear': P = CL.ear(at); break; case 'point': P = CL.point(at); break;
    case 'cheer': { const h = (at * 1.75 + i * .23) % 1, j = Math.sin(Math.PI * clamp(h / .62, 0, 1)), l = h > .62 ? Math.sin(Math.PI * (h - .62) / .38) : 0; P = K({ up: j * .30, sx: -.06 + l * .15, nx: -.25, lax: -2.55 + l * .5, laz: .30 + .12 * Math.sin(at * 9), le: -.55 - l * .5, rax: -2.65 + l * .5, raz: -.30, re: -.45 - l * .5, lhx: -.15 - l * .35, rhx: .05 - l * .35, lk: .30 + j * .45 + l * .5, rk: .25 + j * .7 + l * .5, lf: j * .5 - l * .25, rf: j * .5 - l * .25 }); break; }
    case 'spin': { const j = clamp((at - .25) / .55, 0, 1), up = Math.sin(Math.PI * j), a = clamp((at - .85) / .2, 0, 1); P = K({ py: j * Math.PI * 2, up: up * .55, sx: at < .25 ? .3 : -.06, nx: -.1, lax: lerp(-2.4 * Math.min(1, at * 4), .35, a), laz: lerp(.35, .62, a), le: -.15, rax: lerp(-2.4 * Math.min(1, at * 4), .35, a), raz: lerp(-.35, -.62, a), re: -.15, lhx: at < .25 ? -.7 : -.05, rhx: at < .25 ? -.7 : -.05, lk: at < .25 ? 1.2 : .1 + up * .5, rk: at < .25 ? 1.2 : .1 + up * .5, lhz: .08 + .2 * a, rhz: -.08 - .2 * a }); break; }
    case 'dance': { const s = Math.sin(at * 7), c = Math.cos(at * 7), d = Math.abs(s); P = K({ hy: 0, py: s * .28, rz: s * .07, sx: .08, sy: -s * .42, sz: -s * .12, nx: .05, ny: s * .2, lax: -1.0 + s * .55, laz: .55, le: -1.55 - c * .3, rax: -1.0 - s * .55, raz: -.55, re: -1.55 + c * .3, lhx: -.32 - Math.max(0, s) * .5, lk: .55 + Math.max(0, s) * .75, rhx: -.32 - Math.max(0, -s) * .5, rk: .55 + Math.max(0, -s) * .75, lhz: .12, rhz: -.12, lf: -.2, rf: -.2 }); P[27] = 1; void d; break; }
    case 'poing': { const u = (at * 1.5 + i * .31) % 1, d = u < .3 ? doux(u, 0, .3) : 1 - doux(u, .3, 1); P = K({ sx: -.12 + .42 * d, nx: -.38 + .20 * d, sy: -.18 * d, lax: lerp(-.70, .10, d), laz: .55, le: lerp(-2.0, -1.55, d), rax: lerp(-.95, .12, d), raz: -.50, re: lerp(-2.1, -1.50, d), lhx: -.42 - .20 * d, lk: .55 + .35 * d, lf: -.10 - .1 * d, rhx: -.02 - .12 * d, rk: .42 + .35 * d, rf: -.05, lhz: .16, rhz: -.16 }); break; }
    case 'acc': { const s = Math.max(0, Math.sin(at * 8.5 + i)); P = K({ up: s * .07, sx: .20, nx: .12, ny: i & 1 ? .4 : -.4, sz: Math.sin(at * 4 + i) * .06, lax: -1.12, laz: .34, lay: -.45, le: -.80, rax: -.95, raz: -.34, ray: .45, re: -.95, lhx: -.22, lk: .34 + s * .2, lf: -.1, rhx: -.12, rk: .28 + s * .2, rf: -.1, lhz: .13, rhz: -.13 }); break; }
    case 'coeur': { const e = doux(at, 0, .35); P = K({ sx: -.06 * e, nx: -.12 * e, lax: -1.62 * e, laz: .10, lay: -.62 * e, le: -1.30 * e - .1, rax: -1.62 * e, raz: -.10, ray: .62 * e, re: -1.30 * e - .1, lhz: .12, rhz: -.12, lk: .06, rk: .06, sz: Math.sin(at * 3) * .06 * e }); break; }
    case 'sacre': { P = CL.sacre(at); const e = (.25 - (f.ay || .2)) / .74; P[11] = -e; P[15] = e; break; } // ay : demi-écart des mains sur le trophée
    case 'sad': P = (f.ax ? CL.las : CL.sad)(at); break; case 'pose': P = copie(CL.pose); P[5] += br * .015; break;
  }
  return P;
}
const COURT = /^(move|crochet|leurre|ecran|touche|kick|pass|ctrl|clap|call|plane|sad|pique|heurt)$/; // gestes qui laissent les jambes courir
const FAST = { kick: 52, pass: 46, throw: 24, up: 16, beat: 14, hold: 12, dive: 26, jump: 26, slide: 22, catch: 22, ctrl: 24, crochet: 22, leurre: 24, ecran: 9, fall: 18, sacre: 14, spin: 26, pique: 26, heurt: 20 };

/* ================= Équipe à l'écran ================= */
const NAMES = 'Diallo,Moreau,Benali,Lopes,Kone,Garnier,Traoré,Petit,Haddad,Silva,Roche,Mendy,Faure,Cissé,Lambert,Ait Omar,Perrin,Sow,Costa,Renaud,Belkacem,Marchal,Camara,Girard,Nkosi,Blanc,Ouali,Fernandes,Leroux,Baldé,Rossi,Guérin,Touré,Novak,Bouchard,Sané'.split(',');
function look(r, gk) { const s = r(), sk = Math.floor(r() * SKINS.length), dark = sk > 4, h = dark ? [1, 2, 3, 4, 5, 7, 8, 11, 2, 1][Math.floor(r() * 10)] : [1, 2, 3, 3, 4, 6, 6, 9, 10, 2][Math.floor(r() * 10)]; const bt = [['#f4f4f0', '#1b1f22'], ['#1b1f22', '#e8e4d8'], ['#ff5a2a', '#ffffff'], ['#e8e337', '#1b1f22'], ['#2fb6e6', '#ffffff'], ['#1b1f22', '#d8341a']][Math.floor(r() * 6)]; return { skin: sk, hair: h, hc: dark ? Math.floor(r() * 2) : Math.floor(r() * 8), brow: Math.floor(r() * 3), beard: [0, 0, 1, 1, 2, 4, 5, 3, 1][Math.floor(r() * 9)], eye: dark ? 0 : Math.floor(r() * 5), h: .2 + r() * .7 + (gk ? .2 : 0), w: .25 + r() * .5, jaw: r(), nose: r(), foot: r() < .22 ? 1 : 0, boots: bt[0], boots2: bt[1], ls: r() < .16 ? 1 : 0, gl: 0, hb: h === 10 && r() < .5 ? 1 : 0, wr: r() < .2 ? 1 : 0, cap: 0, tat: r() < .25 ? 1 + (r() < .4 ? 1 : 0) : 0, s }; }

// Tenue de notre gardien : une couleur qui tranche avec les deux équipes et avec le gardien d'en face.
function tenueGB(k) { const C = c => new THREE.Color(c), d = (a, b) => { const x = C(a), y = C(b); return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b); }; let s = '#f2c230', m = -1; for (const c of ['#36c46b', '#f2c230', '#28b5d8', '#ef7f22', '#e45fa0', '#8a54d8']) { const q = Math.min(d(c, k.us.shirt), d(c, k.them.shirt), d(c, k.gk.shirt)); if (q > m) { m = q; s = c; } } return Object.assign({}, k.gk, { shirt: s, socks: s, crest: k.us.crest, sp: k.us.sp }); }
class Squad {
  constructor(scene) { this.group = new THREE.Group(); scene.add(this.group); this.h = []; this.n = 0; this.t = 0; this.lodD = 13; this.sh = this.blobs(scene); this.env = null; }
  blobs(scene) { const c = cvs(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.5, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), 72); m.frustumCulled = false; m.renderOrder = 1; m.count = 0; scene.add(m); this.bm = new THREE.Matrix4(); return m; }
  // o : { hero, av, names, looks }
  setup(P, kits, seed, o) {
    o = o || {}; const r = T.rng(seed || 7), nums = [10, 7, 9, 11, 8, 6, 14, 20, 3, 5, 2], dn = [4, 5, 3, 2, 6, 8, 15, 21, 7, 9, 11]; let a = 0, d = 0, ia = 0; this.n = P.length;
    while (this.h.length < P.length) { const h = new Human(this.group); this.h.push(h); if (this.env) this.setEnv(this.env, h); }
    this.h.forEach((h, i) => h.show(i < P.length));
    P.forEach((p, i) => {
      const gk = p.role === 'k', h = this.h[i], hero = i === o.hero, g = !!p.g && !p.team, k = gk ? kits.gk : g ? kits.gk2 || (kits.gk2 = tenueGB(kits)) : p.team ? kits.them : kits.us, team = p.team ? o.them : o.us; let L = look(r, gk || g), nm = NAMES[Math.floor(r() * NAMES.length)], nu = gk || g ? 1 : p.team ? dn[d++ % 11] : nums[a++ % 11];
      if (team && team.length) { const q = gk || g ? team[0] : team[1 + (p.team ? d - 1 : ia++) % (team.length - 1)]; if (q) { L = look(T.rng(q.s), gk || g); nm = q.n; nu = q.k; } }
      if (o.av && o.av.f && !L.f) L = femme(L); /* on joue avec une femme : c'est du football féminin, les deux équipes */
      if (hero && o.av) { L = o.av; nm = (!o.av.name || o.av.name === 'Toi') && T.tr ? T.tr('Toi') : o.av.name; nu = o.av.num; } else if (o.av && !p.team && nu === o.av.num) nu = nu % 28 + 2;
      h.gk = gk; h.cle = ''; h.px = h.yw = undefined; h.dress(k, L, { gk: gk || g, num: nu, name: nm }); h.pose = null; h.hero = hero; h.bg = !!p.bg; h.off = false; h.body.castShadow = h.head.castShadow = h.hair.castShadow = !p.bg; p.nm = nm; p.nu = nu; p.lf = L.foot ? 1 : 0; p.cel = hero ? L.cel : null;
    });
    this.glow();
  }
  setEnv(e, one) { this.env = e; for (const h of one ? [one] : this.h) for (const m of [h.mB, h.mH, h.mC, h.mF]) { m.envMap = e; m.envMapIntensity = .55; m.needsUpdate = true; } }
  glow() {}
  // Milieu des deux gants : c'est là que se trouve le ballon quand le gardien le tient.
  hands(i, o) { const h = this.h[i]; if (!h || h.off) return false; const L = h.b.haL.matrixWorld.elements, R = h.b.haR.matrixWorld.elements, l = h.b.elL.matrixWorld.elements, r = h.b.elR.matrixWorld.elements, one = h.throwing ? 0 : .5, w = 1 - one; o.x = (L[12] + (L[12] - l[12]) * .42) * one + (R[12] + (R[12] - r[12]) * .42) * w; o.y = (L[13] + (L[13] - l[13]) * .42) * one + (R[13] + (R[13] - r[13]) * .42) * w; o.z = (L[14] + (L[14] - l[14]) * .42) * one + (R[14] + (R[14] - r[14]) * .42) * w; return true; }
  // Coupe franche : les personnages ne glissent pas d'une pose à l'autre, ni d'un bout à l'autre du terrain.
  saut() { for (const h of this.h) { h.pose = null; h.cle = ''; h.px = h.yw = h.py = undefined; } }
  shadows(v) { this.sv = v; for (const h of this.h) h.body.castShadow = h.head.castShadow = h.hair.castShadow = v; }
  update(F, dt, ball, cam) {
    this.t += dt; const t = this.t, m = this.bm; let nb = 0; if (cam) cam.getWorldDirection(this.cd = this.cd || new THREE.Vector3());
    for (let i = 0; i < this.n; i++) {
      const f = F[i], h = this.h[i];
      if (cam) { // hors champ, ou collé devant la caméra : ni calcul ni dessin
        const dx = f.x - cam.position.x, dz = f.z - cam.position.z, fl = Math.hypot(this.cd.x, this.cd.z) || 1, w = (dx * this.cd.x + dz * this.cd.z) / fl, l = Math.abs(dx * this.cd.z - dz * this.cd.x) / fl, w3 = w * fl + (f.y + 1 - cam.position.y) * this.cd.y, tv = Math.tan(cam.fov * Math.PI / 360), off = w < (h.bg ? h.off ? 3 : 1 : -2) || w3 > 3 && (l > w3 * tv * cam.aspect * 1.06 + 1.1 || Math.abs((f.y + 1 - cam.position.y) * fl - w * this.cd.y) > w3 * tv * 1.06 + 1.3) || this.clair > 0 && f.team === 1 && w > 0 && w < this.clair && l < 2.6 || this.pres > 0 && !h.gk && dx * dx + dz * dz < this.pres * this.pres;
        if (off !== h.off) { h.off = off; h.show(!off); h.pose = null; h.cle = ''; } if (off) { h.px = undefined; continue; }
      }
      // sens et distance vraiment parcourus depuis l'image précédente : ce sont eux qui font tourner les jambes
      if (h.yw === undefined || h.px === undefined || !(dt > 0)) h.yw = f.yaw; else { const d = wr(f.yaw - h.yw), l = dt * 17; h.yw = Math.abs(d) > l ? wr(h.yw + (d > 0 ? l : -l)) : f.yaw; f.yaw = h.yw; } // personne ne tourne plus vite qu'un vrai corps
      f.gk = h.gk; f.s = h.scale; { const ex = f.x - h.px, ez = f.z - h.pz; let dl = Math.sqrt(ex * ex + ez * ez); if (!h.lk) h.lk = [{ on: false, x: 0, z: 0, ox: 0, oz: 0 }, { on: false, x: 0, z: 0, ox: 0, oz: 0 }]; if (!(dl < 1.5)) { dl = 0; for (const k of h.lk) { k.on = false; k.ox = k.oz = 0; } } h.px = f.x; h.pz = f.z; if (f.vx !== undefined && f.v > .3) { let q = Math.atan2(f.vx, f.vz) - f.yaw - (h.q || 0); q = Math.atan2(Math.sin(q), Math.cos(q)); q = (h.q || 0) + q * (h.lw > .1 ? Math.min(1, dt * 12) : 1); h.q = Math.atan2(Math.sin(q), Math.cos(q)); if (ex * f.vx + ez * f.vz < 0) dl = -dl; } if (h.ph === undefined) h.ph = i * .37; h.ph += dl / (h.scale * allure(f.v / h.scale, h.q || 0).L); f.ph = h.ph; f.q = h.q || 0; }
      h.throwing = f.anim === 'throw'; if (f.lf === undefined) f.lf = h.a.foot ? 1 : 0; const P = target(f, t);
      // regard vers le ballon, inclinaison dans les virages
      if (ball) { let a = Math.atan2(ball.x - f.x, ball.z - f.z) - f.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const d = Math.hypot(ball.x - f.x, ball.z - f.z), w = /move|crochet|leurre|ecran|touche|kick|pass|ctrl|jump|slide|clap|call|hold|pique|heurt/.test(f.anim) ? 1 : 0; h.look = lerp(h.look || 0, clamp(a, -1.15, 1.15) * w * (Math.abs(a) > 2.3 ? .3 : 1), Math.min(1, dt * 8)); P[9] += h.look * .85; if (w) P[8] += clamp(.42 - d * .045, 0, .42) + (ball.y > 1.6 ? -.25 : 0); }
      if (h.py !== undefined && dt > 0) { let w = f.yaw - h.py; w = Math.atan2(Math.sin(w), Math.cos(w)) / Math.max(dt, .008); h.lean += (clamp(-w * f.v * .021, -.34, .34) - h.lean) * Math.min(1, dt * 7); const ac = (f.v - (h.pv || 0)) / Math.max(dt, .008); h.acc = lerp(h.acc || 0, clamp(ac * .025, -.30, .30), Math.min(1, dt * 7)); if (f.anim === 'move' || f.anim === 'kick') { P[2] += h.lean; P[26] += h.acc * Math.cos(h.q || 0); }
        if (f.v < .5 && !act && Math.abs(w) > .7) { h.tp = (h.tp || 0) + Math.abs(w) * dt * .55; const a = Math.sin(2 * Math.PI * h.tp), k = clamp(Math.abs(w) / 3, .2, 1), l = Math.max(0, a) * k, m = Math.max(0, -a) * k; P[20] += l * .75; P[18] -= l * .42; P[24] += m * .75; P[22] -= m * .42; } } // il pivote en petits pas, pas comme une toupie
      h.py = f.yaw; h.pv = f.v;
      const lw = f.v > .25 ? (1 - act) * doux(f.v, .25, .9) : 0; h.lw = lerp(h.lw || 0, lw, 1 - Math.exp(-dt * 16)); const k = 1 - Math.exp(-dt * (f.at < .7 && FAST[f.anim] || lerp(15, 30, h.lw))); if (!h.pose) h.pose = P.slice(); else for (let j = 0; j < NP; j++) h.pose[j] += (P[j] - h.pose[j]) * k;
      const an = f.anim, fr = an === 'kick' || an === 'pass', cr = an === 'crochet', vb = ball && (an === 'ctrl' && (!f.ax || f.ax === 3) || an === 'pique' || cr), Q = h.lw > .02 || fr || vb ? copie(h.pose) : h.pose; // les pieds sont replacés après l'adoucissement de la pose
      if (h.lw > .02) { const cr = f.gk ? 1 : f.team && f.def !== 0 ? 1 - doux(f.v, 2.4, 4.4) : 0; jambes(Q, h.ph, h.q || 0, allure(f.v / h.scale, h.q || 0, cr), h.lw, -(h.acc || 0) * .5, h, f, dt); } else h.lk[0].on = h.lk[1].on = false;
      if (fr) frappe(Q, f, h); else if (vb) versBallon(Q, f, h, ball, cr ? doux(f.at, -.10, -.02) * (1 - doux(f.at, .05, .16)) : an === 'ctrl' ? doux(f.at, -.20, -.04) * (1 - (f.ax === 3 ? doux(f.at, .26, .46) : doux(f.at, .08, .30))) : doux(f.at, 0, .09) * (1 - doux(f.at, .2, .5)), an === 'ctrl' || cr); raccord(h, Q, f, dt); h.apply(Q, f);
      let hi = 0, xs = 0, pr = 0; if (cam) { const e = h.b.chest.matrixWorld.elements, d = Math.hypot(e[12] - cam.position.x, e[13] - cam.position.y, e[14] - cam.position.z); hi = d < this.lodD * (h.lod === 'hi' ? 1.12 : 1); xs = d > 21 * (h.lod === 'xs' ? .92 : 1); pr = this.lodD < 7 ? d < 4 ? 1 : 0 : d < 4.5 * (h.lp > 1 ? 1.12 : 1) ? 2 : d < 6 * (h.lp ? 1.12 : 1) ? 1 : 0; } h.setLod(hi ? 'hi' : xs ? 'xs' : 'lo', pr); if (this.sv) { const c = !h.bg && (h.gk || !ball || Math.hypot(ball.x - f.x, ball.z - f.z) < 7); if (h.body.castShadow !== c) h.body.castShadow = h.head.castShadow = h.hair.castShadow = c; } // seuls les joueurs près du ballon ont une vraie ombre
      const e = h.b.hips.matrixWorld.elements, down = clamp(1.25 - e[13], 0, 1), w = 1.05 + down * 1.1; m.makeScale(w, 1, w).setPosition(e[12], .028, e[14]); this.sh.setMatrixAt(nb++, m);
      for (const s of ['anL', 'anR']) { const q = h.b[s].matrixWorld.elements, y = q[13] - .1; if (y < .35) { const z = .52 * (1 - y * 2); m.makeScale(z, 1, z).setPosition(q[12], .03, q[14]); this.sh.setMatrixAt(nb++, m); } }
    }
    this.sh.count = nb; this.sh.instanceMatrix.needsUpdate = true;
  }
}

/* ================= Petites géométries réutilisées par les décors ================= */
function merge(list) { let n = 0, m = 0; for (const g of list) { n += g.attributes.position.count; m += g.index.count; } const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), I = new (n > 65535 ? Uint32Array : Uint16Array)(m); let a = 0, b = 0; for (const g of list) { P.set(g.attributes.position.array, a * 3); Nn.set(g.attributes.normal.array, a * 3); const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[b + i] = ix[i] + a; a += g.attributes.position.count; b += ix.length; } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); G.setIndex(new THREE.BufferAttribute(I, 1)); return G; }
const sph = (r, x, y, z, sx, sy, sz, w, h) => { const g = new THREE.SphereGeometry(r, w || 14, h || 10); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); return g; };

Object.assign(T, { GEO, Squad, Human, loadHumans: load, mergeGeo: merge, sph, RIM, SKINS, HAIRS, EYES, STYLES, BEARDS, SILS, CELEB, DEF_AV, NAMES });
})(window);
