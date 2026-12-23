// Trait de génie — clubs, blasons, saisons, coupe, transferts et progression du joueur (aucun rendu).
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
const DIVS = [{ n: 'Division 3', lo: 40, hi: 52 }, { n: 'Division 2', lo: 55, hi: 66 }, { n: 'Division 1', lo: 69, hi: 82 }, { n: 'Ligue d’Europe', lo: 84, hi: 95 }];
const CLUBS = []; RAW.forEach((D, d) => D.forEach((c, i) => CLUBS.push({ id: d * 10 + i, n: c[0], s: c[1], a: c[2], b: c[3], sh: c[4], pt: c[5], cf: c[6], cs: c[7], v: c[8], sp: c[9], im: c[10], str: c[11] })));
const PATTERNS = ['Uni', 'Rayures', 'Cercles', 'Moitiés', 'Écharpe', 'Chevron', 'Fines rayures', 'Dégradé', 'Damier', 'Épaules', 'Bande centrale', 'Bande poitrine'];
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
  const sy = cdist(c.a, c.b) < .25 ? (lum(c.a) > .4 ? '#1c2427' : '#f3e8cf') : c.b, p = SHP[c.cf], id = 'b' + (CR.size + 1), z = s => `translate(50 58) scale(${s}) translate(-50 -58)`, g = SYM[c.cs] || SYM.star;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 116" width="200" height="232"><defs><clipPath id="${id}"><path d="${p}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".24"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${shade(sy, .22)}"/><stop offset="1" stop-color="${shade(sy, -.14)}"/></linearGradient></defs><path d="${p}" fill="${shade(c.a, -.62)}"/><path d="${p}" transform="${z(.955)}" fill="${sy}"/><path d="${p}" transform="${z(.955)}" fill="url(#${id}g)"/><path d="${p}" transform="${z(.865)}" fill="${shade(c.a, -.5)}"/><g transform="${z(.84)}"><path d="${p}" fill="${c.a}"/><g clip-path="url(#${id})"><path d="M50 0h52v116H50Z" fill="#000" opacity=".15"/></g><path d="${p}" fill="url(#${id}g)"/></g>${c.fl ? `<g transform="${z(.84)}"><g clip-path="url(#${id})">${flag(c, 100, 116)}</g><path d="${p}" fill="url(#${id}g)"/></g></svg>` : `<g transform="translate(50 56) scale(1.06) translate(-50 -48)"><g transform="translate(1.300 2)" fill="#000" stroke="#000" stroke-width="0" opacity=".34">${g}</g><g fill="url(#${id}s)" stroke="${sy}" stroke-width="0">${g}</g></g></svg>`}`; CR.set(key, s); return s;
}
const CR = new Map();
function numCol(c) { const mix = c.pt ? (lum(c.a) + lum(c.b)) / 2 : lum(c.a); const o = ['#fffaf0', '#15191b', c.b]; let b = o[0], d = -1; for (const q of o) { const v = Math.min(Math.abs(lum(q) - lum(c.a)), c.pt && c.pt !== 9 ? Math.abs(lum(q) - lum(c.b)) + .25 : 1) + (q === c.b && !c.pt ? .12 : 0); if (v > d) { d = v; b = q; } } void mix; return b; }
const kitOf = c => ({ shirt: c.a, b: c.b, pt: c.pt, shorts: c.sh, socks: c.a, k2: c.b, num: numCol(c), sleeve: c.pt === 9 || c.pt === 5 ? null : null, crest: crest(c), sp: c.sp });
function kits(us, them) {
  const u = kitOf(us); let t = kitOf(them); if (cdist(us.a, them.a) < .36) { const o = [them.b, '#f7f4ec', '#1b2226', '#e2b23a', '#2f8fd6'].map(a => [a, Math.min(cdist(a, us.a), cdist(a, us.b) + .25)]).sort((a, b) => b[1] - a[1])[0][0]; const q = Object.assign({}, them, { a: o, b: cdist(o, them.a) > .25 ? them.a : '#1b2226', sh: o, pt: them.pt === 9 ? 0 : them.pt }); t = kitOf(q); t.crest = crest(them); }
  const gk = ['#f2c230', '#e66a9c', '#3fae6a', '#8f8f97', '#f07a2a'].map(a => [a, Math.min(cdist(a, u.shirt), cdist(a, t.shirt))]).sort((a, b) => b[1] - a[1])[0][0];
  return { us: u, them: t, gk: { shirt: gk, b: '#1b2226', pt: 0, shorts: '#1b2326', socks: gk, k2: '#1b2226', num: '#15191b', crest: t.crest, sp: them.sp } };
}

