// KickLine Soccer — langues. Le jeu est écrit en français ; ici, tout texte affiché est traduit au dernier moment, dans la page.
// Un élément translate="no" (noms de pays et de langues) est laissé tel quel. Rien d'autre ne change : ni le moteur, ni la sauvegarde (qui garde ses phrases en français).
// js/langues/cles.js = les phrases françaises ; js/langues/xx.js = la même liste, ligne à ligne, dans une autre langue ; js/langues/noms.js = les clubs hors de France.
// Repères dans une phrase : {n} nombre, {o} rang (1er, 2e), {x} nom ou autre phrase, {g} gauche ou droit, {l} lettre de groupe, {s} pluriel.
// Dans la traduction : {0}, {1}… dans l'ordre des repères ({s} ne compte pas) ; {0|but|buts} = forme selon le nombre ; {0o} = 1st, 2nd… ; {s|but|buts} = selon le s du français.
(function (root) {
'use strict';
const T = root.TG = root.TG || {}, doc = root.document;
// Code, nom dans sa propre langue, drapeau (même écriture que NRAW dans club.js), et au besoin le fichier d'une autre langue à lire. « =x » : pas de drapeau, une lettre neutre.
const LIST = [['fr', 'Français', 'v#23408e,#fff,#d2202f'], ['en', 'English', 'v#1b2f6e|union:#c8102e'], ['es', 'Español', 'h#c1272d,#f8c62f:2,#c1272d'], ['pt', 'Português', 'v#0a8a45|losange:#f8d62f|rond:#23408e'], ['de', 'Deutsch', 'h#17181a,#d2202f,#f8c62f'], ['it', 'Italiano', 'v#0a8a4a,#fff,#d2202f'], ['ar', 'العربية', 'v#0a7a3f|barre:#fff'], ['tr', 'Türkçe', 'v#d2202f|lune:#fff'], ['ru', 'Русский', 'h#fff,#1f45a5,#d2202f'], ['sr', 'Српски', 'h#c6363c,#173a75,#fff|serbie:#c6363c,#fff'], ['srl', 'Srpski (lat.)', 'h#c6363c,#173a75,#fff|serbie:#c6363c,#fff'], ['bs', 'Bosanski', 'v#12308c|bih:#f8c62f'], ['hi', 'हिन्दी', 'h#f39a35,#fff,#128a35|anneau:#1a2f86'], ['zh', '中文', 'v#d8281f|coin:#d8281f,#ffd92e'], ['ja', '日本語', 'v#fff|disque:#c81e3a'], ['th', 'ไทย', 'h#b8232f,#fff,#2a2c5c:2,#fff,#b8232f'], ['vi', 'Tiếng Việt', 'v#d2202f|etoile:#ffe03a'], ['id', 'Indonesia', 'h#d2202f,#fff'], ['ms', 'Melayu', 'h#d2202f,#fff,#d2202f,#fff,#d2202f,#fff,#d2202f,#fff|cantlune:#1c2f7a,#ffd42e'], ['mn', 'Монгол', 'v#c8202f,#1f5fae,#c8202f|soy:#f8c62f'], ['no', 'Norsk', 'v#c8202f|nord:#fff,#1c2f66'], ['sv', 'Svenska', 'v#1f62a5|nord:#f8c62f'], ['fi', 'Suomi', 'v#fff|nord:#1f4a9a'], ['hu', 'Magyar', 'h#c8303f,#fff,#3f7550'], ['ro', 'Română', 'v#23408e,#f8d62f,#d2202f'], ['nl', 'Nederlands', 'h#b8232f,#fff,#23408e'], ['pl', 'Polski', 'h#fff,#d2202f'], ['uk', 'Українська', 'h#2a62c0,#f8d62f'], ['cs', 'Čeština', 'h#fff,#d2202f|tri:#1c3f7c'], ['sk', 'Slovenčina', 'h#fff,#1f45a5,#d2202f|ecu:#d2202f,#fff'], ['sl', 'Slovenščina', 'h#fff,#1f45a5,#d2202f|ecu:#1f45a5,#fff'], ['hr', 'Hrvatski', 'h#d2202f,#fff,#23408e|damier:#d2202f'], ['da', 'Dansk', 'v#c8202f|nord:#fff'], ['el', 'Ελληνικά', 'h#1f5fae,#fff,#1f5fae,#fff,#1f5fae,#fff,#1f5fae,#fff,#1f5fae|cantcroix:#1f5fae,#fff'], ['bg', 'Български', 'h#fff,#128a55,#d2202f'], ['ko', '한국어', 'v#fff|yin:#d2202f,#23408e'], ['fa', 'فارسی', 'h#1f9a4a,#fff,#d2202f|rond:#d2202f'], ['ur', 'اردو', 'v#fff,#0a5a33:3|lune:#fff'], ['bn', 'বাংলা', 'v#0a6a4a|disque:#e8344a'], ['tl', 'Filipino', 'h#1f45a5,#c8202f|tri:#fff'], ['sw', 'Kiswahili', 'h#17181a:3,#fff,#b8202c:3,#fff,#0a6a33:3'], ['sq', 'Shqip', 'v#d2202f|aigle:#17181a'], ['et', 'Eesti', 'h#2a78c8,#17181a,#fff'], ['lv', 'Latviešu', 'h#8f2438:2,#fff,#8f2438:2'], ['lt', 'Lietuvių', 'h#f8c62f,#0a6a44,#c1272d'], ['ka', 'ქართული', 'v#fff|george:#d2202f|croisettes:#d2202f'], ['hy', 'Հայերեն', 'h#d2202f,#1f45a5,#f39a35'], ['az', 'Azərbaycan', 'h#1f9ac8,#d2202f,#2f9a4a|lune:#fff'], ['kk', 'Қазақша', 'v#1fa5b8|disque:#f8d62f'], ['zt', '繁體中文', '=繁'], ['ca', 'Català', 'h#f8c62f,#d2202f,#f8c62f,#d2202f,#f8c62f,#d2202f,#f8c62f,#d2202f,#f8c62f'], ['mo', 'Moldovenească', 'v#23408e,#f8d62f,#c8202f|rond:#8a4a2a', 'ro'], ['cnr', 'Crnogorski', 'v#c8202f|cadre:#e0b23a|aigle:#e0b23a'], ['uz', 'Oʻzbekcha', 'h#2a9ad2:5,#c8202f:.4,#fff:5,#c8202f:.4,#2aa04a:5|lunehaut:#fff'], ['ky', 'Кыргызча', 'v#d8202f|disque:#f8d62f|anneau:#d8202f'], ['mk', 'Македонски', 'v#d2202f|rayons:#f8d62f,#d2202f'], ['be', 'Беларуская', 'h#c8303a:2,#2f9a4a|mat:#fff,.12'], ['is', 'Íslenska', 'v#1f4fa0|nord:#fff,#d2202f'], ['ga', 'Gaeilge', 'v#169b62,#fff,#f08a3a'], ['cy', 'Cymraeg', '=ŵ'], ['mt', 'Malti', 'v#fff,#d2202f'], ['lb', 'Lëtzebuergesch', 'h#e8404a,#fff,#3aa5e0'], ['eu', 'Euskara', 'v#d2202f|sautoir:#0a9a45|george:#fff'], ['gl', 'Galego', 'v#fff|diag:#5ab0e0'], ['af', 'Afrikaans', 'h#e0402f,#1f3fa0|afsud:#fff'], ['zu', 'isiZulu', 'h#e0402f,#1f3fa0|afsud:#fff'], ['xh', 'isiXhosa', 'h#e0402f,#1f3fa0|afsud:#fff'], ['am', 'አማርኛ', 'h#1f9a45,#f8dc2f,#d8202f|rond:#1f5fb0'], ['ha', 'Hausa', 'v#0a8a4a,#fff,#0a8a4a'], ['yo', 'Yorùbá', 'v#0a8a4a,#fff,#0a8a4a'], ['ig', 'Igbo', 'v#0a8a4a,#fff,#0a8a4a'], ['so', 'Soomaali', 'v#4a90d8|etoile:#fff'], ['mg', 'Malagasy', 'h#d2202f,#0a8a45|mat:#fff,.33'], ['tg', 'Тоҷикӣ', 'h#d2202f:2,#fff:3,#0a8a45:2|rond:#f0b82f'], ['ht', 'Kreyòl', 'h#1f3fa0,#d2202f'], ['lo', 'ລາວ', 'h#d2202f,#1f2f7a:2,#d2202f|disque:#fff'], ['my', 'မြန်မာ', 'h#f8c62f,#2fa545,#e8303a|etoile:#fff'], ['ne', 'नेपाली', 'h#c1272d,#1f3f9a'], ['km', 'ខ្មែរ', 'h#1f3f9a,#d2202f:2,#1f3f9a'], ['mr', 'मराठी', 'h#f0913a,#fff,#1f8a3f'], ['ta', 'தமிழ்', 'h#f0913a,#fff,#1f8a3f'], ['te', 'తెలుగు', 'h#f0913a,#fff,#1f8a3f'], ['gu', 'ગુજરાતી', 'h#f0913a,#fff,#1f8a3f'], ['pa', 'ਪੰਜਾਬੀ', 'h#f0913a,#fff,#1f8a3f'], ['kn', 'ಕನ್ನಡ', 'h#f0913a,#fff,#1f8a3f'], ['ml', 'മലയാളം', 'h#f0913a,#fff,#1f8a3f'], ['si', 'සිංහල', 'v#1f8a3f,#f0913a,#8a1f2f:3'], ['rw', 'Ikinyarwanda', 'h#3aa5e0:2,#f8d02f,#1f8a3f'], ['sn', 'chiShona', 'h#1f8a3f,#f8d02f,#d2202f,#111,#d2202f,#f8d02f,#1f8a3f'], ['ln', 'Lingála', 'h#1f7ad0,#f8d02f,#d2202f'], ['wo', 'Wolof', 'v#1f8a3f,#f8d02f,#d2202f']];
// Alphabets : [police à charger, titres, étroit, texte]. La police d'origine passe d'abord (chiffres, noms de clubs), sauf si le dernier champ vaut 1.
const CJK = (a, b) => ['', a, a, a + b], POL = {
  cyr: ['Exo+2:ital,wght@1,800&family=Roboto+Condensed:wght@600;700&family=Roboto:wght@500;700', '"Exo 2"', '"Roboto Condensed"', 'Roboto'],
  grec: ['Roboto+Condensed:ital,wght@0,600;0,700;1,800&family=Roboto:wght@500;700', '"Roboto Condensed"', '"Roboto Condensed"', 'Roboto'],
  deva: ['Khand:wght@600;700&family=Mukta:wght@500;600;700;800', 'Khand', 'Khand', 'Mukta'],
  arabe: ['Cairo:wght@500;600;700;800', 'Cairo,"Geeza Pro"', 'Cairo,"Geeza Pro"', 'Cairo,"Geeza Pro"', 1],
  perse: ['Vazirmatn:wght@500;600;700;800', 'Vazirmatn,"Geeza Pro"', 'Vazirmatn,"Geeza Pro"', 'Vazirmatn,"Geeza Pro"', 1],
  beng: ['Hind+Siliguri:wght@500;600;700', '"Hind Siliguri"', '"Hind Siliguri"', '"Hind Siliguri"', 1],
  geor: ['Noto+Sans+Georgian:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Georgian"', '"Noto Sans Georgian"', '"Noto Sans Georgian"', 1],
  arme: ['Noto+Sans+Armenian:wdth,wght@66,500;66,600;66,700;66,800', '"Noto Sans Armenian"', '"Noto Sans Armenian"', '"Noto Sans Armenian"', 1],
  ethi: ['Noto+Sans+Ethiopic:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Ethiopic"', '"Noto Sans Ethiopic"', '"Noto Sans Ethiopic"', 1],
  afr: ['Noto+Sans+Display:ital,wdth,wght@0,75,600;0,75,700;1,75,800&family=Noto+Sans:wght@500;700;800', '"Noto Sans Display"', '"Noto Sans Display"', '"Noto Sans"', 1],
  ling: ['Noto+Sans+Display:ital,wdth,wght@0,75,600;0,75,700;1,75,800&family=Noto+Sans:wght@500;700;800&text=' + encodeURIComponent('ƆƐɔɛěǒ\u0301ŒœŠšŽžĆćČč–−—‘’“”…·×€' + String.fromCharCode(...Array.from({ length: 224 }, (_, i) => i + 32).filter(c => c < 127 || c > 160))), '"Noto Sans Display"', '"Noto Sans Display"', '"Noto Sans"', 1], // lingala : un seul fichier, sinon l’accent se décolle de ɔ et ɛ
  khme: ['Noto+Sans+Khmer:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Khmer"', '"Noto Sans Khmer"', '"Noto Sans Khmer"', 1],
  laoo: ['Noto+Sans+Lao:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Lao"', '"Noto Sans Lao"', '"Noto Sans Lao"', 1],
  mymr: ['Noto+Sans+Myanmar:wght@500;600;700;800', '"Noto Sans Myanmar"', '"Noto Sans Myanmar"', '"Noto Sans Myanmar"', 2],
  taml: ['Noto+Sans+Tamil:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Tamil"', '"Noto Sans Tamil"', '"Noto Sans Tamil"', 1],
  telu: ['Noto+Sans+Telugu:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Telugu"', '"Noto Sans Telugu"', '"Noto Sans Telugu"', 1],
  gujr: ['Noto+Sans+Gujarati:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Gujarati"', '"Noto Sans Gujarati"', '"Noto Sans Gujarati"', 1],
  guru: ['Noto+Sans+Gurmukhi:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Gurmukhi"', '"Noto Sans Gurmukhi"', '"Noto Sans Gurmukhi"', 1],
  knda: ['Noto+Sans+Kannada:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Kannada"', '"Noto Sans Kannada"', '"Noto Sans Kannada"', 1],
  mlym: ['Noto+Sans+Malayalam:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Malayalam"', '"Noto Sans Malayalam"', '"Noto Sans Malayalam"', 1],
  sinh: ['Noto+Sans+Sinhala:wdth,wght@75,500;75,600;75,700;75,800', '"Noto Sans Sinhala"', '"Noto Sans Sinhala"', '"Noto Sans Sinhala"', 1],
  thai: ['Sarabun:wght@500;600;700;800', 'Sarabun', 'Sarabun', 'Sarabun'],
  zh: CJK('"PingFang SC","HarmonyOS Sans SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei"', ''),
  zt: CJK('"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei"', ''),
  ja: CJK('"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",Meiryo', ''),
  ko: CJK('"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic"', '')
};
const ALPHA = { ru: 'cyr', sr: 'cyr', uk: 'cyr', be: 'cyr', bg: 'cyr', mk: 'cyr', mn: 'cyr', kk: 'cyr', ky: 'cyr', tg: 'cyr', el: 'grec', hi: 'deva', mr: 'deva', ne: 'deva', ar: 'arabe', fa: 'perse', ur: 'perse', ps: 'perse', th: 'thai', zh: 'zh', zt: 'zt', ja: 'ja', ko: 'ko', bn: 'beng', ka: 'geor', hy: 'arme', am: 'ethi', yo: 'afr', ig: 'afr', ha: 'afr', wo: 'afr', ln: 'ling', km: 'khme', lo: 'laoo', my: 'mymr', ta: 'taml', te: 'telu', gu: 'gujr', pa: 'guru', kn: 'knda', ml: 'mlym', si: 'sinh' };
const DROIT = l => { const a = ALPHA[l]; return !!a && !/cyr|grec|thai|afr|ling/.test(a); }, RTL = { ar: 1, fa: 1, ur: 1, ps: 1 }; // DROIT : alphabets sans italique ; RTL : de droite à gauche
const HL = { sr: 'sr-Cyrl', srl: 'sr-Latn', cnr: 'sr-Latn-ME', mo: 'ro-MD', zt: 'zh-Hant', tl: 'fil' }; // code lu par le navigateur quand ce n'est pas le nôtre
const DOT = {}; 'en hi zh ar zt ja ko th ms mn fa ur bn ta te mr gu kn ml pa si ne tl sw am my yo ha ig ga cy mt so zu xh mg km lo rw sn'.split(' ').forEach(l => { DOT[l] = 1; }); // point décimal
const LARGE = { '.': '。', '!': '！', ':': '：' }, DANDA = { '.': '।' }, PONCT = { zh: LARGE, zt: LARGE, ja: LARGE, hi: DANDA, bn: DANDA, ne: DANDA, pa: DANDA, km: { '.': '។', ':': '៖' }, my: { '.': '။' }, ur: { '.': '۔' }, th: { '.': '' }, lo: { '.': '' }, am: { '.': '።' }, hy: { '.': '։', ':': '՝' } };
const VIRG = { zh: '，', zt: '，', ja: '、', ar: '، ', fa: '، ', ur: '، ', ps: '، ', am: '፣ ', my: '၊ ', km: ' ' }, COLLE = { zh: 1, zt: 1, ja: 1 }; // virgule ; langues sans espaces
const RE = { n: '([+−-]?\\d+(?:[.,]\\d+)?)', o: '(\\d+)(?:er|re|e)', x: '((?:(?![.!?]»? [A-ZÀ-Ý«]).)+?)', g: '(gauche|droite?)', l: '([A-H])', s: '([s\u200b]?)' };
let lang = 'fr', fem = 0, map = null, low, pat, cache = new Map(), rules = null; const miss = new Set();

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function lignes(t) { return t.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '@'); }
const fichier = l => (LIST.find(q => q[0] === l) || [])[3] || l;
// Prépare le dictionnaire d'une langue. Une ligne « = » veut dire : identique au français.
function prepare(l) {
  lang = l; const fi = fichier(l); cache = new Map(); miss.clear(); const ff = l === 'fr' && fem && T.LX && T.LX.frf; if (l === 'fr' && !ff || !T.LX || !ff && !T.LX[fi]) { map = null; return; }
  const F2 = ff && lignes(ff).map(x => x.split('|')), K = ff ? F2.map(x => x[0]) : lignes(T.LX.cles), V = ff ? F2.map(x => { let i = 0; return x[1].replace(/\{([noxgls])\}/g, (_, t) => t === 's' ? '{s||s}' : t === 'o' ? `{${i++}o}` : `{${i++}}`); }) : lignes(T.LX[fi]); /* ff : français au féminin, quand on joue une femme */ map = new Map(); low = new Map(); pat = []; rules = { select: n => n === 1 ? 'one' : 'other' }; try { const c = l === 'bs' ? 'sr' : HL[l] || l; if (Intl.PluralRules.supportedLocalesOf(c).length) rules = new Intl.PluralRules(c); } catch (e) { /* téléphone ancien : un ou plusieurs */ }
  K.forEach((k, i) => {
    const v = V[i] === undefined || V[i] === '=' ? k : V[i]; if (!/\{[noxgls]\}/.test(k)) { map.set(k, v); if (!low.has(k.toLowerCase())) low.set(k.toLowerCase(), v); return; }
    const tk = []; let lit = ''; const re = '^' + k.split(/(\{[noxgls]\})/).map(p => { const m = /^\{([noxgls])\}$/.exec(p); if (m) { tk.push(m[1]); return RE[m[1]]; } if (p.length > lit.length) lit = p; return esc(p); }).join('') + '$';
    pat.push({ re: new RegExp(re), lit, tk, v, w: k.replace(/\{.\}/g, '').length });
  });
  pat.sort((a, b) => b.w - a.w); if (!ff) for (const k in T.LX.noms || {}) if (!map.has(k)) map.set(k, T.LX.noms[k]);
}
const OFO = ['one', 'few', 'other'], FORMS = { ru: OFO, sr: OFO, srl: OFO, bs: OFO, cnr: OFO, hr: OFO, uk: OFO, be: OFO, pl: OFO, cs: OFO, sk: OFO, lt: OFO, ro: OFO, mo: OFO, sl: ['one', 'two', 'few', 'other'], ar: ['one', 'two', 'few', 'other'], ga: ['one', 'two', 'few', 'many', 'other'], mt: ['one', 'two', 'few', 'many', 'other'], cy: ['one', 'two', 'few', 'many', 'other'] }; for (const l of 'zh zt ja ko th vi id ms km lo my'.split(' ')) FORMS[l] = ['other'];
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
  r = low.get(k.toLowerCase()); if (r !== undefined) return k[0] === k[0].toLowerCase() && lang !== 'de' ? r[0].toLocaleLowerCase(HL[lang] || lang) + r.slice(1) : r;
  const S = k.replace(/([.!?…]»?|») (?=[A-ZÀ-Ý«+])/g, '$1\u0001').split('\u0001'); if (S.length > 1 && un) return null;
  if (S.length > 1) { let hit = 0; const o = []; for (let i = 0; i < S.length;) { let j = S.length, q = null; for (; j > i; j--) { q = va(S.slice(i, j).join(' '), 1); if (q !== null) break; } if (q !== null) { hit = 1; o.push(q); i = j; } else { miss.add(S[i]); o.push(S[i++]); } } if (hit) return o.join(COLLE[lang] ? '' : ' '); }
  const e = / ?([.!:])$/.exec(k); if (e) { const q = va(k.slice(0, e.index)); if (q !== null) return (lang === 'es' && e[1] === '!' ? '¡' : '') + q + ((PONCT[lang] || {})[e[1]] ?? e[1]); }
  const d = /^([:,] )(.+)$/.exec(k); if (d) { const q = va(d[2]); if (q !== null) return d[1] + q; }
  if (k.includes(', ')) { const L = k.split(', ').map(va); if (!L.includes(null)) return L.join(VIRG[lang] || ', '); }
  return null;
}
function tr(s) {
  if (!map || !s) return s; const q = T.api ? T.api.save.av.name : ''; if (q !== moi) { moi = q; cache.clear(); } let r = cache.get(s); if (r !== undefined) return r;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), k = m[2].replace(/[\u00a0\u202f]/g, ' ').replace(/(^|[ (])([A-ZÀ-Ý])\. /g, '$1$2.\u2007'); let t = null; // « D. Benali » : le point d'une initiale ne finit pas la phrase
  if (/[A-Za-zÀ-ÿ]/.test(k)) { t = va(k); if (t === null) { miss.add(k); t = nombre(m[2]); } } else t = nombre(m[2]);
  if (RTL[lang]) t = t.replace(/[+−-]\d[\d.,]*%?|\d[\d.,]*(?:\s?[kM]€|%|’)/g, '\u2066$&\u2069'); // de droite à gauche, le signe, l'unité et la minute restent du bon côté du nombre
  if (lang === 'fr') t = t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); else if (/^[:,،，：、]/.test(t)) m[1] = ''; else if (/^[:,]/.test(k) && !COLLE[lang]) t = ' ' + t; // pas d'espace avant « : », sauf en français
  r = m[1] + t.replace(/\u2007/g, '\u00a0') + m[3]; if (cache.size > 5000) cache.clear(); cache.set(s, r); return r;
}

