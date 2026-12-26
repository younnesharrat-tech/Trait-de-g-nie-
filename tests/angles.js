// Part de tirs qui rentrent selon la situation, avec un doigt imprécis (même imitation que doigt.js) ; « côté » = tir presque parallèle à la ligne.
// node angles.js [actions par situation] [force] [situations…]
require('../jeu/js/sim.js');require('../jeu/js/levels.js');
const T=globalThis.TG,n=+process.argv[2]||14,h=+process.argv[3]||.4,K=process.argv.length>4?process.argv.slice(4):Object.keys(T.SIT),pk={tir:.96,eff:.8,effv:3,vis:1.15,vit:.97,enc:.94};
for(const kind of K){const r=T.rng(7),gs=()=>(r()+r()+r()+r()-2)*1.73,Z={'<14':[0,0],'14-20':[0,0],'>20':[0,0],'côté':[0,0],volée:[0,0]};
 for(let i=0;i<n;i++){const s0=new T.Sim(T.action(h,4000+i*37,{v:0,kind,hero:1,pk}));if(s0.phase!=='aim'&&T.runOut(s0)!=='aim')continue;
  const S=[];if(s0.b.z<27&&!(kind==='corner'))S.push(s0);for(const o of T.options(s0)){if(o.k!=='passe'||S.length>2)continue;const c=s0.clone();c.kick(o.path);if(T.runOut(c)==='aim'&&c.b.z<27)S.push(c)}
  for(const s of S){const D=Math.hypot(s.b.x,s.b.z);
   for(let e=0;e<6;e++){const c=s.clone();for(let q=0;q<50+r()*80;q++)c.keeperLive(1/60);const kx=c.P[c.k].x,sd=r()<.75?(kx>0?-1:1):(kx>0?1:-1);let best=null,bm=-1;
    const tx=sd*3,ty=r()<.6?.6:1.9;for(const cv of [0,.06,-.06,.12,-.12]){const pts=[];for(let j=1;j<10;j++){const u=j/10,k=cv*4*u*(1-u);pts.push({x:c.b.x+(tx-c.b.x)*u+c.b.z*k,z:c.b.z*(1-u)+(tx-c.b.x)*k})}let m=2;for(const p of c.P)if(p.team===1&&p.role==='f')for(const q of pts)m=Math.min(m,Math.hypot(q.x-p.x,q.z-p.z));m-=Math.abs(cv)*2;if(m>bm){bm=m;best=pts}}
    const er=.045*D;let g={x:tx+gs()*er,y:Math.max(.15,ty+gs()*er*.6)};if(T.viser)g=T.viser(g,c.L.va);const vo=c.canVolley(),P=T.geste(c,{pts:best,goal:g,pw:r(),volley:vo});if(!P)continue;const la=Math.abs(P.X[0]-P.ex)>P.Z[0]*1.3;c.kick(P);
    const w=T.runOut(c)==='goal'?1:0,z=la?'côté':vo?'volée':D<14?'<14':D<20?'14-20':'>20';Z[z][0]+=w;Z[z][1]++}}}
 console.log(kind.padEnd(8),Object.entries(Z).filter(e=>e[1][1]).map(([k,v])=>`${k} ${(100*v[0]/v[1]).toFixed(0)}% (${v[1]})`).join('  '))}