/* ---------- Nations : code, nom, sigle, drapeau, couleur A, couleur B, short, niveau, noms ---------- */
// drapeau : v = bandes verticales, h = horizontales (parts entre deux-points), puis figure facultative
const NRAW = [['fr', 'France', 'FRA', 'v#23408e,#fff,#d2202f', '#1d3a86', '#f7f9fa', '#f7f9fa', 93, 0], ['dz', 'Algérie', 'ALG', 'v#0a7a3f,#fff|lune:#d2202f', '#f7f9fa', '#0a7a3f', '#f7f9fa', 80, 1], ['ma', 'Maroc', 'MAR', 'v#c1272d|etoile:#0a6a3a', '#c1272d', '#0a6a3a', '#0a6a3a', 87, 1], ['tn', 'Tunisie', 'TUN', 'v#d2202f|disque:#fff|lune:#d2202f', '#d2202f', '#f7f9fa', '#d2202f', 75, 1],
  ['sn', 'Sénégal', 'SEN', 'v#0a8a45,#f8d62f,#d2202f|etoile:#0a8a45', '#f7f9fa', '#0a8a45', '#f7f9fa', 83, 2], ['ci', 'Côte d’Ivoire', 'CIV', 'v#f08a24,#fff,#0a8a55', '#f08a24', '#0a8a55', '#f7f9fa', 80, 2], ['ml', 'Mali', 'MLI', 'v#0a9a45,#f8d62f,#d2202f', '#f2cf2a', '#0a8a45', '#0a8a45', 74, 2], ['cm', 'Cameroun', 'CMR', 'v#0a7a55,#d2202f,#f8d62f|etoile:#f8d62f', '#0a7a4a', '#d2202f', '#d2202f', 76, 2],
  ['gn', 'Guinée', 'GUI', 'v#d2202f,#f8d62f,#0a8a45', '#d2202f', '#f2cf2a', '#f2cf2a', 71, 2], ['cd', 'RD Congo', 'COD', 'v#2f8fe0|bande:#f8d62f,#d2202f', '#2f8fe0', '#d2202f', '#2f8fe0', 74, 2], ['ng', 'Nigeria', 'NGA', 'v#0a8a45,#fff,#0a8a45', '#0a8a45', '#f7f9fa', '#0a8a45', 79, 2], ['gh', 'Ghana', 'GHA', 'h#d2202f,#f8d62f,#0a7a3f|etoile:#17181a', '#f7f9fa', '#d2202f', '#f7f9fa', 74, 2],
  ['pt', 'Portugal', 'POR', 'v#0a6a3a:2,#d2202f:3|rond:#f8d62f', '#b8202c', '#0a6a3a', '#0a6a3a', 91, 3], ['es', 'Espagne', 'ESP', 'h#c1272d,#f8c62f:2,#c1272d', '#c1272d', '#f2c230', '#1c2b57', 94, 4], ['it', 'Italie', 'ITA', 'v#0a8a45,#fff,#d2202f', '#1f5fb8', '#f7f9fa', '#f7f9fa', 87, 5], ['be', 'Belgique', 'BEL', 'v#17181a,#f8d62f,#d2202f', '#c1202c', '#17181a', '#c1202c', 86, 0],
  ['ch', 'Suisse', 'SUI', 'v#d2202f|croix:#fff', '#d2202f', '#f7f9fa', '#f7f9fa', 82, 6], ['de', 'Allemagne', 'GER', 'h#17181a,#d2202f,#f8c62f', '#f7f9fa', '#17181a', '#17181a', 89, 6], ['en', 'Angleterre', 'ENG', 'v#fff|george:#d2202f', '#f7f9fa', '#1c2b57', '#1c2b57', 91, 7], ['nl', 'Pays-Bas', 'NED', 'h#b8202c,#fff,#23408e', '#f07a2a', '#17181a', '#f07a2a', 88, 6],
  ['tr', 'Turquie', 'TUR', 'v#d2202f|lune:#fff', '#d2202f', '#f7f9fa', '#d2202f', 81, 1], ['pl', 'Pologne', 'POL', 'h#fff,#d2202f', '#f7f9fa', '#d2202f', '#d2202f', 78, 8], ['hr', 'Croatie', 'CRO', 'h#d2202f,#fff,#23408e|damier:#d2202f', '#d2202f', '#f7f9fa', '#f7f9fa', 85, 8], ['ro', 'Roumanie', 'ROU', 'v#23408e,#f8d62f,#d2202f', '#f2cf2a', '#23408e', '#f2cf2a', 75, 8],
  ['br', 'Brésil', 'BRA', 'v#0a8a45|losange:#f8d62f|rond:#23408e', '#f4d52c', '#0a8a45', '#2456a6', 90, 3], ['ar', 'Argentine', 'ARG', 'h#6fb7e6,#fff,#6fb7e6|rond:#f2b632', '#8cc8ee', '#f7f9fa', '#17181a', 94, 4], ['co', 'Colombie', 'COL', 'h#f8d62f:2,#23408e,#d2202f', '#f2cf2a', '#23408e', '#23408e', 84, 4], ['us', 'États-Unis', 'USA', 'h#b8202c,#fff,#b8202c,#fff,#b8202c,#fff,#b8202c|canton:#23408e', '#f7f9fa', '#1c2b57', '#1c2b57', 79, 7], ['jp', 'Japon', 'JPN', 'v#fff|disque:#c1202c', '#1c3f96', '#f7f9fa', '#1c3f96', 82, 9]];
