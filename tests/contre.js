// Contre adverse : part de buts encaissés, selon ce que fait le doigt. node contre.js [nombre]
const J=__dirname+"/../jeu",n=+process.argv[2]||60;require(J+'/js/sim.js');require(J+'/js/levels.js');const T=TG;
const r=T.rng(9),gs=()=>{let s=0;for(let i=0;i<6;i++)s+=r();return (s-3)/.7};
for(const h of [.1,.35,.6,.9]){const O={};let t0=Date.now(),L=[];for(let i=0;i<n;i++)L.push(T.contre(h,i*77+5,{gk:.5}));const ms=(Date.now()-t0)/n;let sol=L.filter(l=>l.sol).length,tt=0,dist=0,ns=0;
 for(const [nom,sx,sy,lat,vu] of [['rien',0],['bon doigt',.45,.35,.75,1],['doigt moyen',.8,.5,1.0,1],['au hasard',0,0,0,0]]){const c={};for(const l of L){const s=new T.Sim(l);let k=0,seen=0,last=-1,sh=0;while(['aim','fly','loose'].includes(s.phase)&&k++<1500){const slow=s.phase==='fly'&&s.path.shot;s.step(1/60);
   if(s.phase==='fly'&&s.path.shot&&s.ai.n!==last){last=s.ai.n;seen=0;sh++;if(nom==='rien'){tt+=s.t;dist+=Math.hypot(s.path.X[0],s.path.Z[0]);ns++}
     if(nom==='au hasard')s.plonge((r()<.5?-1:1)*2.6,r()<.5?.5:1.9)}
   if(sx&&s.phase==='fly'&&s.path.shot){seen+=1/60/(.25+.05*h);if(seen>lat&&seen<9){seen=99;s.plonge(s.path.ex+gs()*sx,s.path.ey+gs()*sy)}}}
   const w=s.phase==='goal'?'but':s.held?'capté':s.S.saves?'repoussé':s.why;c[w]=(c[w]||0)+1}
  O[nom]=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+Math.round(100*v/n)).join(', ')}
 console.log('force',h,'valides',sol+'/'+n,ms.toFixed(0)+'ms','1er tir à',(tt/ns).toFixed(1)+'s','de',(dist/ns).toFixed(1)+'m');for(const k in O)console.log('   ',k.padEnd(12),O[k])}
