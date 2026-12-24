// Trait de génie — écrans : carrière de club, nationalité, avatar, déroulé des matchs, réglages.
(function (root) {
'use strict';
const T = root.TG, K = T.Car, $ = i => document.getElementById(i);
const { clamp, SKINS, HAIRS, EYES, STYLES, BEARDS, CELEB, PATTERNS, crest, kitOf, squadOf, ATTR, lum, CLUBS } = T;
let A, G, save; // interface du jeu, état, sauvegarde
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ic = (i, s) => `<i class="ic" style="width:${s || 30}px;height:${s || 30}px;background-position:${i % 4 * 33.333}% ${(i >> 2) * 33.333}%"></i>`; // ballon 0, maillot 1, blason 2, trophée 3, sifflet 4, crayon 5, étoile 6, éclair 7, chaussure 8, gant 9, transfert 10, réglages 11, son 12, rejouer 13, cadenas 14, calendrier 15
const cr = c => crest(c)[0] !== '<' ? `<img class="cr" src="${crest(c)}" alt="">` : crest(c).replace(/ id="b/g, ' id="u').replace(/#b(\d)/g, '#u$1').replace('<svg ', '<svg class="cr" aria-hidden="true" ').replace(/ width="200" height="232"/, '');
const s_ = n => n > 1 ? 's' : '', wait = ms => new Promise(r => { G.skip = r; setTimeout(r, ms); });
const trN = t => /^Coupe du monde|Europe 1|Ligue (d’Europe|des Capitales)/.test(t) ? 3 : /^(Coupe|Euro|Tournoi|Amérique)/.test(t) ? 4 : /^Champion/.test(t) ? /Division 3|District/.test(t) ? 0 : /Division 2|Nationale/.test(t) ? 1 : 2 : -1, trophy = t => { const i = trN(t); return i < 0 ? ic(6, 82) : `<img src="img/trophee-${i}.webp" alt="">`; };
const fl = k => T.flagSvg(T.natOf(k));
const C = () => save.car, me = () => K.club(C(), C().club);

/* ---------- Maillot dessiné ---------- */
let uid = 0;
function jersey(k) {
  const id = 'j' + (++uid), S = 'M16 5 4 12l5 11 5-2.500V43h20V20.500L39 23l5-11L32 5c-2 4-14 4-16 0Z', b = k.b, r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${b}"/>`;
  const P = ['', [5, 14, 22.5, 31, 40].map(x => r(x, 0, 4, 48)).join(''), [9, 18, 27, 36].map(y => r(0, y, 48, 4.500)).join(''), r(24, 0, 24, 48), `<path d="M8 8 16 4 42 40 34 46Z" fill="${b}"/>`, `<path d="m4 16 20 13 20-13v7L24 36 4 23Z" fill="${b}"/>`, [10, 15, 20, 25, 30, 35, 40].map(x => r(x, 0, 1.200, 48)).join(''), `<defs><linearGradient id="g${id}" x1="0" x2="0" y1="0" y2="1"><stop offset=".25" stop-color="${b}" stop-opacity="0"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="48" height="48" fill="url(#g${id})"/>`, [0, 1, 2, 3, 4, 5, 6].map(y => [0, 1, 2, 3].map(x => r(x * 12 + (y % 2) * 6, y * 6.500 + 3, 6, 6.500)).join('')).join(''), r(0, 0, 48, 15), r(20.500, 0, 7, 48), r(0, 18, 48, 7)][k.pt | 0];
  return `<svg class="ki" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="${id}"><path d="${S}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="48" height="48" fill="${k.shirt}"/>${P || ''}</g><path d="${S}" fill="none" stroke="#1c3034" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

// Pastille rouge : points de progression à dépenser. Affichée partout où mène le joueur.
const badge = () => C() && C().pts && ATTR.some(k => C().at[k[0]] < 10) ? `<u>${C().pts}</u>` : '';
/* ---------- Accueil ---------- */
function home() {
  const c = C(); $('iCar').innerHTML = c ? cr(me()) : ''; $('tCar').textContent = c ? me().n : 'Carrière de club';
  if (c) { const n = c.fin ? null : K.next(c); $('sCar').textContent = n ? `Saison ${c.season} · contre ${K.club(c, n.opp).n}` : `Saison ${c.season} · bilan et transferts`; } else $('sCar').textContent = '32 championnats, coupes et sélections';
  $('sAv').textContent = `${save.av.name || 'Toi'} · n° ${save.av.num}`; $('nAv').innerHTML = badge(); $('bHelp').innerHTML = ic(9) + 'Tutoriel'; $('bSet').innerHTML = ic(11) + 'Réglages';
}
function settings() {
  const q = [['auto', 'Automatique'], ['0', 'Fluide'], ['1', 'Équilibré'], ['2', 'Détaillé']], dr = () => {
    A.card(`<h2>Réglages</h2><div><p style="font-weight:700;margin-bottom:8px">Image</p><div class="ch" id="qq">${q.map(([k, n]) => `<button data-k="${k}" aria-pressed="${String(save.q) === k}">${n}</button>`).join('')}</div><p style="margin-top:9px"><b>${A.fps()} images par seconde</b> mesurées en ce moment. ${save.q === 'auto' ? 'Le jeu mesure la fluidité et ajuste l’image tout seul.' : save.q === '0' ? 'Sans ombres portées, public réduit : le plus rapide.' : save.q === '1' ? 'Ombres et reflets, définition moyenne.' : 'Pleine définition. Pour un téléphone récent.'}</p></div><div><p style="font-weight:700;margin-bottom:8px">Caméra</p><div class="ch" id="qv">${A.VUES.map((v, i) => `<button data-k="${i}" aria-pressed="${(save.vue | 0) === i}">${v.n.slice(4)[0].toUpperCase() + v.n.slice(5)}</button>`).join('')}</div><p style="margin-top:9px">En jeu, change de vue avec le bouton en haut à droite et zoome à deux doigts.</p>${A.zoom() === 1 ? '' : '<button class="btn" id="aZ" style="margin-top:9px">Remettre le zoom normal</button>'}</div><div class="acts"><button class="btn" id="aS">${save.snd ? 'Couper le son' : 'Remettre le son'}</button><button class="btn red" id="aO">C’est bon</button></div><p style="color:var(--soft)">Visages modifiés d’après des modèles 3D de Peter Charles (Sketchfab), licence CC BY 4.0. Clubs, blasons et joueurs inventés.</p>`);
    $('qq').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.q = b.dataset.k; A.keep(); A.quality(save.q === 'auto' ? (save.qa ?? 1) : +save.q); dr(); }; $('qv').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.vue = +b.dataset.k; A.keep(); dr(); }; A.on('aZ', () => { A.setZoom(1); A.keep(); dr(); }); A.on('aS', () => { A.sound(); dr(); }); A.on('aO', () => A.show('home'));
  }; dr();
}

/* ================= Éditeur ================= */
let ed = null;
const sw = (k, L, cur) => `<div class="sw" data-k="${k}">${L.map((c, i) => `<button data-v="${i}" aria-pressed="${i === cur}" style="background:${c}" aria-label="Couleur ${i + 1}"></button>`).join('')}</div>`;
const chips = (k, L, cur) => `<div class="ch" data-k="${k}">${L.map((c, i) => c === null ? '' : `<button data-v="${i}" aria-pressed="${i === cur}">${c}</button>`).join('')}</div>`;
const row = (t, h) => `<div><div class="lb">${t}</div>${h}</div>`, range = (k, t, v) => `<div><label for="r_${k}">${t}</label><input type="range" id="r_${k}" data-k="${k}" min="0" max="1" step=".02" value="${v}"></div>`;
const BOOTS = [['#f4f4f0', '#d8341a'], ['#1b1f22', '#f4f4f0'], ['#ff5a2a', '#1b1f22'], ['#e8e337', '#1b1f22'], ['#2fb6e6', '#ffffff'], ['#d9438a', '#ffffff'], ['#2f9a55', '#ffffff'], ['#e2b23a', '#1b1f22'], ['#1b1f22', '#e2b23a']];
const capd = () => C() ? (C().caps || 0) + (C().ec || 0) : 0, setNat = () => { const c = C(); if (c && c.nat !== save.av.nat) { c.nat = save.av.nat; c.nt = null; } }; // un tournoi tiré pour l'ancien pays est annulé
const NAT = a => `<p>${capd() ? `Tu as déjà ${capd()} sélection${s_(capd())} : ta nationalité sportive est définitive.` : 'Elle décide des championnats où tu peux débuter et de ta sélection : espoirs, tournoi continental, Coupe du monde.'}</p><div class="na" data-k="nat" data-s="1">${T.NATS.map(n => `<button data-v="${n.k}" aria-pressed="${n.k === a.nat}" ${capd() && n.k !== a.nat ? 'disabled' : ''}>${T.flagSvg(n)}${n.n}</button>`).join('')}</div>`;
const QUAL = () => { const c = C(); return `<div><h3>${c.pts ? `${c.pts} point${s_(c.pts)} à répartir` : 'Qualités'}</h3><p style="margin:5px 0 12px">Général ${T.ovr(c.at)}. Une note de 6,8 rapporte 1 point, une note de 8,5 en rapporte 2.</p><div class="at">${ATTR.map(([k, n, d]) => `<div>${ic({ tir: 8, eff: 10, vis: 6, vit: 7, enc: 0 }[k], 40)}<div><p>${n} · niveau ${c.at[k]} sur 10<small>${d}</small></p><div class="ba">${Array.from({ length: 10 }, (_, i) => `<i class="${i < c.at[k] ? 'o' : ''}"></i>`).join('')}</div></div><button class="btn ${c.pts && c.at[k] < 10 ? 'red' : ''}" data-q="${k}" ${c.pts && c.at[k] < 10 ? '' : 'disabled'} aria-label="Améliorer ${n}">+</button></div>`).join('')}</div></div>`; };
const TABS = {
  Qualités: QUAL,
  Tête: a => row('Coupe', `<div class="hd" data-k="hair">${STYLES.map((n, i) => `<button data-v="${i}" aria-pressed="${i === a.hair}"><i style="background-position:${i % 4 * 33.333}% ${(i >> 2) * 50}%"></i>${n}</button>`).join('')}</div>`) + row('Couleur', sw('hc', HAIRS, a.hc)) + row('Barbe', chips('beard', BEARDS, a.beard)) + row('Peau', sw('skin', SKINS, a.skin)) + row('Yeux', sw('eye', EYES, a.eye)) + row('Sourcils', chips('brow', ['Fins', 'Naturels', 'Épais'], a.brow)) + `<div class="two">${range('jaw', 'Mâchoire', a.jaw)}${range('nose', 'Nez', a.nose)}</div>`,
  Corps: a => range('h', `Taille : ${(1.72 + a.h * .16).toFixed(2).replace('.', ',')} m`, a.h) + range('w', 'Carrure', a.w) + row('Tatouages', chips('tat', ['Aucun', 'Bras gauche', 'Les deux bras'], a.tat)) + (a.tat ? row('Motif', chips('tm', ['Vagues', 'Lion'], a.tm || 0)) : '') + row('Pied fort', chips('foot', ['Droit', 'Gauche'], a.foot)),
  Tenue: a => `<div class="two"><div><label for="f_name">Nom sur le maillot</label><input type="text" id="f_name" data-k="name" maxlength="12" value="${esc(a.name)}" autocomplete="off"></div><div><label for="f_num">Numéro</label><input type="number" id="f_num" data-k="num" min="2" max="99" inputmode="numeric" value="${a.num}"></div></div>` + row('Crampons', `<div class="sw" data-k="bt">${BOOTS.map((b, i) => `<button data-v="${i}" aria-pressed="${a.boots === b[0] && a.boots2 === b[1]}" aria-label="Crampons ${i + 1}" style="background:linear-gradient(135deg,${b[0]} 55%,${b[1]} 55%)"></button>`).join('')}</div>`) + row('Accessoires', `<div class="ch" data-t="1">${[['ls', 'Manches longues'], ['gl', 'Gants'], ['hb', 'Bandeau'], ['wr', 'Poignet'], ['cap', 'Brassard']].map(([k, n]) => `<button data-k="${k}" aria-pressed="${!!a[k]}">${n}</button>`).join('')}</div>`) + row('Célébration', chips('cel', CELEB.map(c => c[1]), a.celi | 0)) + '<p>Ton joueur la fait après chacun de ses buts.</p>',
  Nation: NAT
};
function editor(done, back) {
  A.homeScene({ v: 0 }); if (!save.av.nat) save.av.nat = 'fr'; ed = { kind: 'av', tab: done.nat ? 'Nation' : C() && (badge() || done.q) ? 'Qualités' : 'Tête' }; $('edt').lastChild.textContent = 'Mon joueur'; $('edf').innerHTML = `<button class="btn red" id="edS">${done.label || 'C’est bon'}</button>`; G.pv.part = ed.tab === 'Tête' ? 'tete' : 'corps'; redress(); A.show('ed'); tabs(Object.keys(TABS).filter(t => t !== 'Qualités' || C())); fill();
  A.on('edS', () => { if (!String(save.av.name).trim()) save.av.name = 'Toi'; setNat(); A.keep(); done(); }); A.on('edb', () => { setNat(); A.keep(); back(); });
}
function tabs(L) { $('edn').innerHTML = L.map(t => `<button role="tab" data-t="${t}" aria-selected="${t === ed.tab}">${t}${t === 'Qualités' ? badge() : ''}</button>`).join(''); $('edn').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.snd.play('tap'); ed.tab = b.dataset.t; G.pv.part = ed.tab === 'Tête' ? 'tete' : 'corps'; G.pv.yaw = 0; G.pv.cel = null; tabs(L); redress(); fill(); }; }
function fill() { const o = $('edo'), y = o.scrollTop; o.innerHTML = TABS[ed.tab](save.av); o.scrollTop = y; }
function redress() { const n = ed && ed.tab === 'Nation' && T.natOf(save.av.nat); A.dressHome(n ? kitOf(n) : null); }
$('edo').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ed || b.disabled) return; if (b.dataset.q) { const c = C(); if (c.pts > 0 && c.at[b.dataset.q] < 10) { c.at[b.dataset.q]++; c.pts--; A.keep(); A.snd.play('star', 1); fill(); const q = $('edn').querySelector('[data-t="Qualités"]'); q.innerHTML = 'Qualités' + badge(); } return; } A.snd.play('tap'); const w = b.parentNode, a = save.av;
  if (w.dataset.t) a[b.dataset.k] = a[b.dataset.k] ? 0 : 1; else { const k = w.dataset.k, v = b.dataset.v; if (k === 'bt') { a.boots = BOOTS[v][0]; a.boots2 = BOOTS[v][1]; } else if (k === 'cel') { a.celi = +v; a.cel = CELEB[v][0]; G.pv.cel = a.cel; G.pv.yaw = 0; } else if (w.dataset.s) a[k] = v; else a[k] = +v; }
  redress(); fill();
});
$('edo').addEventListener('input', e => {
  const i = e.target, k = i.dataset.k; if (!k || !ed) return; const a = save.av;
  if (i.type === 'range') { a[k] = +i.value; if (k === 'h') i.previousElementSibling.textContent = `Taille : ${(1.72 + a.h * .16).toFixed(2).replace('.', ',')} m`; } else if (i.type === 'number') { const n = parseInt(i.value, 10); if (n >= 2 && n <= 99) a[k] = n; } else a[k] = i.value; clearTimeout(ed.tm); ed.tm = setTimeout(redress, i.type === 'range' ? 30 : 260);
});

function sign0(id) { save.car = K.create(id, null, save.av.nat || 'fr'); save.useClub = true; A.keep(); A.snd.play('best'); hub('Match'); }

/* ---------- Choix du premier club ---------- */
function head(c, sub, back) { const e = $('club'); const tc = lum(c.a) > .42 ? '#1c3034' : '#fff6e3'; e.style.setProperty('--ca', c.a); e.style.setProperty('--cb', c.b); e.style.setProperty('--ct', tc); $('chd').innerHTML = `<button class="btn ico" id="cBk" aria-label="Retour">${A.I.back}</button><div><h2>${esc(c.n)}</h2><p>${sub}</p></div>${c.s ? cr(c) : ''}`; A.on('cBk', back); }
const clubBtn = (c, id, st, sub) => `<button data-id="${id}">${cr(c)}<div><b>${esc(c.n)}</b><span>${sub}</span><div class="fo"><i style="width:${clamp((st - 35) / 62, .05, 1) * 100}%"></i></div></div>${jersey(kitOf(c))}</button>`;
let chL = null;
function choose() {
  const L = T.STARTS[save.av.nat || 'fr'].split(' '); if (!L.includes(chL)) chL = L[0]; const lg = T.LG[chL], D = lg.D, d = D[Math.max(0, D.length - 2)], ids = D.length > 1 ? d.ids : d.ids.slice(5);
  A.show('club'); head({ n: 'Choisis ton club', a: '#1c8a72', b: '#fff6e3' }, `Tu as 17 ans · ${T.natOf(save.av.nat || 'fr').n}`, () => A.home()); $('ctab').innerHTML = ''; $('ctab').style.display = 'none';
  $('cbody').innerHTML = `<div><div><h3>Où débuter ?</h3><div class="na n3" id="chL">${L.map(k => `<button data-k="${k}" aria-pressed="${k === chL}">${fl(k)}${T.LG[k].n}</button>`).join('')}</div></div><p>À 21 ans, l’Europe est obligatoire. À 33 ans, tu finis en Amérique du Nord ou dans le Golfe. Entre les deux, tes matchs décident.</p><h3>${D.length > 1 ? d.n : 'Championnat'} · ${lg.n}</h3><div class="cl">${ids.map(i => K.club(null, i)).map(c => clubBtn(c, c.id, c.str, T.VENUES[c.v].n)).join('')}</div></div>`; $('cbody').scrollTop = 0;
  $('chL').onclick = e => { const b = e.target.closest('button'); if (b) { A.snd.start(); A.snd.play('tap'); chL = b.dataset.k; choose(); } };
  $('cbody').querySelector('.cl').onclick = e => { const b = e.target.closest('button'); if (b) { A.snd.start(); sign0(+b.dataset.id); } };
}
function career() { if (C()) return C().fin ? season() : hub('Match'); if (!save.seen.av || !save.av.nat) { const d = () => { save.seen.av = 1; A.keep(); choose(); }; d.label = 'Choisir mon club'; d.nat = 1; return editor(d, () => A.home()); } choose(); }

/* ================= Vie du club ================= */
let tabn = 'Match', cv = null; // cv : tournoi ouvert dans l'onglet Compétitions
function hub(t, keepC) {
  if (!keepC) cv = null; tabn = t || tabn; const c = C(), k = me(), n = K.next(c); if (!n) { c.fin = K.finish(c, save.av.name); c.fin.nt = c.nt; A.keep(); return season(); } if (G.sim || !G.bg || G.fly) { G.sim = null; G.match = null; A.homeScene({ v: k.v > 3 ? 3 : k.v }); } A.show('club'); $('ctab').style.display = '';
  head(k, `${K.divn(c, c.club).replace('Championnat · ', '')} · Saison ${c.season} · ${K.age(c)} ans`, () => A.home()); $('ctab').innerHTML = ['Match', 'Compétitions', 'Joueur', 'Club'].map(x => `<button role="tab" data-t="${x}" aria-selected="${x === tabn}">${ic({ Match: 0, 'Compétitions': 3, Joueur: 6, Club: 2 }[x], 24)}${x}${x === 'Joueur' ? badge() : ''}</button>`).join(''); $('ctab').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.snd.play('tap'); if (b.dataset.t !== 'Joueur') return hub(b.dataset.t); const d = () => hub(tabn); d.q = 1; editor(d, d); };
  $('cbody').innerHTML = `<div>${HUB[tabn](c, k, n)}</div>`; $('cbody').scrollTop = 0; if (BIND[tabn]) BIND[tabn](c, k, n);
}
const posOf = c => K.table(c).findIndex(q => q.id === c.club) + 1, ord = n => n + (n === 1 ? 'er' : 'e');
const res = c => c.res.slice(-6).reverse().map(r => { const v = r.us > r.th || r.pen > 0, d = r.us < r.th || r.pen < 0; return `<div>${cr(K.club(c, r.o))}<b>${esc(K.club(c, r.o).n)}${{ C: ' · Coupe', E: ' · Europe', N: ' · Sélection' }[r.t] || ''}</b><span class="pi ${v ? 'v' : d ? 'd' : ''}">${r.us}–${r.th}${r.pen ? ' tab' : ''}</span><span>${r.n.toFixed(1).replace('.', ',')}</span></div>`; }).join('');
/* ---------- Compétitions : une carte par compétition, ouverte ou verrouillée ---------- */
const card = q => `<button class="cp ${q.lock ? 'lk' : ''}" data-k="${q.k}"><img src="img/trophee-${q.i}.webp" alt=""><span><b>${q.n}</b><small>${q.s}</small></span>${q.lock ? ic(14, 30) : ''}</button>`;
const koS = (Q, me) => Q.won ? 'Vainqueur !' : Q.out ? 'Éliminé' : T.RN[K.koRow(Q).length] || '';
function natS(c, k) { // état d'une sélection : [texte, verrouillée]
  const N = c.nt, cal = K.called(c), nd = K.need(c, k), rp = `Réputation ${Math.floor(c.rep)} sur ${nd}`; if (N && N.k === k) return [N.won ? 'Vainqueur !' : N.out ? 'Éliminé' : N.ko ? koS(N.ko) : N.seen ? `Groupe ${'ABCDEFGH'[N.gi]}, match ${N.j + 1}` : 'Tirage au sort', false];
  if (k === 'esp') return K.age(c) > 21 ? ['Réservé aux 21 ans et moins', true] : cal === 'esp' ? ['Sélectionné, en fin de saison', false] : cal ? ['Tu joues déjà avec les grands', true] : [rp, true];
  return c.rep < nd ? [rp, true] : K.kindA(c.season) === k ? ['Sélectionné, en fin de saison', false] : ['Saison prochaine', true];
}
function comps(c) {
  const L = T.LG[c.lk], p = c.fix && c.tab[c.club].p, eu = L.co === 'eu', E = c.eu, o = [{ k: 'L', i: K.divn(c, c.club).includes('Division 3') ? 0 : K.divn(c, c.club).includes('Division 2') ? 1 : 2, n: 'Championnat', s: `${K.divn(c, c.club).replace('Championnat · ', '')} · ${p ? `${ord(posOf(c))} après ${p} journée${s_(p)}` : 'début de saison'}` }, { k: 'C', i: 4, n: 'Coupe nationale', s: c.cup.won ? 'Vainqueur !' : c.cup.out ? 'Éliminé' : T.CUPR[c.cup.r] }];
  if (!eu) o.push({ k: 'E0', i: 4, n: T.CONT[L.co].c, s: E ? koS(E.ko) : 'Finis dans les 3 premiers pour la jouer', lock: !E });
  o.push({ g: [3, 2, 1].map(l => ({ k: 'E' + l, i: l === 1 ? 3 : 4, n: `Europe ${l}`, s: eu && E && E.lv === l ? koS(E.ko) : 'Bloquée', lock: !(eu && E && E.lv === l) })) });
  if (!T.natOf(c.nat)) { o.push({ k: 'nat', i: 3, n: 'Sélections', s: 'Choisis d’abord ta nationalité', lock: true }); return o; }
  for (const k of ['esp', 'cont', 'wc']) { const [s, lock] = natS(c, k); o.push({ k: 'N' + k, i: k === 'wc' ? 3 : 4, n: k === 'esp' ? `Espoirs · ${K.ntN(c, k).replace(' Espoirs', '')}` : k === 'cont' ? `Sélection A · ${K.ntN(c, k)}` : 'Coupe du monde', s, lock }); } return o;
}
const mini = c => c.fl ? T.flagSvg(c) : cr(c), koH = (c, Q, me) => Q.h.map((q, i) => q.length < 2 ? '' : `<div><h3>${q.length > 2 ? T.RN[q.length].replace(' de', 's de').replace('Demi-finale', 'Demi-finales') : 'Finale'}</h3><div class="br">${q.map((a, j) => { if (j % 2) return ''; const w = Q.h[i + 1] && Q.h[i + 1][j >> 1], t = x => `<span class="${x === me ? 'me' : ''} ${w !== undefined && w !== x ? 'no' : ''}">${mini(K.club(c, x))}${esc(K.club(c, x).n.replace(' Espoirs', ''))}</span>`; return `<div>${t(a)}${t(q[j + 1])}</div>`; }).join('')}</div></div>`).reverse().join('');
const VIEW = {
  L: c => { const D = c.div, L = T.LG[c.lk], H = L.D.length - 1; return `<div><h3>Classement · ${K.divn(c, c.club).replace('Championnat · ', '')}</h3><table class="t" style="margin-top:8px"><thead><tr><th></th><th></th><th>J</th><th>Diff</th><th>Pts</th></tr></thead><tbody>${K.table(c).map((q, i) => { const k = K.club(c, q.id), df = q.gf - q.ga; return `<tr class="${q.id === c.club ? 'me ' : ''}${i < 2 && D < H ? 'up' : i > 7 && D > 0 ? 'dn' : ''}"><td>${i + 1}</td><td class="n"><span>${cr(k)}${esc(k.n)}</span></td><td>${q.p}</td><td>${df > 0 ? '+' : ''}${df}</td><td><b>${q.pts}</b></td></tr>`; }).join('')}</tbody></table><p style="margin-top:10px">${D < H ? `Les 2 premiers montent en ${L.D[D + 1].n}.` : L.co !== 'eu' ? `Les premiers jouent la ${T.CONT[L.co].c}.` : L.lv === 2 ? 'Du 1er au 3e : Coupe d’Europe 1. 4e et 5e : Coupe d’Europe 2. 6e : Coupe d’Europe 3.' : '1er : Coupe d’Europe 1. 2e : Coupe d’Europe 2. 3e : Coupe d’Europe 3.'}${D > 0 ? ' Les 2 derniers descendent.' : ''}</p></div><div><h3>Buteurs</h3><div class="li" style="margin-top:10px">${K.scorers(c, save.av.name).map(s => `<div>${cr(K.club(c, s.c))}<b style="${s.me ? 'color:var(--red)' : ''}">${esc(s.n)}</b><span></span><span class="pi" style="background:var(--ink)">${s.g}</span></div>`).join('')}</div></div>`; },
  C: c => `<div><h3>Coupe nationale · ${T.LG[c.lk].n}</h3><p style="margin-top:6px">${c.cup.won ? 'Vous avez gagné la Coupe.' : c.cup.out ? `Éliminés en ${T.CUPR[c.cup.r].toLowerCase()}.` : `Prochain tour : ${T.CUPR[c.cup.r].toLowerCase()} contre ${esc(K.club(c, c.cup.opp).n)}.`}</p>${T.LG[c.lk].co === 'eu' ? '<p>Le vainqueur joue la Coupe d’Europe 2 la saison suivante.</p>' : ''}</div>`,
  E: (c, v) => { const l = +v[1], E = c.eu, on = E && (l ? E.co === 'eu' && E.lv === l : E.co !== 'eu'); if (on && E.seen) return koH(c, E.ko, c.club) + '<button class="btn" id="cRe">Revoir le tirage</button>'; return `<div><h3>${l ? `Coupe d’Europe ${l}` : T.CONT[T.LG[c.lk].co].c}</h3><p style="margin-top:6px">${on ? 'Vous êtes qualifiés. Le tirage au sort arrive avant votre premier match.' : l ? `${T.LG[c.lk].co !== 'eu' ? 'Il faut d’abord signer dans un club européen.' : 'Ton club n’est pas qualifié cette saison.'} Espagne, Angleterre, Italie, Allemagne, France : ${['les 3 premiers', 'le 4e, le 5e et le vainqueur de la Coupe', 'le 6e'][l - 1]}. Autres pays : le ${['1er', '2e', '3e'][l - 1]}.` : 'Finis parmi les premiers de ton championnat pour la jouer la saison suivante.'}</p></div>`; },
  N: (c, v) => {
    const k = v.slice(1), N = c.nt; if (N && N.k === k && N.seen) return (N.ko ? koH(c, N.ko, K.nid(c) + (k === 'esp' ? 100 : 0)) : '') + (N.g ? `<div><h3>Groupes</h3><div class="gt">${N.g.map((_, i) => i).sort((a, b) => (b === N.gi) - (a === N.gi) || a - b).map(i => `<div><b>Groupe ${'ABCDEFGH'[i]}</b>${K.gRank(c, N, i).map((x, r) => `<span class="${x === K.nid(c) ? 'me' : ''} ${N.j > 2 && r > 1 ? 'no' : ''}">${mini(K.club(c, x))}${K.club(c, x).s}<i>${N.tab[x].pts}</i></span>`).join('')}</div>`).join('')}</div></div>` : '') + '<button class="btn" id="cRe">Revoir le tirage</button>';
    const n = T.natOf(c.nat), s = natS(c, k); return `<div class="nt">${T.flagSvg(n)}<div><b>${K.ntN(c, k)}</b><span>${s[0]}</span></div></div><p>${k === 'esp' ? `Chaque fin de saison jusqu’à 21 ans, avec ${K.need(c, 'esp')} de réputation. Huit équipes, élimination directe.` : k === 'cont' ? `Une saison sur deux, avec ${K.need(c, 'A')} de réputation. Deux groupes de quatre, puis demi-finales et finale.` : `Une saison sur deux, avec ${K.need(c, 'A')} de réputation. 32 pays, huit groupes tirés au sort, sept matchs pour le titre.`} Plus ton pays est fort, plus il est exigeant. De bonnes notes et des victoires font monter ta réputation.</p>`;
  }
};

/* ---------- Tirage au sort ---------- */
const drawOf = (c, v) => v[0] === 'E' ? c.eu : c.nt, toDraw = (c, n) => n.t === 'E' && !c.eu.seen || n.t === 'N' && !c.nt.seen;
let tirN = 0;
function tirage(c, n, v) {
  const E = n ? n.t === 'E' : v[0] === 'E', Q = E ? c.eu : c.nt, me = E ? c.club : K.nid(c) + (Q.k === 'esp' ? 100 : 0), grp = !!Q.g, k0 = E ? K.euN(Q) : K.ntN(c, Q.k), row = Q.ko && Q.ko.h[0], S = grp ? Q.ord : row.map((_, i) => i).sort((a, b) => a % 2 - b % 2 || a - b).map(i => [i >> 1, row[i]]), nb = S.length / (grp ? 4 : 2), my = S.find(q => q[1] === me)[0], NM = id => esc(K.club(c, id).n.replace(' Espoirs', ''));
  const run = ++tirN, dead = () => run !== tirN || G.scr !== 'tir'; let quick = false, end = false; const pz = ms => quick || end ? Promise.resolve() : wait(ms);
  A.wipe(async () => {
    G.sim = null; G.bg = false; A.stage(4); G.fly = 1; A.world.hype = 1; A.show('tir'); const e = $('tir');
    e.innerHTML = `<header><img src="img/trophee-${trN(k0) < 0 ? 4 : trN(k0)}.webp" alt=""><div><h2>${k0}</h2><p id="tP">Tirage au sort</p></div><button class="btn" id="tS">Passer</button></header><div id="tB"><div class="ball"><i></i><i></i></div><div id="tN"></div></div><div id="tG" class="${grp ? nb > 2 ? 'g8' : 'g2' : 'ko'}">${Array.from({ length: nb }, (_, i) => `<div data-i="${i}"><b>${grp ? 'Groupe ' + 'ABCDEFGH'[i] : 'Match ' + (i + 1)}</b>${'<span></span>'.repeat(grp ? 4 : 2)}</div>`).join('')}</div>`;
    const back = () => { if (end === 2) return; end = 2; e.onpointerdown = null; Q.seen = 1; A.keep(); if (n) kickoff(); else A.wipe(() => { G.fly = 0; G.bg = true; A.homeScene({ v: Math.min(3, me_v()) }); hub('Compétitions', 1); }); };
    A.on('tS', () => { quick = true; if (G.skip) G.skip(); }); e.onpointerdown = ev => { A.snd.start(); if (!ev.target.closest('button') && G.skip) G.skip(); };
    const B = $('tB'), N_ = $('tN'), cell = {}; A.snd.play('whistle'); await pz(1300);
    for (let i = 0; i < S.length; i++) {
      const [g, id] = S[i], mine = id === me, near = g === my, D = e.querySelector(`[data-i="${g}"]`), sp = D.querySelectorAll('span')[cell[g] = (cell[g] ?? -1) + 1]; if (dead()) return;
      if (!quick) { $('tP').textContent = grp ? `Chapeau ${Math.floor(i / nb) + 1}` : 'Tirage au sort'; B.className = ''; N_.innerHTML = ''; void B.offsetWidth; B.className = mine ? 'go me' : 'go'; A.snd.play('tap'); await pz(mine ? 900 : 260); N_.innerHTML = `${mini(K.club(c, id))}<b>${NM(id)}</b>`; B.classList.add('op'); if (mine) A.snd.play('best'); else if (near && !quick) A.snd.play('star', cell[g]); }
      sp.innerHTML = `${mini(K.club(c, id))}<em>${grp && nb > 2 ? K.club(c, id).s : NM(id)}</em>`; if (mine) { sp.className = 'me'; D.classList.add('my'); $('tP').textContent = grp ? `Tu es dans le groupe ${'ABCDEFGH'[g]}` : 'Voilà ton match'; }
      await pz(mine ? 1500 : near && D.classList.contains('my') ? 850 : grp && nb > 2 ? 230 : 430);
    }
    if (dead()) return; end = true; e.querySelector(`[data-i="${my}"]`).classList.add('my'); const ad = S.filter(q => q[0] === my && q[1] !== me).map(q => q[1]); B.className = 'fin'; N_.innerHTML = ad.map(i => `<div>${mini(K.club(c, i))}<b>${NM(i)}</b></div>`).join(''); $('tP').textContent = grp ? `Tes adversaires, groupe ${'ABCDEFGH'[my]}` : 'Ton adversaire'; A.snd.play('goal'); A.world.confetti(0, 0, [K.club(c, me).a, K.club(c, me).b, '#ffcf5a', '#ffffff']);
    const b = $('tS'); b.textContent = n ? 'Jouer' : 'Fermer'; b.className = 'btn red'; b.onclick = back;
  });
}
const me_v = () => me().v;

const HUB = {
  Match: (c, k, n) => { const o = K.club(c, n.opp), m = c.st.m, dr = toDraw(c, n); return `${dr ? `<div class="nx dr"><img src="img/trophee-${trN(n.label) < 0 ? 4 : trN(n.label)}.webp" alt=""><p>${n.label}<br><span style="color:var(--soft)">${n.t === 'N' ? `${T.natOf(c.nat).n} t’a sélectionné` : `${esc(k.n)} est qualifié`}</span></p><button class="btn red" id="cDr">Voir le tirage au sort</button></div>` : `<div class="nx"><p>${n.label} · ${n.sub}<br><span style="color:var(--soft)">${n.t === 'N' ? 'Terrain neutre' : n.home ? 'À domicile' : 'À l’extérieur'}, ${T.VENUES[ven(c, n)].n.toLowerCase()}</span></p><div class="vs"><div>${cr(K.club(c, K.side(c, n)))}<b>${esc(K.club(c, K.side(c, n)).n)}</b><span>Niveau ${Math.round(K.str(c, K.side(c, n)))}</span></div><em>vs</em><div>${cr(o)}<b>${esc(o.n)}</b><span>Niveau ${Math.round(K.str(c, n.opp))}</span></div></div><button class="btn red" id="cPl">Jouer le match</button></div>`}<div class="kp"><div><b>${m ? ord(posOf(c)) : '–'}</b><span>au classement</span></div><div><b>${c.st.g}</b><span>but${s_(c.st.g)}</span></div><div><b>${c.st.a}</b><span>passe${s_(c.st.a)} déc.</span></div><div><b>${m ? (c.st.n / m).toFixed(1).replace('.', ',') : '–'}</b><span>note moy.</span></div></div>${m ? `<div><h3>Derniers matchs</h3><div class="li" style="margin-top:10px">${res(c)}</div></div>` : '<p>De 2 à 7 occasions par match, et tous les buts se jouent là. Si tu en perds une, l’adversaire peut marquer en contre.</p>'}`; },
  'Compétitions': c => cv ? `<button class="btn" id="cAll">Toutes les compétitions</button>${VIEW[cv[0]](c, cv)}` : comps(c).map(q => q.g ? `<div class="cg">${q.g.map(card).join('')}</div>` : card(q)).join(''),
  Club: (c, k) => `<div class="vs"><div>${cr(k)}<b>${esc(k.n)}</b></div><em></em><div>${jersey(kitOf(k)).replace('class="ki"', 'style="width:97px;height:97px;margin:auto"')}<b>${PATTERNS[k.pt]}</b></div></div><p style="text-align:center">Niveau ${Math.round(K.str(c, c.club))} · ${K.divn(c, c.club)} · Terrain : ${T.VENUES[k.v].n.toLowerCase()}</p><p style="text-align:center">Ton gardien : <b>${esc(squadOf(k)[0].n)}</b></p><div class="kp"><div><b>${T.ovr(c.at)}</b><span>général</span></div><div><b>${Math.round(c.rep)}</b><span>réputation</span></div><div><b>${c.tot.g}</b><span>but${s_(c.tot.g)} au total</span></div><div><b>${c.tot.m}</b><span>match${c.tot.m > 1 ? 's' : ''}</span></div></div>${T.natOf(c.nat) ? `<div class="nt">${T.flagSvg(T.natOf(c.nat))}<div><b>${T.natOf(c.nat).n}</b><span>${c.caps || c.ec ? `${c.caps} sélection${s_(c.caps)} A, ${c.ng} but${s_(c.ng)}${c.ec ? ` · ${c.ec} en espoirs` : ''}` : `Espoirs à ${K.need(c, 'esp')} de réputation, équipe A à ${K.need(c, 'A')}`}</span></div></div>` : ''}<div><h3>Palmarès</h3>${c.pal.length ? `<div class="tro" style="margin-top:12px">${c.pal.slice().reverse().map(p => `<div>${trophy(p.t)}${p.t}<small>Saison ${p.s}</small></div>`).join('')}</div>` : '<p style="margin-top:6px">Vide pour l’instant.</p>'}</div><div><h3>Effectif</h3><table class="t" style="margin-top:8px"><tbody><tr class="me"><td>${save.av.num}</td><td class="n">${esc(save.av.name)}</td><td>Toi</td></tr>${squadOf(k).slice(0, 11).map((p, i) => `<tr><td>${p.k === save.av.num ? p.k % 28 + 2 : p.k}</td><td class="n">${p.n}</td><td>${['Gardien', 'Attaquant', 'Attaquant', 'Attaquant', 'Milieu', 'Milieu', 'Milieu', 'Milieu', 'Défenseur', 'Défenseur', 'Défenseur'][i]}</td></tr>`).join('')}</tbody></table></div><button class="btn" id="cQ">Recommencer une carrière</button>`
};
const BIND = {
  Match: c => { A.on('cPl', kickoff); A.on('cDr', () => tirage(c, K.next(c))); },
  'Compétitions': c => { const o = v => { if (v === 'nat') { const d = () => hub('Compétitions'); d.nat = 1; return editor(d, d); } cv = v; A.snd.play('tap'); hub('Compétitions', 1); }; A.on('cAll', () => o(null)); A.on('cRe', () => tirage(c, null, cv)); if (!cv) for (const b of $('cbody').querySelectorAll('.cp')) b.onclick = () => o(b.dataset.k); },
  Club: () => A.on('cQ', () => { A.card('<h2>Tout recommencer ?</h2><p>Ta carrière de club, ton palmarès et tes qualités seront effacés. Ton avatar et le Parcours restent.</p><div class="acts"><button class="btn" id="aN">Garder</button><button class="btn red" id="aY">Effacer</button></div>'); A.on('aN', () => hub('Club')); A.on('aY', () => { save.car = null; A.keep(); career(); }); })
};
const ven = (c, n) => n.t === 'N' ? (n.fin ? 4 : 3) : n.fin ? 4 : n.home ? K.club(c, c.club).v : K.club(c, n.opp).v;

/* ================= Match ================= */
function kickoff() {
  if (!save.seen.tuto) { save.seen.tuto = 1; A.keep(); A.card('<h2>Premier match</h2><p>Six petites leçons pour apprendre à passer, tirer et enrouler ?</p><div class="acts"><button class="btn red w" id="aT">Apprendre à jouer</button><button class="btn w" id="aJ">Jouer tout de suite</button></div>'); A.on('aT', () => A.wipe(() => A.startTuto(0, kickoff))); return A.on('aJ', kickoff); }
  const c = C(), n = K.next(c), P = K.plan(c, n), us = K.club(c, K.side(c, n)), op = K.club(c, n.opp), v = ven(c, n), pk = T.perks(c.at);
  G.match = { n, P, i: 0, us: 0, them: 0, g: 0, a: 0, miss: 0, style: 0, vars: T.VAR ? 1 : 0, usC: us, oppC: op, v, kits: T.kits(us, op), seed: 900 + n.opp * 7, min: 0, log: [], pk, acts: P.h.map((h, i) => A.make({ h, seed: P.seed + i * 1013, o: { v, kinds: 1, pen: n.t !== 'L' ? 1 : 0, hero: 1, pk } })) };
  A.wipe(() => { G.mode = 'match'; G.bg = false; G.sim = null; A.stage(v); A.vie(v); const h = n.home || n.fin ? us : op, o = h === us ? op : us; A.world.tintFans(h.a, h.b, o.a); A.world.hype = 1; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); A.snd.play('whistle'); say(0, `${n.label}, ${n.sub[0].toLowerCase() + n.sub.slice(1)} : c’est parti.`); setTimeout(flow, 1500); });
}
function board() { const M = G.match; $('sb').innerHTML = `<div>${cr(M.usC)}<b>${esc(M.usC.n)}</b></div><div><em>${M.us}–${M.them}</em><small>${M.so ? 'Tirs au but ' + M.so.us + '–' + M.so.them : M.min + '’'}</small></div><div>${cr(M.oppC)}<b>${esc(M.oppC.n)}</b></div>`; }
function say(m, t, g) { const p = document.createElement('p'); if (g) p.className = 'g'; const b = document.createElement('b'); b.textContent = m ? m + '’' : ''; const s = document.createElement('span'); s.textContent = t; p.append(b, s); const f = $('fd'); f.append(p); while (f.children.length > 5) f.firstChild.remove(); }
function score(o) { const M = G.match; o.firstChild.innerHTML = `<span class="sc">${cr(M.usC)}<i>${M.us} – ${M.them}</i>${cr(M.oppC)}</span>`; o.lastChild.textContent = M.so ? `Tir au but ${M.so.k + 1} · ${M.so.us}–${M.so.them}` : `${M.min}’ · ${G.L.label || 'Occasion'}`; }
// Phrase d'annonce : elle décrit la vraie situation (couloir, nombre de défenseurs, score).
function recit(L, M, e) {
  const cote = L.a[0][0] < 0 ? 'gauche' : 'droit', nd = (L.d || []).length, m = Math.round(L.a[0][1]), t = { 'Coup franc': `Coup franc à ${m} mètres, côté ${cote}.`, Penalty: 'Penalty ! Tu t’en charges.', 'Contre-attaque': `Ballon récupéré ! Ils ne sont plus que ${nd === 2 ? 'deux' : 'trois'} derrière.`, 'Longue action': 'On repart du milieu, il faut construire.', 'Débordement': `Débordement côté ${cote}, ça se place devant le but.` }[L.label] || (nd < 6 ? 'Attaque placée, leur milieu est en retard.' : 'Attaque placée, leur bloc est en place.');
  return e.m > 74 && M.us < M.them ? t + ' Il faut marquer !' : t;
}
async function flow() {
  const M = G.match; if (!M || G.flow) return; G.flow = 1;
  while (M.i < M.P.ev.length) {
    const e = M.P.ev[M.i++]; M.min = e.m;
    if (e.k === 'act' || e.k === 'bis') { if (e.k === 'act' && M.P.ct[e.i]) M.def = contre(M, e.i); const L = await (e.k === 'bis' ? M.bis : M.acts[e.i]); if (G.match !== M) return; board(); say(e.m, e.k === 'bis' ? `Relance de ${squadOf(M.usC)[0].n} : contre-attaque !` : recit(L, M, e), 1); A.snd.play('ooh'); await wait(1100); if (G.match !== M) return; return A.wipe(() => { G.flow = 0; A.show('hud'); A.begin(L); }); }
    if (e.k === 'def') { const L = await M.def; if (G.match !== M) return; board(); say(e.m, `${M.oppC.s} part en contre ! ${squadOf(M.usC)[0].n} est dans ta cage, fais-le plonger.`, 1); A.snd.play('ooh'); await wait(1300); if (G.match !== M) return; G.flow = 0; return defend(0, L); }
    if (e.k === 'pdef') { board(); say(e.m, `Penalty pour ${M.oppC.s} ! À toi de l’arrêter.`, 1); A.snd.play('ooh'); await wait(1300); if (G.match !== M) return; G.flow = 0; return defend(M.P.seed + M.i * 77); }
    if (e.k === 'them') { M.them++; board(); say(e.m, `But de ${e.n} (${M.oppC.s}).`, 1); A.snd.play('ooh'); } else if (e.k === 'us') { M.us++; board(); say(e.m, `But de ${e.n} (${M.usC.s}) !`, 1); A.snd.play('goal'); A.world.hype = 1.4; } else { board(); say(e.m, e.n + '.'); }
    await wait(e.k === 'txt' ? 620 : 1050); if (G.match !== M) return;
  }
  M.min = 90; board(); if (M.n.ko && M.us === M.them && !M.so) { say(90, 'Égalité : place aux tirs au but.', 1); await wait(1300); M.so = { k: 0, us: 0, them: 0 }; board(); G.flow = 0; return shoot(); }
  A.snd.play('whistle'); say(90, 'C’est terminé.', 1); await wait(1200); if (G.match !== M) return; G.flow = 0; full();
}
$('mt').addEventListener('pointerdown', () => { A.snd.start(); G.skip && G.skip(); });
const shoot = async () => { const M = G.match, L = await A.make({ h: clamp((K.str(C(), M.n.opp) - 40) / 60, .1, .95), seed: M.P.seed + 5000 + M.so.k, o: { v: M.v, kind: 'pen', so: 1, hero: 1, pk: M.pk } }); if (G.match !== M) return; A.wipe(() => { A.show('hud'); A.begin(L); }); };
// Penalty adverse : les maillots s'inversent, tu diriges ton gardien.
function contre(M, i) { // préparé pendant l'occasion ; un arrêt net donne une contre-attaque, une fois par match
  const s = clamp((K.str(C(), M.n.opp) - 40) / 60, .1, .95), g = clamp((K.str(C(), K.side(C(), M.n)) - 38) / 62, 0, 1); if (!M.bis) M.bis = A.make({ h: Math.max(.05, M.P.h[i] - .06), seed: M.P.seed + 7001, o: { v: M.v, kinds: 1, kind: 'contre', hero: 1, pk: M.pk } });
  return A.make({ h: s, seed: M.P.seed + 3000 + i * 97, o: { def: 1, v: M.v, gk: g } });
}
function defend(seed, L) { const M = G.match, k = M.kits; L = L || T.penDef(clamp((K.str(C(), M.n.opp) - 40) / 60, .1, .95), seed, { v: M.v }); M.dk = M.dk || { us: k.them, them: k.us, gk: T.gkKit(k) }; A.wipe(() => { A.show('hud'); A.begin(L); }); }
function goal() { const M = G.match, s = G.sim, h = s.hero; if (M.so) return; const prev = s.hist.length > 1 ? s.hist[s.hist.length - 2] : -1; M.us++; if (s.last === h) M.g++; else if (prev === h || s.S.passes === 1 && s.hist[0] === h) M.a++; else M.o = (M.o || 0) + 1; const o = $('obj'); score(o); const nm = i => i === h ? save.av.name : s.P[i].nm; M.last = `But de ${nm(s.last)}${prev >= 0 && s.S.passes && prev !== s.last ? `, passe de ${nm(prev)}` : ''}.`; setTimeout(() => G.match === M && A.call(s.last === h ? save.av.name + ' !' : prev === h ? 'Passe décisive' : 'Quelle action'), 1500); }
function resume(t, g) { const M = G.match; A.wipe(() => { A.vie(M.v); G.sim = null; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); if (t) say(M.min, t, g); G.flow = 0; setTimeout(flow, 900); }); }
function after(ok) {
  const M = G.match, s = G.sim; if (M.so) return pens(ok); if (G.L.kind === 'pdef') { if (ok) M.them++; else M.style += 2; return resume(ok ? `But de ${M.oppC.s} sur penalty.` : 'Penalty arrêté par ton gardien !', 1); }
  if (G.L.kind === 'def') { // contre adverse
    const gn = squadOf(M.usC)[0].n, sv = s.S.saves > 0 || s.why === 'gardien'; if (ok) { M.them++; return resume(`But de ${s.P[s.last].nm || M.oppC.s} (${M.oppC.s}) en contre.`, 1); }
    if (sv) { M.sv = (M.sv || 0) + 1; M.style += 1.5; } const net = (s.held || s.why === 'gardien') && !M.b2; if (net) { M.b2 = 1; M.P.ev.splice(M.i, 0, { m: Math.min(90, M.min + 1), k: 'bis' }); }
    return resume(sv ? `Quel arrêt de ${gn} !` : s.why === 'acote' ? 'Leur frappe passe à côté.' : 'Ta défense récupère le ballon.', 1);
  }
  if (ok) return resume(M.last, 1); const w = T.WHY[s.why] || T.WHY.perdu;
  const go = () => { M.miss++; let t = { arret: 'Le gardien adverse a sorti l’occasion.', gardien: 'Le gardien adverse a capté la passe.', acote: 'Ça passe à côté.', horsjeu: 'Hors-jeu, ballon pour eux.', interception: 'La passe est interceptée.', tacle: 'Tu t’es fait prendre le ballon.' }[s.why] || 'Ballon perdu, l’occasion s’envole.'; const k = M.P.ev[M.i - 1].i; if (k !== undefined && M.P.ct[k]) M.P.ev.splice(M.i, 0, { m: Math.min(90, M.min + 1), k: 'def' }); resume(t); };
  if (!M.vars) return go(); A.card(`<h2>${w[0]}</h2><p>${w[1]}</p><div class="acts"><button class="btn red w" id="aV">VAR : revenir avant ce geste</button><button class="btn w" id="aG">Continuer le match</button></div><p style="color:var(--soft)">Une seule VAR par match.</p>`); A.on('aV', () => { M.vars--; A.rewind(); }); A.on('aG', go);
}
function pens(ok) { // un tir chacun : tu tires, puis tu défends
  const M = G.match, S = M.so, mine = !S.d; let end; if (mine) { if (ok) S.us++; S.d = 1; end = S.k < 5 && (S.us > S.them + 5 - S.k || S.them > S.us + 4 - S.k); }
  else { if (ok) S.them++; S.k++; S.d = 0; const l = Math.max(0, 5 - S.k); end = S.k >= 5 ? S.us !== S.them : S.us > S.them + l || S.them > S.us + l; }
  A.wipe(() => { G.sim = null; G.fly = 1; board(); $('fd').innerHTML = ''; A.show('mt'); say(0, mine ? ok ? 'Tu marques ton tir au but !' : 'Ton tir au but est manqué.' : ok ? `${M.oppC.s} marque.` : 'Ton gardien l’arrête !', 1); G.flow = 1; (async () => {
    await wait(1000); if (G.match !== M) return; if (end) { say(0, S.us > S.them ? 'Vous passez !' : 'C’est fini.', 1); await wait(1100); if (G.match !== M) return; G.flow = 0; return full(); }
    if (S.d) { say(0, 'À toi de défendre.'); await wait(700); if (G.match !== M) return; G.flow = 0; defend(M.P.seed + 9000 + S.k * 77); } else { G.flow = 0; shoot(); } })(); });
}
function full() {
  const M = G.match, c = C(), pen = M.so ? Math.sign(M.so.us - M.so.them) : 0, before = c.pts, r = K.played(c, M.n, { us: M.us, them: M.them, g: M.g, a: M.a, o: M.o, style: M.style, miss: M.miss, pen }); A.keep(); const W = M.us > M.them || pen > 0, D = M.us === M.them && !pen; if (W) A.snd.play('best'); if (M.n.fin && W) { A.snd.play('goal'); A.world.confetti(0, 0, [me().a, me().b, '#ffcf5a', '#ffffff']); }
  const cw = M.n.fin && W; A.card(`${cw ? '<img src="img/trophee-' + Math.max(3, trN(M.n.label)) + '.webp" alt="" style="height:190px;margin:auto;display:block">' : ''}<h2>${cw ? (M.n.k === 'wc' ? 'Champions du monde !' : esc(M.n.label) + ' : c’est gagné !') : W ? 'Victoire' : D ? 'Match nul' : 'Défaite'}</h2><div class="vs"><div>${cr(M.usC)}<b>${esc(M.usC.n)}</b></div><em style="font-size:44px;white-space:nowrap">${M.us}–${M.them}</em><div>${cr(M.oppC)}<b>${esc(M.oppC.n)}</b></div></div>${M.sv ? `<p style="text-align:center">${esc(squadOf(M.usC)[0].n)}, ton gardien : <b>${M.sv} arrêt${s_(M.sv)}</b></p>` : ''}${M.so ? `<p style="text-align:center">Tirs au but : ${M.so.us}–${M.so.them}</p>` : ''}<div class="kp"><div><b style="color:var(--red)">${r.note.toFixed(1).replace('.', ',')}</b><span>ta note</span></div><div><b>${M.g}</b><span>but${s_(M.g)}</span></div><div><b>${M.a}</b><span>passe${s_(M.a)} déc.</span></div><div><b>${r.dr > 0 ? '+' : ''}${String(r.dr).replace('.', ',')}</b><span>réputation</span></div></div>${c.pts > before ? `<p><b>+${c.pts - before} point${s_(c.pts - before)} de progression</b> à répartir.</p>` : ''}<div class="acts">${badge() ? '<button class="btn w" id="aQ">Améliorer mon joueur</button>' : ''}<button class="btn red w" id="aC">Continuer</button></div>`);
  const out = f => A.wipe(() => { G.match = null; G.fly = 0; G.sim = null; G.bg = true; A.homeScene({ v: Math.min(3, me().v) }); f(); }), h = () => hub('Match'); h.q = 1; A.on('aC', () => out(h)); A.on('aQ', () => out(() => editor(h, h)));
}
function pause() { const M = G.match; A.card(`<h2>Pause</h2><p>${esc(M.usC.n)} ${M.us}–${M.them} ${esc(M.oppC.n)}, ${M.min}’.</p><div class="acts"><button class="btn red w" id="aP">Reprendre</button><button class="btn" id="aS">${save.snd ? 'Couper le son' : 'Remettre le son'}</button><button class="btn" id="aM">Quitter le match</button></div><p style="color:var(--soft)">Un match quitté ne compte pas : tu le rejoueras.</p>`); A.on('aP', () => { G.paused = false; A.show('hud'); }); A.on('aS', e => { A.sound(); e.textContent = save.snd ? 'Couper le son' : 'Remettre le son'; }); A.on('aM', () => { G.paused = false; A.wipe(() => { G.match = null; G.flow = 0; G.sim = null; G.bg = true; A.homeScene({ v: 0 }); hub('Match'); }); }); }

/* ---------- Fin de saison et transferts ---------- */
function season() {
  const c = C(), f = c.fin, k = me(), N = c.nt, D = i => K.divn(c, i); G.sim = null; G.match = null; A.show('club'); $('ctab').style.display = 'none'; head(k, `Bilan de la saison ${c.season} · ${K.age(c)} ans`, () => A.home());
  const nt = !N || !T.natOf(c.nat) ? '' : N.k ? ` ${K.ntN(c, N.k)} : ${N.won ? 'vainqueur' : N.ko ? 'éliminé' : 'sorti au premier tour'}.` : ` Pas de sélection : il faut ${K.need(c, K.age(c) <= 21 ? 'esp' : 'A')} de réputation.`;
  const why = f.must === 'eu' ? 'Tu as 21 ans : il est temps de partir en Europe. Choisis ton club.' : f.must === 'ret' ? 'Tu as 33 ans : dernière aventure, en Amérique du Nord ou dans le Golfe.' : f.off.length ? 'Ces clubs te veulent. Choisis où tu joueras la saison prochaine.' : 'Aucune offre cette saison : fais monter ta réputation.';
  $('cbody').innerHTML = `<div><div><h3>${ord(f.pos)} · ${f.dv || D(c.club)}${f.up ? ', promus !' : f.dn ? ', relégués' : ''}</h3><p style="margin-top:6px">${c.st.g} but${s_(c.st.g)}, ${c.st.a} passe${s_(c.st.a)} décisive${s_(c.st.a)}, note moyenne ${String(f.avg).replace('.', ',')}.${nt}</p></div>${f.tr.length ? `<div><h3>Trophées</h3><div class="tro" style="margin-top:12px">${f.tr.map(t => `<div>${trophy(t)}${t}</div>`).join('')}</div></div>` : ''}<div><h3>${f.must === 'eu' ? 'Cap sur l’Europe' : f.must === 'ret' ? 'Fin de carrière' : 'Ton avenir'}</h3><p style="margin:6px 0 12px">${why}</p><div class="cl">${f.must ? '' : clubBtn(k, c.club, K.str(c, c.club), `Rester · ${D(c.club)}`)}${f.off.map(i => clubBtn(K.club(c, i), i, K.str(c, i), `${fl(K.loc(c, i).k)} ${D(i)}`)).join('')}</div></div>${f.stop ? '<button class="btn" id="cEnd">Prendre ma retraite</button>' : ''}</div>`; $('cbody').scrollTop = 0;
  $('cbody').querySelector('.cl').onclick = e => { const b = e.target.closest('button'); if (!b) return; delete c.fin; K.sign(c, +b.dataset.id); A.keep(); A.snd.play('best'); hub('Match'); };
  A.on('cEnd', () => { A.card(`<img src="img/trophee-3.webp" alt="" style="height:150px;margin:auto;display:block"><h2>Merci ${esc(save.av.name || '')} !</h2><div class="kp"><div><b>${c.tot.m}</b><span>matchs</span></div><div><b>${c.tot.g}</b><span>buts</span></div><div><b>${c.caps || 0}</b><span>sélections</span></div><div><b>${c.pal.length}</b><span>trophées</span></div></div><p>Ta carrière s’arrête à ${K.age(c)} ans. Tu pourras en commencer une autre, avec un autre pays si tu veux.</p><div class="acts"><button class="btn" id="aN">Continuer</button><button class="btn red" id="aY">Raccrocher</button></div>`); A.on('aN', season); A.on('aY', () => { (save.hof = save.hof || []).push({ n: save.av.name, nat: c.nat, m: c.tot.m, g: c.tot.g, caps: c.caps || 0, pal: c.pal.map(p => p.t) }); save.car = null; A.keep(); A.home(); }); });
}

T.UI = { home, score, after, goal, pause, hub, choose, career, editor, season, kickoff, flow, jersey };
T.initUI = () => { A = T.api; G = A.G; save = A.save; $('edb').innerHTML = A.I.back; A.on('bCar', career); A.on('bAv', () => { const d = () => A.home(); editor(d, d); }); A.on('bSet', settings); };
})(window);
