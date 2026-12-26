// KickLine Soccer — langues. Le jeu est écrit en français ; ici, tout texte affiché est traduit au dernier moment, dans la page.
// Rien d'autre ne change : ni le moteur, ni la sauvegarde (qui garde ses phrases en français).
// js/langues/cles.js = les phrases françaises ; js/langues/xx.js = la même liste, ligne à ligne, dans une autre langue ; js/langues/noms.js = les clubs hors de France.
// Repères dans une phrase : {n} nombre, {o} rang (1er, 2e), {x} nom ou autre phrase, {g} gauche ou droit, {l} lettre de groupe, {s} pluriel.
// Dans la traduction : {0}, {1}… dans l'ordre des repères ({s} ne compte pas) ; {0|but|buts} = forme selon le nombre ; {0o} = 1st, 2nd… ; {s|but|buts} = selon le s du français.
(function (root) {
'use strict';
const T = root.TG = root.TG || {}, doc = root.document;
// Code, nom dans sa propre langue, drapeau (même écriture que NRAW dans club.js). « =x » : pas de drapeau, une lettre neutre.
const LIST = [['fr', 'Français', 'v#23408e,#fff,#d2202f'], ['en', 'English', 'v#1b2f6e|union:#c8102e'], ['es', 'Español', 'h#c1272d,#f8c62f:2,#c1272d'], ['pt', 'Português', 'v#0a8a45|losange:#f8d62f|rond:#23408e'], ['de', 'Deutsch', 'h#17181a,#d2202f,#f8c62f'], ['it', 'Italiano', 'v#0a8a4a,#fff,#d2202f'], ['ar', 'العربية', 'v#0a7a3f|barre:#fff'], ['ru', 'Русский', 'h#fff,#1f45a5,#d2202f'], ['sr', 'Srpski', 'h#c6363c,#173a75,#fff|ecu:#c6363c,#fff'], ['bs', 'Bosanski', 'v#12308c|bih:#f8c62f'], ['hi', 'हिन्दी', 'h#f39a35,#fff,#128a35|anneau:#1a2f86'], ['zh', '中文', 'v#d8281f|coin:#d8281f,#ffd92e']];
const FONT = { ru: 'Exo+2:ital,wght@1,800&family=Roboto+Condensed:wght@600;700&family=Roboto:wght@500;700', hi: 'Khand:wght@600;700&family=Mukta:wght@500;600;700;800', ar: 'Cairo:wght@500;600;700;800' };
const DOT = { en: 1, hi: 1, zh: 1, ar: 1 }, PONCT = { zh: { '.': '。', '!': '！', ':': '：' }, hi: { '.': '।' } };
const RE = { n: '([+−-]?\\d+(?:[.,]\\d+)?)', o: '(\\d+)(?:er|re|e)', x: '((?:(?![.!?]»? [A-ZÀ-Ý«]).)+?)', g: '(gauche|droite?)', l: '([A-H])', s: '([s\u200b]?)' };
let lang = 'fr', map = null, low, pat, cache = new Map(), rules = null; const miss = new Set();

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function lignes(t) { return t.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '@'); }
// Prépare le dictionnaire d'une langue. Une ligne « = » veut dire : identique au français.
function prepare(l) {
  lang = l; cache = new Map(); miss.clear(); if (l === 'fr' || !T.LX || !T.LX[l]) { map = null; return; }
  const K = lignes(T.LX.cles), V = lignes(T.LX[l]); map = new Map(); low = new Map(); pat = []; try { rules = new Intl.PluralRules(l === 'bs' ? 'sr' : l); } catch (e) { rules = { select: n => n === 1 ? 'one' : 'other' }; }
  K.forEach((k, i) => {
    const v = V[i] === undefined || V[i] === '=' ? k : V[i]; if (!/\{[noxgls]\}/.test(k)) { map.set(k, v); if (!low.has(k.toLowerCase())) low.set(k.toLowerCase(), v); return; }
    const tk = []; let lit = ''; const re = '^' + k.split(/(\{[noxgls]\})/).map(p => { const m = /^\{([noxgls])\}$/.exec(p); if (m) { tk.push(m[1]); return RE[m[1]]; } if (p.length > lit.length) lit = p; return esc(p); }).join('') + '$';
    pat.push({ re: new RegExp(re), lit, tk, v, w: k.replace(/\{.\}/g, '').length });
  });
  pat.sort((a, b) => b.w - a.w); for (const k in T.LX.noms || {}) if (!map.has(k)) map.set(k, T.LX.noms[k]);
}
const FORMS = { ru: ['one', 'few', 'other'], sr: ['one', 'few', 'other'], bs: ['one', 'few', 'other'], ar: ['one', 'two', 'few', 'other'], zh: ['other'] };
function forme(n, L) { const F = FORMS[lang] || ['one', 'other'], c = lang === 'hi' && !n ? 'other' : rules.select(Math.abs(n)); let i = F.indexOf(c); if (i < 0) i = F.length - 1; return L[Math.min(i, L.length - 1)]; }
const nombre = s => DOT[lang] ? s.replace(/(\d),(\d)/g, '$1.$2') : s, ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function remplit(p, m) {
  const a = [], ss = []; p.tk.forEach((t, i) => (t === 's' ? ss : a).push({ t, v: m[i + 1] }));
  return p.v.replace(/\{(\d|s)(o?)((?:\|[^{}|]*)*)\}/g, (_, i, o, f) => {
    if (i === 's') return f.slice(1).split('|')[ss[0] && ss[0].v ? 1 : 0]; const q = a[+i]; if (!q) return ''; if (o) return ord(+q.v);
    if (f) { const L = f.slice(1).split('|'); return q.t === 'g' ? L[q.v === 'gauche' ? 0 : 1] : forme(parseFloat(q.v.replace(',', '.').replace('−', '-')), L); }
    if (q.t === 'x') { const r = va(q.v); return r === null ? nombre(q.v) : r; } return nombre(q.v);
  });
}
// Traduit une phrase ; null si on ne la connaît pas (un nom, par exemple).
let moi = '';
function va(k, un) { // un : la phrase entière ou rien
  if (moi === k && k !== 'Toi') return k; // le nom choisi par le joueur ne se traduit jamais
  let r = map.get(k); if (r !== undefined) return r;
  if (k.includes('·')) { let hit = 0; const o = k.split(/( ?· ?)/).map((p, i) => { if (i % 2 || !p) return p; const q = va(p); if (q !== null) hit = 1; return q === null ? nombre(p) : q; }); return hit ? o.join('') : null; }
  for (const p of pat) if (k.includes(p.lit)) { const m = p.re.exec(k); if (m) return remplit(p, m); }
  r = low.get(k.toLowerCase()); if (r !== undefined) return k[0] === k[0].toLowerCase() && lang !== 'de' ? r[0].toLowerCase() + r.slice(1) : r;
  const S = k.replace(/([.!?…]»?|») (?=[A-ZÀ-Ý«+])/g, '$1\u0001').split('\u0001'); if (S.length > 1 && un) return null;
  if (S.length > 1) { let hit = 0; const o = []; for (let i = 0; i < S.length;) { let j = S.length, q = null; for (; j > i; j--) { q = va(S.slice(i, j).join(' '), 1); if (q !== null) break; } if (q !== null) { hit = 1; o.push(q); i = j; } else { miss.add(S[i]); o.push(S[i++]); } } if (hit) return o.join(lang === 'zh' ? '' : ' '); }
  const e = / ?([.!:])$/.exec(k); if (e) { const q = va(k.slice(0, e.index)); if (q !== null) return (lang === 'es' && e[1] === '!' ? '¡' : '') + q + ((PONCT[lang] || {})[e[1]] || e[1]); }
  const d = /^([:,] )(.+)$/.exec(k); if (d) { const q = va(d[2]); if (q !== null) return d[1] + q; }
  if (k.includes(', ')) { const L = k.split(', ').map(va); if (!L.includes(null)) return L.join(lang === 'zh' ? '，' : lang === 'ar' ? '، ' : ', '); }
  return null;
}
function tr(s) {
  if (!map || !s) return s; const q = T.api ? T.api.save.av.name : ''; if (q !== moi) { moi = q; cache.clear(); } let r = cache.get(s); if (r !== undefined) return r;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), k = m[2].replace(/[\u00a0\u202f]/g, ' ').replace(/(^|[ (])([A-ZÀ-Ý])\. /g, '$1$2.\u2007'); let t = null; // « D. Benali » : le point d'une initiale ne finit pas la phrase
  if (/[A-Za-zÀ-ÿ]/.test(k)) { t = va(k); if (t === null) { miss.add(k); t = nombre(m[2]); } } else t = nombre(m[2]);
  if (lang === 'ar') t = t.replace(/[+−-]\d[\d.,]*%?|\d[\d.,]*(?:\s?[kM]€|%|’)/g, '\u2066$&\u2069'); // en arabe, le signe, l'unité et la minute restent du bon côté du nombre
  if (/^[:,،，：]/.test(t)) m[1] = ''; // pas d'espace avant « : », sauf en français
  r = m[1] + t.replace(/\u2007/g, '\u00a0') + m[3]; if (cache.size > 5000) cache.clear(); cache.set(s, r); return r;
}

/* ---------- La page : chaque texte est traduit avant d'être peint. Le français d'origine reste noté sur le nœud (_f). ---------- */
const ATT = ['aria-label', 'alt', 'placeholder'];
function noeud(n) {
  if (n.nodeType === 3) { const v = n.nodeValue; if (n._t === v) return; n._f = v; const t = n._t = tr(v); if (t !== v) n.nodeValue = t; return; }
  if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return; for (const a of ATT) if (n.hasAttribute(a)) attr(n, a); for (let c = n.firstChild; c; c = c.nextSibling) noeud(c);
}
function attr(n, a) { const v = n.getAttribute(a), k = '_' + a; if (n[k] && n[k].t === v) return; const t = tr(v); n[k] = { f: v, t }; if (t !== v) n.setAttribute(a, t); }
function rend(n) { if (n.nodeType === 3) { if (n._f !== undefined && n._t === n.nodeValue) n.nodeValue = n._f; n._t = n._f = undefined; return; } if (n.nodeType !== 1) return; for (const a of ATT) { const q = n['_' + a]; if (q) { if (n.getAttribute(a) === q.t) n.setAttribute(a, q.f); n['_' + a] = null; } } for (let c = n.firstChild; c; c = c.nextSibling) rend(c); }
let mo = null; const OPT = { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATT };
function veille() {
  if (!mo) mo = new MutationObserver(L => { for (const m of L) { if (m.type === 'childList') { for (const n of m.addedNodes) if (n.isConnected) noeud(n); } else if (m.type === 'attributes') attr(m.target, m.attributeName); else noeud(m.target); } mo.takeRecords(); });
  mo.observe(doc.body, OPT);
}
const charge = f => new Promise((ok, ko) => { const s = doc.createElement('script'); s.src = 'js/langues/' + f + '.js'; s.onload = ok; s.onerror = ko; doc.head.appendChild(s); });
async function mettre(l) { // change la langue de toute la page, sans la recharger
  if (!LIST.some(q => q[0] === l)) l = 'en'; T.LX = T.LX || {};
  if (l !== 'fr') { try { await Promise.all([T.LX.cles ? 0 : charge('cles'), T.LX.noms ? 0 : charge('noms'), T.LX[l] ? 0 : charge(l)]); } catch (e) { l = 'fr'; } if (FONT[l] && !doc.getElementById('f-' + l)) { const k = doc.createElement('link'); k.id = 'f-' + l; k.rel = 'stylesheet'; k.href = 'https://fonts.googleapis.com/css2?family=' + FONT[l] + '&display=swap'; doc.head.appendChild(k); } }
  if (mo) mo.disconnect(); rend(doc.body); prepare(l); const h = doc.documentElement; h.lang = l; h.dir = l === 'ar' ? 'rtl' : 'ltr'; h.style.setProperty('--passe', JSON.stringify(tr('Touche l’écran pour passer')));
  if (l !== 'fr') { noeud(doc.body); veille(); } h.classList.remove('tr0'); return l;
}
// Langue de départ : celle choisie dans le jeu, sinon celle du téléphone, sinon l'anglais.
function depart() {
  try { const s = JSON.parse(root.localStorage.getItem('trait-de-genie-1')); if (s && s.lang) return s.lang; } catch (e) { /* pas de sauvegarde */ }
  const P = { hr: 'bs', sh: 'sr', me: 'sr', cnr: 'sr', be: 'ru', uk: 'ru', kk: 'ru', ur: 'hi', ca: 'es', gl: 'es' }; for (const q of root.navigator.languages || [root.navigator.language || 'en']) { const c = q.toLowerCase().split('-')[0], l = LIST.some(z => z[0] === c) ? c : P[c]; if (l) return l; } return 'en';
}
T.Langue = { LIST, tr, mettre, prepare, miss, get code() { return lang; } }; T.tr = tr;
if (doc) { const l = depart(); if (l !== 'fr') { doc.documentElement.classList.add('tr0'); mettre(l); } }
})(typeof window !== 'undefined' ? window : globalThis);
