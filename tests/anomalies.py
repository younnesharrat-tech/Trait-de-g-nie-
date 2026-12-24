# Chasse aux bugs d'animation : joue toutes les situations à 60 images par seconde, sans rendu, et mesure chaque squelette.
# python3 anomalies.py [situations…] [graines=3] [force=.4]. Téléportation, membre qui saute d'une image à l'autre, pied sous le sol, joueur qui flotte, toupie, corps qui se traversent.
import asyncio,json
from shot import *
from suivi import GO
JS="""([kinds,seeds,fo])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),D=1/60,sq=A.squad,U=Object.getPrototypeOf(sq).update,B={},EX={},T_={n:0};
 const add=(k,v,e)=>{const o=B[k]||(B[k]={n:0,m:0});o.n++;if(v>o.m){o.m=v;o.e=e}};
 const bn=['hips','chest','head','haL','haR','anL','anR'];let mem=[],ctx='',ov={};
 sq.update=function(F,dt,ball,cam){U.call(this,F,dt,ball,null);if(!(dt>0)||!ctx)return;const s=G.sim;
  for(let i=0;i<this.n;i++){const f=F[i],h=this.h[i],q=[];for(const b of bn){const e=h.b[b].matrixWorld.elements;q.push([e[12],e[13],e[14]])}T_.n++;
   const w=f.anim+(f.ax!==undefined&&/kick|pass/.test(f.anim)?f.ax:''),e=ctx+' j'+i+' '+w+' at'+f.at.toFixed(2)+' '+s.phase+s.pt.toFixed(2)+' v'+(f.v||0).toFixed(1),m=mem[i];
   if(m&&!G.saut){const dx=Math.hypot(q[0][0]-m.q[0][0],q[0][2]-m.q[0][2]);if(dx>.30)add('téléportation '+w,dx,e);else{for(let b=1;b<bn.length;b++){const d=Math.hypot(...[0,1,2].map(a=>(q[b][a]-q[0][a])-(m.q[b][a]-m.q[0][a])));const lim=b>4&&/kick|pass|pique|slide/.test(f.anim)?.62:b>2?.42:.22;if(d>lim)add('saut '+bn[b]+' '+(m.w===w?'':m.w+'→')+w,d,e)}
     const dy=Math.abs(q[0][1]-m.q[0][1]);if(dy>.16)add('hanches qui sautent '+(m.w===w?'':m.w+'→')+w,dy,e)}
    let y=f.yaw-m.yaw;y=Math.abs(Math.atan2(Math.sin(y),Math.cos(y)))/D;if(y>22)add('toupie '+w,y,e)}
   for(const b of [5,6])if(q[b][1]<.0)add('pied sous le sol '+w,-q[b][1],e);if(q[2][1]<.1)add('tête sous le sol '+w,.1-q[2][1],e);
   const lo=Math.min(...q.map(a=>a[1]));if(lo>.46&&!(f.y>.05)&&!/cheer|acc|dive|jump|kick7|kick10|cel|knees|fly|catch/.test(w))add('flotte '+w,lo,e);
   for(const a of q)if(!(Math.abs(a[0]+a[1]+a[2])<1e6))add('NaN '+w,1,e);
   mem[i]={q,yaw:f.yaw,w}}
  for(let i=0;i<this.n;i++)for(let j=i+1;j<this.n;j++){const d=Math.hypot(F[i].x-F[j].x,F[i].z-F[j].z),k=i*40+j;if(d<.42&&Math.abs((F[i].y||0)-(F[j].y||0))<.5){ov[k]=(ov[k]||0)+1;if(ov[k]===14)add('corps qui se traversent',.42-d,ctx+' j'+i+' j'+j+' '+F[i].anim+'/'+F[j].anim+' '+s.phase)}else ov[k]=0}G.saut=0};
 const fin=[];let nb=0;
 for(const kind of kinds)for(let n=0;n<seeds;n++){const L=TG.action(fo,(n*37+11)*31,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)});ctx='';mem=[];ov={};go(L);G.saut=1;ctx=kind+'#'+n;const f=()=>{A.tick(D);G.over=false};
  for(let i=0;i<100;i++)f();
  for(let tour=0;tour<5&&G.sim;tour++){let g=0;while(G.sim.phase!=='aim'&&(G.sim.phase==='fly'||G.sim.phase==='loose')&&g++<400)f();const s=G.sim;if(s.phase!=='aim')break;for(let i=0;i<30;i++)f();if(s.phase!=='aim')break;const os=TG.options(s);let best=null,bv=-1e9;const rr=TG.rng(n*91+tour*7+kind.length);
   for(const o of os){const c=s.clone();if(c.strike)c.strike(o.path);else c.kick(o.path);const e=TG.runOut(c),v=(e==='goal'?(tour>1?90:15):e==='aim'?45-c.b.z*.2-tour*8:-50+(o.path.shot?10:0))+rr()*40;if(v>bv){bv=v;best=o}}
   if(!best)break;s.strike(best.path);G.pend={P:best.path};G.acted=true;nb++;let k=0;do f();while(G.sim&&(G.sim.prep||G.pend||G.sim.phase==='fly'||G.sim.phase==='loose')&&k++<600);if(!G.sim||G.sim.phase!=='aim')break}
  const s=G.sim;if(s){fin.push(kind+n+':'+s.phase+(s.why?'/'+s.why:''));if(s.phase!=='aim')for(let i=0;i<200;i++)f()}}
 sq.update=U;return {B,fin,nb,n:T_.n}}"""
async def lot(p,k,n,fo):
    b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1}}); await pg.evaluate(GO); r=await pg.evaluate(JS,[k,n,fo]); await b.close(); return r,[x[:400] for x in logs if x.startswith('ERR')]
TOUT='place dosdef bas loin relance aile contre cf cfx corner centre duel dos vol second tir pen'.split()
async def main():
    O=dict(x.split('=') for x in sys.argv[1:] if '=' in x); K=[x for x in sys.argv[1:] if '=' not in x] or TOUT; n=int(O.get('graines',3)); fo=float(O.get('force',.4)); Q=[K[i::4] for i in range(4) if K[i::4]]
    async with async_playwright() as p: R=await asyncio.gather(*[lot(p,k,n,fo) for k in Q])
    T={};
    for r,e in R:
        if e: print(e)
        print(r['nb'],'gestes',r['n'],'squelettes |',' '.join(r['fin']))
        for k,v in r['B'].items():
            o=T.setdefault(k,{'n':0,'m':0}); o['n']+=v['n']
            if v['m']>o['m']: o['m']=v['m']; o['e']=v.get('e')
    for k,v in sorted(T.items(),key=lambda x:-x[1]['n']): print(f"{v['n']:5d} × {k:46s} max {v['m']:.2f}   {v['e']}")
    if not T: print('aucune anomalie')
if __name__=="__main__": asyncio.run(main())
