// KickLine Soccer — pays et drapeaux : quelles langues on parle où, pour ranger et chercher les langues. Données, sans écran (l'écran est dans menus.js). Rien à voir avec la nation du joueur.
// Une ligne = un pays : code, puis ses langues, la plus parlée d'abord. Une langue qui n'existe pas encore dans le jeu est ignorée : elle apparaît toute seule dès qu'elle est ajoutée à LIST (langue.js).
// Les territoires au drapeau disputé n'y sont pas, par précaution, demandé par l'utilisateur : ne pas en ajouter. « Toutes les langues » reste ouvert à tous.
(function (root) {
'use strict';
const T = root.TG = root.TG || {};
const L = {
  Europe: 'al sq|ad ca es fr|at de|be nl fr de|by be ru|ba bs hr sr srl|bg bg|cy el tr|hr hr|dk da|es es ca gl eu|ee et ru|fi fi sv|fr fr|de de|gr el|hu hu|is is|ie en ga|it it|lv lv ru|li de|lt lt|lu lb fr de|mk mk sq|mt mt en|md mo ru|mc fr|me cnr srl sr|nl nl|no no|pl pl|pt pt|ro ro hu|ru ru|sm it|rs sr srl hu|sk sk hu|si sl|se sv|ch de fr it|cz cs|gb en cy|tr tr|ua uk',
  Afrique: 'za en zu xh af|dz ar fr|ao pt|bj fr yo|bw en|bf fr|bi fr sw rw|cm fr en|cv pt|cf fr|km fr ar|cg fr ln|cd fr ln sw|ci fr|dj fr ar so|eg ar|er ar en|sz en zu|et am en|ga fr|gm en|gh en|gn fr|gw pt|gq es fr pt|ke sw en|ls en|lr en|ly ar|mg mg fr|mw en|ml fr|ma ar fr|mu en fr|mr ar fr|mz pt|na en af de|ne fr ha|ng en ha yo ig|ug en sw|rw rw fr en sw|st pt|sn fr wo|sc en fr|sl en|so so ar|sd ar en|ss en ar|tz sw en|td fr ar|tg fr|tn ar fr|zm en|zw en sn',
  Amérique: 'ag en|ar es|bs en|bb en|bz en es|bo es|br pt|ca en fr|cl es|co es|cr es|cu es|dm en|ec es|us en es|gd en|gt es|gy en|ht ht fr|hn es|jm en|mx es|ni es|pa es|py es|pe es|do es|kn en|lc en|vc en|sv es|sr nl|tt en|uy es|ve es',
  Asie: 'af fa ps|sa ar|am hy ru|az az ru|bh ar en|bd bn|bt en|bn ms|kh km|cn zh|kr ko|ae ar en|ge ka ru|in hi en bn te mr ta ur gu kn ml pa|id id|iq ar|ir fa|jp ja|jo ar|kz kk ru|kg ky ru|kw ar|la lo|lb ar fr|my ms en zh|mv en|mn mn|mm my|np ne|om ar|uz uz ru|pk ur en|ph tl en|qa ar|sg en zh ms ta|lk si ta en|sy ar|tj tg ru|th th|tl pt id|tm ru tr|vn vi|ye ar',
  Océanie: 'au en|fj en hi|ki en|mh en|fm en|nr en|nz en|pw en|pg en|ws en|sb en|to en|tv en|vu en fr'
};
// Drapeau de chaque langue. Deux pays = moitié-moitié (demandé par l'utilisateur : Portugal et Brésil, États-Unis et Royaume-Uni).
const FL = 'fr fr,en us gb,es es mx,pt pt br,de de,it it,ar sa eg,tr tr,ru ru,sr rs,srl rs,bs ba,cnr me,hi in,zh cn,ja jp,th th,vi vn,id id,ms my,no no,sv se,fi fi,da dk,is is,hu hu,ro ro,mo md,et ee,lv lv,lt lt,sq al,el gr,kk kz,uz uz,ky kg,mn mn,sl si,hr hr,nl nl,pl pl,uk ua,be by,bg bg,mk mk,cs cz,sk sk,ko kr,fa ir,ps af,ur pk,bn bd,tl ph,ka ge,hy am,az az,ca es-ct,gl es-ga,eu es-pv,cy gb-wls,ga ie,mt mt,lb lu,sw ke tz,ha ng,yo ng,ig ng,am et,so so,zu za,xh za,af za,mg mg,ln cd,rw rw,wo sn,sn zw,ht ht,ta in lk,te in,mr in,gu in,pa in,kn in,ml in,si lk,ne np,km kh,lo la,my mm,tg tj'.split(',').reduce((o, l) => { const [k, ...v] = l.split(' '); o[k] = v; return o; }, {});
const P = {}, ORD = []; for (const k in L) for (const l of L[k].split('|')) { const [c, ...g] = l.split(' '); P[c] = { c, k, g }; ORD.push(c); } ORD.push('es-ct', 'es-ga', 'es-pv', 'gb-wls', 'gb-eng', 'gb-sct', 'gb-nir');
// img/drapeaux.webp : une case de 88 × 66 par pays, 16 par ligne, dans l'ordre de ORD. Fabriqué par outils/images/drapeaux.py : à relancer si l'ordre change.
const COL = 16, LIG = Math.ceil(ORD.length / COL), pos = c => { const i = ORD.indexOf(c); return `background-position:${i % COL / (COL - 1) * 100}% ${Math.floor(i / COL) / (LIG - 1) * 100}%;background-size:${COL * 100}% ${LIG * 100}%`; };
const img = (...c) => `<i class="dp" aria-hidden="true">${c.slice(0, 2).map(q => `<i style="${pos(q)}"></i>`).join('')}</i>`;
// Un drapeau seul, en image, pour l'écusson d'une équipe nationale ; vide tant que la planche n'est pas arrivée.
const SH = root.Image ? new root.Image() : null, DT = {}; if (SH) SH.src = 'img/drapeaux.webp';
function data(c) { if (DT[c]) return DT[c]; const i = ORD.indexOf(c); if (i < 0 || !SH || !SH.complete || !SH.naturalWidth) return ''; const k = root.document.createElement('canvas'), w = k.width = SH.naturalWidth / COL, h = k.height = SH.naturalHeight / LIG; k.getContext('2d').drawImage(SH, i % COL * w, Math.floor(i / COL) * h, w, h, 0, 0, w, h); return DT[c] = k.toDataURL('image/png'); }
const nomDe = (c, l) => { try { const h = T.Langue && T.Langue.HL[l] || l, n = new Intl.DisplayNames([h], { type: 'region', fallback: 'none' }); return Intl.DisplayNames.supportedLocalesOf([h]).length ? n.of(c.toUpperCase()) || '' : ''; } catch (e) { return ''; } };
// Pays du téléphone : sa région, puis celle de ses langues.
function proches() {
  const o = [], a = c => { c = c.toLowerCase(); if (P[c] && !o.includes(c)) o.push(c); }, n = root.navigator || {}; let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* tant pis */ }
  const Z = { 'Europe/Paris': 'fr', 'Africa/Casablanca': 'ma', 'Africa/Algiers': 'dz', 'Africa/Tunis': 'tn', 'Europe/Brussels': 'be', 'Europe/Zurich': 'ch', 'Europe/Madrid': 'es', 'Europe/Lisbon': 'pt', 'Europe/Rome': 'it', 'Europe/Berlin': 'de', 'Europe/London': 'gb', 'Europe/Istanbul': 'tr', 'Europe/Belgrade': 'rs', 'Africa/Dakar': 'sn', 'Africa/Abidjan': 'ci', 'America/Sao_Paulo': 'br', 'America/New_York': 'us', 'America/Los_Angeles': 'us', 'America/Chicago': 'us', 'America/Toronto': 'ca', 'America/Mexico_City': 'mx', 'Asia/Tokyo': 'jp', 'Asia/Kolkata': 'in', 'Asia/Shanghai': 'cn', 'Asia/Riyadh': 'sa', 'Asia/Dubai': 'ae' };
  if (Z[z]) a(Z[z]); for (const q of n.languages || []) { const m = /-([A-Za-z]{2})$/.exec(q); if (m) a(m[1]); } for (const q of n.languages || []) { const b = q.split('-')[0]; if (!/-/.test(q) && FL[b]) a(FL[b][0]); } return o.slice(0, 3);
}
T.Pays = { P, L: Object.keys(L), FL, ORD, COL, img, data, nomDe, proches, deLangue: l => img(...(FL[l] || ['fr'])), langues: c => P[c] ? P[c].g.filter(l => T.Langue.LIST.some(q => q[0] === l)) : [] };
})(typeof window !== 'undefined' ? window : globalThis);
