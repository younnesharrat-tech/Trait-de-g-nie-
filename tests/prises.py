# Les prises de balle filmées de près : une ligne par contrôle, du ballon qui arrive jusqu'à la sortie. prises.png
# python3 prises.py [0 1 2 3 4 5 6] (0 dans sa course, 1 il s'ouvre, 2 dos au but, 3 il se retourne, 4 il laisse filer, 5 dans les pieds, 6 en l'air, 7 conduite, 8 passe en une touche, 9 reprise, 10 remise d'un joueur serré)
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([want,off,N])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');const film=(s,foc)=>{A.render&&0;const c=A.cam,p=s.P[foc],a=.9;c.near=.1;c.position.set(p.x+Math.sin(a)*4.6,2.3,p.z+Math.cos(a)*4.6);c.lookAt(p.x,.75,p.z);c.fov=40;c.updateProjectionMatrix();c.updateMatrixWorld();A.squad.update(s.P,1e-4,s.b,c);A.render();return cv.toDataURL('image/jpeg',.85)};
 const f=()=>A.tick(1/60);let skip=off;
 for(let i=0;i<90;i++)for(const kind of ['place','bas','loin','tir','contre','dosdef']){const L=TG.action(.4,i*17+3,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)}),s0=new TG.Sim(L);for(let k=0;k<40&&s0.phase==='aim';k++)s0.step(1/60);if(s0.phase!=='aim')continue;
  const jeu=(pts,pw,dri)=>{go(L);for(let k=0;k<40;k++)G.sim.step(1/60);G.sim.drain();G.intro=null;G.playT=3;const P=TG.geste(G.sim,{pts,pw,dri});if(!P)return null;return P};
  if(want===7){const b=s0.b,x=b.x+(i%2?3.5:-3.5),z=b.z-6,pts=[];for(let k=1;k<9;k++){const u=k/8;pts.push({x:b.x+(x-b.x)*u+Math.sin(u*6.28)*1.2,z:b.z+(z-b.z)*u})}const P=TG.geste(s0,{pts,pw:.4,dri:1});if(!P||!s0.conduit(P))continue;if(skip-->0)continue;const Q=jeu(pts,.4,1),s=G.sim;s.strike(Q);G.acted=true;const R=[];for(let k=0;k<N;k++){for(let j=0;j<8;j++)f();R.push(film(s,s.c))}return[R,kind+' '+s.phase+' '+(s.why||'')]}
  if(want>7){for(const o of TG.options(s0)){if(o.path.shot)continue;const c=s0.clone();c.strike(o.path);let g=0;while(c.phase==='aim'&&g++<200)c.step(1/60);if(c.phase!=='fly'||c.path.dur<.5)continue;for(let k=0;k<12;k++)c.step(1/60);let Z=null;
    if(want===10){if(!c.pr||c.pr.k!==7)continue}else{const F=c.futur();if(!F)continue;for(const q of TG.options(F)){if(!!q.path.shot!==(want===9)||q.path.shot&&Math.hypot(F.b.x,F.b.z)>20)continue;if(c.touche1(q.path)){Z=q.path;break}}if(!Z)continue}
    const e=c.clone();e.drain();if(Z)e.prepare(Z);g=0;let ok=0;while(e.phase==='fly'&&!ok&&g++<300){e.step(1/60);for(const v of e.drain())if(v.e==='cash')ok=1}if(!ok)continue;if(skip-->0)continue;
    go(L);G.sim=c;c.drain();G.intro=null;G.playT=3;G.acted=true;if(Z)c.prepare(Z);g=0;const A0=c.arrivee().t;while(c.phase==='fly'&&A0-c.ft>.36&&g++<300)f();const r=c.recv,R=[];for(let k=0;k<N;k++){R.push(film(c,r));for(let j=0;j<4;j++)f()}return[R,kind+' '+c.phase+' '+(c.S.cash|0)]}continue}
  for(const q of s0.P){if(q.team||q.g||q.i===s0.c||q.bg)continue;for(const [ox,oz] of [[0,0],[1.1,0],[-1.1,0],[0,-1.4]]){const pts=[];for(let k=1;k<9;k++)pts.push({x:s0.b.x+(q.x+ox-s0.b.x)*k/8,z:s0.b.z+(q.z+oz-s0.b.z)*k/8});const pw=want===4?.8:.4,c=s0.clone(),P=TG.geste(c,{pts,pw});if(!P)continue;c.strike(P);let g=0;while(c.phase==='aim'&&c.prep&&g++<200)c.step(1/60);while(c.phase==='fly'&&g++<500)c.step(1/60);if(c.phase!=='aim'||!c.tm||c.tm.k!==want)continue;if(skip-->0)continue;
   const Q=jeu(pts,pw),s=G.sim;s.strike(Q);G.pend={P:Q};G.acted=true;g=0;while(!(s.phase==='fly'&&s.path.dur-s.ft<.3)&&g++<400)f();const r=s.recv,R=[];for(let k=0;k<N;k++){R.push(film(s,r));for(let j=0;j<5;j++)f()}return[R,kind+' '+s.phase]}}}
 return null}"""
async def un(p,L):
    b,pg,logs=await boot(p,520,420,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); R=[(k,await pg.evaluate(JS,[k[0],k[1],12])) for k in L]; await b.close(); return R,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    K=[int(x) for x in sys.argv[1:]] or [0,1,2,3,4,5,6,7]; L=[(k,o) for k in K for o in ((0,4) if len(K)<5 else (2,))]
    async with async_playwright() as p: res=await asyncio.gather(*[un(p,L[i::4]) for i in range(4) if L[i::4]])
    D={}; [D.update(dict(r)) for r,e in res]; [print(e) for r,e in res if e]; w,h=230,186; o=Image.new('RGB',(12*(w+2),len(L)*(h+2))); d=ImageDraw.Draw(o); N='course ouvre dos retourne filer pieds air conduite cash reprise remise'.split()
    for j,k in enumerate(L):
        if not D[k]: print(k,'introuvable'); continue
        for i,u in enumerate(D[k][0]): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((w,h)),(i*(w+2),j*(h+2)))
        d.text((6,j*(h+2)+5),N[k[0]]+' '+D[k][1],fill='#ff0'); print(N[k[0]],D[k][1])
    o.save('prises.png')
asyncio.run(main())
