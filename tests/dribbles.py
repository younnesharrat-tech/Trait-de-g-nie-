# Les dribbles filmés de près, une ligne par geste, du départ jusqu'à la sortie. dribbles.png
# python3 dribbles.py [0 1 2 3 4] (0 crochet à gauche, 1 crochet à droite, 2 double crochet, 3 petit pont, 4 feinte de frappe) [graine=0] [pas=2] (images entre deux vues ; 2 = le crochet au ralenti, juste avant et après l'appui)
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([want,off,N,pas])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');const film=s=>{const c=A.cam,p=s.P[s.c],a=want===4?.5:want===1?-2.5:2.5;c.near=.1;c.position.set(p.x+Math.sin(a)*(pas<3?3.6:5.4),pas<3?1.7:2.5,p.z+Math.cos(a)*(pas<3?3.6:5.4));c.lookAt(p.x,.8,p.z-.6);c.fov=44;c.updateProjectionMatrix();c.updateMatrixWorld();A.squad.update(s.P,1e-4,s.b,c);A.render();return cv.toDataURL('image/jpeg',.85)};
 const f=()=>A.tick(1/60);let skip=off;
 for(let i=0;i<140;i++)for(const kind of ['place','bas','loin','tir','dosdef']){const L=TG.action(.4,i*17+3,{v:0,kind,hero:1,pk:TG.perks(A.save.car.at)}),s0=new TG.Sim(L);if(s0.phase!=='aim')continue;for(let k=0;k<24&&s0.phase==='aim';k++)s0.step(1/60);if(s0.phase!=='aim'||s0.press<0||s0.mort()||s0.volT>0)continue;
  const b=s0.b,p=s0.P[s0.press],d=Math.hypot(p.x-b.x,p.z-b.z),a=Math.atan2(p.x-b.x,p.z-b.z),g=Math.atan2(-b.x*.7,-b.z);if(d<2.6||d>5||p.z>b.z||b.z<15)continue;
  const tr=T=>{const o=[];let x=b.x,z=b.z;for(const[r,l]of T){const m=Math.ceil(l/.3);for(let j=0;j<m;j++){x+=Math.sin(r)*l/m;z+=Math.cos(r)*l/m;o.push({x,z})}}return o};
  const w=want===1?-1:1,pts=want<2?tr([[a,(d-1.7)*.62],[a+w*1.35,2.2],[g,2.2]]):want===2?tr([[a,(d-1.8)*.6],[a+1.1,1.4],[a-1.2,2.4],[g,1.5]]):tr([[a,d+2]]),pw=want===3?.8:.4;
  if(want===4){const c=s0.clone();if(d>3.6||!c.feinter())continue;for(let k=0;k<30;k++)c.step(1/60);if(!c.S.feinte)continue;if(skip-->0)continue}
  else{const c=s0.clone(),P=TG.geste(c,{pts,pw,dri:1});if(!P||!c.conduit(P)||want<3&&P.cr.length<(want===2?2:1))continue;c.strike(P);let q=0;while(c.porte&&c.phase==='aim'&&q++<400)c.step(1/60);if(c.phase!=='aim'||(want===3?!c.S.pont:!c.S.feinte))continue;if(skip-->0)continue}
  go(L);G.sim=s0.clone();G.sim.drain();G.intro=null;G.playT=3;G.acted=true;const s=G.sim;if(want===4)s.feinter();else s.strike(TG.geste(s,{pts,pw,dri:1}));if(pas<3&&want<3){let q=0;while(s.porte&&!(s.porte.cr[s.porte.n]&&s.porte.cr[s.porte.n].s>.3&&s.porte.cr[s.porte.n].s-s.porte.s<.75)&&q++<200)f()}const R=[];for(let k=0;k<N;k++){R.push(film(s));for(let j=0;j<pas;j++)f()}return[R,kind+' '+s.phase+' feinte '+(s.S.feinte|0)+' pont '+(s.S.pont|0)]}
 return null}"""
ps=next((int(a[4:]) for a in sys.argv if a.startswith('pas=')),0)
async def un(p,L,n):
    b,pg,logs=await boot(p,520,420,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); R=[(k,await pg.evaluate(JS,[k[0],k[1],n,ps or (3 if k[0]==4 else 5)])) for k in L]; await b.close(); return R,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    gr=next((int(a[7:]) for a in sys.argv if a.startswith('graine=')),0); K=[int(x) for x in sys.argv[1:] if x.isdigit()] or [0,1,2,3,4]; L=[(k,gr+o) for k in K for o in ((0,1) if len(K)<4 else (0,))]; n=14
    async with async_playwright() as p: res=await asyncio.gather(*[un(p,L[i::4],n) for i in range(4) if L[i::4]])
    D={}; [D.update(dict(r)) for r,e in res]; [print(e) for r,e in res if e]; w,h=230,186; o=Image.new('RGB',(n//2*(w+2),len(L)*2*(h+2))); d=ImageDraw.Draw(o); N=['crochet gauche','crochet droite','double crochet','petit pont','feinte de frappe']
    for j,k in enumerate(L):
        if not D[k]: print(k,'introuvable'); continue
        for i,u in enumerate(D[k][0]): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((w,h)),(i%(n//2)*(w+2),(j*2+i//(n//2))*(h+2)))
        d.text((6,j*2*(h+2)+5),N[k[0]]+' '+D[k][1],fill='#ff0'); print(N[k[0]],D[k][1])
    o.save('dribbles.png')
asyncio.run(main())
