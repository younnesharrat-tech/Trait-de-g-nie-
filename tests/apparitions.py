# Joueurs qui apparaissent, disparaissent ou se téléportent sous les yeux du joueur, avec la vraie caméra, ballon perdu et repris compris.
# python3 apparitions.py [largeur hauteur] [vue=0] [situations…] [graines=3]
import asyncio
from shot import *
from suivi import GO
JS="""([kinds,seeds,vue])=>{const A=TG.api,G=TG.G,D=1/60,sq=A.squad,U=Object.getPrototypeOf(sq).update,B={},cv=document.getElementById('cv');A.save.vue=vue;let mem=[],ctx='',cp=null,nf=0,rep=0,per=0;
 const add=(k,v,e)=>{const o=B[k]||(B[k]={n:0,m:0});o.n++;if(v>=o.m){o.m=v;o.e=e}},v=new THREE.Vector3();
 sq.update=function(F,dt,ball,cam){const av=this.h.map(h=>h.off);U.call(this,F,dt,ball,cam);if(!cam||!ctx||!(dt>0))return;const s=G.sim,c=cam.position,coupe=!cp||Math.hypot(c.x-cp[0],c.y-cp[1],c.z-cp[2])>1.6;cp=[c.x,c.y,c.z];nf++;
  for(let i=0;i<this.n;i++){const f=F[i],h=this.h[i],m=mem[i];v.set(f.x,1,f.z).project(cam);const vu=v.z<1&&Math.abs(v.x)<.94&&Math.abs(v.y)<.9,e=ctx+' j'+i+(h.bg?' fond':'')+(f.team?' eux':' nous')+' '+s.phase+(s.why||'')+' '+s.pt.toFixed(2)+' cam y '+c.y.toFixed(1)+' à '+Math.hypot(f.x-c.x,f.z-c.z).toFixed(1)+' m écran '+v.x.toFixed(2)+' '+v.y.toFixed(2);
   if(m&&!coupe&&vu){if(av[i]&&!h.off)add('apparaît '+s.phase,1,e);if(av[i]===false&&h.off)add('disparaît '+s.phase,1,e);const d=Math.hypot(f.x-m[0],f.z-m[1]);if(d>.3)add('saute '+s.phase+' '+f.anim,d,e)}mem[i]=[f.x,f.z]}};
 for(const kind of kinds)for(let n=0;n<seeds;n++){const L=TG.action(.45,(n*37+11)*31,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)});ctx='';mem=[];cp=null;go(L);ctx=kind+'#'+n;const f=()=>{A.tick(D);G.over=false},rr=TG.rng(n*91+kind.length);
  for(let i=0;i<110;i++)f();
  for(let t=0;t<6&&G.sim;t++){let g=0;while(G.sim.phase!=='aim'&&g++<260&&(G.sim.phase!=='fail'||G.sim.pt<1.5)&&G.sim.phase!=='goal')f();const s=G.sim;if(s.phase!=='aim')break;for(let i=0;i<40;i++)f();if(s.phase!=='aim')continue;s.rec=1;
   const os=TG.options(s),P=os.filter(o=>!o.path.shot),Q=t<3&&P.length?P:os;if(!Q.length)break;const o=Q[Math.floor(rr()*Q.length)];const r0=s.S.recup||0;s.strike(o.path);G.pend={P:o.path};G.acted=true;let k=0;do f();while(G.sim&&(G.sim.prep||G.pend||G.sim.porte||G.sim.phase==='fly'||G.sim.phase==='loose'||G.sim.phase==='fail'&&G.sim.pt<1.5)&&k++<700);if(s.why)per++;if((s.S.recup||0)>r0)rep++}
  if(G.sim)for(let i=0;i<100;i++)f()}
 sq.update=U;return {B,nf,rep,per}}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; O=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (360,740); K=a or 'place vol second contre bas loin dedouble touche'.split(); n=int(O.get('graines',3)); Q=[K[i::4] for i in range(4) if K[i::4]]; T={}
    async def lot(p,k):
        b,pg,l=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); r=await pg.evaluate(JS,[k,n,int(O.get('vue',0))]); await b.close(); return r,[x[:300] for x in l if x.startswith('ERR')]
    async with async_playwright() as p: R=await asyncio.gather(*[lot(p,k) for k in Q])
    for r,e in R:
        if e: print(e)
        for k,v in r['B'].items():
            o=T.setdefault(k,{'n':0,'m':0}); o['n']+=v['n']
            if v['m']>=o['m']: o['m']=v['m']; o['e']=v['e']
    print('images',sum(r['nf'] for r,_ in R),'| ballons perdus',sum(r['per'] for r,_ in R),'| repris',sum(r['rep'] for r,_ in R))
    for k,v in sorted(T.items(),key=lambda x:-x[1]['n']): print(f"{v['n']} × {k:26s} max {v['m']:.2f}  {v['e']}")
    if not T: print('aucune apparition')
asyncio.run(main())
