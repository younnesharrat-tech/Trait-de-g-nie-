// Mesure la difficulté : part des tirs directs qui rentrent, selon le type de tir et la force adverse.
// node difficulte.js [nombre d'actions par palier] [secondes de visée : le gardien bouge pendant ce temps, 0 = immobile]
require('../jeu/js/sim.js');require('../jeu/js/levels.js');
const T=globalThis.TG,n=+process.argv[2]||14,LIVE=+(process.argv[3]??1.5),pc=(a,b)=>b?(100*a/b).toFixed(0).padStart(3)+'%':'  -';
for(const h of [.1,.35,.6,.9]){const R={};let sec=0;const add=(k,w)=>{const q=R[k]||(R[k]=[0,0]);q[1]++;if(w)q[0]++};const t0=Date.now();
 for(let i=0;i<n;i++){const L=T.action(h,4000+i*37,{v:0,kinds:1,pen:1,hero:1,pk:{tir:.96,eff:.8,effv:3,vis:1.15,vit:.97,enc:.94}});if(!L.sol&&L.kind!=='pen')sec++;const s=new T.Sim(L),live=c=>{for(let q=0;q<LIVE*60;q++){if(q>20)c.setAim(AX-c.b.x,-c.b.z);c.keeperLive(1/60)}};if(s.phase!=='aim'&&T.runOut(s)!=='aim')continue;let AX=0;const g=L.kind==='pen'?'penalty':'';
  for(const o of T.options(s)){if(o.k==='passe')continue;const c=s.clone();AX=o.path.ex;live(c);c.kick(o.path);const w=T.runOut(c)==='goal';const far=Math.abs(o.path.ex)>3?'coin':'reste';add(g||(o.k==='louche'?'lob':'tir '+far+(o.path.ey>1.5?' haut':' bas')),w);
   if(!g&&o.k==='tir'){const e=s.clone();live(e);e.kick(o.path);add('avec effet',T.runOut(e,.8*Math.sign(o.path.ex||1)*-1)==='goal')}}}
 console.log('force',h,Object.keys(R).sort().map(k=>k+' '+pc(...R[k])).join(' | '),'| secours',sec+'/'+n,((Date.now()-t0)/n).toFixed(0)+'ms/action')}