/* ---------- La page : chaque texte est traduit avant d'être peint. Le français d'origine reste noté sur le nœud (_f). ---------- */
const ATT = ['aria-label', 'alt', 'placeholder'];
function noeud(n) {
  if (n.nodeType === 3) { const v = n.nodeValue; if (n._t === v) return; n._f = v; const t = n._t = tr(v); if (t !== v) n.nodeValue = t; return; }
  if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.translate === false) return; for (const a of ATT) if (n.hasAttribute(a)) attr(n, a); for (let c = n.firstChild; c; c = c.nextSibling) noeud(c);
}
function attr(n, a) { const v = n.getAttribute(a), k = '_' + a; if (n[k] && n[k].t === v) return; const t = tr(v); n[k] = { f: v, t }; if (t !== v) n.setAttribute(a, t); }
function rend(n) { if (n.nodeType === 3) { if (n._f !== undefined && n._t === n.nodeValue) n.nodeValue = n._f; n._t = n._f = undefined; return; } if (n.nodeType !== 1) return; for (const a of ATT) { const q = n['_' + a]; if (q) { if (n.getAttribute(a) === q.t) n.setAttribute(a, q.f); n['_' + a] = null; } } for (let c = n.firstChild; c; c = c.nextSibling) rend(c); }
let mo = null; const OPT = { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATT };
function veille() {
  if (!mo) mo = new MutationObserver(L => { for (const m of L) { if (m.type === 'childList') { for (const n of m.addedNodes) if (n.isConnected) noeud(n); } else if (m.type === 'attributes') attr(m.target, m.attributeName); else noeud(m.target); } mo.takeRecords(); });
  mo.observe(doc.body, OPT);
}
const charge = f => new Promise((ok, ko) => { const s = doc.createElement('script'); s.src = 'js/langues/' + f + '.js'; s.onload = ok; s.onerror = ko; doc.head.appendChild(s); });
async function mettre(l, f1) { // f1 : au féminin (français). Change la langue de toute la page, sans la recharger
  if (!LIST.some(q => q[0] === l)) l = 'en'; T.LX = T.LX || {}; if (f1 !== undefined) fem = f1 ? 1 : 0; if (l === 'fr' && fem && !T.LX.frf) try { await charge('frf'); } catch (e) { /* le masculin reste */ }
  const f = fichier(l); if (l !== 'fr') { try { await Promise.all([T.LX.cles ? 0 : charge('cles'), T.LX.noms ? 0 : charge('noms'), T.LX[f] ? 0 : charge(f)]); } catch (e) { l = 'fr'; } }
  const a = ALPHA[l], P = POL[a], H = doc.documentElement; if (P && P[0] && !doc.getElementById('f-' + a)) { const k = doc.createElement('link'); k.id = 'f-' + a; k.rel = 'stylesheet'; k.href = 'https://fonts.googleapis.com/css2?family=' + P[0] + '&display=swap'; doc.head.appendChild(k); }
  [['--disp', 'Kanit,'], ['--cond', '"Barlow Condensed",'], ['--ui', 'Barlow,']].forEach(([v, o], i) => { if (P) H.style.setProperty(v, (P[4] ? '' : o) + P[i + 1] + ',system-ui,sans-serif'); else H.style.removeProperty(v); }); H.classList.toggle('droit', DROIT(l)); H.classList.toggle('haut', !!P && P[4] === 2);
  if (mo) mo.disconnect(); rend(doc.body); prepare(l); const h = H; h.lang = HL[l] || l; h.dir = RTL[l] ? 'rtl' : 'ltr'; h.style.setProperty('--passe', JSON.stringify(tr('Touche l’écran pour passer')));
  if (map) { noeud(doc.body); veille(); } h.classList.remove('tr0'); return l;
}
// On passe d'un joueur à une joueuse, ou l'inverse : seul le français s'accorde.
const genre = f => { f = f ? 1 : 0; if (f === fem) return; if (lang === 'fr') return mettre('fr', f); fem = f; };
// Langue de départ : celle choisie dans le jeu, sinon celle du téléphone, sinon l'anglais.
function depart() {
  try { const s = JSON.parse(root.localStorage.getItem('trait-de-genie-1')); if (s && s.lang) return s.lang; } catch (e) { /* pas de sauvegarde */ }
  const P = { hr: 'bs', sh: 'srl', me: 'cnr', cnr: 'srl', be: 'ru', uk: 'ru', kk: 'ru', ky: 'ru', tg: 'ru', ur: 'hi', ca: 'es', gl: 'es', eu: 'es', nb: 'no', nn: 'no', in: 'id', fil: 'tl', mo: 'ro', yue: 'zt' }, a = c => LIST.some(z => z[0] === c);
  for (const q of root.navigator.languages || [root.navigator.language || 'en']) { const c = q.toLowerCase(), b = c.split('-')[0]; if (/^zh.*(tw|hk|mo|hant)/.test(c) && a('zt')) return 'zt'; if (/^sr.*-me/.test(c) && a('cnr')) return 'cnr'; if (/^sr-latn/.test(c)) return 'srl'; if (c === 'ro-md' && a('mo')) return 'mo'; if (a(b)) return b; if (a(P[b])) return P[b]; } return 'en';
}
T.Langue = { LIST, tr, mettre, genre, depart, prepare, miss, HL, fichier, ALPHA, get code() { return lang; } }; T.tr = tr;
if (doc) { const l = depart(); try { fem = JSON.parse(root.localStorage.getItem('trait-de-genie-1')).av.f ? 1 : 0; } catch (e) { /* pas de sauvegarde */ } if (l !== 'fr' || fem) { doc.documentElement.classList.add('tr0'); mettre(l); } }
})(typeof window !== 'undefined' ? window : globalThis);
