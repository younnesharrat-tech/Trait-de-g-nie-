# Pendant la fête d'un but filmé : le buteur est-il caché par un coéquipier ? Part des images où son buste est masqué.
# python3 masque.py [largeur hauteur] [buts=10]
import asyncio
from shot import *
from suivi import GO
JS="""(N)=>{const A=TG.api,G=TG.G,D=1/60,R={};const v=new THREE.Vector3(),w=new THREE.Vector3();A.save.ral=0;let nb=0,cm=null;const sq=A.squad,U=Object.getPrototypeOf(sq).update;sq.update=function(F,dt,b,c){if(c)cm=c;U.call(this,F,dt,b,c)};
 for(let i=0;nb<N&&i<N*4;i++){const L=TG.action(.1,40+i*77,{v:3,kind:['place','vol','second','retrait','aile','bas'][i%6],hero:1,pk:TG.perks(A.save.car.at)});go(L);G.match.us=i;for(let j=0;j<90;j++)A.tick(D);const s=G.sim;let g=0;while(s.phase!=='aim'&&g++<260)A.tick(D);if(s.phase!=='aim')continue;
  const P=TG.geste(s,{pts:[],goal:{x:s.P[s.k].x>0?-3.2:3.2,y:.5},pw:.7,volley:s.canVolley()});if(!P)continue;s.strike(P);G.pend={P};G.acted=true;g=0;while(s.phase!=='goal'&&s.phase!=='fail'&&g++<400)A.tick(D);if(s.phase!=='goal')continue;nb++;
  for(let j=0;j<330&&G.sim===s&&s.phase==='goal';j++){A.tick(D);if(!s.cut2&&!s.shot)continue;const p=s.P[s.last],c=cm;if(!s.fe||s.shot===3||!s.shot)continue;const k='plan '+s.shot,r=R[k]=R[k]||{n:0,m:0,sec:0};r.n++;v.set(p.x,1.35,p.z).project(c);const dp=Math.hypot(p.x-c.position.x,p.z-c.position.z);let h=0;
   for(const q of s.P){if(q===p||A.squad.h[q.i].off)continue;const d=Math.hypot(q.x-c.position.x,q.z-c.position.z);if(d>dp-.25)continue;w.set(q.x,1.35,q.z).project(c);const l=.2/(d*Math.tan(c.fov*Math.PI/360)*c.aspect);if(Math.abs(w.x-v.x)<l*.95)h=1}r.m+=h}}
 sq.update=U;return [nb,Object.fromEntries(Object.entries(R).map(([k,r])=>[k,r.n+' images, buteur masqué '+(100*r.m/r.n).toFixed(1)+' %']))]}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; O=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a[0]),int(a[1])) if len(a)>1 else (390,780)
    async with async_playwright() as p:
        b,pg,l=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO);
        print(await pg.evaluate(JS,int(O.get('buts',10)))); print([x[:200] for x in l if 'rror' in x][:4]); await b.close()
if __name__=='__main__': asyncio.run(main())
