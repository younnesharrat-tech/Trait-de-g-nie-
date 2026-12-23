// Trait de génie — écrans : carrière de club, avatar, création de club, déroulé des matchs, réglages.
(function (root) {
'use strict';
const T = root.TG, K = T.Car, $ = i => document.getElementById(i);
const { clamp, SKINS, HAIRS, EYES, STYLES, BEARDS, CELEB, DIVS, PATTERNS, SHAPES, SYM, SYMN, crest, kitOf, squadOf, ATTR, lum, CLUBS } = T;
let A, G, save; // interface du jeu, état, sauvegarde
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ic = (i, s) => `<i class="ic" style="width:${s || 30}px;height:${s || 30}px;background-position:${i % 4 * 33.333}% ${(i >> 2) * 33.333}%"></i>`; // ballon 0, maillot 1, blason 2, trophée 3, sifflet 4, crayon 5, étoile 6, éclair 7, chaussure 8, gant 9, transfert 10, réglages 11, son 12, rejouer 13, cadenas 14, calendrier 15
const cr = c => crest(c)[0] !== '<' ? `<img class="cr" src="${crest(c)}" alt="">` : crest(c).replace(/ id="b/g, ' id="u').replace(/#b(\d)/g, '#u$1').replace('<svg ', '<svg class="cr" aria-hidden="true" ').replace(/ width="200" height="232"/, '');
const s_ = n => n > 1 ? 's' : '', wait = ms => new Promise(r => { G.skip = r; setTimeout(r, ms); });
const trophy = t => { const i = /Coupe/.test(t) ? 4 : /^Champion/.test(t) ? DIVS.findIndex(d => t.endsWith(d.n)) : -1; return i < 0 ? ic(6, 82) : `<img src="img/trophee-${i}.webp" alt="">`; };
const C = () => save.car, me = () => K.club(C(), C().club);

/* ---------- Maillot dessiné ---------- */
let uid = 0;
function jersey(k) {
  const id = 'j' + (++uid), S = 'M16 5 4 12l5 11 5-2.500V43h20V20.500L39 23l5-11L32 5c-2 4-14 4-16 0Z', b = k.b, r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${b}"/>`;
  const P = ['', [5, 14, 22.5, 31, 40].map(x => r(x, 0, 4, 48)).join(''), [9, 18, 27, 36].map(y => r(0, y, 48, 4.500)).join(''), r(24, 0, 24, 48), `<path d="M8 8 16 4 42 40 34 46Z" fill="${b}"/>`, `<path d="m4 16 20 13 20-13v7L24 36 4 23Z" fill="${b}"/>`, [10, 15, 20, 25, 30, 35, 40].map(x => r(x, 0, 1.200, 48)).join(''), `<defs><linearGradient id="g${id}" x1="0" x2="0" y1="0" y2="1"><stop offset=".25" stop-color="${b}" stop-opacity="0"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="48" height="48" fill="url(#g${id})"/>`, [0, 1, 2, 3, 4, 5, 6].map(y => [0, 1, 2, 3].map(x => r(x * 12 + (y % 2) * 6, y * 6.500 + 3, 6, 6.500)).join('')).join(''), r(0, 0, 48, 15), r(20.500, 0, 7, 48), r(0, 18, 48, 7)][k.pt | 0];
  return `<svg class="ki" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="${id}"><path d="${S}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="48" height="48" fill="${k.shirt}"/>${P || ''}</g><path d="${S}" fill="none" stroke="#1c3034" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

/* ---------- Accueil ---------- */
function home() {
  const c = C(); $('iCar').innerHTML = c ? cr(me()) : ''; $('tCar').textContent = c ? me().n : 'Carrière de club';
  if (c) { const n = c.fin ? null : K.next(c); $('sCar').textContent = n ? `Saison ${c.season} · contre ${K.club(c, n.opp).n}` : `Saison ${c.season} · bilan et transferts`; } else $('sCar').textContent = 'Clubs, saisons, coupe et transferts';
  $('sAv').textContent = `${save.av.name || 'Toi'} · n° ${save.av.num}`; $('bLock').innerHTML = ic(1) + 'Vestiaire'; $('bHelp').innerHTML = ic(9) + 'Gestes'; $('bSet').innerHTML = ic(11) + 'Réglages';
}
function settings() {
  const q = [['auto', 'Automatique'], ['0', 'Fluide'], ['1', 'Équilibré'], ['2', 'Détaillé']], dr = () => {
    A.card(`<h2>Réglages</h2><div><p style="font-weight:700;margin-bottom:8px">Image</p><div class="ch" id="qq">${q.map(([k, n]) => `<button data-k="${k}" aria-pressed="${String(save.q) === k}">${n}</button>`).join('')}</div><p style="margin-top:9px"><b>${A.fps()} images par seconde</b> mesurées en ce moment. ${save.q === 'auto' ? 'Le jeu mesure la fluidité et ajuste l’image tout seul.' : save.q === '0' ? 'Sans ombres portées, public réduit : le plus rapide.' : save.q === '1' ? 'Ombres et reflets, définition moyenne.' : 'Pleine définition. Pour un téléphone récent.'}</p></div><div class="acts"><button class="btn" id="aS">${save.snd ? 'Couper le son' : 'Remettre le son'}</button><button class="btn red" id="aO">C’est bon</button></div>`);
    $('qq').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.q = b.dataset.k; A.keep(); A.quality(save.q === 'auto' ? (save.qa ?? 1) : +save.q); dr(); }; A.on('aS', () => { A.sound(); dr(); }); A.on('aO', () => A.show('home'));
  }; dr();
}

/* ================= Éditeur ================= */
let ed = null;
const sw = (k, L, cur) => `<div class="sw" data-k="${k}">${L.map((c, i) => `<button data-v="${i}" aria-pressed="${i === cur}" style="background:${c}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div>`;
const chips = (k, L, cur) => `<div class="ch" data-k="${k}">${L.map((c, i) => c === null ? '' : `<button data-v="${i}" aria-pressed="${i === cur}">${c}</button>`).join('')}</div>`;
const row = (t, h) => `<div><div class="lb">${t}</div>${h}</div>`, range = (k, t, v) => `<div><label for="r_${k}">${t}</label><input type="range" id="r_${k}" data-k="${k}" min="0" max="1" step=".02" value="${v}"></div>`;
const BOOTS = [['#f4f4f0', '#d8341a'], ['#1b1f22', '#f4f4f0'], ['#ff5a2a', '#1b1f22'], ['#e8e337', '#1b1f22'], ['#2fb6e6', '#ffffff'], ['#d9438a', '#ffffff'], ['#2f9a55', '#ffffff'], ['#e2b23a', '#1b1f22'], ['#1b1f22', '#e2b23a']];
const TABS = {
  Visage: a => row('Peau', sw('skin', SKINS, a.skin)) + row('Yeux', sw('eye', EYES, a.eye)) + row('Sourcils', chips('brow', ['Fins', 'Naturels', 'Épais'], a.brow)) + `<div class="two">${range('jaw', 'Mâchoire', a.jaw)}${range('nose', 'Nez', a.nose)}</div>`,
  Cheveux: a => row('Coupe', `<div class="hd" data-k="hair">${STYLES.map((n, i) => `<button data-v="${i}" aria-pressed="${i === a.hair}"><i style="background-position:${i % 4 * 33.333}% ${(i >> 2) * 50}%"></i>${n}</button>`).join('')}</div>`) + row('Couleur', sw('hc', HAIRS, a.hc)) + row('Barbe', chips('beard', BEARDS, a.beard)),
  Corps: a => range('h', `Taille : ${(1.72 + a.h * .16).toFixed(2).replace('.', ',')} m`, a.h) + range('w', 'Carrure', a.w) + row('Tatouages', chips('tat', ['Aucun', 'Bras gauche', 'Les deux bras'], a.tat)) + row('Pied fort', chips('foot', ['Droit', 'Gauche'], a.foot)),
  Tenue: a => `<div class="two"><div><label for="f_name">Nom sur le maillot</label><input type="text" id="f_name" data-k="name" maxlength="12" value="${esc(a.name)}" autocomplete="off"></div><div><label for="f_num">Numéro</label><input type="number" id="f_num" data-k="num" min="2" max="99" inputmode="numeric" value="${a.num}"></div></div>` + row('Crampons', `<div class="sw" data-k="bt">${BOOTS.map((b, i) => `<button data-v="${i}" aria-pressed="${a.boots === b[0] && a.boots2 === b[1]}" aria-label="Crampons ${i + 1}" style="background:linear-gradient(135deg,${b[0]} 55%,${b[1]} 55%)"></button>`).join('')}</div>`) + row('Accessoires', `<div class="ch" data-t="1">${[['ls', 'Manches longues'], ['gl', 'Gants'], ['hb', 'Bandeau'], ['wr', 'Poignet'], ['cap', 'Brassard']].map(([k, n]) => `<button data-k="${k}" aria-pressed="${!!a[k]}">${n}</button>`).join('')}</div>`),
  Fête: a => row('Célébration', chips('cel', CELEB.map(c => c[1]), a.celi | 0)) + '<p>Ton joueur la fait après chacun de ses buts.</p>'
};
function editor(done, back) {
  A.homeScene({ v: 0 }); ed = { kind: 'av', tab: 'Visage' }; $('edt').lastChild.textContent = 'Mon avatar'; $('edf').innerHTML = `<button class="btn red" id="edS">${done.label || 'C’est bon'}</button>`; G.pv.part = 'tete'; A.show('ed'); tabs(Object.keys(TABS)); fill();
  A.on('edS', () => { if (!String(save.av.name).trim()) save.av.name = 'Toi'; A.keep(); done(); }); A.on('edb', () => { A.keep(); back(); });
}
function tabs(L) { $('edn').innerHTML = L.map(t => `<button role="tab" data-t="${t}" aria-selected="${t === ed.tab}">${t}</button>`).join(''); $('edn').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.snd.play('tap'); ed.tab = b.dataset.t; G.pv.part = ed.kind === 'av' && /Visage|Cheveux/.test(ed.tab) ? 'tete' : 'corps'; G.pv.yaw = 0; G.pv.cel = ed.tab === 'Fête' ? CELEB[save.av.celi | 0][0] : null; tabs(L); fill(); }; }
function fill() { const o = $('edo'), y = o.scrollTop; o.innerHTML = ed.kind === 'av' ? TABS[ed.tab](save.av) : CTABS[ed.tab](ed.c); o.scrollTop = y; }
function redress() { A.dressHome(ed.kind === 'av' ? null : kitOf(ed.c)); }
$('edo').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ed) return; A.snd.play('tap'); const w = b.parentNode, a = ed.kind === 'av' ? save.av : ed.c;
  if (w.dataset.t) a[b.dataset.k] = a[b.dataset.k] ? 0 : 1; else { const k = w.dataset.k, v = b.dataset.v; if (k === 'bt') { a.boots = BOOTS[v][0]; a.boots2 = BOOTS[v][1]; } else if (k === 'cel') { a.celi = +v; a.cel = CELEB[v][0]; G.pv.cel = a.cel; G.pv.yaw = 0; } else if (w.dataset.s) a[k] = v; else a[k] = +v; }
  redress(); fill();
});
$('edo').addEventListener('input', e => {
  const i = e.target, k = i.dataset.k; if (!k || !ed) return; const a = ed.kind === 'av' ? save.av : ed.c;
  if (i.type === 'range') { a[k] = +i.value; if (k === 'h') i.previousElementSibling.textContent = `Taille : ${(1.72 + a.h * .16).toFixed(2).replace('.', ',')} m`; } else if (i.type === 'number') { const n = parseInt(i.value, 10); if (n >= 2 && n <= 99) a[k] = n; } else a[k] = k === 's' ? i.value.toUpperCase().slice(0, 3) : i.value; clearTimeout(ed.tm); ed.tm = setTimeout(redress, i.type === 'range' ? 30 : 260); if (ed.kind === 'club') preview();
});

/* ---------- Création de club ---------- */
const PAL = ['#d8341a', '#8d1737', '#f07a2a', '#f2c230', '#1f8a5b', '#28563f', '#12a5b0', '#7cc3e6', '#23408e', '#16243f', '#6b3fa0', '#e66a9c', '#fbf6ea', '#b9bfc0', '#15191b'];
const pal = (k, v) => `<div class="sw" data-k="${k}" data-s="1">${PAL.map((c, i) => `<button data-v="${c}" aria-pressed="${c === v}" style="background:${c}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div>`;
const CTABS = {
  Identité: c => `<div><label for="f_n">Nom du club</label><input type="text" id="f_n" data-k="n" maxlength="22" value="${esc(c.n)}" autocomplete="off"></div><div class="two"><div><label for="f_s">Sigle</label><input type="text" id="f_s" data-k="s" maxlength="3" value="${esc(c.s)}" autocomplete="off"></div><div id="cpv"></div></div>` + row('Stade', chips('v', ['Le quartier', 'La plage', 'La station'], c.v)),
  Couleurs: c => row('Principale', pal('a', c.a)) + row('Secondaire', pal('b', c.b)) + row('Short', pal('sh', c.sh)),
  Maillot: c => row('Motif', `<div class="ch k" data-k="pt">${PATTERNS.map((n, i) => `<button data-v="${i}" aria-pressed="${i === c.pt}" aria-label="${n}">${jersey({ shirt: c.a, b: c.b, pt: i })}</button>`).join('')}</div>`),
  Blason: c => row('Forme', chips('cf', SHAPES, c.cf)) + row('Symbole', `<div class="ch k" data-k="cs" data-s="1">${Object.keys(SYM).map(k => `<button data-v="${k}" aria-pressed="${k === c.cs}" aria-label="${SYMN[k]}"><svg viewBox="20 20 60 54" fill="currentColor">${SYM[k]}</svg></button>`).join('')}</div>`)
};
function preview() { const p = $('cpv'); if (p) p.innerHTML = cr(ed.c); }
function clubEditor() {
  ed = { kind: 'club', tab: 'Identité', c: { id: 99, n: 'FC Mon Quartier', s: 'FMQ', a: '#1f8a5b', b: '#f2c230', sh: '#fbf6ea', pt: 4, cf: 0, cs: 'star', v: 0, sp: 'CRAIE' } }; A.homeScene({ v: 0, kit: kitOf(ed.c) }); G.pv.part = 'corps'; $('edt').lastChild.textContent = 'Mon club'; $('edf').innerHTML = '<button class="btn red" id="edS">Fonder le club</button>'; A.show('ed'); tabs(Object.keys(CTABS)); fill(); preview();
  new MutationObserver(preview).observe($('edo'), { childList: true });
  A.on('edS', () => { const c = ed.c; c.n = c.n.trim() || 'FC Mon Quartier'; c.s = (c.s.trim() || 'FCM').toUpperCase(); sign0(null, c); }); A.on('edb', choose);
}
function sign0(id, own) { save.car = K.create(id, own); save.useClub = true; A.keep(); A.snd.play('best'); hub('Match'); }

/* ---------- Choix du premier club ---------- */
function head(c, sub, back) { const e = $('club'); const tc = lum(c.a) > .42 ? '#1c3034' : '#fff6e3'; e.style.setProperty('--ca', c.a); e.style.setProperty('--cb', c.b); e.style.setProperty('--ct', tc); $('chd').innerHTML = `<button class="btn ico" id="cBk" aria-label="Retour">${A.I.back}</button><div><h2>${esc(c.n)}</h2><p>${sub}</p></div>${c.s ? cr(c) : ''}`; A.on('cBk', back); }
const clubBtn = (c, id, st, sub) => `<button data-id="${id}">${cr(c)}<div><b>${esc(c.n)}</b><span>${sub}</span><div class="fo"><i style="width:${clamp((st - 35) / 62, .05, 1) * 100}%"></i></div></div>${jersey(kitOf(c))}</button>`;
function choose() {
  A.show('club'); head({ n: 'Choisis ton club', a: '#1c8a72', b: '#fff6e3' }, 'Tu débutes en District', () => A.home()); $('ctab').innerHTML = ''; $('ctab').style.display = 'none';
  $('cbody').innerHTML = `<div><p>Joue bien et des clubs plus forts viendront te chercher en fin de saison. La barre indique le niveau de l’équipe.</p><button class="btn red" id="cOwn">Créer mon propre club</button><div class="cl">${CLUBS.slice(0, 10).map(c => clubBtn(c, c.id, c.str, T.VENUES[c.v].n)).join('')}</div></div>`; $('cbody').scrollTop = 0;
  A.on('cOwn', clubEditor); $('cbody').querySelector('.cl').onclick = e => { const b = e.target.closest('button'); if (b) { A.snd.start(); sign0(+b.dataset.id); } };
}
function career() { if (C()) return C().fin ? season() : hub('Match'); if (!save.seen.av) { const d = () => { save.seen.av = 1; A.keep(); choose(); }; d.label = 'Choisir mon club'; return editor(d, () => A.home()); } choose(); }

/* ================= Vie du club ================= */
let tabn = 'Match';
function hub(t) {
  tabn = t || tabn; const c = C(), k = me(), n = K.next(c); if (!n) { c.fin = K.finish(c, save.av.name); A.keep(); return season(); } if (G.sim || !G.bg || G.fly) { G.sim = null; G.match = null; A.homeScene({ v: k.v > 3 ? 3 : k.v }); } A.show('club'); $('ctab').style.display = '';
  head(k, `${DIVS[c.div].n} · Saison ${c.season}`, () => A.home()); $('ctab').innerHTML = ['Match', 'Tableau', 'Joueur', 'Club'].map(x => `<button role="tab" data-t="${x}" aria-selected="${x === tabn}">${ic({ Match: 0, Tableau: 3, Joueur: 6, Club: 2 }[x], 24)}${x}${x === 'Joueur' && c.pts ? ` (${c.pts})` : ''}</button>`).join(''); $('ctab').onclick = e => { const b = e.target.closest('button'); if (b) { A.snd.play('tap'); hub(b.dataset.t); } };
  $('cbody').innerHTML = `<div>${HUB[tabn](c, k, n)}</div>`; $('cbody').scrollTop = 0; if (BIND[tabn]) BIND[tabn](c, k, n);
}
const posOf = c => K.table(c).findIndex(q => q.id === c.club) + 1, ord = n => n + (n === 1 ? 'er' : 'e');
const res = c => c.res.slice(-6).reverse().map(r => { const v = r.us > r.th || r.pen > 0, d = r.us < r.th || r.pen < 0; return `<div>${cr(K.club(c, r.o))}<b>${esc(K.club(c, r.o).n)}${r.t === 'C' ? ' · Coupe' : ''}</b><span class="pi ${v ? 'v' : d ? 'd' : ''}">${r.us}–${r.th}${r.pen ? ' tab' : ''}</span><span>${r.n.toFixed(1).replace('.', ',')}</span></div>`; }).join('');
const HUB = {
  Match: (c, k, n) => { const o = K.club(c, n.opp), m = c.st.m; return `<div class="nx"><p>${n.label} · ${n.sub}<br><span style="color:var(--soft)">${n.home ? 'À domicile' : 'À l’extérieur'}, ${T.VENUES[ven(c, n)].n.toLowerCase()}</span></p><div class="vs"><div>${cr(k)}<b>${esc(k.n)}</b><span>Niveau ${Math.round(K.str(c, c.club))}</span></div><em>vs</em><div>${cr(o)}<b>${esc(o.n)}</b><span>Niveau ${Math.round(K.str(c, n.opp))}</span></div></div><button class="btn red" id="cPl">Jouer le match</button></div><div class="kp"><div><b>${m ? ord(posOf(c)) : '–'}</b><span>au classement</span></div><div><b>${c.st.g}</b><span>but${s_(c.st.g)}</span></div><div><b>${c.st.a}</b><span>passe${s_(c.st.a)} déc.</span></div><div><b>${m ? (c.st.n / m).toFixed(1).replace('.', ',') : '–'}</b><span>note moy.</span></div></div>${m ? `<div><h3>Derniers matchs</h3><div class="li" style="margin-top:10px">${res(c)}</div></div>` : '<p>Un match se joue en 4 occasions. Entre deux, les autres buts tombent tout seuls : à toi de faire la différence.</p>'}`; },
  Tableau: c => { const D = c.div; return `<div><h3>Classement · ${DIVS[D].n}</h3><table class="t" style="margin-top:8px"><thead><tr><th></th><th></th><th>J</th><th>Diff</th><th>Pts</th></tr></thead><tbody>${K.table(c).map((q, i) => { const k = K.club(c, q.id), df = q.gf - q.ga; return `<tr class="${q.id === c.club ? 'me ' : ''}${i < 2 && D < 3 ? 'up' : i > 7 && D > 0 ? 'dn' : ''}"><td>${i + 1}</td><td class="n"><span>${cr(k)}${esc(k.n)}</span></td><td>${q.p}</td><td>${df > 0 ? '+' : ''}${df}</td><td><b>${q.pts}</b></td></tr>`; }).join('')}</tbody></table><p style="margin-top:10px">${D < 3 ? `Les 2 premiers montent en ${DIVS[D + 1].n}.` : 'Le premier est champion d’Europe.'}${D > 0 ? ' Les 2 derniers descendent.' : ''}</p></div><div><h3>Buteurs</h3><div class="li" style="margin-top:10px">${K.scorers(c, save.av.name).map((s, i) => `<div>${cr(K.club(c, s.c))}<b style="${s.me ? 'color:var(--red)' : ''}">${esc(s.n)}</b><span></span><span class="pi" style="background:var(--ink)">${s.g}</span></div>`).join('')}</div></div><div><h3>Coupe</h3><p style="margin-top:6px">${c.cup.won ? 'Vous avez gagné la Coupe.' : c.cup.out ? `Éliminés en ${T.CUPR[c.cup.r].toLowerCase()}.` : `Prochain tour : ${T.CUPR[c.cup.r].toLowerCase()} contre ${esc(K.club(c, c.cup.opp).n)}.`}</p></div>`; },
  Joueur: c => `<div class="kp"><div><b>${T.ovr(c.at)}</b><span>général</span></div><div><b>${Math.round(c.rep)}</b><span>réputation</span></div><div><b>${c.tot.g}</b><span>but${s_(c.tot.g)} au total</span></div><div><b>${c.tot.m}</b><span>match${c.tot.m > 1 ? 's' : ''}</span></div></div><div><h3>${c.pts ? `${c.pts} point${s_(c.pts)} à répartir` : 'Qualités'}</h3><p style="margin:5px 0 12px">Une note de 6,8 rapporte 1 point, une note de 8,5 en rapporte 2.</p><div class="at">${ATTR.map(([k, n, d]) => `<div>${ic({ tir: 8, eff: 10, vis: 6, vit: 7, enc: 5 }[k], 40)}<div><p>${n} ${c.at[k]}<small>${d}</small></p><div class="ba">${Array.from({ length: 10 }, (_, i) => `<i class="${i < c.at[k] ? 'o' : ''}"></i>`).join('')}</div></div><button class="btn" data-k="${k}" ${c.pts && c.at[k] < 10 ? '' : 'disabled'} aria-label="Améliorer ${n}">+</button></div>`).join('')}</div></div><button class="btn" id="cAv">Modifier mon avatar</button><div><h3>Palmarès</h3>${c.pal.length ? `<div class="tro" style="margin-top:12px">${c.pal.slice().reverse().map(p => `<div>${trophy(p.t)}${p.t}<small>Saison ${p.s}</small></div>`).join('')}</div>` : '<p style="margin-top:6px">Vide pour l’instant.</p>'}</div>`,
  Club: (c, k) => `<div class="vs"><div>${cr(k)}<b>${esc(k.n)}</b></div><em></em><div>${jersey(kitOf(k)).replace('class="ki"', 'style="width:97px;height:97px;margin:auto"')}<b>${PATTERNS[k.pt]}</b></div></div><p style="text-align:center">Niveau ${Math.round(K.str(c, c.club))} · ${DIVS[c.div].n} · Terrain : ${T.VENUES[k.v].n.toLowerCase()}</p><div><h3>Effectif</h3><table class="t" style="margin-top:8px"><tbody><tr class="me"><td>${save.av.num}</td><td class="n">${esc(save.av.name)}</td><td>Toi</td></tr>${squadOf(k).slice(0, 11).map((p, i) => `<tr><td>${p.k === save.av.num ? p.k % 28 + 2 : p.k}</td><td class="n">${p.n}</td><td>${['Gardien', 'Attaquant', 'Attaquant', 'Attaquant', 'Milieu', 'Milieu', 'Milieu', 'Milieu', 'Défenseur', 'Défenseur', 'Défenseur'][i]}</td></tr>`).join('')}</tbody></table></div><button class="btn" id="cQ">Recommencer une carrière</button>`
};
const BIND = {
  Match: () => A.on('cPl', kickoff),
  Joueur: c => { A.on('cAv', () => { const d = () => hub('Joueur'); editor(d, d); }); $('cbody').querySelector('.at').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || c.pts < 1) return; c.at[b.dataset.k]++; c.pts--; A.keep(); A.snd.play('star', 1); const y = $('cbody').scrollTop; hub('Joueur'); $('cbody').scrollTop = y; }; },
  Club: () => A.on('cQ', () => { A.card('<h2>Tout recommencer ?</h2><p>Ta carrière de club, ton palmarès et tes qualités seront effacés. Ton avatar et le Parcours restent.</p><div class="acts"><button class="btn" id="aN">Garder</button><button class="btn red" id="aY">Effacer</button></div>'); A.on('aN', () => hub('Club')); A.on('aY', () => { save.car = null; A.keep(); choose(); }); })
};
const ven = (c, n) => n.fin ? 4 : n.home ? K.club(c, c.club).v : K.club(c, n.opp).v;

