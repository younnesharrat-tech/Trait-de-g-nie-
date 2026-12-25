// Personne ne saute d'un endroit à l'autre (plus de 32 cm en une image), gardien compris : le bon résultat est 0. node sauts.js
const J=process.env.JEU||'../jeu';require(J+'/js/sim.js'); require(J+'/js/levels.js'); const T = globalThis.TG, K=Object.keys(T.SIT); let n=0,o=0,ex=[];
for(let i=0;i<130;i++){const s=new T.Sim(T.action(.4,31*i+7,{v:3,kind:K[i%K.length],hero:1})),r=T.rng(i);s.rec=1;let g=0,m=null;while(g++<900){const a=s.P.map(p=>[p.x,p.z]),ph=s.phase;s.step(1/60);n++;s.P.forEach((p,j)=>{const d=Math.hypot(p.x-a[j][0],p.z-a[j][1]);if(d>.32){o++;if(ex.length<14)ex.push([K[i%K.length],i,ph+'>'+s.phase,p.role,p.team,p.anim,'saut',d.toFixed(2)].join(' '))}});
 if(s.phase==='aim'&&!s.prep&&!s.porte&&g%50===0){const O=T.options(s),Z=O.filter(o=>o.path.shot===(r()<.4)),Q=Z.length?Z:O;if(!Q.length)break;s.strike(Q[Math.floor(r()*Q.length)].path)}if(s.phase==='goal'&&s.pt>2||s.phase==='fail'&&s.pt>2)break}}
console.log('images',n,'sauts',o);console.log(ex.join('\n'));