const NOMS = ['Diallo,Moreau,Benali,Lopes,Koné,Garnier,Traoré,Petit,Haddad,Silva,Roche,Mendy,Faure,Cissé,Lambert,Perrin', 'Benali,Haddad,Belkacem,Mansouri,Zidi,Bakri,Ouali,Slimani,Hamdi,Kaya,Amrani,Demir,Saïdi,Trabelsi,Cherif', 'Diallo,Koné,Traoré,Cissé,Sow,Camara,Baldé,Touré,Sané,Okoye,Mendy,Keita,Mbemba,Owusu,Ndiaye', 'Silva,Lopes,Costa,Fernandes,Pires,Da Costa,Moreira,Rocha,Alves,Barros,Teixeira,Nunes,Ramos,Cardoso', 'Vidal,Romero,Ortega,Castro,Navarro,Molina,Herrera,Suárez,Vega,Ibarra,Peralta,Rojas,Campos,Luna', 'Rossi,Conti,Marino,Greco,Gallo,Ferri,Rinaldi,Moretti,Villa,Serra,Basile,Longo,Fabbri,Sala', 'Meyer,Keller,Vogel,Brandt,Hansen,De Boer,Weber,Krüger,Visser,Huber,Bakker,Lang,Smit,Frei', 'Walker,Hughes,Carter,Bennett,Foster,Harris,Cole,Turner,Parker,Reid,Ward,Mills,Shaw,Brooks', 'Novak,Kowal,Horvat,Marić,Popa,Zieliński,Kovač,Ionescu,Babić,Wójcik,Radu,Jurić,Nowak,Stan', 'Tanaka,Sato,Mori,Ito,Kato,Endo,Ueda,Hara,Ogawa,Abe,Kimura,Nakata,Ono,Sakai'];
const NATS = NRAW.map((n, i) => ({ id: 200 + i, k: n[0], n: n[1], s: n[2], fl: n[3], a: n[4], b: n[5], sh: n[6], pt: 9, cf: 0, cs: 'star', v: 3, sp: '', str: n[7], nm: n[8] }));
const natOf = k => NATS.find(n => n.k === k) || null;
// drapeau dessiné dans une boîte w × h
function flag(c, w, h) {
  const [base, ...fig] = c.fl.split('|'), V = base[0] === 'v', L = base.slice(1).split(',').map(q => { const [col, k] = q.split(':'); return [col, +(k || 1)]; }), tot = L.reduce((s, q) => s + q[1], 0); let o = '', a = 0;
  for (const [col, k] of L) { const p = a / tot, d = k / tot + .004; o += V ? `<rect x="${(p * w).toFixed(2)}" width="${(d * w).toFixed(2)}" height="${h}" fill="${col}"/>` : `<rect y="${(p * h).toFixed(2)}" height="${(d * h).toFixed(2)}" width="${w}" fill="${col}"/>`; a += k; }
  const x = w / 2, y = h / 2, r = Math.min(w, h) * .25, star = (X, Y, R) => 'M' + Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .42 : R; return (X + Math.cos(t) * q).toFixed(2) + ' ' + (Y + Math.sin(t) * q).toFixed(2); }).join('L') + 'Z';
  for (const f of fig) {
    const [k, cs] = f.split(':'), [p, q] = cs.split(',');
    if (k === 'etoile') o += `<path d="${star(x, y, r)}" fill="${p}"/>`; else if (k === 'disque') o += `<circle cx="${x}" cy="${y}" r="${r * 1.25}" fill="${p}"/>`; else if (k === 'rond') o += `<circle cx="${c.k === 'pt' ? w * .4 : x}" cy="${y}" r="${r * .62}" fill="${p}"/>`;
    else if (k === 'lune') o += `<path d="M${x + r * .55} ${y - r * .72}A${r} ${r} 0 1 0 ${x + r * .55} ${y + r * .72}A${r * .8} ${r * .8} 0 1 1 ${x + r * .55} ${y - r * .72}Z" fill="${p}"/><path d="${star(x + r * .55, y, r * .45)}" fill="${p}"/>`;
    else if (k === 'croix') o += `<path d="M${x - r * .3} ${y - r}h${r * .6}v${r * .7}h${r * .7}v${r * .6}h${-r * .7}v${r * .7}h${-r * .6}v${-r * .7}h${-r * .7}v${-r * .6}h${r * .7}Z" fill="${p}"/>`;
    else if (k === 'george') o += `<path d="M${x - r * .3} 0h${r * .6}v${h}h${-r * .6}ZM0 ${y - r * .3}h${w}v${r * .6}H0Z" fill="${p}"/>`; else if (k === 'losange') o += `<path d="M${x} ${h * .1}L${w * .92} ${y}L${x} ${h * .9}L${w * .08} ${y}Z" fill="${p}"/>`;
    else if (k === 'bande') o += `<path d="M0 ${h}V${h * .66}L${w * .8} 0H${w}V${h * .34}L${w * .2} ${h}Z" fill="${p}"/><path d="M0 ${h}V${h * .76}L${w * .9} 0H${w}V${h * .24}L${w * .1} ${h}Z" fill="${q}"/>`;
    else if (k === 'canton') { o += `<rect width="${w * .44}" height="${h * .55}" fill="${p}"/>`; for (let i = 0; i < 9; i++) o += `<circle cx="${w * (.08 + i % 3 * .14)}" cy="${h * (.1 + Math.floor(i / 3) * .17)}" r="${r * .13}" fill="#fff"/>`; }
    else if (k === 'damier') { const u = r * .4; o += `<rect x="${x - u * 2}" y="${y - u * 2}" width="${u * 4}" height="${u * 4}" fill="#fff"/>`; for (let i = 0; i < 16; i++) if ((i + (i >> 2)) % 2 === 0) o += `<rect x="${x - u * 2 + i % 4 * u}" y="${y - u * 2 + (i >> 2) * u}" width="${u}" height="${u}" fill="${p}"/>`; }
  }
  return o;
}
const flagSvg = c => `<svg class="fl" viewBox="0 0 60 40" aria-hidden="true">${flag(c, 60, 40)}</svg>`;