/* ================= Match ================= */
function kickoff() {
  const c = C(), n = K.next(c), P = K.plan(c, n), us = me(), op = K.club(c, n.opp), v = ven(c, n), pk = T.perks(c.at);
  G.match = { n, P, i: 0, us: 0, them: 0, g: 0, a: 0, miss: 0, style: 0, vars: 1, usC: us, oppC: op, v, kits: T.kits(us, op), seed: 900 + n.opp * 7, min: 0, log: [], pk, acts: P.h.map((h, i) => A.make({ h, seed: P.seed + i * 1013, o: { v, kinds: 1, hero: 1, pk } })) };
  A.wipe(() => { G.mode = 'match'; G.bg = false; G.sim = null; A.stage(v); const h = n.home || n.fin ? us : op, o = h === us ? op : us; A.world.tintFans(h.a, h.b, o.a); A.world.hype = 1; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); A.snd.play('whistle'); say(0, `${n.label}, ${n.sub.toLowerCase()} : c’est parti.`); setTimeout(flow, 1500); });
}
function board() { const M = G.match; $('sb').innerHTML = `<div>${cr(M.usC)}<b>${esc(M.usC.n)}</b></div><div><em>${M.us}–${M.them}</em><small>${M.so ? 'Tirs au but ' + M.so.us + '–' + M.so.them : M.min + '’'}</small></div><div>${cr(M.oppC)}<b>${esc(M.oppC.n)}</b></div>`; }
function say(m, t, g) { const p = document.createElement('p'); if (g) p.className = 'g'; const b = document.createElement('b'); b.textContent = m ? m + '’' : ''; const s = document.createElement('span'); s.textContent = t; p.append(b, s); const f = $('fd'); f.append(p); while (f.children.length > 5) f.firstChild.remove(); }
function score(o) { const M = G.match; o.firstChild.innerHTML = `<span class="sc">${cr(M.usC)}<i>${M.us} – ${M.them}</i>${cr(M.oppC)}</span>`; o.lastChild.textContent = M.so ? `Tir au but ${M.so.k + 1} · ${M.so.us}–${M.so.them}` : `${M.min}’ · ${G.L.label || 'Occasion'}`; }
async function flow() {
  const M = G.match; if (!M || G.flow) return; G.flow = 1;
  while (M.i < M.P.ev.length) {
    const e = M.P.ev[M.i++]; M.min = e.m;
    if (e.k === 'act') { const L = await M.acts[e.i]; if (G.match !== M) return; board(); say(e.m, { 'Coup franc': 'Coup franc bien placé.', Penalty: 'Penalty ! Tu t’en charges.', 'Contre-attaque': 'Ballon récupéré, ça part en contre !' }[L.label] || 'Belle attaque de ton équipe.', 1); A.snd.play('ooh'); await wait(1100); if (G.match !== M) return; return A.wipe(() => { G.flow = 0; A.show('hud'); A.begin(L); }); }
    if (e.k === 'them') { M.them++; board(); say(e.m, `But de ${e.n} (${M.oppC.s}).`, 1); A.snd.play('ooh'); } else if (e.k === 'us') { M.us++; board(); say(e.m, `But de ${e.n} (${M.usC.s}) !`, 1); A.snd.play('goal'); A.world.hype = 1.4; } else { board(); say(e.m, e.n + '.'); }
    await wait(e.k === 'txt' ? 620 : 1050); if (G.match !== M) return;
  }
  M.min = 90; board(); if (M.n.t === 'C' && M.us === M.them && !M.so) { say(90, 'Égalité : place aux tirs au but.', 1); await wait(1300); M.so = { k: 0, us: 0, them: 0 }; board(); G.flow = 0; return shoot(); }
  A.snd.play('whistle'); say(90, 'C’est terminé.', 1); await wait(1200); if (G.match !== M) return; G.flow = 0; full();
}
$('mt').addEventListener('pointerdown', () => { A.snd.start(); G.skip && G.skip(); });
const shoot = async () => { const M = G.match, L = await A.make({ h: clamp((K.str(C(), M.n.opp) - 40) / 60, .1, .95), seed: M.P.seed + 5000 + M.so.k, o: { v: M.v, kind: 'pen', hero: 1, pk: M.pk } }); if (G.match !== M) return; A.wipe(() => { A.show('hud'); A.begin(L); }); };
function goal() { const M = G.match, s = G.sim, h = s.hero; if (M.so) return; const prev = s.hist.length > 1 ? s.hist[s.hist.length - 2] : -1; M.us++; if (s.last === h) M.g++; else if (prev === h || s.S.passes === 1 && s.hist[0] === h) M.a++; else M.o = (M.o || 0) + 1; const o = $('obj'); score(o); const nm = i => i === h ? save.av.name : s.P[i].nm; M.last = `But de ${nm(s.last)}${prev >= 0 && s.S.passes && prev !== s.last ? `, passe de ${nm(prev)}` : ''}.`; setTimeout(() => G.match === M && A.call(s.last === h ? save.av.name + ' !' : prev === h ? 'Passe décisive' : 'Quelle action'), 1500); }
function resume(t, g) { const M = G.match; A.wipe(() => { G.sim = null; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); if (t) say(M.min, t, g); G.flow = 0; setTimeout(flow, 900); }); }
function after(ok) {
  const M = G.match, s = G.sim; if (M.so) return pens(ok); if (ok) return resume(M.last, 1); const w = T.WHY[s.why] || T.WHY.perdu;
  const go = () => { M.miss++; let t = { arret: 'Le gardien adverse a sorti l’occasion.', gardien: 'Le gardien adverse a capté la passe.', acote: 'Ça passe à côté.' }[s.why] || 'Ballon perdu, l’occasion s’envole.'; if (/interception|tacle|perdu/.test(s.why) && T.rng(M.P.seed + M.i * 91)() < .17) { M.P.ev.splice(M.i, 0, { m: Math.min(90, M.min + 1), k: 'them', n: squadOf(M.oppC)[1 + M.i % 6].n }); t = 'Ballon perdu, et ça part en contre…'; } resume(t); };
  if (!M.vars) return go(); A.card(`<h2>${w[0]}</h2><p>${w[1]}</p><div class="acts"><button class="btn red w" id="aV">VAR : revenir avant ce geste</button><button class="btn w" id="aG">Continuer le match</button></div><p style="color:var(--soft)">Une seule VAR par match.</p>`); A.on('aV', () => { M.vars--; A.rewind(); }); A.on('aG', go);
}
function pens(ok) {
  const M = G.match, S = M.so, r = T.rng(M.P.seed + S.k * 377 + 9); if (ok) S.us++; const o = r() < .74; if (o) S.them++; S.k++; const left = Math.max(0, 5 - S.k), end = S.k >= 5 ? S.us !== S.them : S.us > S.them + left || S.them > S.us + left;
  A.wipe(() => { G.sim = null; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); say(0, ok ? 'Tu marques ton tir au but !' : 'Ton tir au but est manqué.', 1); G.flow = 1; (async () => { await wait(1000); if (G.match !== M) return; say(0, o ? `${M.oppC.s} marque aussi.` : `${M.oppC.s} rate le sien !`, 1); A.snd.play(o ? 'ooh' : 'goal'); board(); await wait(1200); if (G.match !== M) return; G.flow = 0; if (end) { say(0, S.us > S.them ? 'Vous passez !' : 'C’est fini.', 1); await wait(1100); if (G.match === M) full(); } else shoot(); })(); });
}
function full() {
  const M = G.match, c = C(), pen = M.so ? Math.sign(M.so.us - M.so.them) : 0, before = c.pts, r = K.played(c, M.n, { us: M.us, them: M.them, g: M.g, a: M.a, o: M.o, style: M.style, miss: M.miss, pen }); A.keep(); const W = M.us > M.them || pen > 0, D = M.us === M.them && !pen; if (W) A.snd.play('best');
  const cw = M.n.fin && W; A.card(`${cw ? '<img src="img/trophee-4.webp" alt="" style="height:190px;margin:auto;display:block">' : ''}<h2>${cw ? 'Vainqueurs de la Coupe !' : W ? 'Victoire' : D ? 'Match nul' : 'Défaite'}</h2><div class="vs"><div>${cr(M.usC)}<b>${esc(M.usC.n)}</b></div><em style="font-size:44px;white-space:nowrap">${M.us}–${M.them}</em><div>${cr(M.oppC)}<b>${esc(M.oppC.n)}</b></div></div>${M.so ? `<p style="text-align:center">Tirs au but : ${M.so.us}–${M.so.them}</p>` : ''}<div class="kp"><div><b style="color:var(--red)">${r.note.toFixed(1).replace('.', ',')}</b><span>ta note</span></div><div><b>${M.g}</b><span>but${s_(M.g)}</span></div><div><b>${M.a}</b><span>passe${s_(M.a)} déc.</span></div><div><b>${r.dr > 0 ? '+' : ''}${String(r.dr).replace('.', ',')}</b><span>réputation</span></div></div>${c.pts > before ? `<p><b>+${c.pts - before} point${s_(c.pts - before)} de progression</b> à placer dans l’onglet Joueur.</p>` : ''}<div class="acts"><button class="btn red w" id="aC">Continuer</button></div>`);
  A.on('aC', () => A.wipe(() => { G.match = null; G.fly = 0; G.sim = null; G.bg = true; A.homeScene({ v: Math.min(3, me().v) }); hub('Match'); }));
}
function pause() { const M = G.match; A.card(`<h2>Pause</h2><p>${esc(M.usC.n)} ${M.us}–${M.them} ${esc(M.oppC.n)}, ${M.min}’.</p><div class="acts"><button class="btn red w" id="aP">Reprendre</button><button class="btn" id="aS">${save.snd ? 'Couper le son' : 'Remettre le son'}</button><button class="btn" id="aM">Quitter le match</button></div><p style="color:var(--soft)">Un match quitté ne compte pas : tu le rejoueras.</p>`); A.on('aP', () => { G.paused = false; A.show('hud'); }); A.on('aS', e => { A.sound(); e.textContent = save.snd ? 'Couper le son' : 'Remettre le son'; }); A.on('aM', () => { G.paused = false; A.wipe(() => { G.match = null; G.flow = 0; G.sim = null; G.bg = true; A.homeScene({ v: 0 }); hub('Match'); }); }); }

