// Que deviennent les tirs d'un vrai doigt ? Visée imprécise (environ 9 px sur téléphone), vitesse de trait variable, couloir choisi à l'œil.
// node doigt.js [actions par palier] [forces séparées par des virgules]
require('../jeu/js/sim.js');require('../jeu/js/levels.js');
const T=globalThis.TG,n=+process.argv[2]||60,HS=(process.argv[3]||'.1,.35,.6,.9').split(',').map(Number),pk={tir:.96,eff:.8,effv:3,vis:1.15,vit:.97,enc:.94};
for(const h of HS){const r=T.rng(7),gs=()=>(r()+r()+r()+r()-2)*1.73,Z={près:{},moyen:{},loin:{}},V={calme:[0,0],normal:[0,0],vif:[0,0]};
 for(let i=0;i<n;i++){const L=T.action(h,4000+i*37,{v:0,kinds:1,hero:1,pk}),s0=new T.Sim(L);if(s0.phase!=='aim'&&T.runOut(s0)!=='aim')continue;
  // position de tir : les ballons lointains sont portés par une passe
  const S=[];if(s0.b.z<27)S.push(s0);for(const o of T.options(s0)){if(o.k!=='passe'||S.length>2)continue;const c=s0.clone();c.kick(o.path);if(T.runOut(c)==='aim'&&c.b.z<27)S.push(c)}
  for(const s of S){const D=Math.hypot(s.b.x,s.b.z),z=D<14?'près':D<20?'moyen':'loin';
   for(let e=0;e<8;e++){const c=s.clone();for(let q=0;q<50+r()*80;q++)c.keeperLive(1/60);const kx=c.P[c.k].x,sd=r()<.75?(kx>0?-1:1):(kx>0?1:-1);let best=null,bm=-1;
    const tx=sd*3,ty=r()<.6?.6:1.9;for(const cv of [0,.06,-.06,.12,-.12]){const pts=[];for(let j=1;j<10;j++){const u=j/10,k=cv*4*u*(1-u);pts.push({x:c.b.x+(tx-c.b.x)*u+c.b.z*k,z:c.b.z*(1-u)+(tx-c.b.x)*k})}let m=2;for(const p of c.P)if(p.team===1&&p.role==='f')for(const q of pts)m=Math.min(m,Math.hypot(q.x-p.x,q.z-p.z));m-=Math.abs(cv)*2;if(m>bm){bm=m;best=pts}}
    const er=.045*D;let g={x:tx+gs()*er,y:Math.max(.15,ty+gs()*er*.6)};if(T.viser)g=T.viser(g,c.L.va);const pw=r();const P=T.geste(c,{pts:best,goal:g,pw,volley:c.canVolley()});if(!P)continue;c.kick(P);
    const f=T.runOut(c),reb=c.S.rebound,w=f==='goal'?'BUT':reb||c.why==='arret'?'arrêté':f==='aim'?'contré':c.why||f;Z[z][w]=(Z[z][w]||0)+1;const v=V[pw<.33?'calme':pw<.66?'normal':'vif'];v[1]++;if(f==='goal')v[0]++}}}
 const p=o=>{const t=Object.values(o).reduce((a,b)=>a+b,0)||1;return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(100*v/t|0)).join(' ')+' ('+t+')'};
 console.log('force',h,Object.keys(Z).map(k=>'\n  '+k+' : '+p(Z[k])).join(''),'\n  doigt',Object.keys(V).map(k=>k+' '+(100*V[k][0]/V[k][1]|0)+'%').join(' '))}
