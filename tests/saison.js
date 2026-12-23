require('../jeu/js/sim.js');require('../jeu/js/levels.js');require('../jeu/js/club.js');const T=TG,K=T.Car;
let C=K.create(3);C.seed=12345;K.start(C);const r=T.rng(9);
for(let s=0;s<7;s++){let m;let w=0,n=0;while(m=K.next(C)){const p=K.plan(C,m);let us=p.ev.filter(e=>e.k==='us').length,th=p.ev.filter(e=>e.k==='them').length,g=0,a=0,miss=0;for(const h of p.h){if(r()<.72-h*.3){us++;r()<.65?g++:a++}else miss++}let pen=0;if(m.t==='C'&&us===th)pen=r()<.5?1:-1;const b=K.played(C,m,{us,them:th,g,a,style:2,miss,pen});n++;w+=b.win}
const t=K.table(C),f=K.finish(C,'Moi');console.log('S'+C.season,K.club(C,C.club).n,T.DIVS[f.div].n,'pos',f.pos,'V',w+'/'+n,'buts',C.st.g,'note',f.avg,'rep',C.rep.toFixed(0),'pts',C.pts,f.up?'MONTEE':f.dn?'DESCENTE':'',f.tr.join(' | '),'offres',f.off.map(i=>T.CLUBS[i].n+' '+K.str(C,i).toFixed(0)).join(', '));
if(t.reduce((q,x)=>q+x.p,0)!==90)console.log('ERR matchs');if(C.divs.some(d=>d.length!==10||new Set(d).size!==10))console.log('ERR divs',C.divs.map(d=>d.length));
K.sign(C,f.off.length&&K.str(C,f.off[0])>K.str(C,C.club)?f.off[0]:C.club)}
console.log(JSON.stringify(C).length,'octets');
