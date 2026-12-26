// Les lobs : passes levées par-dessus un défenseur (hauteur, durée, pesanteur apparente, réussite), puis lob d'un gardien avancé ou sorti contre tir au coin.
// node lobs.js [force=.3]. JEU=/autre/jeu compare deux versions.
const J=process.env.JEU||__dirname+'/../jeu';require(J+'/js/sim.js');require(J+'/js/levels.js');const T=TG;
// passes levées par-dessus un défenseur : hauteur, durée, pesanteur apparente, et ce qu'elles deviennent
const B={};let n=0,ok=0,cut=0,W={};const H=+(process.argv[2]||.4);
for(const k of ['place','bas','aile','contre','tir','dosdef','piege'])for(let i=0;i<14;i++){const L=T.action(H,50+i*31,{v:3,kind:k,hero:1}),s=new T.Sim(L);let g=0;while(s.phase!=='aim'&&g++<400)s.step(1/60);for(let j=0;j<30;j++)s.step(1/60);if(s.phase!=='aim')continue;const l=s.offLine();
 for(const p of s.P){if(p.team||p.g||p.i===s.c||p.z<l)continue;const x=p.x+p.vx*.4,z=p.z+p.vz*.4,P=T.geste(s,{pts:Array.from({length:8},(_,j)=>({x:s.b.x+(x-s.b.x)*(j+1)/8,z:s.b.z+(z-s.b.z)*(j+1)/8})),pw:.4});if(!P||P.shot||!P.high)continue;
  const q=Math.round(P.len/6)*6,o=B[q]||(B[q]={n:0,h:0,t:0,g:0});o.n++;o.h+=P.ym;o.t+=P.dur;o.g+=8*P.ym/P.dur/P.dur;const c=s.clone();c.strike(P);const f=T.runOut(c);n++;if(f==='aim'&&c.c===p.i)ok++;else W[f==='fail'?c.why:f]=(W[f==='fail'?c.why:f]||0)+1}}
for(const q in B){const o=B[q];console.log(q+' m',o.n,'hauteur',(o.h/o.n).toFixed(1),'durée',(o.t/o.n).toFixed(2),'pesanteur apparente',(o.g/o.n).toFixed(1))}
console.log('réussies',ok,'/',n,JSON.stringify(W));
{const R={},r=T.rng(4),g=()=>(r()+r()+r()-1.5);
// gardien avancé (action « avance ») et gardien sorti sur un joueur dirigé (duel) : tir au coin ou lob, doigt imprécis
for(const k of ['avance','duel'])for(let i=0;i<30;i++){const L=T.action(H,9+i*17,{v:3,kind:k,hero:1}),s=new T.Sim(L);let q=0;while(s.phase!=='aim'&&q++<400)s.step(1/60);for(let j=0;j<40;j++)s.step(1/60);if(s.phase!=='aim')continue;
 if(k==='duel'){for(let j=0;j<240&&s.phase==='aim'&&!(s.b.z<16&&s.P[s.k].z>3.4);j++){s.guider(Math.atan2(-s.b.x,-s.b.z),.8,0);s.step(1/60)}if(s.phase!=='aim'||s.P[s.k].z<3.4)continue;s.lacher();for(let j=0;j<6;j++)s.step(1/60)}if(s.phase!=='aim')continue;
 const K=s.P[s.k],b=s.b,D=Math.hypot(b.x-K.x,b.z-K.z);for(const [m,lob,y] of [['coin',0,.6],['lob bas',1,.8],['lob mi-hauteur',1,1.4],['lob haut',1,2]]){const u=Math.min(1,(b.z-K.z)/b.z),gx=lob?Math.max(-3.2,Math.min(3.2,b.x+(K.x-b.x)/u)):(K.x>0?-3:3);const P=T.geste(s,{pts:lob?[{x:K.x+g()*.4,z:K.z}]:[],goal:T.viser({x:gx+g()*.8,y:y+g()*.4}),pw:.35});if(!P)continue;const c=s.clone();c.strike(P);const f=T.runOut(c),o=R[k+' '+m]||(R[k+' '+m]={n:0,b:0,h:0,t:0,kz:0,d:0,W:{}});o.n++;o.h+=P.ym;o.t+=P.dur;o.kz+=K.z;o.d+=D;if(f==='goal')o.b++;else{const w=c.why||f;o.W[w]=(o.W[w]||0)+1}}}
for(const q in R){const o=R[q];console.log(q.padEnd(20),'buts',Math.round(100*o.b/o.n)+' % de',o.n,'hauteur',(o.h/o.n).toFixed(1),'durée',(o.t/o.n).toFixed(2),'gardien à',(o.kz/o.n).toFixed(1),'de sa ligne,',(o.d/o.n).toFixed(1),'du ballon',JSON.stringify(o.W))}
}
