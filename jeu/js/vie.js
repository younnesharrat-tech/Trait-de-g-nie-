// KickLine Soccer — vie hors du terrain : moments à choix, relations, rival, derbys, brassard, argent, entourage, projets, Trait d'or, historique.
// Tout est rangé dans C.vi, créé au besoin : une ancienne partie marche sans lui. Aucun rendu ici.
(function (root) {
'use strict';
const T = root.TG, K = T.Car, { rng, clamp } = T;
const REL = [['co', 'Coach'], ['ve', 'Vestiaire'], ['su', 'Supporters']], ATN = { tir: 'Frappe', eff: 'Effet', vis: 'Vision', vit: 'Vitesse' };
const RIV = 'Vascari,Karsenne,Belmonte,Okorian,Haagen,Pradelli,Dorval,Marchetta,Zelmani,Ravelo,Stenmark,Tavarez,Lindqvist,Moravec,Esposti,Valdiran'.split(',');

/* ---------- État ---------- */
function vie(C) {
  if (C.vi) return C.vi; const V = C.vi = { co: 50, ve: 50, su: 50, or: 0, en: { ag: 0, ph: 0, tr: 0, me: 0 }, pr: [], cap: 0, mc: Math.min(14, C.st ? C.st.m : 0), cl: C.club, sal: salaire(C, C.club), vs: {}, bo: null, pa: null, hi: [], rc: { g: 0, sg: 0, s: 0 } };
  rival(C); return V;
}
// Salaire par match, en milliers d'euros : il double à peu près tous les 7 points de niveau du club.
const salaire = (C, id) => { const v = 1.2 * Math.exp((K.str(C, id) - 42) / 9.5) * (1 + C.rep / 250); return v < 10 ? Math.round(v * 10) / 10 : Math.round(v); };
const eur = k => { const s = k < 0 ? '−' : ''; k = Math.abs(k); return s + (k >= 1000 ? `${(k / 1000).toFixed(k < 10000 ? 1 : 0).replace('.', ',').replace(',0', '')}\u00a0M€` : `${(k < 10 ? k.toFixed(1).replace('.', ',').replace(',0', '') : Math.round(k))}\u00a0k€`); };

/* ---------- Rival : un buteur de ton âge, toujours dans ton championnat ---------- */
function rival(C) {
  const V = C.vi, r = rng(C.seed + 77); if (!V.ri) V.ri = { n: RIV[Math.floor(r() * RIV.length)], c: 0, w: 0, l: 0 }; const R = V.ri; if (!C.sc || !C.sc.length) return R;
  if (!C.sc.some(s => s.r)) { let s = C.sc.find(q => q.c === R.c); if (!s) { const L = C.sc.slice().sort((a, b) => K.str(C, b.c) - K.str(C, a.c)); s = L[Math.floor(rng(C.seed + C.season * 19)() * Math.min(4, L.length))]; R.nv = R.c ? 1 : 0; } else R.nv = 0;
    const m = C.tot.m > 5 ? C.tot.g / C.tot.m : .75; s.n = R.n; s.r = 1; s.q = clamp(m * 1.04, .4, 1.9) * (.8 + rng(C.seed + C.season * 23)() * .4); R.c = s.c; }
  return R;
}
const duel = (C, m) => m.t !== 'N' && vie(C).ri.c === m.opp;

/* ---------- Derbys : même ville, ou voisins connus ---------- */
const DER = '0-18 0-13 1-2 3-16 3-26 3-29 4-8 4-21 8-21 5-12 5-28 6-14 6-10 7-9 7-20 10-22 10-14 11-25 11-21 11-24 12-28 13-21 15-12 15-28 16-26 17-19 17-22 19-22 20-21 21-22 23-27 24-25 26-29 30-31 30-1042 1031-1032 1043-1047 1035-1036 1046-1048 1033-1038 32-1075 32-1073 33-34 33-1071 34-1079 1060-1061 1062-1076 1065-1066 36-37 38-1104 1104-1105 1093-1094 1090-1095 1106-1108 35-1131 1121-1131 1136-1138 1126-1138 1120-1137 1124-1128 1150-1151 1153-1154 39-1181 39-1182 1210-1211 1240-1242 1330-1331 1390-1392 1420-1423 1750-1755 1840-1841 1810-1812'.split(' ').reduce((o, p) => (o[p] = 1, o), {});
function derby(C, m) {
  if (m.t === 'N') return false; const a = C.club, b = m.opp, p = a < b ? `${a}-${b}` : `${b}-${a}`; if (DER[p]) return true; const x = K.club(C, a), y = K.club(C, b), w = q => /^(Los|New|Buenos|São|Le|La|San|Santa|Santo|Novi|Novo|Nova|Port|Puerto|Ciudad) /.test(q) ? q.split(' ').slice(0, 2).join(' ') : q.split(' ')[0], l = K.loc(C, a), k = K.loc(C, b);
  return !!l && !!k && l.k === k.k && w(x.n) === w(y.n) && !/^(Royal|Racing|San|Porto|Cape)$/.test(w(x.n));
}

/* ---------- Entourage : quatre personnes, trois niveaux ; et des projets pour la vie ---------- */
const ENT = {
  ag: ['Agent', '+10 % de salaire par niveau, et une offre de plus en fin de saison', [40, 600, 8000]],
  tr: ['Coach de tir', 'Frappe +1 par niveau', [60, 900, 12000]],
  ph: ['Préparateur physique', 'Vitesse +1 par niveau', [60, 900, 12000]],
  me: ['Préparateur mental', 'Vision +1 par niveau', [60, 900, 12000]]
};
// clé : [nom, phrase, prix, effets, fait marquant]
const PRO = {
  mai: ['Des maillots pour les gamins du club', 'Cent maillots, et autant de sourires.', 25, { su: 6 }, 'Cent maillots offerts aux gamins'],
  par: ['Une maison pour tes parents', 'La première chose que tu t’étais promise.', 180, { rep: 1 }, 'Une maison pour tes parents'],
  ter: ['Un terrain dans ton quartier', 'Fini de jouer entre les voitures.', 450, { su: 8, rep: 1 }, 'Un terrain dans ton quartier'],
  eco: ['Une école de foot à ton nom', 'Deux cents enfants y apprennent le trait.', 3500, { su: 8, rep: 2 }, 'Une école de foot à ton nom'],
  soi: ['Une aile d’hôpital pour enfants', 'Tu y passes tous les mois, sans caméra.', 18000, { su: 12, rep: 3 }, 'Une aile d’hôpital pour enfants'],
  tri: ['La nouvelle tribune de ton premier club', 'Ton nom est peint sur le mur.', 45000, { su: 10, rep: 4 }, 'Une tribune à ton nom'],
  mon: ['Un terrain dans cent villages du monde', 'Partout, des enfants tracent leurs premiers buts.', 120000, { su: 15, rep: 5 }, 'Cent terrains à travers le monde']
};
// Qualités du match : les tiennes, l'entourage et l'effet du dernier choix.
function qual(C) { const V = vie(C), b = V.bo || {}, o = Object.assign({}, C.at); o.tir += V.en.tr + (b.tir || 0); o.vit += V.en.ph + (b.vit || 0); o.vis = Math.min(11.5, o.vis + V.en.me + (b.vis || 0)); o.eff += b.eff || 0; for (const k in o) o[k] = Math.max(0, o[k]); return o; }
const perks = C => { const V = vie(C), p = T.perks(qual(C)); p.vit += V.ve >= 65 ? .03 : V.ve <= 30 ? -.02 : 0; return p; };
function engage(C, k) { const V = vie(C), n = V.en[k], p = n < 3 ? ENT[k][2][n] : 1e9; if (V.or < p) return false; V.or -= p; V.en[k]++; return true; }
function projet(C, k) { const V = vie(C), P = PRO[k]; if (V.pr.includes(k) || V.or < P[2]) return null; V.or -= P[2]; V.pr.push(k); (C.jal = C.jal || []).push({ t: P[4], s: C.season, a: K.age(C) }); return effet(C, P[3]); }

/* ---------- Effets : { co, ve, su, rep, or (en salaires), bo: { tir: 1 } } → étiquettes à afficher ---------- */
function effet(C, e) {
  const V = vie(C), o = [], sg = v => (v > 0 ? '+' : '−') + String(Math.abs(v)).replace('.', ','); if (!e) return o;
  for (const [k, n] of REL) if (e[k]) { V[k] = clamp(V[k] + e[k], 0, 100); o.push([`${n} ${sg(e[k])}`, e[k] > 0]); }
  if (e.rep) { K.renom(C, e.rep, 10); o.push([`Réputation ${sg(e.rep)}`, e.rep > 0]); }
  if (e.or) { const a = V.sal * e.or, v = a < 0 ? -Math.min(V.or, -a) : a; V.or += v; if (Math.abs(v) > .05) o.push([(v > 0 ? '+' : '') + eur(v), v > 0]); }
  if (e.bo) { V.bo = Object.assign({}, V.bo); for (const k in e.bo) { V.bo[k] = (V.bo[k] || 0) + e.bo[k]; o.push([`${ATN[k]} ${sg(e.bo[k])} au prochain match`, e.bo[k] > 0]); } }
  if (e.sal) { V.sal = Math.round(V.sal * e.sal * 10) / 10; V.li = C.season; o.push([`Salaire : ${eur(V.sal)}`, true]); } // il a prolongé : aucune offre cet été
  if (e.ps) { V.ps = e.ps; o.push([e.ps === 'champ' ? 'Promesse : être champion' : 'Promesse : finir meilleur buteur', true]); }
  if (e.pa) { V.pa = e.pa; o.push([e.pa === 'win' ? 'Promesse : gagner' : 'Promesse : marquer', true]); }
  return o;
}

/* ---------- Moments : [clé, condition, texte, choix]. Choix = [bouton, suite, effets] ou [bouton, suite, effets, chance, suite ratée, effets ratés] ----------
   x : g buts du dernier match, w gagné, l perdu, sg matchs de suite avec un but, z sans, d derby, u duel, m prochain match, mt temps, dn écart de niveau, age, cap. {r} rival, {o} adversaire, {c} un autre club. */
const MOM = [
  ['prem', x => x.tot === 0, 'Premier jour. Dans le vestiaire, les anciens te demandent un discours.', [['Chanter une chanson', 'Tout le monde rit. Tu es adopté.', { ve: 8 }], ['« Je suis là pour marquer »', 'Le coach sourit, les anciens lèvent un sourcil.', { co: 6, ve: -3 }], ['Rester discret', 'Tu poses ton sac et tu travailles.', { co: 3 }]]],
  // Ceux-ci suivent la saison : un choix engage, et on te le rappelle.
  ['obj', x => x.day === 0 && x.sais > 1, 'Nouvelle saison. Un journaliste te demande ton objectif.', [['Être champion', 'La phrase fait la une. On te la rappellera en fin de saison.', { su: 5, ps: 'champ' }], ['Finir meilleur buteur', '{r} a lu l’article. Il sourit.', { su: 3, ps: 'but' }], ['Aider l’équipe', 'Le vestiaire apprécie.', { ve: 5 }]]],
  ['tit', x => x.fj && x.pos < 3, 'Le titre se joue dans les derniers matchs. Le groupe attend un mot de toi.', [['Promettre la victoire', 'La salle se lève. Il faut gagner maintenant.', { ve: 5, pa: 'win' }], ['« Un match après l’autre »', 'Le coach n’aurait pas dit mieux.', { co: 5 }]]],
  ['rel', x => x.fj && x.pos > 8, 'Le club est tout en bas du classement. Les supporters demandent des explications.', [['Assumer devant eux', 'Ils repartent calmés. Ils comptent sur toi.', { su: 6, pa: 'but' }], ['Laisser parler le coach', 'Il prend tout sur lui. Il s’en souviendra.', { co: -3, su: -2 }]]],
  ['prol', x => x.mc > 8 && x.day > 3 && x.rep > 30 && x.libre, 'Le club veut te garder : un contrat mieux payé, mais pas de départ cet été.', [['Signer', 'Ton salaire monte d’un tiers. La tribune chante ton nom.', { sal: 1.33, su: 6 }], ['Attendre l’été', 'Le coach comprend. La tribune, moins.', { su: -5 }]]],
  ['exc', x => x.ex, 'Tu retrouves {o}, ton ancien club. Et si tu marques ?', [['Fêter ton but', 'Sifflets d’un côté, ovation de l’autre.', { su: 6 }], ['Ne rien fêter', 'Les deux tribunes t’applaudissent.', { rep: 1.5 }]]],
  ['conc', x => x.day > 0 && x.day < 5 && x.sais > 1, 'Le club a recruté un autre attaquant. La presse annonce un duel.', [['L’aider à s’installer', 'Vous jouez déjà les yeux fermés.', { ve: 6 }], ['« Que le meilleur joue »', 'Le coach attend de voir. À toi de marquer.', { co: 2, pa: 'but' }]]],
  ['duo', x => x.g > 1, 'Un micro se tend : « {g} buts, c’est toi le patron ? »', [['« C’est toute l’équipe »', 'Le vestiaire a lu l’interview. Il apprécie.', { ve: 6 }], ['« Regardez le score »', 'La phrase fait le tour de la ville.', { su: 7, ve: -4 }]]],
  ['def', x => x.l, 'Après la défaite, des supporters t’attendent à la sortie du stade.', [['Aller leur parler', 'Vingt minutes sous la pluie. Ils n’oublieront pas.', { su: 7 }], ['Monter dans le bus', 'Le groupe rentre soudé, la tribune gronde.', { su: -5, ve: 3 }]]],
  ['soir', x => x.age > 17, 'Veille de match. Des coéquipiers sortent en ville.', [['Y aller un moment', 'Belle soirée, réveil difficile.', { ve: 7, bo: { vit: -1 } }], ['Rentrer', 'Le coach l’a su. Il hoche la tête.', { co: 4, ve: -2 }], ['Proposer un repas au club', 'Tout le monde est venu, même le coach.', { ve: 4, co: 2 }]]],
  ['enf', x => x.tot > 3, 'Un enfant à l’hôpital rêve de te rencontrer.', [['Y passer l’après-midi', 'Tu ressors avec un dessin de toi, plutôt réussi.', { su: 8 }], ['Envoyer ton maillot signé', 'Il dort avec.', { su: 4 }]]],
  ['cf', x => x.tot > 2, 'Le tireur de coups francs te laisse choisir : qui frappe au prochain match ?', [['Toi', 'Tu répètes ton geste toute la semaine.', { bo: { eff: 1 }, ve: -2 }], ['Lui, il le mérite', 'Il te doit un café. Ou dix.', { ve: 6 }]]],
  ['jeu', x => x.age > 19, 'Un jeune du centre tremble avant ses débuts.', [['Le prendre à part', 'Il entre, il réussit tout.', { ve: 6 }], ['Lui dire de courir pour toi', 'Il court. Beaucoup.', { ve: -2, bo: { vit: 1 } }]]],
  ['pub', x => x.rep > 22, 'Une marque de céréales veut ton visage sur ses boîtes.', [['Accepter', 'Tes coéquipiers t’offrent un bol géant.', { or: 7, ve: -2 }], ['Tout donner à une association', 'Le chèque est grand, le sourire aussi.', { su: 6, rep: 1 }], ['Refuser', 'Le coach préfère te voir sur le terrain.', { co: 4 }]]],
  ['riv', x => x.u, '{r} déclare : « On va voir qui est le meilleur de nous deux. »', [['Répondre sur le terrain', 'Tu découpes l’article et tu l’accroches dans ton casier.', { bo: { tir: 1 } }], ['Promettre un but', 'Toute la ville t’attend maintenant.', { su: 3, pa: 'but' }], ['Lui souhaiter bonne chance', 'La classe. Même ses supporters le disent.', { rep: 1 }]]],
  ['derb', x => x.d, 'Semaine de derby. Au café, on ne te laisse pas payer : « On compte sur toi. »', [['Promettre la victoire', 'La salle se lève. Il faut gagner maintenant.', { su: 4, pa: 'win' }], ['« On va se battre »', 'Une tape sur l’épaule, et au travail.', { su: 3, ve: 3 }]]],
  ['cui', x => x.tot > 5, 'Ta cuisse tire un peu ce matin.', [['Le dire au médecin', 'Repos, glace, et le coach te remercie.', { co: 5, bo: { vit: -1 } }], ['Serrer les dents', 'Le lendemain, plus rien.', { co: 1, su: 2 }, .6, 'Ça tire encore le jour du match.', { bo: { vit: -2 } }]]],
  ['cap1', x => x.cap, 'Deux coéquipiers se disputent. Tu es le capitaine.', [['Les réconcilier', 'Ils finissent par rire ensemble.', { ve: 8 }, .7, 'Ils t’en veulent tous les deux.', { ve: -3 }], ['Laisser faire le coach', 'Il règle ça en trois phrases.', { co: 3, ve: -2 }]]],
  ['cap2', x => x.cap, 'Le vestiaire veut une meilleure prime de victoire. Tu es le capitaine.', [['Porter la demande', 'C’est accepté. Le coach soupire.', { ve: 8, co: -4 }], ['Demander d’attendre', 'La direction te remercie, le groupe un peu moins.', { co: 4, ve: -3 }]]],
  ['tac', x => x.tot > 3, 'Le coach te demande de défendre davantage.', [['Accepter', 'Tu cours pour deux.', { co: 7, bo: { tir: -1 } }], ['« Je suis plus utile devant »', 'Il hausse les épaules. À toi de le prouver.', { co: -4, bo: { tir: 1 } }]]],
  ['ser', x => x.sg > 2, '{sg} matchs de suite avec un but. On te compare déjà aux grands.', [['Savourer', 'Tu signes des autographes pendant une heure.', { su: 5 }], ['Garder la tête froide', 'Rien n’est gagné. Le coach aime ça.', { co: 4, bo: { vis: 1 } }]]],
  ['sec', x => x.z > 2, '{z} matchs sans marquer. Le doute s’installe.', [['Cent tirs après l’entraînement', 'Le centième finit en lucarne.', { bo: { tir: 1 } }], ['En parler à un ancien', '« Ça m’est arrivé dix fois. Ça revient. »', { ve: 4, bo: { vis: 1 } }], ['Couper deux jours', 'La mer, le silence, et l’envie qui revient.', { co: -2, bo: { vit: 1 } }]]],
  ['mail', x => x.tot > 2, 'Au bord du terrain, une petite fille tient une pancarte : « Ton maillot, s’il te plaît ! »', [['Le lui donner', 'La photo fait la une du journal local.', { su: 6 }], ['Un clin d’œil', 'Elle dira à tout le monde que tu l’as vue.', { su: 2, co: 1 }]]],
  ['lan', x => x.loin && x.mc < 8, 'Tu ne parles pas encore bien la langue du vestiaire.', [['Prendre des cours', 'Première blague réussie au bout d’un mois.', { ve: 7, co: 2 }], ['Parler avec les mains', 'Tout le monde t’imite, gentiment.', { ve: 2, su: 3 }]]],
  ['ami', x => x.or > 6, 'Un ami d’enfance veut ouvrir un restaurant. Il lui manque de l’argent.', [['L’aider', 'Le restaurant ne désemplit pas. Il te rembourse, et plus.', { or: 5, su: 2 }, .6, 'Le restaurant ferme au bout de deux mois.', { or: -4 }], ['Refuser gentiment', 'Il comprend. Vous dînez ailleurs.', { bo: { vis: 1 } }]]],
  ['sel', x => x.sel, 'Le sélectionneur était en tribune au dernier match.', [['Te montrer à tout prix', 'Tu veux chaque ballon.', { bo: { tir: 1 }, ve: -2 }], ['Jouer comme d’habitude', 'C’est justement ce qu’il est venu voir.', { ve: 2, bo: { vis: 1 } }]]],
  ['rum', x => x.day > 7 && x.rep > 34, 'Un journal t’annonce en contact avec {c}.', [['Démentir', '« Je suis bien ici. » La tribune respire.', { su: 6, co: 3 }], ['Laisser planer le doute', 'Ta cote monte. Les sifflets aussi.', { rep: 1.5, su: -6 }]]],
  ['cha', x => x.su > 62, 'La tribune a écrit une chanson à ton nom.', [['Aller la chanter avec eux', 'Tu chantes faux. Ils adorent.', { su: 6, co: -1 }], ['Les saluer de la main', 'Le refrain dure encore dix minutes.', { su: 3 }]]],
  ['plu', x => x.mt === 1, 'Il va pleuvoir au prochain match. Quels crampons ?', [['Longs', 'Tu tiens debout quand les autres glissent.', { bo: { vit: 1 } }], ['Courts', 'Tu sens mieux le ballon.', { bo: { eff: 1 } }]]],
  ['fin', x => x.m.fin, 'Veille de finale. Le vestiaire est silencieux.', [['Raconter une blague', 'Fou rire général. La peur est partie.', { ve: 9 }, .7, 'Personne ne rit. Longue soirée.', { ve: -2 }], ['Montrer un film des familles', 'Quelques larmes, beaucoup de force.', { ve: 5, bo: { vit: 1 } }], ['Te concentrer seul', 'Tu joues déjà le match dans ta tête.', { bo: { tir: 1 } }]]],
  ['gro', x => x.dn > 7, 'Personne ne vous voit gagner contre {o}.', [['Afficher l’article au vestiaire', 'Tout le monde l’a lu. Personne n’a rien dit.', { ve: 4, bo: { vit: 1 } }], ['« On n’a rien à perdre »', 'Ça détend tout le monde.', { su: 3, bo: { eff: 1 } }]]],
  ['pet', x => x.dn < -8, '{o} semble plus faible. Le groupe plaisante déjà.', [['Rappeler tout le monde à l’ordre', 'Le coach te remercie d’un regard.', { co: 5, ve: -1 }], ['Plaisanter aussi', 'Bonne ambiance. Un peu trop, dit le coach.', { ve: 5, co: -2 }]]],
  ['anc', x => x.age > 28, 'Un jeune attaquant te demande tes secrets.', [['Tout lui apprendre', 'Il t’appelle déjà « professeur ».', { ve: 6, rep: 1 }], ['Garder un secret ou deux', 'Tu retravailles ton effet en cachette.', { bo: { eff: 1 } }]]],
  ['liv', x => x.tot > 99, 'On te propose d’écrire un livre sur ta carrière.', [['Accepter', 'Premier chapitre : le terrain derrière chez toi.', { or: 6, su: 4 }], ['« Elle n’est pas finie »', 'Le coach fait encadrer la phrase.', { co: 5 }]]]
];
const cle = (C, m) => `${C.season}-${C.day}-${m.t}${C.nt && C.nt.g ? C.nt.j : ''}`;
function ctx(C, m) {
  const V = vie(C), R = C.res, q = R[R.length - 1], n = T.natOf(C.nat); let z = 0; for (let i = R.length - 1; i >= 0 && !R[i].g; i--) z++; const s = C.sc.find(c => c.r), v = m.t === 'N' ? 3 : m.fin ? 4 : m.home ? K.club(C, C.club).v : K.club(C, m.opp).v, nd = n ? K.need(C, K.age(C) <= 21 ? 'esp' : 'A') : 999;
  return { m, g: q ? q.g : 0, w: q && q.us > q.th, l: q && q.us < q.th, sg: C.sg || 0, z, d: derby(C, m), u: duel(C, m), rg: s ? s.g : 0, mt: K.meteo(C, v), dn: K.str(C, m.opp) - K.str(C, K.side(C, m)), age: K.age(C), cap: V.cap, tot: C.tot.m, rep: C.rep, su: V.su, or: V.or / Math.max(.1, V.sal), day: C.day, mc: V.mc, sais: C.season, pos: K.table(C).findIndex(z => z.id === C.club) + 1, fj: m.t === 'L' && m.j >= 6, libre: V.li !== C.season && K.age(C) > 17, ex: m.t !== 'N' && m.opp !== C.club && V.hi.some(h => h.c === m.opp), sel: C.rep >= nd - 7 && C.rep < nd, loin: !(T.STARTS[C.nat] || '').split(' ').includes(C.lk) };
}
/* Un moment n'arrive que quand il se passe quelque chose, et ne se répète pas : « ça pue », reproché par l'utilisateur quand ils revenaient en boucle.
   FORT = suit la carrière, passe devant les autres. REV[clé] = saisons à attendre avant de le revoir (99 : une seule fois ; par défaut 3). Les autres : un match sur quatre environ, jamais deux de suite. */
const FORT = { prem: 1, obj: 1, tit: 1, rel: 1, prol: 1, exc: 1, riv: 1, derb: 1, fin: 1, sec: 1 }, REV = { prem: 99, ami: 99, liv: 99, cha: 99, enf: 6, pub: 5, mail: 6, jeu: 5, lan: 4, anc: 5, obj: 2, tit: 2, rel: 1, prol: 3, exc: 2, riv: 2, derb: 2, fin: 2, sec: 2, conc: 5 };
const neuf = (C, V, k) => { const s = V.vs[k]; return s === undefined || C.season - s >= (REV[k] || 3); };
// Moment du prochain match : tiré une fois, gardé jusqu'au match. null = rien cette fois.
function moment(C, m) {
  const V = vie(C), k = cle(C, m); if (!V.vs) { V.vs = {}; for (const q of V.vu || []) V.vs[q] = C.season; delete V.vu; } if (V.mk !== k) {
    V.mk = k; V.mo = V.mr = null; const r = rng(C.seed + C.season * 877 + C.day * 131 + (m.t === 'N' ? 50 + (C.nt.j || 0) * 7 : 0)), x = ctx(C, m), L = MOM.filter(q => q[1](x) && neuf(C, V, q[0])), fort = L.filter(q => FORT[q[0]]);
    if (L.length && (fort.length ? r() < .8 || fort.some(q => q[0] === 'prem' || q[0] === 'obj') : C.tot.m - (V.md ?? -9) > 1 && r() < .34)) { const P = fort.length ? fort : L, q = P[Math.floor(r() * P.length)]; V.mo = q[0]; V.vs[q[0]] = C.season; V.md = C.tot.m; if (q[0] === 'rum') { const T1 = C.lgs[C.lk][C.lgs[C.lk].length - 1].filter(i => i !== C.club); V.rk = T1[Math.floor(r() * T1.length)]; } }
  }
  if (V.mr) return { r: V.mr }; if (!V.mo) return null; const q = MOM.find(z => z[0] === V.mo); if (!q) return null; const x = ctx(C, m), tx = t => t.replace('{r}', V.ri.n).replace('{o}', K.club(C, m.opp).n).replace('{g}', x.g).replace('{sg}', x.sg).replace('{z}', x.z).replace('{c}', K.club(C, V.rk || m.opp).n); return { t: tx(q[2]), c: q[3].map(c => c[0]) };
}
function choix(C, m, i) { const V = vie(C), q = MOM.find(z => z[0] === V.mo), c = q && q[3][i]; if (!c) return null; const ok = c.length < 4 || rng(C.seed + C.season * 53 + C.day * 17 + i * 5 + C.tot.m * 3)() < c[3]; V.mo = null; V.mr = { t: (ok ? c[1] : c[4]).replace('{r}', V.ri.n), e: effet(C, ok ? c[2] : c[5]) }; return V.mr; }

/* ---------- Autour du match ---------- */
// Les buts adverses d'un duel sont en partie ceux du rival.
function dresse(C, m, P) { if (!duel(C, m)) return P; const n = vie(C).ri.n; let k = 0; for (const e of P.ev) if (e.k === 'them' && k++ % 2 === 0) e.n = n; return P; }
function apres(C, m, x, win) {
  const V = vie(C), l = x.us < x.them || x.pen < 0, d = derby(C, m), u = duel(C, m), av = { co: V.co, ve: V.ve, su: V.su }, o = { d, u, l: [], rep: 0 }, up = (k, v) => { V[k] = clamp(50 + (V[k] - 50) * .985 + v, 0, 100); };
  up('co', (x.co === 1 ? 3 : x.co === 0 ? -1 : 0) + (x.note >= 8 ? 1 : x.note < 5 ? -1.5 : 0) + (win ? 1 : l ? -1 : 0)); up('ve', x.a * 2 + (x.o || 0) * .7 + (win ? 1 : l ? -1 : 0)); up('su', x.g * 1.4 + (win ? 1 : l ? -2 : 0) * (d ? 3 : 1));
  if (V.pa) { const ok = V.pa === 'win' ? win : x.g > 0; up('su', ok ? 8 : -8); if (ok) o.rep += .5; o.pa = [V.pa, ok]; V.pa = null; } if (d) o.rep += win ? .6 : l ? -.3 : 0; if (u) o.rep += win ? .5 : l ? -.2 : 0; if (V.cap && win) o.rep += .2;
  o.or = V.sal * (m.t === 'N' ? .5 : 1 + x.g * .25 + (win ? .25 : 0)) * (V.su >= 65 ? 1.2 : 1) * (1 + V.en.ag * .1); V.or += o.or; const J = t => { (C.jal = C.jal || []).push({ t, s: C.season, a: K.age(C) }); o.l.push(t); };
  if (m.t !== 'N') { V.mc++; if (!V.cap && V.mc >= 18 && V.co >= 72) { V.cap = 1; J(`Capitaine de ${K.club(C, C.club).n}`); } else if (V.cap && V.co < 35) { V.cap = 0; o.cp = 1; } }
  const s = C.sc.find(q => q.r), z = C.res[C.res.length - 1]; if (u && s && m.t === 'L') s.g += x.rg || 0; if (d) z.d = 1; if (u) z.u = 1; V.bo = null; V.mr = V.mo = null; if (x.g > V.rc.g) V.rc.g = x.g; V.rc.sg = Math.max(V.rc.sg, C.sg || 0); o.dif = REL.map(([k, n]) => [n, Math.round(V[k]) - Math.round(av[k])]).filter(q => q[1]); return o;
}

/* ---------- Fin de saison : duel, Trait d'or, historique, salaires proposés ---------- */
const PT = t => /^Champion /.test(t) ? /Division 3/.test(t) ? 2 : /Division 2/.test(t) ? 5 : 14 : /Europe 1/.test(t) ? 22 : /Europe 2/.test(t) ? 10 : /Europe 3/.test(t) ? 7 : /^Coupe du monde/.test(t) ? 26 : /^(Coupe nationale|Meilleur|Joueur)/.test(t) ? 5 : / · /.test(t) ? 16 : 9;
// Une grande victoire dans un grand club compte double : champion d'un des cinq grands championnats, Coupe d'Europe 1, Coupe du monde.
const sacre = (C, f) => (f.pos === 1 && T.LG[C.lk].lv === 2 && C.div === T.LG[C.lk].D.length - 1 ? 16 : 0) + (C.eu && C.eu.lv === 1 && C.eu.co === 'eu' && C.eu.ko.won ? 14 : 0) + (C.nt && C.nt.won && C.nt.k === 'wc' ? 12 : 0);
function traitdor(C, nom, f) {
  const r = rng(C.seed + C.season * 6173), poids = id => clamp((K.str(C, id) - 38) / 54, .12, 1) * (T.LG[(K.loc(C, id) || { k: 'fr' }).k].co === 'eu' ? 1 : .7), V = vie(C), L = [], tops = T.CLUBS.filter(c => c.id !== C.club && c.id !== V.ri.c).sort((a, b) => K.str(C, b.id) - K.str(C, a.id)).slice(0, 14);
  for (const c of tops) L.push({ n: T.squadOf(c)[2].n, c: c.id, p: 46 + r() * 50 + (K.str(C, c.id) - 82) * 1.3 }); const s = C.sc.find(q => q.r); if (s) L.push({ n: s.n, c: s.c, r: 1, p: (s.g * 3.4 + 14 + r() * 24) * poids(s.c) });
  const p = (C.st.g * 1.5 + C.st.a + Math.max(0, f.avg - 6) * 14 + f.tr.reduce((a, t) => a + PT(t), 0) + sacre(C, f)) * poids(C.club) * (C.div < T.LG[C.lk].D.length - 1 ? .5 : T.LG[C.lk].lv === 2 ? 1 : T.LG[C.lk].co === 'eu' ? .75 : .8); /* il se gagne dans les cinq grands championnats */ L.push({ n: nom, c: C.club, me: 1, p }); L.sort((a, b) => b.p - a.p); const i = L.findIndex(q => q.me), top = L.slice(0, 10).map(q => ({ n: q.n, c: q.c, p: Math.max(1, Math.round(q.p * 3)), me: q.me, r: q.r }));
  return { top, pos: i < 10 ? i + 1 : Math.round(clamp(11 + (L[9].p - p) * 2.2, 11, 400)), p: Math.round(p) };
}
const trait = (C, nom, f) => { vie(C); f.to = traitdor(C, nom, f); }; // avant les offres : être parmi les dix ouvre la porte des géants
function bilan(C, nom, f) {
  const V = vie(C), a = K.age(C), s = C.sc.find(q => q.r); if (s) { const b = K.butsL(C), d = b - s.g; f.du = { n: s.n, c: s.c, g: s.g, me: b }; if (d > 0) V.ri.w++; else if (d < 0) V.ri.l++; if (d > 0) K.renom(C, 1); }
  if (!f.to) trait(C, nom, f); const pal = t => { f.tr.push(t); C.pal.push({ s: C.season, t, c: C.club }); }; if (f.to.pos === 1) { pal('Trait d’or'); K.renom(C, 6, 20); } if (a <= 21 && f.to.p >= 26 && !C.pal.some(q => q.t === 'Meilleur espoir')) pal('Meilleur espoir');
  if (V.ps) { const ok = V.ps === 'champ' ? f.pos === 1 : f.tr.includes('Meilleur buteur'); f.ps = [V.ps, ok]; V.su = clamp(V.su + (ok ? 14 : -10), 0, 100); if (ok) K.renom(C, 3); V.ps = null; } if (V.li === C.season && !f.must) { f.li = 1; f.off.length = 0; }
  V.hi.push({ s: C.season, a, c: C.club, d: f.dv, p: f.pos, m: C.st.m, g: C.st.g, k: C.st.a, n: f.avg, t: f.tr.length }); V.rc.s = Math.max(V.rc.s, C.st.g); const r = rng(C.seed + C.season * 811); f.sa = {}; for (const id of f.off.concat(C.club)) { const v = salaire(C, id) * (id === C.club ? 1.05 : .75 + r() * .85); f.sa[id] = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); } f.sa[C.club] = Math.max(f.sa[C.club], V.sal);
}
// Début de saison : le rival te suit, le brassard et l'ancienneté repartent de zéro dans un nouveau club.
function debut(C, sal) { if (!C.vi) return; const V = C.vi; if (V.cl !== C.club) { V.cl = C.club; V.mc = 0; V.cap = 0; V.co = V.ve = 50; V.su = 45 + Math.min(20, C.rep / 5); V.sal = salaire(C, C.club); } if (sal) V.sal = sal; V.bo = V.pa = V.mo = V.mr = null; V.mk = ''; rival(C); }
// Ce qu'on retiendra de toi, à la retraite.
const GRA = [[0, 'Un honnête joueur'], [260, 'Un bon joueur'], [480, 'Un grand joueur'], [760, 'Une star'], [1150, 'Une légende'], [1700, 'Un génie du trait']];
const note = C => C.tot.g + C.tot.a * .5 + C.pal.reduce((s, p) => s + (p.t === 'Trait d’or' ? 70 : PT(p.t) * 2), 0) + (C.caps || 0) * 1.5, grade = C => GRA.filter(g => note(C) >= g[0]).pop()[1];

T.Vie = { trait, REL, ENT, PRO, MOM, vie, eur, salaire, rival, duel, derby, qual, perks, engage, projet, effet, moment, choix, dresse, apres, bilan, debut, grade, note };
})(typeof window !== 'undefined' ? window : globalThis);
