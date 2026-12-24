# Suivi de la caméra : joue des actions de match à 60 images par seconde et mesure, sans rendu, ce que voit le joueur.
# python3 suivi.py [largeur hauteur] [vue 0-2] [situations : place aile contre corner centre…]. Ballon hors de l'image, receveur hors de l'image, gardien hors de l'image pendant un but, secousses (variation brutale du mouvement).
import asyncio
from shot import *
JS="""([kinds,seeds,vue])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),W=innerWidth,H=innerHeight,D=1/60;A.save.vue=vue;A.save.zm=1;
 const PT=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:p.x,clientY:p.y,bubbles:true}));
 const O={},add=(k,v,n=1)=>{const o=O[k]||(O[k]={n:0,s:0,m:0});o.n+=n;o.s+=v;o.m=Math.max(o.m,v)};const worst=[];
 for(const kind of kinds)for(const sd of seeds){const L=TG.action(.4,sd*31,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)});
  go(L);let pv=null,pu=null,log=[];
  const f=(tag)=>{A.tick(D);const s=G.sim;if(!s)return;let ph=s.phase;if(ph==='fly')ph=s.path&&s.path.shot?'tir':'passe';if(ph==='aim')ph=G.draw?'dessin':'construction';if(tag)ph=tag;
   const c=G.cp,l=G.cl,d=Math.hypot(l.x-c.x,l.y-c.y,l.z-c.z)||1,u=[(l.x-c.x)/d,(l.y-c.y)/d,(l.z-c.z)/d,c.x/14,c.y/14,c.z/14];
   const cut=s.phase==='goal'&&s.pt>.7;if(cut)return;
   if(pu){const v=u.map((x,i)=>(x-pu[i])/D);if(pv){const j=Math.hypot(...v.map((x,i)=>x-pv[i]));add('secousse '+ph,j)}add('vitesse '+ph,Math.hypot(...v));pv=v}pu=u;
   const b=A.toScreen(s.b.x,s.b.y,s.b.z),out=b.x<8||b.x>W-8||b.y<54||b.y>H-8?1:0;add('ballon dehors '+ph,out);
   if(s.phase!=='goal'){const q=A.toScreen(s.b.x,0,s.b.z);add('bord '+ph,Math.max(Math.abs(b.x/W-.5)*2,Math.abs(b.y/H-.5)*2))}
   if(ph==='passe'&&s.recv>=0){const p=s.P[s.recv],q=A.toScreen(p.x,1,p.z);add('receveur dehors',q.x<0||q.x>W||q.y<50||q.y>H?1:0)}
   if(ph==='goal'){const k=s.P[s.k],q=A.toScreen(k.x,.7,k.z),v=!q.v||q.x<0||q.x>W||q.y<0||q.y>H?1:0;add('gardien dehors but',v)}
   if(ph==='tir'){const g=[[-3.9,0],[3.9,0],[-3.9,2.6],[3.9,2.6]].map(q=>A.toScreen(q[0],q[1],0));add('cage coupée tir',g.some(q=>q.x<0||q.x>W||q.y<0||q.y>H)?1:0)}
  };
  for(let i=0;i<115;i++)f();
  for(let tour=0;tour<4&&G.sim&&G.sim.phase==='aim';tour++){for(let i=0;i<30;i++)f();const s=G.sim;if(s.phase!=='aim')break;const os=TG.options(s);let best=null,bv=-1e9;
   for(const o of os){const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='goal'?(s.b.z<17||tour>1?90:20):e==='aim'?45-c.b.z*.5-tour*10:-50+(o.path.shot?10:0);if(v>bv){bv=v;best=o}}
   if(!best)break;const P=best.path,pts=[];for(let i=1;i<=12;i++){const k=Math.min(TG.N-1,Math.round(i/12*(TG.N-1)));pts.push([P.X[k],P.shot&&i===12?P.ey:.15,P.Z[k]])}
   PT('pointerdown',A.toScreen(s.b.x,s.b.y,s.b.z));if(G.draw)G.draw.fs=.5;let z;for(const q of pts){z=A.toScreen(...q);PT('pointermove',z);f();f();f()}
   PT('pointerup',z);let k=0;do f();while(G.sim&&(G.sim.phase==='fly'||G.sim.phase==='loose'||G.pend)&&k++<500);if(!G.sim)break;
   if(G.sim.phase==='aim')continue;for(let i=0;i<55;i++){f();G.over=false}break}
  G.over=false}
 return O}"""
GO="""()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;const n=TG.Car.next(c),A=TG.api,K=TG.Car,us=K.club(c,c.club),op=K.club(c,n.opp);
 window.go=L=>{TG.G.bg=false;TG.G.fly=0;TG.G.flow=0;TG.G.mode='match';TG.G.match={n,P:{seed:5,n:1,h:[.4],ev:[{m:12,k:'act',i:0}]},oc:[],i:1,us:0,them:0,g:0,a:0,miss:0,style:0,vars:0,usC:us,oppC:op,v:3,kits:TG.kits(us,op),seed:900,min:12,log:[],pk:TG.perks(c.at)};A.show('hud');A.begin(L)}}"""
async def lot(p,w,h,vue,kinds,seeds):
    b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); await pg.evaluate(GO); r=await pg.evaluate(JS,[kinds,seeds,vue]); await b.close()
    return r,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    a=[int(x) for x in sys.argv[1:] if x.isdigit()]; SIT=[x for x in sys.argv[1:] if not x.isdigit()] or ['place','aile','contre']; w,h=(a[0],a[1]) if len(a)>1 else (360,740); vue=a[2] if len(a)>2 else 0
    async with async_playwright() as p:
        R=await asyncio.gather(*[lot(p,w,h,vue,[k],[3,60,120,200]) for k in SIT])
    T={}
    for r,e in R:
        if e: print(e)
        for k,o in r.items():
            t=T.setdefault(k,[0,0,0]); t[0]+=o['n']; t[1]+=o['s']; t[2]=max(t[2],o['m'])
    for k in sorted(T):
        n,s,m=T[k]; print(f"{k:32s} {100*s/n:6.1f} %   ({n})" if 'dehors' in k or 'coupée' in k else f"{k:32s} moyenne {s/n:6.3f}  max {m:6.2f}")
if __name__=="__main__": asyncio.run(main())
