// Où faut-il viser ? Part de buts selon l'endroit de la cage, la distance et la force adverse, avec un doigt imprécis (environ 9 px).
// node lucarnes.js [actions par palier] [forces] [style du gardien] [1 = tirs enroulés du dehors]
const J=process.env.JEU||'../jeu';require(J+'/js/sim.js');require(J+'/js/levels.js');
const T=globalThis.TG,n=+process.argv[2]||40,HS=(process.argv[3]||'.1,.35,.6,.9').split(',').map(Number),gs0=process.argv[4],pk={tir:.96,eff:.8,effv:3,vis:1.15,vit:.97,enc:.94};
const CB=process.argv[5]|0,ZN={'lucarne':[3.25,2.1],'ras du poteau':[3.3,.3],'poteau mi-hauteur':[3.25,1.2],'entre-deux haut':[2.2,2.1],'entre-deux bas':[2.2,.3],'milieu haut':[.6,2.2],'milieu bas':[.6,.4]};
for(const h of HS){const r=T.rng(7),gs=()=>(r()+r()+r()+r()-2)*1.73,R={},D3={'<12':[0,0],'12-17':[0,0],'17-24':[0,0]};
 for(let i=0;i<n;i++){const L=T.action(h,4000+i*37,{v:0,kinds:1,hero:1,pk,gk:{st:gs0|0,j:0}}),s0=new T.Sim(L);if(s0.phase!=='aim'&&T.runOut(s0)!=='aim')continue;
  const S=[];if(s0.b.z<25)S.push(s0);for(const o of T.options(s0)){if(o.k!=='passe'||S.length>1)continue;const c=s0.clone();c.kick(o.path);if(T.runOut(c)==='aim'&&c.b.z<25)S.push(c)}
  for(const s of S){const d=Math.hypot(s.b.x,s.b.z),dz=d<12?'<12':d<17?'12-17':'17-24';
   for(const z in ZN)for(let e=0;e<2;e++){const c=s.clone();for(let q=0;q<60;q++)c.keeperLive(1/60);const kx=c.P[c.k].x,sd=r()<.75?(kx>0?-1:1):(kx>0?1:-1),tx=sd*ZN[z][0],ty=ZN[z][1];let best=null,bm=-1;
    for(const cv of CB?[sd*.16]:[0,.06,-.06,.12,-.12]){const p=[];for(let j=1;j<10;j++){const u=j/10,k=cv*4*u*(1-u);p.push({x:c.b.x+(tx-c.b.x)*u+c.b.z*k,z:c.b.z*(1-u)+(tx-c.b.x)*k})}let m=2;for(const q of c.P)if(q.team===1&&q.role==='f')for(const w of p)m=Math.min(m,Math.hypot(w.x-q.x,w.z-q.z));m-=Math.abs(cv)*2;if(m>bm){bm=m;best=p}}
    if(bm<.5)continue;const er=.03*d;let g={x:tx+gs()*er,y:Math.max(.15,ty+gs()*er*.6)};if(T.viser)g=T.viser(g,c.L.va);const P=T.geste(c,{pts:best,goal:g,pw:r(),volley:c.canVolley()});if(!P)continue;c.kick(P);const w=T.runOut(c)==='goal';const q=R[z]=R[z]||[0,0];q[1]++;q[0]+=w;D3[dz][1]++;D3[dz][0]+=w}}}
 const p=o=>Object.entries(o).map(([k,v])=>k+' '+(v[1]?Math.round(100*v[0]/v[1]):'-')+'%').join(' | ');let a=0,b=0;for(const k in R){a+=R[k][0];b+=R[k][1]}console.log('force',h,'tout '+Math.round(100*a/b)+'% ('+b+')\n  ',p(R),'\n  ',p(D3))}