/* ---------- Fin de saison et transferts ---------- */
function season() {
  const c = C(), f = c.fin, k = me(), nd = K.divOf(c, c.club); G.sim = null; G.match = null; A.show('club'); $('ctab').style.display = 'none'; head(k, `Bilan de la saison ${c.season}`, () => A.home());
  $('cbody').innerHTML = `<div><div><h3>${ord(f.pos)} de ${DIVS[f.div].n}${f.up ? ', promus !' : f.dn ? ', relégués' : ''}</h3><p style="margin-top:6px">${c.st.g} but${s_(c.st.g)}, ${c.st.a} passe${s_(c.st.a)} décisive${s_(c.st.a)}, note moyenne ${String(f.avg).replace('.', ',')}.</p></div>${f.tr.length ? `<div><h3>Trophées</h3><div class="tro" style="margin-top:12px">${f.tr.map(t => `<div>${trophy(t)}${t}</div>`).join('')}</div></div>` : ''}<div><h3>Ton avenir</h3><p style="margin:6px 0 12px">${f.off.length ? 'Ces clubs te veulent. Choisis où tu joueras la saison prochaine.' : 'Aucune offre cette saison : fais monter ta réputation.'}</p><div class="cl">${clubBtn(k, c.club, K.str(c, c.club), `Rester · ${DIVS[nd].n}`)}${f.off.map(i => clubBtn(CLUBS[i], i, K.str(c, i), `Signer · ${DIVS[K.divOf(c, i)].n}`)).join('')}</div></div></div>`; $('cbody').scrollTop = 0;
  $('cbody').querySelector('.cl').onclick = e => { const b = e.target.closest('button'); if (!b) return; delete c.fin; K.sign(c, +b.dataset.id); A.keep(); A.snd.play('best'); hub('Match'); };
}

T.UI = { home, score, after, goal, pause, hub, choose, career, editor, clubEditor, season, kickoff, flow, jersey };
T.initUI = () => { A = T.api; G = A.G; save = A.save; $('edb').innerHTML = A.I.back; A.on('bCar', career); A.on('bAv', () => { const d = () => A.home(); editor(d, d); }); A.on('bSet', settings); };
})(window);
