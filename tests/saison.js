require('../jeu/js/sim.js');require('../jeu/js/levels.js');require('../jeu/js/club.js');const T=TG,K=T.Car;
let C=K.create(13,null,'sn');if(C.divs.findIndex(d=>d.includes(13))!==1)console.log('ERR départ');C.seed=12345;K.start(C);const r=T.rng(9);
for(let s=0;s<7;s++){let m;let w=0,n=0;while(m=K.next(C)){const p=K.plan(C,m);let us=p.ev.filter(e=>e.k==='us').length,th=p.ev.filter(e=>e.k==='them').length,g=0,a=0,miss=0;for(const h of p.h){if(r()<.52-h*.3){us++;r()<.65?g++:a++}else miss++}let pen=0;if(m.t!=='L'&&us===th)pen=r()<.5?1:-1;const b=K.played(C,m,{us,them:th,g,a,style:2,miss,pen});n++;w+=b.win;if(m.t==='N')console.log('   sélection :',m.sub,T.NATS[m.opp-200].n,us+'-'+th,K.club(C,K.side(C,m)).n)}
const t=K.table(C),f=K.finish(C,'Moi');console.log('S'+C.season,K.club(C,C.club).n,T.DIVS[f.div].n,'pos',f.pos,'V',w+'/'+n,'buts',C.st.g,'note',f.avg,'rep',C.rep.toFixed(0),'pts',C.pts,f.up?'MONTEE':f.dn?'DESCENTE':'',f.tr.join(' | '),'offres',f.off.map(i=>T.CLUBS[i].n+' '+K.str(C,i).toFixed(0)).join(', '));
if(t.reduce((q,x)=>q+x.p,0)!==90)console.log('ERR matchs');if(C.divs.some(d=>d.length!==10||new Set(d).size!==10))console.log('ERR divs',C.divs.map(d=>d.length));
K.sign(C,f.off.length&&K.str(C,f.off[0])>K.str(C,C.club)?f.off[0]:C.club)}
console.log(JSON.stringify(C).length,'octets');

if(C.nt&&!C.nt.out)console.log('ERR tournoi');for(const n of T.NATS)if(!T.crest(n).includes('</svg>')||T.crest(n).includes('NaN')||new Set(T.squadOf(n).map(q=>q.n)).size!==12)console.log('ERR nation',n.n);
// ancienne partie, sans nationalité et avec un club créé : elle doit continuer
{const O=K.create(null,{n:'FC Test',s:'FCT',a:'#1f8a5b',b:'#f2c230',sh:'#fff',pt:4,cf:0,cs:'star'});delete O.nat;delete O.caps;delete O.nt;let m,k=0;while(m=K.next(O)){K.plan(O,m);K.played(O,m,{us:1,them:0,g:1,a:0,style:1,miss:1,pen:0});k++}const f=K.finish(O,'Moi');console.log('ancienne partie',k,'matchs, pos',f.pos,T.crest(O.own).length>500?'blason ok':'ERR')}
