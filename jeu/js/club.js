// KickLine Soccer — clubs, blasons, saisons, coupe, transferts et progression du joueur (aucun rendu).
(function (root) {
'use strict';
const T = root.TG, { rng, clamp } = T;

// nom, sigle, couleur A, couleur B, short, motif du maillot, forme et symbole du blason, stade, commanditaire, image du blason (img/blasons/NN.webp), force
// Clubs inspirés des vrais (ville, surnom, couleurs). Blasons et commanditaires inventés : aucun écusson réel n'est copié.
const RAW = [
  [ // Division 3
    ['Bordeaux Marine', 'BXM', '#1c2347', '#f7f9fa', '#1c2347', 5, 0, 'grape', 3, 'CHAI', 29, 52], ['Rouen Diables', 'RDI', '#c4202b', '#f7f9fa', '#f7f9fa', 0, 0, 'tower', 0, 'FAÏENCE', 7, 46],
    ['Caen Normandie', 'CNO', '#2b56a8', '#b3202c', '#2b56a8', 1, 0, 'bridge', 0, 'BOCAGE', 8, 49], ['Concarneau Thoniers', 'CTH', '#0f6f9c', '#f7f9fa', '#f7f9fa', 4, 0, 'wave', 1, 'MARÉE', 12, 44],
    ['Martigues Sang et Or', 'MSO', '#c22a26', '#f2c53d', '#c22a26', 10, 0, 'boat', 1, 'CALANQUE', 11, 43], ['Sochaux Lionceaux', 'SLI', '#f0c52e', '#17407a', '#17407a', 0, 0, 'wheel', 0, 'FRANCHE', 4, 48],
    ['Le Puy Auvergne', 'LPA', '#17181a', '#f1e4c8', '#17181a', 5, 0, 'peak', 2, 'LENTILLE', 6, 42], ['Versailles Royal', 'VRO', '#1f3f86', '#d9c27a', '#f7f9fa', 3, 0, 'tower', 0, 'ORANGERIE', 16, 45],
    ['Aubagne Garlaban', 'AGA', '#7f6cc0', '#f3e7b3', '#f7f4ec', 5, 0, 'sun', 1, 'LAVANDE', 17, 40], ['Orléans Guêpes', 'OGU', '#f2c62a', '#17181a', '#17181a', 2, 0, 'wave', 0, 'VINAIGRE', 25, 47]
  ],
  [ // Division 2
    ['Sainté Verts', 'STV', '#14854a', '#f7f9fa', '#f7f9fa', 0, 0, 'drop', 3, 'RUBAN', 0, 66], ['Bastia Corsica', 'BCO', '#1d4fa3', '#f7f9fa', '#1d4fa3', 0, 0, 'anchor', 1, 'MAQUIS', 1, 60],
    ['Nancy Chardons', 'NCH', '#c4201b', '#f7f9fa', '#f7f9fa', 4, 0, 'star', 3, 'MIRABELLE', 3, 58], ['Montpellier Paillade', 'MPA', '#1f3163', '#ee7b2c', '#1f3163', 10, 0, 'sun', 3, 'PARASOL', 5, 64],
    ['Clermont Volcans', 'CVO', '#b3202f', '#23408e', '#23408e', 3, 0, 'crown', 2, 'PUY VERT', 10, 62], ['Reims Champagne', 'RCH', '#c8202b', '#f7f9fa', '#f7f9fa', 9, 0, 'tower', 3, 'BISCUIT', 14, 65],
    ['Laval Tango', 'LTA', '#ee7420', '#17181a', '#17181a', 0, 0, 'tower', 0, 'TERROIR', 15, 57], ['Grenoble Alpes', 'GAL', '#1b459c', '#f7f9fa', '#f7f9fa', 11, 0, 'peak', 2, 'SOURCE', 18, 59],
    ['Pau Béarnais', 'PBE', '#f0c62f', '#23408e', '#23408e', 8, 0, 'rosace', 0, 'GAVE', 19, 56], ['Annecy Savoie', 'ASA', '#c8202b', '#f7f9fa', '#c8202b', 0, 0, 'peak', 2, 'RIVAGE', 35, 55]
  ],
  [ // Division 1
    ['Paris Club', 'PAC', '#14285a', '#d2202f', '#14285a', 10, 0, 'tower', 3, 'LUMIÈRE', 20, 82], ['Olympus Massilia', 'OMA', '#f7f9fa', '#2f9bd6', '#f7f9fa', 9, 0, 'boat', 3, 'MISTRAL', 21, 79],
    ['Olympus Lyon', 'OLY', '#f7f9fa', '#1b3f8f', '#f7f9fa', 11, 0, 'lion', 3, 'TRABOULE', 22, 78], ['Lille Dogues', 'LDO', '#c4182a', '#1b2b55', '#1b2b55', 9, 0, 'star', 3, 'BRADERIE', 23, 77],
    ['Royal Monaco', 'RMO', '#d3202c', '#f7f9fa', '#d3202c', 4, 0, 'crown', 1, 'RIVIERA', 24, 80], ['Nice Aiglons', 'NIA', '#c4201b', '#17130f', '#17130f', 1, 0, 'flame', 1, 'GALETS', 9, 75],
    ['Rennes Hermines', 'RHE', '#c8201c', '#17181a', '#17181a', 3, 0, 'leaf', 3, 'KERMESSE', 26, 74], ['Lens Sang et Or', 'LSO', '#f2bd1c', '#c0201d', '#17181a', 1, 0, 'flame', 3, 'HOUILLE', 27, 76],
    ['Racing Alsace', 'RAL', '#1f7fd0', '#f7f9fa', '#f7f9fa', 0, 0, 'bridge', 3, 'BRETZEL', 28, 72], ['Nantes Canaris', 'NCA', '#f6d82a', '#1c6a35', '#f6d82a', 0, 0, 'leaf', 3, 'BEURRE', 2, 70]
  ],
  [ // Ligue d’Europe
    ['Royal Madrid', 'RMA', '#fbfbf8', '#d9a836', '#fbfbf8', 9, 0, 'crown', 4, 'CASTIZO', 30, 95], ['Barca Blaugrana', 'BCB', '#1b3f94', '#a8123e', '#1b3f94', 1, 0, 'sun', 4, 'RAMBLA', 31, 94],
    ['London Gunners', 'LGU', '#d8182a', '#f7f9fa', '#f7f9fa', 9, 0, 'bridge', 4, 'TOWPATH', 13, 91], ['Manchester Devils', 'MDE', '#cc1c22', '#17181a', '#f7f9fa', 0, 0, 'bee', 4, 'COTTON', 33, 86],
    ['Mersey Reds', 'MRE', '#c0101f', '#e6c15a', '#c0101f', 0, 0, 'anchor', 4, 'MERSEYSIDE', 34, 92], ['Bavaria Munich', 'BMU', '#d8152c', '#f7f9fa', '#d8152c', 7, 0, 'peak', 4, 'BIERGARTEN', 38, 93],
    ['Milano Nerazzurra', 'MNZ', '#15181c', '#1f5fc4', '#15181c', 1, 0, 'tower', 4, 'MODA', 36, 90], ['Juve Torino', 'JUT', '#f7f9fa', '#15181c', '#f7f9fa', 1, 0, 'tower', 4, 'OFFICINA', 37, 88],
    ['Napoletano', 'NAP', '#1b9ad8', '#f7f9fa', '#f7f9fa', 0, 0, 'wave', 4, 'AZULEJO', 32, 87], ['Amsterdam Lanciers', 'ALA', '#f7f9fa', '#d0202c', '#f7f9fa', 10, 0, 'tulip', 4, 'TULIP', 39, 84]
  ]
];
const CLUBS = []; RAW.forEach((D, d) => D.forEach((c, i) => CLUBS.push({ id: d * 10 + i, n: c[0], s: c[1], a: c[2], b: c[3], sh: c[4], pt: c[5], cf: c[6], cs: c[7], v: c[8], sp: c[9], im: c[10], str: c[11] })));
// Championnats (ligues.js) : les clubs nouveaux reçoivent l'id 1000 + ligue × 30 + division × 10 + rang.
const BY = {}, LG = {}, c6 = q => '#' + (q.length === 3 ? q.replace(/./g, '$&$&') : q), SK = { s: 'star', a: 'anchor', l: 'leaf', d: 'drop', w: 'wheel', u: 'sun', p: 'peak', t: 'tower', b: 'bridge', f: 'flame', c: 'crown', v: 'wave', L: 'lion', B: 'bee', o: 'boat', g: 'grape', T: 'tulip', r: 'rosace' };
const SPS = 'AZUR,COMÈTE,BOUSSOLE,CARAVELLE,TAMBOUR,GRANIT,HORIZON,PASTEL,FANAL,ORAGE,SAFRAN,ROCAILLE,TOUCAN,MÉTÉORE,VOILURE,BRASERO'.split(',');
for (const c of CLUBS) BY[c.id] = c;
T.LGD.forEach(([k, n, co, lv, D], L) => {
  LG[k] = { k, n, co, lv, D: D.map(([lo, hi, list], t) => { const q = list.split(','), ids = q.map((z, i) => {
    if (z[0] === '#') return parseInt(z.slice(1), 10); const [nm, a, b, pt, cs] = z.split(':'), id = 1000 + L * 30 + t * 10 + i, w = nm.split(' '), A = c6(a), B = c6(b), str = Math.round(hi - (hi - lo) * i / (q.length - 1));
    const c = { id, n: nm, s: (w.length > 1 ? w[0].slice(0, 2) + w[w.length - 1][0] : nm.slice(0, 3)).toUpperCase(), a: A, b: B, sh: [B, A, '#f7f9fa'][(i + L) % 3], pt: +pt, cf: [0, 1, 3, 0, 2, 0, 3, 1][(i * 3 + L) % 8], cs: SK[cs], v: str >= 86 ? 4 : /[avob]/.test(cs) && str < 80 ? 1 : cs === 'p' ? 2 : str >= 66 ? 3 : 0, sp: SPS[(i * 7 + L * 3) % 16], str }; CLUBS.push(c); BY[id] = c; return id;
  }); return { n: D.length === 1 ? 'Championnat' : `Division ${D.length - t}`, lo, hi, ids }; }) };
});
const PATTERNS = ['Uni', 'Rayures', 'Cercles', 'Moitiés', 'Écharpe', 'Chevron', 'Fines rayures', 'Couleurs fondues', 'Damier', 'Épaules', 'Bande centrale', 'Bande poitrine'];
const SHAPES = ['Écu', 'Rond', 'Losange', 'Blason carré'];
const SYM = {
  star: '<path d="m50 27 6.500 14 15.500 1.800-11.500 10.400 3.200 15.300L50 60.800l-13.700 7.700 3.200-15.300L28 42.800 43.500 41Z"/>', anchor: '<path d="M50 28a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm-3 12h6v5h10v6H53v14c7-1 12-5 14-11l-5 1 7-12 5 13-4-1c-3 11-11 17-20 17s-17-6-20-17l-4 1 5-13 7 12-5-1c2 6 7 10 14 11V51H37v-6h10Z"/>', leaf: '<path d="M50 25c17 12 20 26 12 37-3 4-7 6-10 6l1 7h-6l1-7c-3 0-7-2-10-6-8-11-5-25 12-37Zm0 12v24" stroke-width="3"/>', drop: '<path d="M50 24c10 15 17 23 17 33a17 17 0 0 1-34 0c0-10 7-18 17-33Z"/>', wheel: '<path fill-rule="evenodd" d="M50 28a21 21 0 1 1 0 42 21 21 0 0 1 0-42Zm-3 7a14.500 14.500 0 0 0-11 11h11Zm6 0v11h11a14.500 14.500 0 0 0-11-11ZM36 52a14.500 14.500 0 0 0 11 11V52Zm17 0v11a14.500 14.500 0 0 0 11-11Z"/>',
  sun: '<circle cx="50" cy="49" r="11"/><path d="M47 24h6v10h-6Zm0 40h6v10h-6ZM25 46h10v6H25Zm40 0h10v6H65ZM31 33l4-4 7 7-4 4Zm27 27 4-4 7 7-4 4Zm-23 7-4-4 7-7 4 4Zm27-27-4-4 7-7 4 4Z"/>', peak: '<path d="m24 68 18-34 9 15 6-9 19 28Zm18-22-4 8 5-2 4 3 1-4Z" fill-rule="evenodd"/>', tower: '<path d="M34 70V44h-3V32h7v5h5v-5h14v5h5v-5h7v12h-3v26H55V58a5 5 0 0 0-10 0v12Z"/>', bridge: '<path d="M22 58h56v7H70v7h-7v-7a13 13 0 0 0-26 0v7h-7v-7h-8Zm2-3c10-2 16-9 18-22h4c2 11 6 11 8 0h4c2 13 8 20 18 22Z"/>', flame: '<path d="M52 23c2 11 16 17 16 32a18 18 0 0 1-36 0c0-8 5-12 7-19 4 3 5 6 5 10 5-6 8-13 8-23Z"/>',
  crown: '<path d="m26 38 12 10 12-17 12 17 12-10-5 25H31Zm5 28h38v6H31Z"/>', wave: '<path d="M24 45c7-9 14-9 20 0 5 7 10 7 16 0s12-7 16-2v9c-5-4-10-3-15 3-7 8-15 8-22-1-5-6-10-5-15 1Zm0 17c7-9 14-9 20 0 5 7 10 7 16 0s12-7 16-2v9c-5-4-10-3-15 3-7 8-15 8-22-1-5-6-10-5-15 1Z"/>', lion: '<path d="M34 34c5-7 14-10 22-7 9 3 15 11 14 20l5 6-6 3c-2 8-9 15-19 15-12 0-20-8-20-18 0-3 1-6 2-8l-5-7Zm19 8 7-2-1 5-6 1Z" fill-rule="evenodd"/>', boat: '<path d="M52 22v36h20C70 42 62 29 52 22Zm-5 8C39 38 34 48 33 58h14ZM27 62h46c-3 8-9 12-16 12H42c-7 0-12-4-15-12Z"/>', grape: '<path d="M50 24c8-5 15-4 19 1-6 5-13 6-19 3l-2-1Z"/><circle cx="38" cy="38" r="7"/><circle cx="52" cy="37" r="7"/><circle cx="64" cy="42" r="7"/><circle cx="44" cy="50" r="7"/><circle cx="57" cy="52" r="7"/><circle cx="50" cy="64" r="7"/>', tulip: '<path d="M50 24c4 5 6 9 6 13 3-5 6-8 11-10 2 14-2 25-14 27v8c4-5 10-7 17-6-2 9-9 13-20 13s-18-4-20-13c7-1 13 1 17 6v-8C35 52 31 41 33 27c5 2 8 5 11 10 0-4 2-8 6-13Z"/>', rosace: '<g fill-rule="evenodd"><path d="M50 24a24 24 0 1 1 0 48 24 24 0 0 1 0-48Zm0 5a19 19 0 1 0 0 38 19 19 0 0 0 0-38Z"/><circle cx="50" cy="48" r="5"/><path d="M50 31c4 4 4 8 0 11-4-3-4-7 0-11Zm0 34c-4-4-4-8 0-11 4 3 4 7 0 11ZM33 48c4-4 8-4 11 0-3 4-7 4-11 0Zm34 0c-4 4-8 4-11 0 3-4 7-4 11 0ZM38 36c6 0 8 3 8 8-5 0-8-3-8-8Zm24 24c-6 0-8-3-8-8 5 0 8 3 8 8Zm0-24c0 6-3 8-8 8 0-5 3-8 8-8ZM38 60c0-6 3-8 8-8 0 5-3 8-8 8Z"/></g>', bee: '<path d="M44 34a7 7 0 0 1 12 0l-2 4h-8Zm-5 9h22l2 7H37Zm-2 11h26l-1 7H38Zm3 11h20c-3 6-7 9-10 9s-7-3-10-9ZM35 42 22 33c-5 6-1 14 13 14Zm30 0 13-9c5 6 1 14-13 14Z"/>'
};
const SYMN = { star: 'Étoile', anchor: 'Ancre', leaf: 'Feuille', drop: 'Goutte', wheel: 'Roue', sun: 'Soleil', peak: 'Pic', tower: 'Tour', bridge: 'Pont', flame: 'Flamme', crown: 'Couronne', wave: 'Vague', lion: 'Lion', bee: 'Abeille', boat: 'Voilier', grape: 'Raisin', tulip: 'Tulipe', rosace: 'Rosace' };
const SHP = ['M50 4C62 12 78 14 94 14V56C94 84 76 102 50 113C24 102 6 84 6 56V14C22 14 38 12 50 4Z', 'M50 5a53 53 0 1 1 0 106A53 53 0 0 1 50 5Z', 'M50 2 96 58 50 114 4 58Z', 'M10 8h80l6 13-4 68-42 23L8 89 4 21Z'];
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, lum = c => { const [r, g, b] = hex(c).map(v => Math.pow(v / 255, 2.2)); return .21 * r + .72 * g + .07 * b; };
const cdist = (a, b) => { const p = hex(a), q = hex(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 441; };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Les 40 clubs ont une image (planche reçue ou outils/images/blasons.py) ; les nations et les clubs créés dans d'anciennes parties sont dessinés.
const shade = (h, k) => '#' + hex(h).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('');
function crest(c) {
  if (c.im !== undefined) return `img/blasons/${String(c.im).padStart(2, '0')}.webp`; const key = c.id + c.a + c.b + c.cf + c.cs, k = CR.get(key); if (k) return k;
  const dr = c.fl && T.Pays && T.Pays.data ? T.Pays.data(DRA[c.k] || c.k) : '', sy = cdist(c.a, c.b) < .25 ? (lum(c.a) > .4 ? '#1c2427' : '#f3e8cf') : c.b, p = SHP[c.cf], id = 'b' + (CR.size + 1), z = s => `translate(50 58) scale(${s}) translate(-50 -58)`, g = SYM[c.cs] || SYM.star;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 116" width="200" height="232"><defs><clipPath id="${id}"><path d="${p}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".24"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${shade(sy, .22)}"/><stop offset="1" stop-color="${shade(sy, -.14)}"/></linearGradient></defs><path d="${p}" fill="${shade(c.a, -.62)}"/><path d="${p}" transform="${z(.955)}" fill="${sy}"/><path d="${p}" transform="${z(.955)}" fill="url(#${id}g)"/><path d="${p}" transform="${z(.865)}" fill="${shade(c.a, -.5)}"/><g transform="${z(.84)}"><path d="${p}" fill="${c.a}"/><g clip-path="url(#${id})"><path d="M50 0h52v116H50Z" fill="#000" opacity=".15"/></g><path d="${p}" fill="url(#${id}g)"/></g>${c.fl ? `<g transform="${z(.84)}"><g clip-path="url(#${id})"><path d="M0 0h100v116H0Z" fill="${c.a}"/>${dr ? `<image href="${dr}" x="-4" width="108" height="116" preserveAspectRatio="none"/>` : `<path d="M50 0h50v116H50Z" fill="${c.b}"/>`}</g><path d="${p}" fill="url(#${id}g)"/></g></svg>` : `<g transform="translate(50 56) scale(1.06) translate(-50 -48)"><g transform="translate(1.300 2)" fill="#000" stroke="#000" stroke-width="0" opacity=".34">${g}</g><g fill="url(#${id}s)" stroke="${sy}" stroke-width="0">${g}</g></g></svg>`}`; if (!c.fl || dr) CR.set(key, s); return s;
}
const CR = new Map();
function numCol(c) { const mix = c.pt ? (lum(c.a) + lum(c.b)) / 2 : lum(c.a); const o = ['#fffaf0', '#15191b', c.b]; let b = o[0], d = -1; for (const q of o) { const v = Math.min(Math.abs(lum(q) - lum(c.a)), c.pt && c.pt !== 9 ? Math.abs(lum(q) - lum(c.b)) + .25 : 1) + (q === c.b && !c.pt ? .12 : 0); if (v > d) { d = v; b = q; } } void mix; return b; }
const kitOf = c => ({ shirt: c.a, b: c.b, pt: c.pt, shorts: c.sh, socks: c.a, k2: c.b, num: numCol(c), sleeve: c.pt === 9 || c.pt === 5 ? null : null, crest: crest(c), sp: c.sp });
// Part du maillot dont la couleur est la même des deux côtés (0 à 1), motifs compris : rayures et moitiés comptent leurs deux couleurs.
const PB = [0, .5, .5, .5, .2, .2, .2, .4, .5, .25, .3, .25];
function clash(p, q) { const w = k => [[k.shirt, 1 - (PB[k.pt] || 0)], [k.b, PB[k.pt] || 0]]; let s = 0; for (const [c, x] of w(p)) for (const [d, y] of w(q)) if (cdist(c, d) < .3) s += Math.min(x, y); return Math.min(1, s); }
function kits(us, them) {
  const u = kitOf(us); let t = kitOf(them);
  if (cdist(us.a, them.a) < .36 || clash(u, t) > .4) { // tenue extérieure : la couleur la plus éloignée de la nôtre, leur seconde couleur en premier choix
    const o = [them.b, '#f7f4ec', '#1b2226', '#e2b23a', '#2f8fd6'].map((a, i) => [a, Math.min(cdist(a, us.a), cdist(a, us.b) + (PB[us.pt] > .3 ? .05 : .25)) + (i ? 0 : .08)]).sort((a, b) => b[1] - a[1])[0][0], tr = cdist(o, them.a) > .25 ? them.a : '#1b2226';
    const q = Object.assign({}, them, { a: o, b: tr, sh: o, pt: PB[them.pt] > .3 ? 0 : them.pt === 9 ? 0 : them.pt }); t = kitOf(q); t.crest = crest(them);
  }
  const gk = ['#f2c230', '#e66a9c', '#3fae6a', '#8f8f97', '#f07a2a'].map(a => [a, Math.min(cdist(a, u.shirt), cdist(a, t.shirt))]).sort((a, b) => b[1] - a[1])[0][0];
  return { us: u, them: t, gk: { shirt: gk, b: '#1b2226', pt: 0, shorts: '#1b2326', socks: gk, k2: '#1b2226', num: '#15191b', crest: t.crest, sp: them.sp } };
}

/* ---------- Nations : code, nom, sigle, couleur A, couleur B, short, niveau, noms de famille (NOMS) ---------- */
// Les 145 autres sont dans ligues.js (NAT2), à la suite de celles-ci : l'id d'une nation dépend de son rang.
const NRAW = [['fr', 'France', 'FRA', '#1d3a86', '#f7f9fa', '#f7f9fa', 93, 0], ['dz', 'Algérie', 'ALG', '#f7f9fa', '#0a7a3f', '#f7f9fa', 80, 1], ['ma', 'Maroc', 'MAR', '#c1272d', '#0a6a3a', '#0a6a3a', 87, 1], ['tn', 'Tunisie', 'TUN', '#d2202f', '#f7f9fa', '#d2202f', 75, 1],
  ['sn', 'Sénégal', 'SEN', '#f7f9fa', '#0a8a45', '#f7f9fa', 83, 2], ['ci', 'Côte d’Ivoire', 'CIV', '#f08a24', '#0a8a55', '#f7f9fa', 80, 2], ['ml', 'Mali', 'MLI', '#f2cf2a', '#0a8a45', '#0a8a45', 74, 2], ['cm', 'Cameroun', 'CMR', '#0a7a4a', '#d2202f', '#d2202f', 76, 2],
  ['gn', 'Guinée', 'GUI', '#d2202f', '#f2cf2a', '#f2cf2a', 71, 2], ['cd', 'RD Congo', 'COD', '#2f8fe0', '#d2202f', '#2f8fe0', 74, 2], ['ng', 'Nigeria', 'NGA', '#0a8a45', '#f7f9fa', '#0a8a45', 79, 2], ['gh', 'Ghana', 'GHA', '#f7f9fa', '#d2202f', '#f7f9fa', 74, 2],
  ['pt', 'Portugal', 'POR', '#b8202c', '#0a6a3a', '#0a6a3a', 91, 3], ['es', 'Espagne', 'ESP', '#c1272d', '#f2c230', '#1c2b57', 94, 4], ['it', 'Italie', 'ITA', '#1f5fb8', '#f7f9fa', '#f7f9fa', 87, 5], ['be', 'Belgique', 'BEL', '#c1202c', '#17181a', '#c1202c', 86, 0],
  ['ch', 'Suisse', 'SUI', '#d2202f', '#f7f9fa', '#f7f9fa', 82, 6], ['de', 'Allemagne', 'GER', '#f7f9fa', '#17181a', '#17181a', 89, 6], ['en', 'Angleterre', 'ENG', '#f7f9fa', '#1c2b57', '#1c2b57', 91, 7], ['nl', 'Pays-Bas', 'NED', '#f07a2a', '#17181a', '#f07a2a', 88, 6],
  ['tr', 'Turquie', 'TUR', '#d2202f', '#f7f9fa', '#d2202f', 81, 43], ['pl', 'Pologne', 'POL', '#f7f9fa', '#d2202f', '#d2202f', 78, 8], ['hr', 'Croatie', 'CRO', '#d2202f', '#f7f9fa', '#f7f9fa', 85, 8], ['ro', 'Roumanie', 'ROU', '#f2cf2a', '#23408e', '#f2cf2a', 75, 8],
  ['br', 'Brésil', 'BRA', '#f4d52c', '#0a8a45', '#2456a6', 90, 3], ['ar', 'Argentine', 'ARG', '#8cc8ee', '#f7f9fa', '#17181a', 94, 4], ['co', 'Colombie', 'COL', '#f2cf2a', '#23408e', '#23408e', 84, 4], ['us', 'États-Unis', 'USA', '#f7f9fa', '#1c2b57', '#1c2b57', 79, 7], ['jp', 'Japon', 'JPN', '#1c3f96', '#f7f9fa', '#1c3f96', 82, 9],
  ['eg', 'Égypte', 'EGY', '#c1272d', '#17181a', '#f7f9fa', 81, 27], ['mx', 'Mexique', 'MEX', '#0a7a4a', '#f7f9fa', '#f7f9fa', 82, 4], ['ca', 'Canada', 'CAN', '#d2202f', '#f7f9fa', '#d2202f', 78, 7], ['cr', 'Costa Rica', 'CRC', '#d2202f', '#23408e', '#23408e', 74, 4],
  ['gt', 'Guatemala', 'GUA', '#f7f9fa', '#5aa9e0', '#f7f9fa', 66, 4], ['hn', 'Honduras', 'HON', '#f7f9fa', '#2f8fd6', '#f7f9fa', 69, 4], ['sv', 'Salvador', 'SLV', '#1f4fa8', '#f7f9fa', '#1f4fa8', 65, 4], ['ht', 'Haïti', 'HAI', '#1f4fa8', '#d2202f', '#d2202f', 67, 2],
  ['uy', 'Uruguay', 'URU', '#7ab8e6', '#17181a', '#17181a', 86, 4], ['cl', 'Chili', 'CHI', '#d2202f', '#23408e', '#23408e', 79, 4], ['ec', 'Équateur', 'ECU', '#f2cf2a', '#23408e', '#23408e', 81, 4], ['pe', 'Pérou', 'PER', '#f7f9fa', '#d2202f', '#f7f9fa', 76, 4], ['py', 'Paraguay', 'PAR', '#d2202f', '#f7f9fa', '#23408e', 77, 4],
  ['kr', 'Corée du Sud', 'KOR', '#d2202f', '#17181a', '#17181a', 80, 42], ['sa', 'Arabie saoudite', 'KSA', '#0a7a3f', '#f7f9fa', '#f7f9fa', 73, 27], ['ir', 'Iran', 'IRN', '#f7f9fa', '#d2202f', '#f7f9fa', 78, 41], ['iq', 'Irak', 'IRQ', '#0a7a3f', '#f7f9fa', '#f7f9fa', 71, 27], ['qa', 'Qatar', 'QAT', '#7a1538', '#f7f9fa', '#7a1538', 72, 27], ['ae', 'Émirats', 'UAE', '#f7f9fa', '#d2202f', '#f7f9fa', 70, 27], ['uz', 'Ouzbékistan', 'UZB', '#2f9bd6', '#f7f9fa', '#2f9bd6', 72, 18]];
const NOMS = ['Diallo,Moreau,Benali,Lopes,Koné,Garnier,Traoré,Petit,Haddad,Silva,Roche,Mendy,Faure,Cissé,Lambert,Perrin', 'Benali,Haddad,Belkacem,Mansouri,Zidi,Bakri,Ouali,Slimani,Hamdi,Kaya,Amrani,Demir,Saïdi,Trabelsi,Cherif', 'Diallo,Koné,Traoré,Cissé,Sow,Camara,Baldé,Touré,Sané,Okoye,Mendy,Keita,Mbemba,Owusu,Ndiaye', 'Silva,Lopes,Costa,Fernandes,Pires,Da Costa,Moreira,Rocha,Alves,Barros,Teixeira,Nunes,Ramos,Cardoso', 'Vidal,Romero,Ortega,Castro,Navarro,Molina,Herrera,Suárez,Vega,Ibarra,Peralta,Rojas,Campos,Luna', 'Rossi,Conti,Marino,Greco,Gallo,Ferri,Rinaldi,Moretti,Villa,Serra,Basile,Longo,Fabbri,Sala', 'Meyer,Keller,Vogel,Brandt,Hansen,De Boer,Weber,Krüger,Visser,Huber,Bakker,Lang,Smit,Frei', 'Walker,Hughes,Carter,Bennett,Foster,Harris,Cole,Turner,Parker,Reid,Ward,Mills,Shaw,Brooks', 'Novak,Kowal,Horvat,Marić,Popa,Zieliński,Kovač,Ionescu,Babić,Wójcik,Radu,Jurić,Nowak,Stan', 'Tanaka,Sato,Mori,Ito,Kato,Endo,Ueda,Hara,Ogawa,Abe,Kimura,Nakata,Ono,Sakai',
  'Petrov,Ivanov,Koval,Melnyk,Sokolov,Dimitrov,Bondar,Morozov,Georgiev,Volkov,Kravets,Orlov,Lysenko,Stoyanov', 'Larsen,Nilsson,Berg,Lindqvist,Jensen,Holm,Dahl,Eriksson,Lund,Strand,Nygaard,Sørensen,Bakke,Falk', 'Virtanen,Korhonen,Mäkinen,Tamm,Saar,Kask,Laine,Niemi,Ozols,Bērziņš,Kazlauskas,Jankauskas,Kalniņš,Salo', 'Papadakis,Nikolaou,Georgiou,Vasilakis,Christou,Makris,Pappas,Andreou,Stavrou,Lekkas,Dimas,Karras,Ioannou,Zervas', 'Gashi,Krasniqi,Shehu,Leka,Dervishi,Marku,Prifti,Kola,Lika,Toska,Bushi,Dushku,Hysa,Zeqiri', 'Nagy,Kovács,Tóth,Szabó,Horváth,Varga,Kiss,Molnár,Németh,Farkas,Balogh,Papp,Juhász,Lakatos',
  'Petrosyan,Sargsyan,Hakobyan,Grigoryan,Harutyunyan,Karapetyan,Vardanyan,Manukyan,Avetisyan,Galstyan,Davtyan,Melikyan,Abrahamyan,Hovsepyan', 'Beridze,Kapanadze,Gelashvili,Lomidze,Maisuradze,Tsiklauri,Giorgadze,Bolkvadze,Japaridze,Nozadze,Mchedlidze,Gogoladze,Kiknadze,Sulakauri', 'Guliyev,Mammadov,Kasymov,Rahimov,Hasanov,Abdullaev,Ismailov,Nurmatov,Akhmetov,Saidov,Umarov,Tursunov,Bekov,Safarov', 'Singh,Sharma,Das,Rao,Nair,Thapa,Gurung,Perera,Roy,Pillai,Mehta,Rai,Tamang,Joshi', 'Khan,Ahmed,Hussain,Rahman,Malik,Karim,Akhtar,Qureshi,Butt,Hossain,Noori,Sadat,Latif,Raza', 'Nguyen,Tran,Le,Pham,Hoang,Phan,Vu,Dang,Bui,Do,Ngo,Duong,Ly,Dinh',
  'Boonmee,Srisai,Chaiyasit,Kongsri,Somchai,Prasert,Wongsa,Sok,Chann,Vong,Phommachan,Keo,Suksan,Rattana', 'Santoso,Wijaya,Pratama,Setiawan,Rahman,Ismail,Hidayat,Nugroho,Saputra,Abdullah,Putra,Firmansyah,Hassan,Yusof', 'Santos,Reyes,Cruz,Bautista,Garcia,Mendoza,Torres,Villanueva,Aquino,Dizon,Navarro,Salazar,Ocampo,Pascual', 'Wang,Li,Zhang,Liu,Chen,Yang,Zhao,Huang,Zhou,Wu,Xu,Sun,Lin,Guo', 'Ganbold,Batbold,Enkhbayar,Tumur,Dorj,Bayar,Otgon,Sukh,Erdene,Boldbaatar,Munkh,Tsogt,Altan,Naran', 'Al-Harbi,Nasser,Khalil,Haddad,Mansour,Saleh,Al-Amri,Hamdan,Darwish,Yousef,Khoury,Rashid,Othman,Fares',
  'Otieno,Kamau,Mwangi,Okello,Juma,Mugisha,Habimana,Omondi,Kiprop,Ssekandi,Mushi,Hamisi,Ndayisenga,Barasa', 'Tesfaye,Bekele,Abebe,Girma,Haile,Kebede,Tadesse,Alemu,Mekonnen,Desta,Assefa,Wolde,Lemma,Negash', 'Dlamini,Nkosi,Moyo,Banda,Phiri,Zulu,Mokoena,Ndlovu,Khumalo,Sibanda,Mwale,Tembo,Chirwa,Molefe', '', 'Rakoto,Rabe,Andriamasy,Razafy,Randria,Ravelo,Rasolo,Rajao,Andrianina,Ratsima,Raharison,Ramaro,Rakotobe,Rasamy', '', 'Fifita,Taufa,Leota,Tavita,Sione,Vaka,Masoe,Falani,Toma,Kaltak,Naidu,Waqa,Tupou,Lote', 'Abdi,Hassan,Warsame,Farah,Omar,Yusuf,Ali,Ibrahim,Osman,Adan,Jama,Nur,Elmi,Guled',
  'Jónsson,Einarsson,Gunnarsson,Magnússon,Ólafsson,Stefánsson,Árnason,Bjarnason,Kristinsson,Þórsson,Helgason,Ragnarsson,Hauksson,Pálsson', 'Murphy,Kelly,Byrne,Campbell,Stewart,MacLeod,Davies,Evans,Morgan,Walsh,Ryan,Fraser,Douglas,Owen', 'Borg,Camilleri,Vella,Farrugia,Zammit,Galea,Micallef,Grech,Attard,Spiteri,Cassar,Mifsud,Muscat,Bonnici', 'Jovanović,Petrović,Nikolić,Marković,Ilić,Hadžić,Begić,Pavlović,Stojanović,Popović,Savić,Delić,Kostić,Vuković', 'Novák,Svoboda,Dvořák,Černý,Procházka,Kučera,Veselý,Horák,Němec,Pokorný,Marek,Baláž,Krajčí,Hudák',
  'Rezaei,Karimi,Hosseini,Moradi,Jafari,Ahmadi,Rahimi,Ebrahimi,Azizi,Sharifi,Kazemi,Nazari,Zamani,Bagheri', 'Kim,Lee,Park,Choi,Jung,Kang,Yoon,Lim,Han,Shin,Seo,Kwon,Hwang,Song', 'Yılmaz,Kaya,Demir,Şahin,Çelik,Yıldız,Öztürk,Aydın,Arslan,Doğan,Kılıç,Aslan,Koç,Polat'];
const NATS = NRAW.concat(T.NAT2.map(l => l.split('|'))).map((n, i) => ({ id: i < 100 ? 200 + i : 5000 + i, k: n[0], n: n[1], s: n[2], fl: 1, a: c6(n[3].replace('#', '')), b: c6(n[4].replace('#', '')), sh: c6(n[5].replace('#', '')), pt: 9, cf: 0, cs: 'star', v: 3, sp: '', str: +n[6], nm: +n[7], co: n[8] }));
const ZONE = { eu: 'fr pt es it be ch de en nl tr pl hr ro', af: 'dz ma tn sn ci ml cm gn cd ng gh eg', na: 'us mx ca cr gt hn sv ht', sa: 'br ar co uy cl ec pe py', as: 'jp kr sa ir iq qa ae uz' }; for (const z in ZONE) for (const k of ZONE[z].split(' ')) NATS.find(n => n.k === k).co = z;
// Équipes espoirs : même drapeau, effectif à part ; e = l'id de l'équipe espoirs d'une nation
const ESP = NATS.map((n, i) => Object.assign({}, n, { id: n.e = i < 100 ? 300 + i : 6000 + i, n: n.n + ' Espoirs', str: n.str - 16 }));
for (const n of NATS.concat(ESP)) BY[n.id] = n; const natOf = k => NATS.find(n => n.k === k) || null;
for (const k in LG) if (k !== 'fr') for (const d of LG[k].D) for (const id of d.ids) BY[id].nm = natOf(k).nm; // hors de France, surtout des noms du pays
const DRA = { en: 'gb-eng', sct: 'gb-sct', wls: 'gb-wls', nir: 'gb-nir' }; // les nations du football qui ne sont pas des pays
const flagSvg = c => T.Pays.img(DRA[c.k] || c.k).replace('"dp"', '"dp fl"');

/* ---------- Effectifs ---------- */
// Une nation : les noms de son pays. Un club étranger : trois quarts de noms du pays, un quart d'ailleurs. Un club français : un mélange.
const DEF = 'Diallo,Moreau,Benali,Lopes,Koné,Garnier,Traoré,Petit,Haddad,Silva,Roche,Mendy,Faure,Cissé,Lambert,Aït Omar,Perrin,Sow,Costa,Renaud,Belkacem,Marchal,Camara,Girard,Nkosi,Blanc,Ouali,Fernandes,Leroux,Baldé,Rossi,Guérin,Touré,Novak,Bouchard,Sané,Vidal,Meyer,Okoye,Da Costa,Lemaire,Zidi,Hansen,Pires,Bakri,Colin'.split(',');
function squadOf(c) { const r = rng(7001 + c.id * 131), loc = c.nm !== undefined, N = (c.fl ? NOMS[c.nm] : loc ? NOMS[c.nm] + ',' + NOMS[c.nm] + ',' + DEF.filter((_, i) => i % 4 === c.id % 4).join(',') : DEF.join(',')).split(','), k = [1, 7, 9, 11, 8, 6, 14, 20, 4, 5, 3, 2], o = []; const u = new Set(); for (let i = 0; i < 12; i++) { let n; do n = N[Math.floor(r() * N.length)]; while (u.has(n)); u.add(n); o.push({ n, k: k[i], s: Math.floor(r() * 1e6) }); } return o; }

// Les deux équipes d'un match, sans nom en commun : « Passe de Garnier interceptée par Garnier » ne veut rien dire. Leur buteur (rang 2, celui du classement) garde le sien : c'est le nôtre qui prend une initiale.
let duK = '', duV = null;
function duo(us, op) {
  const key = us.id + '/' + op.id; if (key === duK) return duV; const A = squadOf(us), B = squadOf(op), base = A.map(p => p.n), vu = new Set([...base, ...B.map(p => p.n)]), R = NOMS.filter(Boolean).join(',').split(',');
  B.forEach((p, i) => { if (i === 2 || !base.includes(p.n)) return; const L = op.nm !== undefined ? NOMS[op.nm].split(',') : R; for (const Q of [L, R]) { let j = 0; while (j < Q.length && vu.has(Q[(p.s + j) % Q.length])) j++; if (j < Q.length) { p.n = Q[(p.s + j) % Q.length]; vu.add(p.n); return; } } });
  for (const p of A) if (p.n === B[2].n) p.n = 'ABDEFGHJKLMNRSTY'[p.s % 16] + '. ' + p.n; duK = key; return duV = { us: A, them: B };
}

/* ---------- Joueur : qualités ---------- */
const ATTR = [['tir', 'Frappe', 'Tirs plus rapides'], ['eff', 'Effet', 'Le ballon tourne plus en vol'], ['vis', 'Vision', 'Le temps ralentit plus quand tu traces'], ['vit', 'Vitesse', 'Appels et courses plus rapides'], ['enc', 'Passe', 'Passes plus rapides']];
const ovr = a => Math.round(48 + ATTR.reduce((s, k) => s + (a[k[0]] | 0), 0) * .94);
// Ce que chaque niveau change sur le terrain, mesuré par tests/qualites.js : tir = vitesse de la frappe ; cb = courbe plus ample, plus rapide et lue plus tard par le gardien ; vis = ralenti ; vit = course, conduite et appels ; ap = crochets ; enc = vitesse des passes. Au niveau 2 (les débuts), rien de plus.
const perks = a => ({ tir: .92 + .02 * a.tir, eff: 1.1 + .1 * a.eff, effv: 3.2 + .15 * a.eff, vis: 1.3 - .075 * a.vis, vit: .922 + .024 * a.vit, enc: .92 + .03 * a.enc, cb: Math.pow(clamp((a.eff - 2) / 8, 0, 1.2), .75), ap: clamp((a.vit - 2) / 8, 0, 1.2) });

/* ---------- Saison ----------
   Une saison = une année d'âge. L championnat, C coupe nationale, E coupe d'Europe (ou du continent), puis la sélection : espoirs, tournoi continental ou Coupe du monde. */
const CAL = ['L', 'L', 'C', 'E', 'L', 'L', 'C', 'E', 'L', 'L', 'C', 'E', 'L', 'L', 'C', 'E', 'L'], CUPR = ['Huitième de finale', 'Quart de finale', 'Demi-finale', 'Finale'];
const AGE0 = 17, EUR = 21, FIN = 33, STOP = 36, VIEUX = 34, MAX = 40; // âge de départ, Europe obligatoire, fin de carrière en Amérique du Nord ou dans le Golfe, retraite possible ; à VIEUX les qualités commencent à baisser, à MAX la carrière s'arrête
const pois = (r, l) => { let k = 0, p = Math.exp(-l), s = p, u = r(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
const club = (C, id) => id === 99 ? C.own : BY[id];
// 99 : club créé dans une ancienne version, encore jouable. 200 à 299, puis 5100 et plus : équipes nationales. 300 à 399, puis 6100 et plus : espoirs.
const nid = (C, k) => { const n = natOf(C.nat); return n ? k === 'esp' ? n.e : n.id : 0; }, side = (C, m) => m.t !== 'N' ? C.club : nid(C, m.k);
const str = (C, id) => club(C, id).str + (C.form && C.form[id] || 0), age = C => C.age || AGE0;
// Réputation demandée par la sélection : plus le pays est fort, plus c'est dur.
const need = (C, k) => { const n = natOf(C.nat); if (!n) return 99; const s = Math.round(clamp(42 + (n.str - 70) * .8, 36, 62)); return k === 'esp' ? Math.max(14, s - 30) : s; };
const world = () => { const o = {}; for (const k in LG) o[k] = LG[k].D.map(d => d.ids.slice()); return o; };
const loc = (C, id) => { for (const k in C.lgs) { const t = C.lgs[k].findIndex(d => d.includes(id)); if (t >= 0) return { k, t }; } return null; };
const divn = (C, id) => { const q = loc(C, id); return q ? LG[q.k].D.length > 1 ? `${LG[q.k].D[q.t].n} · ${LG[q.k].n}` : `Championnat · ${LG[q.k].n}` : ''; };
const top = (C, k) => C.lgs[k][C.lgs[k].length - 1], ranked = (C, k) => top(C, k).slice().sort((a, b) => (C.pos && C.pos[a] || 50) - (C.pos && C.pos[b] || 50) || str(C, b) - str(C, a));
/* Progression : on ne devient pas une star en deux saisons.
   PMAX(âge) = points gagnés au plus dans une saison : beaucoup à 17 ans, presque plus rien après 32. COUT[n] = prix du niveau n : les derniers coûtent cher. Tout à 10 demande une carrière parfaite.
   La réputation a aussi un plafond, celui du club : personne n'est une star mondiale en deuxième division. Près du plafond, elle ne monte presque plus ; il faut changer de club, jouer l'Europe ou la sélection. */
const PMAX = a => a <= 20 ? 16 : a <= 24 ? 15 : a <= 28 ? 12 : a <= 31 ? 9 : 5, COUT = [0, 1, 1, 2, 2, 3, 4, 5, 7, 9, 12];
const cout = (C, k) => C.at[k] < 10 ? COUT[C.at[k] + 1] : 0, peut = C => ATTR.some(k => C.at[k[0]] < 10 && C.pts >= cout(C, k[0])), pmax = C => PMAX(age(C));
function gagne(C, n) { const v = clamp(n, 0, Math.max(0, pmax(C) - (C.pg || 0))); C.pg = (C.pg || 0) + v; C.pts += v; return v; }
/* Hiérarchie des clubs, demandée par l'utilisateur (« faut qu'il y ait une hiérarchie dans les clubs, un peu réaliste en termes de progression de carrière »).
   etoiles : 1 à 5 par demi-étoile, selon la force du club (42 = 1, 67 = 3, 80 = 4, 93 = 5). GEANT = les plus grands clubs du monde.
   attendu : ce qu'on demande au joueur, plus dur dans un grand club ; en dessous, sa réputation baisse. C'est elle, avec marche(), qui décide des offres : on monte d'une marche à la fois. */
const etoiles = s => clamp(Math.round((1 + (s - 42) / 12.75) * 2) / 2, 1, 5), GEANT = 88, attendu = s => 6.35 + clamp((s - 58) / 37, 0, 1) * 1.15;
// Le plus grand club qui peut appeler : la force de son club, plus une marche, plus haute après une grande saison. Les géants ne regardent que ceux qui brillent déjà dans un grand club, ou parmi les dix meilleurs du monde.
function marche(C, f) { const cur = str(C, C.club), top = f.to && f.to.pos < 11; return Math.min(cur + (f.avg >= 7.6 ? 7 : f.avg >= 6.9 ? 5 : 3) + (f.pos === 1 || f.but ? 2 : 0) + (top ? 2 : 0), (cur >= 78 && f.avg >= 7 || top) && f.age >= 19 ? 99 : GEANT - 1); }
function renom(C, d, haut) { const P = clamp(15 + (str(C, C.club) - 42) * 1.75 + (haut || 0), 28, 104), a = C.rep; C.rep = clamp(C.rep + (d > 0 ? d * clamp((P - C.rep) / 24, .04, 1) : d), 0, 100); return C.rep - a; }
// L'âge : à chaque bilan dès 34 ans, deux à quatre niveaux en moins. La vitesse part la première, la vision reste. Jamais sous 2, le niveau d'un débutant. Rend [[qualité, niveaux perdus]].
const USE = ['vit', 'tir', 'vit', 'enc', 'tir', 'eff', 'vit', 'vis'];
function vieillit(C, a) {
  const o = {}; if (a < VIEUX || a >= MAX) return []; let n = Math.min(4, 2 + Math.floor((a - VIEUX) / 2)); for (let i = a - VIEUX, k = 0; n > 0 && k < 40; i++, k++) { const q = USE[i % USE.length]; if (C.at[q] > 2) { C.at[q]--; o[q] = (o[q] || 0) + 1; n--; } }
  return ATTR.filter(q => o[q[0]]).map(q => [q[1], o[q[0]]]);
}
function create(clubId, own, nat) {
  const C = { v: 2, club: own ? 99 : clubId, own: own ? Object.assign({ id: 99, str: 45, v: 0, sp: 'CRAIE' }, own) : null, lgs: world(), season: 1, age: AGE0, nat: nat || null, caps: 0, ng: 0, ec: 0, rep: 14, pts: 2, at: { tir: 2, eff: 2, vis: 2, vit: 2, enc: 2 }, tot: { m: 0, g: 0, a: 0 }, pal: [], form: {}, seed: Math.floor(Math.random() * 1e9) };
  if (own) C.lgs.fr[0][9] = 99; C.rep = clamp(Math.round((str(C, C.club) - 48) * 2.1), 14, 72); start(C); C.nx = palier(C); if (T.Vie) T.Vie.vie(C); return C;
}
// Anciennes parties (v1, quatre divisions mélangées) : club, qualités, réputation et palmarès sont gardés, la saison en cours repart de zéro.
function migrate(C) {
  if (!C) return C; if (C.v === 2 && C.lgs) for (const k in LG) if (!C.lgs[k]) C.lgs[k] = LG[k].D.map(d => d.ids.slice()); // championnats ajoutés depuis
  if (C.pg === undefined) { C.pg = 0; C.pts = Math.min(C.pts || 0, 12); } // parties d'avant le plafond : les niveaux restent, la réserve de points inutiles non
  if (C.v === 2) return C.fin || ['en', 'it', 'de'].includes(C.lk) ? C : repare(C); const od = (C.divs || []).findIndex(d => d.includes(C.club)), end = !!C.fin; delete C.fin; C.v = 2; C.lgs = world(); C.form = {}; if (end) C.season++; C.age = Math.min(32, AGE0 + C.season - 1); C.ec = 0;
  if (C.own || C.club < 30) { const F = C.lgs.fr, t = clamp(od < 0 ? 0 : od, 0, 2), at = F.findIndex(d => d.includes(C.club)); if (at !== t) { const x = F[t][9]; F[t][9] = C.club; if (at >= 0) F[at][F[at].indexOf(C.club)] = x; } const D = LG.fr.D[t]; C.form[C.club] = clamp(club(C, C.club).str, D.lo, D.hi) - club(C, C.club).str; }
  delete C.divs; delete C.nt; start(C); return C;
}
// Trois clubs ont été rangés dans le mauvais pays jusqu'en décembre 2026 (Londres, Naples, Munich) : on les remet en place entre deux saisons, ou tout de suite si le championnat du joueur n'est pas concerné.
function repare(C) { for (const [k, a, b] of [['de', 38, 35], ['it', 32, 38], ['en', 13, 32]]) { if (!C.lgs || !C.lgs[k]) continue; const d = C.lgs[k].find(q => q.includes(a)); if (d && !C.lgs[k].some(q => q.includes(b))) d[d.indexOf(a)] = b; } return C; }
function start(C) {
  repare(C); C.pg = 0;
  const w = loc(C, C.club); C.lk = w.k; C.div = w.t; C.day = 0; const ids = C.lgs[w.k][w.t].slice(), r = rng(C.seed + C.season * 97), lo = LG[w.k].D[w.t].lo; for (let i = 9; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  C.fix = []; for (let k = 0; k < 9; k++) { const o = []; const a = [ids[0]].concat(ids.slice(1).map((_, i) => ids[1 + (i + k) % 9])); for (let i = 0; i < 5; i++) o.push((k + i) % 2 ? [a[i], a[9 - i]] : [a[9 - i], a[i]]); C.fix.push(o); }
  C.tab = {}; for (const i of ids) C.tab[i] = zero(); C.st = { m: 0, g: 0, a: 0, n: 0, best: 0 }; C.res = []; C.sc = ids.filter(i => i !== C.club).map(i => { const s = squadOf(club(C, i))[2]; return { n: s.n, c: i, g: 0, q: .25 + r() * .42 + (str(C, i) - lo) * .018 }; }); C.cup = { r: 0, out: false, won: false, opp: null }; drawCup(C); C.eu = euro(C); C.nt = null; if (T.Vie) T.Vie.debut(C);
}
const zero = () => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
function drawCup(C) { const D = C.lgs[C.lk], r = rng(C.seed + C.season * 313 + C.cup.r * 17), lv = clamp(C.div + (r() < [.2, .4, .55, .7][C.cup.r] ? 1 : 0) - (C.cup.r === 0 && r() < .35 ? 1 : 0), 0, D.length - 1), vu = C.res.filter(q => q.t === 'C').map(q => q.o), p = D[lv].filter(i => i !== C.club && !vu.includes(i)); C.cup.opp = p[Math.floor(r() * p.length)]; C.cup.home = r() < .5; }

/* ---------- Coupes d'Europe et des autres continents ---------- */
// Niveau (1, 2, 3) joué selon le rang de la saison passée ; 0 = pas qualifié. Grands championnats : 1-3, 4-5, 6 ; autres : 1, 2, 3.
const lvOf = (k, i) => LG[k].co !== 'eu' ? (i < (k === 'us' || k === 'mx' || LG[k].co === 'as' ? 4 : 3) ? 1 : 0) : LG[k].lv === 2 ? i < 3 ? 1 : i < 5 ? 2 : i < 6 ? 3 : 0 : i < 1 ? 1 : i < 2 ? 2 : i < 3 ? 3 : 0;
function euro(C) {
  const co = LG[C.lk].co, up = C.div === C.lgs[C.lk].length - 1, i = up ? ranked(C, C.lk).indexOf(C.club) : -1; let lv = up ? lvOf(C.lk, i) : 0; if (C.cq === C.club && co === 'eu' && (!lv || lv > 2)) lv = 2; if (!lv) return null;
  const r = rng(C.seed + C.season * 1733), pool = []; for (const k in LG) if (LG[k].co === co) ranked(C, k).forEach((id, j) => { if (id !== C.club) pool.push({ id, s: str(C, id) + r() * 6 - (lvOf(k, j) === lv ? 0 : 60 + Math.abs((lvOf(k, j) || 4) - lv) * 20 + j) }); });
  const ids = pool.sort((a, b) => b.s - a.s).slice(0, 15).map(q => q.id).concat(C.club); return { lv, co, ko: ko(ids, r, C) };
}
const euN = E => E.co === 'eu' ? `Coupe d’Europe ${E.lv}` : T.CONT[E.co].c;
// Tableau à élimination directe : h garde chaque tour, les adversaires sont voisins deux à deux.
function ko(ids, r, C) { // les plus forts sont répartis dans le tableau
  const s = ids.slice().sort((a, b) => str(C, b) - str(C, a)), n = s.length / 2, a = s.slice(0, n), b = s.slice(n), sh = q => { for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }; sh(a); sh(b); return { h: [a.flatMap((x, i) => [x, b[i]])], r: 0, out: false, won: false };
}
const koRow = K => K.h[K.h.length - 1], koOpp = (K, me) => koRow(K)[koRow(K).indexOf(me) ^ 1], duel = (C, a, b, r) => r() < 1 / (1 + Math.exp((str(C, b) - str(C, a)) / 9)) ? a : b;
function koPlay(C, K, me, win, r) {
  const step = () => { const q = koRow(K), o = []; for (let i = 0; i < q.length; i += 2) o.push(!K.out && (q[i] === me || q[i + 1] === me) ? win ? me : q[i] === me ? q[i + 1] : q[i] : duel(C, q[i], q[i + 1], r)); K.h.push(o); };
  step(); K.r++; if (!win) { K.out = true; while (koRow(K).length > 1) step(); } else if (koRow(K).length === 1) { K.won = true; K.out = true; }
}

/* ---------- Sélections ---------- */
// Coupe du monde une saison sur quatre (à 20, 24, 28, 32 et 36 ans), tournoi continental les saisons impaires, rien la saison qui reste ; espoirs jusqu'à 21 ans quand l'équipe A n'appelle pas ou ne joue pas.
const kindA = s => s % 2 ? 'cont' : s % 4 ? null : 'wc', dans = (s, k) => { let n = 0; while (kindA(s + n) !== k) n++; return n; }, ntN = (C, k) => { const c = T.CONT[natOf(C.nat).co]; return k === 'wc' ? 'Coupe du monde' : k === 'esp' ? c.esp : c.cup; };
const called = C => !natOf(C.nat) ? null : C.rep >= need(C, 'A') && kindA(C.season) ? kindA(C.season) : age(C) <= 21 && C.rep >= need(C, 'esp') ? 'esp' : null;
function tour(C, k) {
  const r = rng(C.seed + C.season * 631), me = nid(C), z = natOf(C.nat).co, n = k === 'wc' ? 32 : 8, all = NATS.filter(q => q.id !== me && (k === 'wc' || q.co === z)).map(q => ({ id: q.id, s: q.str + r() * 9 })).sort((a, b) => b.s - a.s); let ids = [];
  if (k === 'wc') { const mn = { eu: 12, af: 5, sa: 5, na: 3, as: 4 }; for (const c in mn) ids.push(...all.filter(q => BY[q.id].co === c).slice(0, mn[c])); for (const q of all) if (ids.length < n - 1 && !ids.includes(q)) ids.push(q); } else ids = all.slice(0, n - 1); ids = ids.map(q => q.id).concat(me);
  if (k === 'esp') return { k, ko: ko(ids.map(i => BY[i].e), r, C), out: false, won: false };
  // tirage : chapeaux par niveau, un pays de chaque chapeau par groupe
  const s = ids.sort((a, b) => str(C, b) - str(C, a)), G = n / 4, g = Array.from({ length: G }, () => []), ord = []; for (let p = 0; p < 4; p++) { const pot = s.slice(p * G, p * G + G); for (let i = 0; i < G; i++) { const x = pot.splice(Math.floor(r() * pot.length), 1)[0]; g[i].push(x); ord.push([i, x]); } }
  const tab = {}; ids.forEach(i => { tab[i] = zero(); }); return { k, g, ord, gi: g.findIndex(q => q.includes(me)), j: 0, tab, ko: null, out: false, won: false };
}
const GF = [[[0, 1], [2, 3]], [[0, 2], [3, 1]], [[3, 0], [1, 2]]], gRank = (C, N, i) => N.g[i].slice().sort((a, b) => { const p = N.tab[a], q = N.tab[b]; return q.pts - p.pts || (q.gf - q.ga) - (p.gf - p.ga) || q.gf - p.gf || str(C, b) - str(C, a); });
const RN = { 16: 'Huitième de finale', 8: 'Quart de finale', 4: 'Demi-finale', 2: 'Finale' };
function nation(C) {
  if (!C.nt) { const k = called(C); C.nt = k ? tour(C, k) : { k: null, out: true }; } const N = C.nt; if (N.out) return null; const me = nid(C, N.k), m = { t: 'N', k: N.k, home: true, label: ntN(C, N.k) };
  if (N.g && !N.ko) { const q = N.g[N.gi], f = GF[N.j].find(p => q[p[0]] === me || q[p[1]] === me); return Object.assign(m, { opp: q[f[0]] === me ? q[f[1]] : q[f[0]], sub: `Groupe ${'ABCDEFGH'[N.gi]}, match ${N.j + 1}` }); }
  const n = koRow(N.ko).length; return Object.assign(m, { opp: koOpp(N.ko, me), sub: RN[n], ko: 1, fin: n === 2 });
}
function natPlayed(C, m, x, win, r) {
  const N = C.nt, me = side(C, m); if (m.k === 'esp') C.ec = (C.ec || 0) + 1; else C.caps = (C.caps || 0) + 1; C.ng = (C.ng || 0) + (m.k === 'esp' ? 0 : x.g);
  if (N.ko) { koPlay(C, N.ko, me, win, r); N.out = N.ko.out; N.won = N.ko.won; return; }
  N.g.forEach(q => { for (const [a, b] of GF[N.j]) { let ga, gb; if (q[a] === me) { ga = x.us; gb = x.them; } else if (q[b] === me) { ga = x.them; gb = x.us; } else { ga = goals(r, str(C, q[a]), str(C, q[b]), 0); gb = goals(r, str(C, q[b]), str(C, q[a]), 0); } add(N.tab[q[a]], ga, gb); add(N.tab[q[b]], gb, ga); } });
  if (++N.j < 3) return; const R = N.g.map((_, i) => gRank(C, N, i)), row = []; for (let i = 0; i < R.length; i += 2) row.push(R[i][0], R[i + 1][1]); for (let i = 0; i < R.length; i += 2) row.push(R[i + 1][0], R[i][1]);
  N.ko = { h: [row], r: 0, out: false, won: false }; if (!row.includes(me)) { N.ko.out = true; while (koRow(N.ko).length > 1) { const q = koRow(N.ko), o = []; for (let i = 0; i < q.length; i += 2) o.push(duel(C, q[i], q[i + 1], r)); N.ko.h.push(o); } N.out = true; }
}

function next(C) {
  while (C.day < CAL.length && (CAL[C.day] === 'C' && C.cup.out || CAL[C.day] === 'E' && (!C.eu || C.eu.ko.out))) C.day++; if (C.day >= CAL.length) return nation(C);
  if (CAL[C.day] === 'C') return { t: 'C', opp: C.cup.opp, home: C.cup.home, label: 'Coupe nationale', sub: CUPR[C.cup.r], ko: 1, fin: C.cup.r === 3 };
  if (CAL[C.day] === 'E') { const K = C.eu.ko, i = koRow(K).indexOf(C.club); return { t: 'E', opp: koOpp(K, C.club), home: i % 2 === 0, label: euN(C.eu), sub: RN[koRow(K).length], ko: 1, fin: koRow(K).length === 2 }; }
  const j = CAL.slice(0, C.day).filter(x => x === 'L').length, f = C.fix[j].find(m => m.includes(C.club)); return { t: 'L', j, opp: f[0] === C.club ? f[1] : f[0], home: f[0] === C.club, label: divn(C, C.club), sub: `${j + 1}${j ? 'e' : 're'} journée` };
}
const VIE = [[1, 'Frappe de {} au-dessus'], [1, 'Corner pour <e>, <g> boxe le ballon'], [1, '{} touche le poteau'], [1, '<g> se couche bien sur la frappe de {}'], [1, 'Coup franc de {} dans le mur'], [1, '{} croise trop sa frappe'], [1, '{} est signalé hors-jeu'], [1, 'Tête de {} à côté'], [1, '<g> sort dans les pieds de {}'], [1, 'Carton jaune pour {}'], [1, '{} manque le cadre de peu'], [1, 'Centre dangereux de {}, personne au bout'],
  [0, '{} récupère un ballon chaud'], [0, 'Beau tacle de {}'], [0, 'Longue possession pour <e>'], [0, '{} accélère, <g> dégage en catastrophe'], [0, 'Le public scande le nom de {}'], [0, '{} réclame une main, l’arbitre laisse jouer'], [0, 'Sauvetage de {} sur sa ligne'], [0, '{} se chauffe avec son défenseur'], [0, 'Tout le stade pousse'], [0, 'Le coach demande de presser plus haut'], [0, '{} provoque un corner, sans suite'], [0, 'Carton jaune pour {}'], [0, '{} fait un petit pont, la tribune adore'], [0, 'Le rythme baisse, les deux équipes se cherchent']];
const goals = (r, a, b, h) => pois(r, clamp(1.28 * Math.exp((a - b) / 26) + (h ? .18 : 0), .15, 4.5));
// Leur gardien : chaque club garde le sien toute la saison. st = son style (voir gardien() dans levels.js), q = un peu meilleur ou moins bon que son équipe, j = sa forme du jour.
const GK = ['Complet : aucun point faible.', 'Grand : il prend les lucarnes, vise en bas.', 'Très vif au sol : vise en hauteur.', 'Il sort beaucoup : pense au ballon piqué.', 'Il part tôt : un tir enroulé ou une feinte le trompe.', 'Il relâche le ballon : un coéquipier peut suivre.'];
function leurGardien(C, m) {
  const r = rng(m.opp * 7919 + C.season * 131 + 17), x = r(), s = str(C, m.opp), w = s > 76 ? [3, 3, 3, 2, 1, .4] : s > 58 ? [1, 2, 2, 2, 2, 1.4] : [.4, 2, 2, 1.6, 2, 3], S = w.reduce((a, b) => a + b, 0); let k = 0, y = x * S; while (k < 5 && (y -= w[k]) > 0) k++;
  const q = (r() - .5) * .2, d = rng(C.seed + C.season * 57 + dayKey(C) * 83)(); return { st: k, q, j: d * 2 - 1, n: squadOf(club(C, m.opp))[0].n, t: GK[k] };
}
const peno = m => !!m.ko && m.t !== 'L'; // penalties : seulement en match à élimination directe, jamais en championnat ni en phase de groupes
const dayKey = C => C.day + (C.nt && C.nt.g ? C.nt.j * 40 : 0);
/* ---------- Difficulté ----------
   Demandé par l'utilisateur : le niveau monte par étapes (deuxième division, première, puis les cinq grands championnats), les matchs sont serrés, on peut toujours gagner, mais une occasion ratée peut coûter cher.
   exig : 0 = la première étape du jeu (deuxième division), 1 = les meilleurs. Moitié l'adversaire, moitié la compétition : le même adversaire est plus dur dans un grand championnat.
   C.dz : les adversaires s'adaptent à toi, de -.8 (tu perds beaucoup) à 1 (tu gagnes tout) ; moitié moins à la première étape. */
/* L'adversaire compte, pas ton club : « le club peut être bon, mais c'est les adversaires que j'affronte ; selon leur place dans le classement, ils doivent être plus ou moins forts » (l'utilisateur).
   place : rang de l'équipe dans son championnat, de 1 à 10 ; en début de saison d'après sa force, puis de plus en plus d'après le classement du moment.
   fort : sa force ce jour-là, jusqu'à 5 de plus pour les premiers, 8 de moins pour le dernier. repere : l'équipe moyenne de la compétition ; tout se mesure par rapport à elle, jamais par rapport au club du joueur. */
const place = (C, id) => { const q = loc(C, id); if (!q) return 5.5; const d = C.lgs[q.k][q.t], s = d.reduce((n, i) => n + (str(C, i) > str(C, id)), 1); if (!C.tab || !C.tab[id]) return s; const p = C.tab[id].p, w = clamp(p / 6, 0, .85), t = p ? table(C).findIndex(z => z.id === id) + 1 : s; return s * (1 - w) + t * w; };
const fort = (C, m) => str(C, m.opp) + (m.t === 'L' || m.t === 'C' ? clamp((5.5 - place(C, m.opp)) / 4.5 * 8, -8, 5) : 0);
const moyen = C => { const d = C.lgs[C.lk][C.div]; return d.reduce((q, i) => q + str(C, i), 0) / d.length; }, repere = (C, m) => m.t === 'E' ? [87, 81, 76][C.eu.lv - 1] - (C.eu.co === 'eu' ? 0 : 8) : m.t === 'N' ? m.k === 'esp' ? 64 : 80 : moyen(C);
const exig = (C, m) => {
  const op = fort(C, m); let v = op; if (m.t === 'L') v = moyen(C) + (LG[C.lk].lv === 2 && C.div === C.lgs[C.lk].length - 1 ? 4 : 0); else if (m.t === 'E') v = [87, 81, 76][C.eu.lv - 1] - (C.eu.co === 'eu' ? 0 : 8); else if (m.t === 'N') v = m.k === 'esp' ? op - 10 : op + 2; if (m.fin) v += 2;
  return clamp((.5 * (op + v) - 61.5) / 23.5, 0, 1);
};
// Étape de la carrière : 0 la première, 1 un championnat de première division, 2 un des cinq grands championnats. Annoncée une fois (C.nx).
const palier = C => { const v = (moyen(C) + (LG[C.lk].lv === 2 && C.div === C.lgs[C.lk].length - 1 ? 4 : 0) - 61.5) / 23.5; return v > .8 ? 2 : v > .2 ? 1 : 0; };
const dose = (C, x, win, ecart) => { const s = win ? x.us - x.them > 1 ? 1.12 : 1 : x.us === x.them && !x.pen ? .4 : x.pen ? .3 : 0; C.dz = clamp((C.dz || 0) + .22 * (s - clamp(.6 + ecart / 45, .4, .8)), -.8, 1); }; // ecart = le repère moins leur force : battre le dernier est normal, perdre chez le premier aussi
// Leur moment fort (k: 'them') devient-il un but ? P = plan, e = le moment, M = { us, them, mi : la dernière occasion est ratée }. Total limité à une de moins que nos occasions : tout réussir, c'est toujours gagner.
function marque(P, e, M) {
  if (e.x === undefined) return 1; if (M.them >= Math.min(P.n - 1, 4)) return 0; const E = P.E || 0, d = M.us - M.them; let p = e.pc;
  if (e.der) { if (!M.mi || E < .15 || d < 0 || d > 1) return 0; p *= .8; } // tout à la fin : seulement si tu viens de rater la balle de match
  if (M.mi) p *= 1 + .5 * E; /* ils repartent en contre */ if (d > 1) p *= 1 + .5 * E; /* menés de deux buts, ils se jettent à l'attaque */ else if (d < -1) p *= 1 - .45 * E; /* devant de deux buts, ils gèrent */
  return e.x < Math.min(p, .68) ? 1 : e.x < p + .2 ? -1 : 0; // -1 : tout près
}
// Force des défenseurs et du gardien, de 0 à 1.
const niv = (op, E, dz) => { const b = clamp((op - 38) / 62, .04, .96); return clamp(b + (.2 * E + ((dz || 0) < 0 ? .3 : .16) * (dz || 0)) * (1 - b), .04, .86); }; // jamais au-dessus : même contre le premier, une occasion bien jouée doit rentrer une fois sur trois
function plan(C, m) { // déroulé d'un match : occasions du joueur, buts adverses, vie du match
  const r = rng(C.seed + C.season * 1009 + dayKey(C) * 53 + 5), us = repere(C, m), op = fort(C, m), E = exig(C, m), dz = (C.dz || 0) * (.6 + .4 * E), n = (rng(C.seed + C.season * 811 + dayKey(C) * 37 + 2)() < E ? [2, 3, 3, 3, 4, 4, 4, 4, 5, 5] : [2, 3, 3, 4, 4, 4, 5, 5, 6, 7])[Math.floor(clamp(r() + (us - op) / (110 + 90 * E), 0, .99) * 10)] /* contre une équipe mal classée, un peu plus d'occasions ; chez les grands, moins de cadeaux */, mins = []; for (let i = 0; i < n; i++) mins.push(Math.round(6 + (i + .15 + r() * .7) * 82 / n));
  const ev = [], free = () => { let q; do q = 3 + Math.floor(r() * 86); while (mins.some(z => Math.abs(z - q) < 2) || ev.some(z => z.m === q && z.k !== 'them')); return q; };
  const { them: so, us: su } = duo(club(C, side(C, m)), club(C, m.opp));
  // Leurs moments forts (k: 'them') : un avant chacune de nos occasions, et un tout à la fin ; marque() dit s'ils donnent un but. Les nôtres se jouent tous dans les occasions.
  const pc = clamp((.25 + .17 * E) * Math.exp((op - us) / (24 + 16 * E) + dz * .4) + (m.home ? -.03 : .03), .08 + .1 * E, .62) * (1 + .3 * Math.min(2, C.cz || 0) * Math.min(1, E * 1.6)) /* deux matchs sans encaisser : le suivant attaque plus fort */, how = ['de la tête sur corner', 'd’une frappe de loin', 'en contre', 'au bout d’une belle action', 'd’un tir croisé', 'sur un ballon relâché', 'à bout portant'], but = c => peno(m) && c > .95 ? 'sur penalty' : how[Math.floor(c / .95 * how.length) % how.length]; // jamais de penalty en championnat ni en groupes
  mins.forEach((q, i) => { const a = i ? mins[i - 1] + 1 : 2, x = r(), z = r(), w = r(), c = r(); ev.push({ m: a + Math.floor(z * (q - a)), k: 'them', x, pc, n: so[1 + Math.floor(w * w * 9)].n, c: but(c) }); });
  { const q = rng(C.seed + C.season * 457 + dayKey(C) * 29 + 11), a = mins[n - 1] + 1, x = q(), z = q(), w = q(); if (a < 91) ev.push({ m: a + Math.floor(z * (91 - a)), k: 'them', der: 1, x, pc, n: so[1 + Math.floor(w * w * 9)].n, c: how[Math.floor(q() * 3)] }); }
  // Vie du match : {} = un joueur, [1] eux, [0] nous. Jamais deux fois la même phrase, ni la même que les derniers buts racontés.
  const tx = VIE.slice(); for (let i = 0; i < 4; i++) { const m0 = free(), [k, t] = tx.splice(Math.floor(r() * tx.length), 1)[0], z = r(), q = (k ? so : su)[1 + Math.floor(z * 8)].n; ev.push({ m: m0, k: 'txt', n: t.replace('{}', q).replace('<g>', (k ? su : so)[0].n).replace('<e>', club(C, k ? m.opp : side(C, m)).s) }); }
  { const q = rng(C.seed + C.season * 653 + dayKey(C) * 17 + 3), L = tx.filter(z => z[0] && !/Carton|hors-jeu|mur/.test(z[1])); for (const e of ev) if (e.k === 'them' && L.length) e.v = L.splice(Math.floor(q() * L.length), 1)[0][1].replace('{}', e.n).replace('<g>', su[0].n).replace('<e>', club(C, m.opp).s); } // la phrase quand ils passent tout près
  mins.forEach((q, i) => ev.push({ m: q, k: 'act', i }));
  ev.sort((a, b) => a.m - b.m || (a.k === 'act') - (b.k === 'act')); const base = niv(op, E, dz), rk = rng(C.seed + C.season * 313 + dayKey(C) * 71 + 9); const P = { ev, n, E, k: T.tirer(rk, n, C.km, peno(m)) /* situation de chaque occasion : toutes différentes, et pas celles du match d'avant */, h: mins.map((_, i) => clamp(base + (i / (n - 1) - .5) * .09 + (r() - .5) * .1, .03, .95)), seed: Math.floor(r() * 1e8) }; return T.Vie ? T.Vie.dresse(C, m, P) : P;
}
// Prolongation, quand un match à élimination directe finit à égalité : une ou deux occasions de plus, et au plus un but adverse avant chacune. Mêmes règles que dans plan(). Rien ne change dans P : à ajouter par l'appelant.
function prolonge(C, m, P) {
  const r = rng(C.seed + C.season * 1423 + dayKey(C) * 91 + 41), us = repere(C, m), op = fort(C, m), n = r() < clamp(.5 + (us - op) / 80, .25, .8) ? 2 : 1, so = duo(club(C, side(C, m)), club(C, m.opp)).them, ev = [], E = exig(C, m), pc = clamp((.24 + .1 * E) * Math.exp((op - us) / (24 + 16 * E) + (C.dz || 0) * .3), .08, .5), how = ['de la tête sur corner', 'd’une frappe de loin', 'en contre', 'd’un tir croisé', 'sur un ballon relâché'];
  for (let i = 0; i < n; i++) { const q = Math.round(92 + (i + .35 + r() * .55) * 27 / n), a = i ? ev[ev.length - 1].m + 1 : 91, x = r(), z = r(), w = r(), c = r(); if (x < pc) ev.push({ m: a + Math.floor(z * (q - a)), k: 'them', n: so[1 + Math.floor(w * w * 9)].n, c: how[Math.floor(c * how.length)] }); ev.push({ m: q, k: 'act', i: P.h.length + i }); }
  return { ev, k: T.tirer(r, n, P.k, false), h: Array.from({ length: n }, () => clamp(niv(op, E, C.dz) + (r() - .5) * .1, .03, .95)) };
}
function rate(x) { return clamp(5.4 + x.g * 1.05 + x.a * .75 + (x.o || 0) * .5 + Math.min(1.2, x.style * .16) - x.miss * .32 + (x.us > x.them ? .5 : x.us < x.them ? -.35 : 0), 3, 10); }
function add(t, a, b) { t.p++; t.gf += a; t.ga += b; if (a > b) { t.w++; t.pts += 3; } else if (a === b) { t.d++; t.pts++; } else t.l++; }
// x : { us, them, g, a, style, miss, pen } → bilan
function played(C, m, x) {
  const ec = repere(C, m) - fort(C, m), note = Math.round(rate(x) * 10) / 10, win = x.us > x.them || !!x.pen && x.pen > 0; x.note = note; if (x.k) C.km = x.k; C.st.m++; C.st.g += x.g; C.st.a += x.a; C.st.n += note; C.st.best = Math.max(C.st.best, note); C.tot.m++; C.tot.g += x.g; C.tot.a += x.a; const p = gagne(C, note >= 8.5 ? 2 : note >= 6.8 ? 1 : 0), rp = C.rep; renom(C, Math.round(.3 * ((note - attendu(str(C, C.club))) * 1.5 + (win ? .9 : x.us === x.them ? .1 : -.7) + (m.t !== 'L' && win ? .8 : 0)) * 10) / 10, m.t === 'N' || m.t === 'E' ? 12 : 0); C.res.push(Object.assign({ t: m.t, o: m.opp, h: m.home, us: x.us, th: x.them, pen: x.pen || 0, n: note, g: x.g, a: x.a }, m.fin && win ? { f: 1 } : {}));
  const r = rng(C.seed + C.season * 77 + dayKey(C) * 1931); if (m.t === 'L') { for (const [a, b] of C.fix[m.j]) { let ga, gb; if (a === C.club || b === C.club) { ga = a === C.club ? x.us : x.them; gb = a === C.club ? x.them : x.us; } else { ga = goals(r, str(C, a), str(C, b), 1); gb = goals(r, str(C, b), str(C, a), 0); } add(C.tab[a], ga, gb); add(C.tab[b], gb, ga); } for (const s of C.sc) { const q = pois(r, s.q); if (!s.r || s.c !== m.opp) s.g += q; } }
  else if (m.t === 'N') natPlayed(C, m, x, win, r); else if (m.t === 'E') koPlay(C, C.eu.ko, C.club, win, r);
  else { if (win) { if (C.cup.r === 3) { C.cup.won = true; C.cup.out = true; } else { C.cup.r++; drawCup(C); } } else C.cup.out = true; }
  let cf = 0; if (x.co !== undefined) { C.kc = x.ck; if (x.co) { C.cf = (C.cf || 0) + 1; if (C.cf > 3) { C.cf = 0; cf = 1; gagne(C, 1); renom(C, 2); } } } // consigne du coach : quatre réussies = 1 point et 2 de réputation
  const J = jalons(C, m, x), vi = T.Vie ? T.Vie.apres(C, m, x, win) : null; if (vi) { renom(C, vi.rep); J.push(...vi.l); }
  dose(C, x, win, ec); C.cz = x.them ? 0 : (C.cz || 0) + 1; C.day++; return { note, p, dr: Math.round((C.rep - rp) * 10) / 10, win, cf, jal: J, vi };
}
/* ---------- Vie de la carrière : consigne du coach, objectif du club, faits marquants, journal ---------- */
// Consigne : [texte, réussie ?, possible ?]. « Un but … » compte pour toute l'équipe : c'est le joueur qui trace, quel que soit le buteur. x = bilan du match (us, them, pen, g, a, miss, n, gl = nos buts), P = plan du match, d = écart de niveau.
const CONS = {
  win: ['Gagne ce match', x => x.us > x.them || x.pen > 0],
  tot: ['Un but avant la mi-temps', x => x.gl.some(b => b.m <= 45)],
  dou: ['Marque deux fois avec ton joueur', x => x.g > 1, P => P.n > 4],
  pas: ['Fais marquer un coéquipier', x => x.a > 0, P => P.n > 2],
  loi: ['Un but à plus de 18 mètres', x => x.gl.some(b => b.S.dist >= 18), P => P.k.some(k => ['cf', 'tir', 'bas', 'loin', 'place', 'vite', 'avance', 'long'].includes(k))],
  enr: ['Un but d’un tir enroulé', x => x.gl.some(b => b.S.curve > 1.2)],
  pot: ['Un but près d’un poteau', x => x.gl.some(b => Math.abs(b.S.ex) > 2.4)],
  vol: ['Un but de volée ou de la tête', x => x.gl.some(b => b.S.volley), P => P.k.some(k => k === 'corner' || k === 'centre' || k === 'cfx' || k === 'melee')],
  cf: ['Un but sur coup franc', x => x.gl.some(b => b.k === 'cf'), P => P.k.includes('cf')],
  col: ['Un but après au moins 2 passes', x => x.gl.some(b => b.S.passes > 1), P => P.n > 2],
  moi: ['Réussis la moitié de tes occasions', x => x.us * 2 >= x.n, P => P.n > 2],
  eca: ['Gagne avec deux buts d’écart', x => x.us - x.them > 1, (P, d) => d > 2 && P.n > 3]
};
function consigne(C, m, P) {
  P = P || plan(C, m); const r = rng(C.seed + C.season * 211 + dayKey(C) * 97 + 3), d = str(C, side(C, m)) - str(C, m.opp), L = Object.keys(CONS).filter(k => k !== C.kc && (!CONS[k][2] || CONS[k][2](P, d))), k = m.fin ? 'win' : L[Math.floor(r() * L.length)]; return { k, t: CONS[k][0] };
}
// Temps du match : 0 normal, 1 pluie, 2 nocturne (stades de jour seulement). v = stade
const meteo = (C, v) => { const x = rng(C.seed + C.season * 409 + dayKey(C) * 61 + 7)(); return v > 2 ? x < .28 ? 1 : 0 : v ? x < .33 ? 2 : 0 : x < .2 ? 1 : x < .48 ? 2 : 0; };
const consOk = (k, x) => !!CONS[k][1](x);
// Objectif du club : dépend de son rang par niveau. n = place à atteindre.
function objectif(C) {
  const i = Object.keys(C.tab).map(Number).sort((a, b) => str(C, b) - str(C, a)).indexOf(C.club) + 1, H = C.lgs[C.lk].length - 1, n = i < 3 ? 2 : i < 6 ? 5 : 8;
  return { n, t: n === 2 ? C.div < H ? `Monter en ${LG[C.lk].D[C.div + 1].n}` : 'Finir dans les 2 premiers' : n === 5 ? 'Finir dans les 5 premiers' : C.div > 0 ? 'Se maintenir' : 'Finir dans les 8 premiers' };
}
// Les prochains matchs déjà connus, après celui qui arrive. o = null : adversaire pas encore connu.
function suite(C, n) {
  const L = []; let j = CAL.slice(0, C.day).filter(x => x === 'L').length + (CAL[C.day] === 'L' ? 1 : 0); for (let d = C.day + 1; d < CAL.length && L.length < n; d++) { const t = CAL[d];
    if (t === 'L') { const f = C.fix[j].find(m => m.includes(C.club)); L.push({ t, o: f[0] === C.club ? f[1] : f[0], h: f[0] === C.club, s: `${++j}e journée` }); }
    else if (t === 'C' ? !C.cup.out : C.eu && !C.eu.ko.out) { const now = CAL[C.day] === t, h = L.some(q => q.t === t); L.push({ t, o: now || h ? null : t === 'C' ? C.cup.opp : C.eu.seen ? koOpp(C.eu.ko, C.club) : null, h: t === 'C' ? C.cup.home : koRow(C.eu.ko).indexOf(C.club) % 2 === 0, s: t === 'C' ? 'Coupe nationale' : euN(C.eu) }); } }
  return L;
}
// Faits marquants : gardés dans C.jal, le plus récent à la fin.
function jalons(C, m, x) {
  const o = [], w = (a, n, t) => { for (const k of a) if (n.b < k && n.a >= k) o.push(t(k)); }, g = C.tot.g, k = C.jal = C.jal || [], un = t => { if (!k.some(j => j.t === t)) o.push(t); };
  w([1, 10, 25, 50, 100, 150, 200, 300], { a: g, b: g - x.g }, q => q === 1 ? 'Premier but en pro' : `${q}e but en pro`); w([50, 100, 200, 300, 400], { a: C.tot.m, b: C.tot.m - 1 }, q => `${q}e match en pro`);
  if (x.g > 3) un('Premier quadruplé'); else if (x.g === 3) un('Premier triplé'); if (m.t === 'E' && x.g) un('Premier but en coupe continentale'); if (m.t === 'N') { if (m.k !== 'esp' && C.caps === 1) un('Première sélection'); if (x.g) un(m.k === 'esp' ? 'Premier but avec les espoirs' : 'Premier but en sélection'); }
  C.sg = x.g ? (C.sg || 0) + 1 : 0; if ([3, 5, 8, 12, 16, 20].includes(C.sg) && C.sg > (C.sgm || 0)) { C.sgm = C.sg; o.push(`${C.sg} matchs de suite avec un but`); }
  for (const t of o) k.push({ t, s: C.season, a: age(C) }); if (k.length > 40) k.splice(0, k.length - 40); return o;
}
// La une : raconte le dernier match. {n} joueur, {c} son équipe, {o} l'adversaire.
const UNES = {
  tit: ['{c} soulève le trophée'],
  tri: ['{n} intenable : {g} buts à lui seul', 'Le festival de {n}', '{o} n’a rien pu faire contre {n}'], dou: ['Doublé de {n}, {c} s’impose', '{n} frappe deux fois', 'Deux buts de {n}, {c} jubile'],
  win: ['{n} offre la victoire', '{c} gagne grâce à {n}', '{n} fait plier {o}'], pas: ['{n}, le passeur décisif', '{n} régale ses coéquipiers', '{c} gagne, {n} à la baguette'], seu: ['{c} gagne sans éclat de {n}', '{c} fait le travail', 'Victoire de {c}, {n} discret'],
  nul: ['{c} et {o} dos à dos', 'Partage des points', 'Un nul qui laisse des regrets'], nub: ['{n} sauve un point', '{n} marque, {c} n’en garde qu’un point', 'Un but de {n}, un nul'], per: ['{c} tombe contre {o}', 'Soirée à oublier pour {c}', '{o} trop fort'], pbu: ['Le but de {n} ne suffit pas', '{n} marque, {c} s’incline', '{n} bien seul face à {o}'], tab: ['{c} passe aux tirs au but', 'Du sang-froid : {c} qualifié'], tap: ['Cruels tirs au but pour {c}', '{c} craque aux tirs au but'],
  dew: ['Le derby est pour {c}', '{c} fait chavirer la ville', 'Derby : {n} et les siens au paradis'], del: ['Derby perdu, {c} rentre la tête basse', 'La ville a changé de couleur'], duw: ['{n} gagne son duel contre {r}', '{r} muet, {n} sourit'], dul: ['{r} prend le dessus sur {n}', 'Cette fois, {r} rit le dernier']
};
function une(C, nom) {
  const R = C.res, q = R[R.length - 1];
  if (!q) { // nouvelle saison : le plus beau titre collectif gagné la saison passée, qui n'a pas eu son journal
    const p = C.pal.filter(z => z.s === C.season - 1 && !/^(Meilleur|Joueur|Trait)/.test(z.t)).pop(); if (!p) return null; const z = natOf(C.nat), S = z && ['wc', 'cont', 'esp'].some(k => p.t.startsWith(ntN(C, k) + ' ·')); return { t: UNES.tit[0].replace('{c}', S ? z.n : club(C, p.c).n), s: p.t, v: 1 }; }
  const g = q.g || 0, w = q.us > q.th, d = q.us === q.th, k = q.f ? 'tit' : q.pen > 0 ? 'tab' : q.pen < 0 ? 'tap' : q.d && w && g < 3 ? 'dew' : q.d && !d ? 'del' : q.u && w && g < 3 ? 'duw' : q.u && !d && !g ? 'dul' : w ? g > 2 ? 'tri' : g > 1 ? 'dou' : g ? 'win' : q.a ? 'pas' : 'seu' : d ? g ? 'nub' : 'nul' : g ? 'pbu' : 'per', L = UNES[k].filter(t => q.t !== 'N' || !t.includes('{o}')), me = q.t === 'N' ? 'ta sélection' : club(C, C.club).n, op = club(C, q.o).n;
  const t = L[(C.seed + R.length * 7 + C.season) % L.length].replace('{n}', nom).replace(/^\{c\}/, me[0].toUpperCase() + me.slice(1)).replace('{c}', me).replace('{o}', op).replace('{g}', g).replace('{r}', C.vi ? C.vi.ri.n : ''), W = q.t === 'L' ? null : { C: 'Coupe nationale', E: C.eu ? euN(C.eu) : 'Europe', N: 'Sélection' }[q.t]; let s = `${q.us}–${q.th} contre ${op}`;
  if (W) s += ` · ${W}`; else { const p = table(C).findIndex(z => z.id === C.club) + 1; s += ` · ${p}${p > 1 ? 'e' : 'er'} du championnat`; } if (C.sg > 2) s += ` · ${C.sg} matchs de suite avec un but`; return { t, s, v: w || q.pen > 0 ? 1 : d ? 0 : -1 };
}
const table = (C) => Object.keys(C.tab).map(i => Object.assign({ id: +i }, C.tab[i])).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || str(C, b.id) - str(C, a.id));
const butsL = C => C.res.reduce((n, q) => n + (q.t === 'L' ? q.g || 0 : 0), 0); // buts en championnat : seuls comptés chez les buteurs et face au rival
const scorers = (C, name) => C.sc.map(s => ({ n: s.n, c: s.c, g: s.g })).concat({ n: name, c: C.club, g: butsL(C), me: 1 }).sort((a, b) => b.g - a.g || (a.me ? -1 : 1)).slice(0, 5);
function finish(C, name) {
  const ob = objectif(C);
  const t = table(C), pos = t.findIndex(q => q.id === C.club) + 1, L = LG[C.lk], T_ = C.lgs[C.lk], D = C.div, H = T_.length - 1, up = D < H && pos <= 2, dn = D > 0 && pos >= 9, tr = [], dv = divn(C, C.club);
  if (pos === 1) tr.push(`Champion · ${dv.replace('Championnat · ', '')}`); if (C.cup.won) tr.push(`Coupe nationale · ${L.n}`); if (C.eu && C.eu.ko.won) tr.push(euN(C.eu)); if (C.nt && C.nt.won) tr.push(`${ntN(C, C.nt.k)} · ${natOf(C.nat).n}`); if (scorers(C, name)[0].me && butsL(C)) tr.push('Meilleur buteur'); if (C.st.m && C.st.n / C.st.m >= 8) tr.push('Joueur de la saison'); tr.forEach(q => C.pal.push({ s: C.season, t: q, c: C.club })); renom(C, (pos === 1 ? 6 : pos <= 2 ? 4 : 0) + (C.cup.won ? 3 : 0) + (C.eu && C.eu.ko.won ? 6 : 0) + (C.nt && C.nt.won ? 5 : 0), 14);
  const r = rng(C.seed + C.season * 4099); C.pos = {}; t.forEach((q, i) => { C.pos[q.id] = i + 1; }); C.cq = C.cup.won ? C.club : 0;
  for (const k in C.lgs) { const Q = C.lgs[k], rk = Q.map((d, i) => k === C.lk && i === D ? t.map(q => q.id) : d.slice().sort((a, b) => str(C, b) + r() * 9 - str(C, a) - r() * 9)); for (let i = 0; i < Q.length - 1; i++) { const lo = rk[i].slice(0, 2), hi = rk[i + 1].slice(8); Q[i] = Q[i].filter(q => !lo.includes(q)).concat(hi); Q[i + 1] = Q[i + 1].filter(q => !hi.includes(q)).concat(lo); hi.forEach(q => { delete C.pos[q]; }); lo.forEach(q => { C.pos[q] = 20; }); } }
  for (const k in C.lgs) C.lgs[k].forEach((d, i) => { const { lo, hi } = LG[k].D[i]; for (const id of d) { if (id === 99) continue; const s = BY[id].str; C.form[id] = Math.round(((C.form[id] || 0) * .5 + (clamp(s, lo, hi) - s) * .5 + (r() - .5) * 4) * 10) / 10; } });
  if (C.own) { const q = loc(C, 99), d = LG[q.k].D[q.t]; C.own.str = Math.round(clamp(C.own.str + (up ? 9 : pos <= 5 ? 3 : 0), d.lo, d.hi)); }
  // Parcours imposé : l'Europe à 21 ans, puis l'Amérique du Nord ou le Golfe à 33 ans.
  const a = age(C) + 1, co = L.co, ret = k => k === 'us' || k === 'mx' || k === 'sa', must = a >= MAX ? null : a >= FIN ? ret(C.lk) ? null : 'ret' : a >= EUR && co !== 'eu' ? 'eu' : null, ok = k => a >= FIN ? ret(k) : co === 'eu' || a >= EUR ? LG[k].co === 'eu' : LG[k].co === 'eu' || LG[k].co === co;
  const chez = (T.STARTS[C.nat] || '').split(' '), prox = k => chez.includes(k) ? -3 : k !== C.lk && LG[k].D[LG[k].D.length - 1].hi < 66 ? 5 : 0; // d'abord les pays proches du joueur ; les petits championnats lointains, rarement
  const avg = C.st.m ? Math.round(C.st.n / C.st.m * 10) / 10 : 0; // les offres attendent le Trait d'or : voir offres()
  const obk = pos <= ob.n; if (obk) { C.pts += 2; renom(C, 2); }
  const f = { ob: ob.t, obk, pos, up, dn, tr, off: [], must, stop: a >= STOP, fini: a >= MAX, us: vieillit(C, a), avg, dv, age: a, but: tr.includes('Meilleur buteur') }; if (T.Vie) T.Vie.trait(C, name || 'Toi', f);
  const want = 41 + C.rep * .56, cur = str(C, C.club), O = []; for (const k in C.lgs) if (ok(k)) C.lgs[k].forEach(d => d.forEach(id => { if (id !== C.club && id !== 99) O.push({ id, k, s: str(C, id), d: Math.abs(str(C, id) - want) + r() * 6 + prox(k) }); }));
  O.sort((x, y) => x.d - y.d); const haut = Math.min(want + 4.5, marche(C, f)); // plus haut que ça, personne n'appelle
  if (!must && a < MAX && (C.an || 0) > 0 && !obk && avg < 6.7 && want < cur - 10) f.must = 'fin'; // deux saisons ratées dans un club trop grand : il ne te garde pas
  const bas = f.must === 'fin' ? 0 : Math.min(cur - 4, want - 8), L1 = a >= MAX ? [] : O.filter(o => o.s <= (f.must === 'fin' ? Math.min(haut, cur - 5) : haut) && (f.must || o.s >= bas || o.s >= cur - 1 && o.s <= haut)), off = f.off, seen = {}; if (f.must && L1.length < 3) L1.push(...O.filter(o => !L1.includes(o)).sort((x, y) => Math.abs(x.s - cur) - Math.abs(y.s - cur)).slice(0, 5));
  const mieux = f.must ? null : L1.filter(o => o.s > cur + 3).sort((x, y) => x.d - y.d)[0]; if (mieux) { L1.splice(L1.indexOf(mieux), 1); L1.unshift(mieux); } // une vraie marche au-dessus passe en premier
  for (const o of L1) { if (off.length >= (f.must ? 5 : 4) + (C.vi && C.vi.en.ag ? 1 : 0)) break; if ((seen[o.k] = (seen[o.k] || 0) + 1) > 2) continue; off.push(o.id); }
  off.sort((x, y) => str(C, y) - str(C, x)); if (T.Vie) T.Vie.bilan(C, name || 'Toi', f); return f;
}
function sign(C, id, sal) { C.an = id === C.club ? (C.an || 0) + 1 : 0; /* saisons déjà faites dans ce club */ if (id !== C.club) C.dz = (C.dz || 0) * .5; /* nouveau club : ils te connaissent moins */ C.club = id; C.season++; C.age = age(C) + 1; start(C); if (sal && C.vi) C.vi.sal = sal; }

Object.assign(T, { NATS, ESP, natOf, flagSvg, CLUBS, LG, PATTERNS, SHAPES, SYM, SYMN, crest, kitOf, kits, clash, squadOf, duo, ATTR, ovr, perks, CAL, CUPR, RN, cdist, lum, EUR, FIN, Car: { exig, palier, marque, niv, fort, place, repere, etoiles, marche, attendu, GEANT, PMAX, VIEUX, MAX, peno, prolonge, dans, cout, peut, pmax, renom, butsL, leurGardien, meteo, consigne, consOk, objectif, suite, une, create, migrate, start, next, plan, played, table, scorers, finish, sign, club, str, loc, divn, side, age, need, called, ntN, euN, lvOf, ranked, gRank, koRow, kindA, nid } });
})(typeof window !== 'undefined' ? window : globalThis);