/* ---------- Effectifs ---------- */
function squadOf(c) { const r = rng(7001 + c.id * 131), N = (c.nm !== undefined ? NOMS[c.nm] : 'Diallo,Moreau,Benali,Lopes,Koné,Garnier,Traoré,Petit,Haddad,Silva,Roche,Mendy,Faure,Cissé,Lambert,Aït Omar,Perrin,Sow,Costa,Renaud,Belkacem,Marchal,Camara,Girard,Nkosi,Blanc,Ouali,Fernandes,Leroux,Baldé,Rossi,Guérin,Touré,Novak,Bouchard,Sané,Vidal,Meyer,Okoye,Da Costa,Lemaire,Zidi,Hansen,Pires,Bakri,Colin').split(','), k = [1, 7, 9, 11, 8, 6, 14, 20, 4, 5, 3, 2], o = []; const u = new Set(); for (let i = 0; i < 12; i++) { let n; do n = N[Math.floor(r() * N.length)]; while (u.has(n)); u.add(n); o.push({ n, k: k[i], s: Math.floor(r() * 1e6) }); } return o; }

/* ---------- Joueur : qualités ---------- */
const ATTR = [['tir', 'Frappe', 'Tirs plus rapides'], ['eff', 'Effet', 'Le ballon tourne plus en vol'], ['vis', 'Vision', 'Plus de temps pour dessiner'], ['vit', 'Vitesse', 'Appels et courses plus rapides'], ['enc', 'Passe', 'Passes plus rapides']];
const ovr = a => Math.round(48 + ATTR.reduce((s, k) => s + (a[k[0]] | 0), 0) * .94);
const perks = a => ({ tir: .92 + .02 * a.tir, eff: 1.1 + .1 * a.eff, effv: 3.2 + .15 * a.eff, vis: 1.3 - .075 * a.vis, vit: .94 + .015 * a.vit, enc: .94 + .02 * a.enc });

/* ---------- Saison ---------- */
const CAL = ['L', 'L', 'C', 'L', 'L', 'C', 'L', 'L', 'C', 'L', 'L', 'C', 'L'], CUPR = ['Huitième de finale', 'Quart de finale', 'Demi-finale', 'Finale'];
const pois = (r, l) => { let k = 0, p = Math.exp(-l), s = p, u = r(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
const club = (C, id) => id === 99 ? C.own : id >= 200 ? NATS[id - 200] : CLUBS[id];
// 99 : club créé dans une ancienne version, encore jouable. 200 et plus : équipes nationales.
const SEL = 40, NROUND = ['Quart de finale', 'Demi-finale', 'Finale'], side = (C, m) => m.t === 'N' ? 200 + NATS.findIndex(n => n.k === C.nat) : C.club;
const str = (C, id) => club(C, id).str + (C.form && C.form[id] || 0);
function create(clubId, own, nat) { const C = { v: 1, club: own ? 99 : clubId, own: own ? Object.assign({ id: 99, str: 45, v: 0, sp: 'CRAIE' }, own) : null, divs: [0, 1, 2, 3].map(d => CLUBS.filter(c => Math.floor(c.id / 10) === d).map(c => c.id)), season: 1, nat: nat || null, caps: 0, ng: 0, rep: [8, 26, 48, 72][own ? 0 : Math.floor(clubId / 10)], pts: 2, at: { tir: 2, eff: 2, vis: 2, vit: 2, enc: 2 }, tot: { m: 0, g: 0, a: 0 }, pal: [], form: {}, seed: Math.floor(Math.random() * 1e9) }; if (own) C.divs[0][9] = 99; start(C); return C; }
const divOf = (C, id) => C.divs.findIndex(d => d.includes(id));
function start(C) {
  C.div = divOf(C, C.club); C.day = 0; const ids = C.divs[C.div].slice(), r = rng(C.seed + C.season * 97); for (let i = 9; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  C.fix = []; for (let k = 0; k < 9; k++) { const o = []; const a = [ids[0]].concat(ids.slice(1).map((_, i) => ids[1 + (i + k) % 9])); for (let i = 0; i < 5; i++) o.push((k + i) % 2 ? [a[i], a[9 - i]] : [a[9 - i], a[i]]); C.fix.push(o); }
  C.tab = {}; for (const i of ids) C.tab[i] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; C.st = { m: 0, g: 0, a: 0, n: 0, best: 0 }; C.res = []; C.nt = null; C.sc = ids.filter(i => i !== C.club).map((i, k) => { const s = squadOf(club(C, i))[2]; return { n: s.n, c: i, g: 0, q: .25 + r() * .42 + (str(C, i) - DIVS[C.div].lo) * .018 }; }); C.cup = { r: 0, out: false, won: false, opp: null }; drawCup(C);
}
function drawCup(C) { const r = rng(C.seed + C.season * 313 + C.cup.r * 17), lv = clamp(C.div + (r() < [.2, .4, .55, .7][C.cup.r] ? 1 : 0) - (C.cup.r === 0 && r() < .35 ? 1 : 0), 0, 3); const p = C.divs[lv].filter(i => i !== C.club); C.cup.opp = p[Math.floor(r() * p.length)]; C.cup.home = r() < .5; }
// Tournoi des nations, en fin de saison, si la réputation suffit
function nation(C) {
  if (!C.nat || !natOf(C.nat)) return null; if (!C.nt) { const r = rng(C.seed + C.season * 631), o = NATS.filter(n => n.k !== C.nat).sort((a, b) => a.str + r() * 26 - b.str - r() * 26), pk = [o[4 + Math.floor(r() * 6)], o[14 + Math.floor(r() * 5)], o[22 + Math.floor(r() * 5)]]; C.nt = { r: 0, out: C.rep < SEL, sel: C.rep >= SEL, won: false, opp: pk.map(n => n.id) }; }
  return C.nt.out ? null : { t: 'N', opp: C.nt.opp[C.nt.r], home: true, label: 'Tournoi des nations', sub: NROUND[C.nt.r], fin: C.nt.r === 2 };
}
function next(C) {
  while (C.day < CAL.length && CAL[C.day] === 'C' && C.cup.out) C.day++; if (C.day >= CAL.length) return nation(C);
  if (CAL[C.day] === 'C') return { t: 'C', opp: C.cup.opp, home: C.cup.home, label: 'Coupe', sub: CUPR[C.cup.r], fin: C.cup.r === 3 };
  const j = CAL.slice(0, C.day).filter(x => x === 'L').length, f = C.fix[j].find(m => m.includes(C.club)); return { t: 'L', j, opp: f[0] === C.club ? f[1] : f[0], home: f[0] === C.club, label: DIVS[C.div].n, sub: `${j + 1}${j ? 'e' : 're'} journée` };
}
const goals = (r, a, b, h) => pois(r, clamp(1.28 * Math.exp((a - b) / 26) + (h ? .18 : 0), .15, 4.5));
function plan(C, m) { // déroulé d'un match : occasions du joueur, buts adverses, buts des coéquipiers
  const r = rng(C.seed + C.season * 1009 + C.day * 53 + 5), us = str(C, side(C, m)), op = str(C, m.opp), n = m.fin ? 5 : 4, mins = []; for (let i = 0; i < n; i++) mins.push(Math.round(6 + (i + .15 + r() * .7) * 82 / n));
  const ev = []; const oppG = pois(r, clamp(1.15 * Math.exp((op - us) / 24) + (m.home ? -.12 : .12), .25, 3.2)), usG = pois(r, clamp(.62 * Math.exp((us - op) / 24), .1, 1.6)); const free = () => { let q; do q = 3 + Math.floor(r() * 86); while (mins.some(z => Math.abs(z - q) < 2) || ev.some(z => z.m === q)); return q; };
  const so = squadOf(club(C, m.opp)), su = squadOf(club(C, side(C, m))); for (let i = 0; i < oppG; i++) ev.push({ m: free(), k: 'them', n: so[1 + Math.floor(r() * 6)].n }); for (let i = 0; i < usG; i++) ev.push({ m: free(), k: 'us', n: su[1 + Math.floor(r() * 6)].n });
  const tx = ['Frappe de {} au-dessus', 'Corner bien repoussé', '{} touche le poteau', 'Belle parade du gardien', 'Carton jaune pour {}', 'Le pressing est intense', '{} manque le cadre', 'Le public pousse']; for (let i = 0; i < 4; i++) ev.push({ m: free(), k: 'txt', n: tx[Math.floor(r() * tx.length)].replace('{}', (r() < .5 ? so : su)[1 + Math.floor(r() * 7)].n) });
  mins.forEach((q, i) => ev.push({ m: q, k: 'act', i })); ev.sort((a, b) => a.m - b.m); const base = clamp((op - 38) / 62, .04, .96); return { ev, n, h: mins.map((_, i) => clamp(base + (i - 1.5) * .03 + (r() - .5) * .1, .03, .97)), seed: Math.floor(r() * 1e8) };
}
function rate(x) { return clamp(5.4 + x.g * 1.05 + x.a * .75 + (x.o || 0) * .5 + Math.min(1.2, x.style * .16) - x.miss * .32 + (x.us > x.them ? .5 : x.us < x.them ? -.35 : 0), 3, 10); }
function add(t, a, b) { t.p++; t.gf += a; t.ga += b; if (a > b) { t.w++; t.pts += 3; } else if (a === b) { t.d++; t.pts++; } else t.l++; }
// x : { us, them, g, a, style, miss, pen } → bilan
function played(C, m, x) {
  const note = Math.round(rate(x) * 10) / 10, win = x.us > x.them || !!x.pen && x.pen > 0; x.note = note; C.st.m++; C.st.g += x.g; C.st.a += x.a; C.st.n += note; C.st.best = Math.max(C.st.best, note); C.tot.m++; C.tot.g += x.g; C.tot.a += x.a; const p = note >= 8.5 ? 2 : note >= 6.8 ? 1 : 0; C.pts += p; const dr = Math.round(.55 * ((note - 6.2) * 1.5 + (win ? 1 : x.us === x.them ? .2 : -.7) + (m.t !== 'L' && win ? 1 : 0)) * 10) / 10; C.rep = clamp(C.rep + dr, 0, 100); C.res.push({ t: m.t, o: m.opp, h: m.home, us: x.us, th: x.them, pen: x.pen || 0, n: note });
  const r = rng(C.seed + C.season * 77 + C.day * 1931); if (m.t === 'L') { for (const [a, b] of C.fix[m.j]) { let ga, gb; if (a === C.club || b === C.club) { ga = a === C.club ? x.us : x.them; gb = a === C.club ? x.them : x.us; } else { ga = goals(r, str(C, a), str(C, b), 1); gb = goals(r, str(C, b), str(C, a), 0); } add(C.tab[a], ga, gb); add(C.tab[b], gb, ga); } for (const s of C.sc) s.g += pois(r, s.q); }
  else if (m.t === 'N') { C.caps = (C.caps || 0) + 1; C.ng = (C.ng || 0) + x.g; if (win) { if (C.nt.r === 2) { C.nt.won = C.nt.out = true; } else C.nt.r++; } else C.nt.out = true; }
  else { if (win) { if (C.cup.r === 3) { C.cup.won = true; C.cup.out = true; } else { C.cup.r++; drawCup(C); } } else C.cup.out = true; }
  C.day++; return { note, p, dr, win };
}
const table = (C) => Object.keys(C.tab).map(i => Object.assign({ id: +i }, C.tab[i])).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || str(C, b.id) - str(C, a.id));
const scorers = (C, name) => C.sc.map(s => ({ n: s.n, c: s.c, g: s.g })).concat({ n: name, c: C.club, g: C.st.g, me: 1 }).sort((a, b) => b.g - a.g || (a.me ? -1 : 1)).slice(0, 5);
function finish(C, name) {
  const t = table(C), pos = t.findIndex(q => q.id === C.club) + 1, D = C.div, up = D < 3 && pos <= 2, dn = D > 0 && pos >= 9, tr = []; if (pos === 1) tr.push(`Champion · ${DIVS[D].n}`); if (C.cup.won) tr.push('Vainqueur de la Coupe'); if (C.nt && C.nt.won) tr.push(`Tournoi des nations · ${natOf(C.nat).n}`); if (scorers(C, name)[0].me && C.st.g) tr.push(`Meilleur buteur · ${DIVS[D].n}`); if (C.st.m && C.st.n / C.st.m >= 8) tr.push('Joueur de la saison'); tr.forEach(q => C.pal.push({ s: C.season, t: q, c: C.club })); C.rep = clamp(C.rep + (pos === 1 ? 6 : pos <= 2 ? 4 : 0) + (C.cup.won ? 4 : 0) + (tr.length > 1 ? 2 : 0), 0, 100);
  const r = rng(C.seed + C.season * 4099); // montées et descentes dans toutes les divisions
  const rk = C.divs.map((d, i) => i === D ? t.map(q => q.id) : d.slice().sort((a, b) => str(C, b) + r() * 9 - str(C, a) - r() * 9)); for (let i = 0; i < 3; i++) { const lo = rk[i].slice(0, 2), hi = rk[i + 1].slice(8); C.divs[i] = C.divs[i].filter(q => !lo.includes(q)).concat(hi); C.divs[i + 1] = C.divs[i + 1].filter(q => !hi.includes(q)).concat(lo); }
  for (const c of CLUBS) { const d = divOf(C, c.id); if (d < 0) continue; const mid = (DIVS[d].lo + DIVS[d].hi) / 2; C.form[c.id] = Math.round(((C.form[c.id] || 0) * .5 + (mid - c.str) * .35 + (r() - .5) * 6) * 10) / 10; } if (C.own) { const d = divOf(C, 99); C.own.str = Math.round(clamp(C.own.str + (up ? 9 : pos <= 5 ? 3 : 0), DIVS[d].lo, DIVS[d].hi)); }
  const want = 41 + C.rep * .56, cur = str(C, C.club), off = CLUBS.filter(c => c.id !== C.club && divOf(C, c.id) >= 0 && divOf(C, c.id) <= D + 1).map(c => ({ id: c.id, s: str(C, c.id), k: Math.abs(str(C, c.id) - want) + r() * 7 })).filter(o => o.s <= want + 7 && o.s >= Math.min(cur - 4, want - 10)).sort((a, b) => a.k - b.k).slice(0, 3).map(o => o.id);
  return { pos, up, dn, tr, off, avg: C.st.m ? Math.round(C.st.n / C.st.m * 10) / 10 : 0, div: D };
}
function sign(C, id) { C.club = id; C.season++; start(C); }

Object.assign(T, { NATS, natOf, flagSvg, SEL, CLUBS, DIVS, PATTERNS, SHAPES, SYM, SYMN, crest, kitOf, kits, squadOf, ATTR, ovr, perks, CAL, CUPR, cdist, lum, Car: { create, start, next, plan, played, table, scorers, finish, sign, club, str, divOf, side } });
})(typeof window !== 'undefined' ? window : globalThis);
