# Changer d'avis : une passe lancée est remplacée par un nouveau trait, tant que le pied n'a pas touché le ballon. Doigt imité, trois moments : pendant l'élan, pendant le vol, pendant le contrôle.
# python3 remplacer.py [situations…] [graines=4]   Captures rp_*.png
import asyncio
from shot import *
from suivi import GO
OUTILS="""()=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');window.PE=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));
 // meilleurs coéquipiers différents, depuis s (le jeu, ou le jeu à l'arrivée du ballon)
 window.CIBLES=(s,n,f)=>{const V={};for(const o of TG.options(s)){if(o.path.shot||o.path.len<6||f&&!f(o.path))continue;const r=s.findReceiver(o.path);if(r<0||r===s.c)continue;const j=new TG.Prevu(G.sim,o.path);j.pas(1e3);const v=(j.r==='ok'?20:-20)-Math.abs(o.path.len-14);if(!V[r]||v>V[r].v)V[r]={v,r,P:o.path}}return Object.values(V).sort((a,b)=>b.v-a.v).slice(0,n)};
 window.TRACE=(P,q0,fin)=>{A.render();const X=[];for(let i=3;i<P.X.length;i+=3)X.push(A.toScreen(P.X[i],.15,P.Z[i]));PE('pointerdown',q0);A.tick(1/60);for(const q of X){PE('pointermove',q);A.tick(1/60)}const d=G.draw,ok=!!d,rec=d?d.recv:-9;PE('pointerup',X[X.length-1]);return [ok,rec]};
 window.BAL=(b)=>{A.render();return A.toScreen(b.x,b.y,b.z)};window.LOIN=()=>{let n=0;while(G.sim.phase==='aim'&&(G.sim.prep||G.sim.suite)&&n++<200)A.tick(1/60)};
 window.CORPS=(i)=>{A.render();const p=G.sim.P[i];return A.toScreen(p.x,1,p.z)};}"""
JOUE="""([k,sd,cas])=>{const A=TG.api,G=TG.G;go(TG.action(.3,sd*31,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let n=0;while(G.sim.phase!=='aim'&&n++<200)A.tick(1/60);for(n=0;n<70;n++)A.tick(1/60);const s=G.sim;if(s.phase!=='aim')return ['?','pas de visée'];
 const arrive=()=>{let n=0;const h=s.hist.length;while(s.phase==='aim'&&n++<200)A.tick(1/60);n=0;while(s.phase==='fly'&&n++<300)A.tick(1/60);return s.phase==='aim'||s.S.cash?s.c:s.phase};
 const V=CIBLES(s,2);if(V.length<2)return ['?','un seul receveur'];
 if(cas==='elan'||cas==='tape'||cas==='tir'){ if(cas==='tir'){const O=TG.options(s).find(o=>o.path.shot);if(!O)return ['?','pas de tir'];s.strike(O.path);G.pend={P:O.path};G.acted=true;A.tick(1/60);A.tick(1/60);if(!s.prep)return ['?','tir déjà parti'];const b=BAL(s.b);PE('pointerdown',b);PE('pointermove',{x:b.x+30,y:b.y-40});A.tick(1/60);PE('pointerup',{x:b.x+30,y:b.y-40});let n=0;while(s.phase==='aim'&&n++<90)A.tick(1/60);return [s.phase==='fly'&&s.path.shot?'ok':'RATÉ',s.phase]}
  const a=TRACE(V[0].P,BAL(s.b));if(!s.prep||s.prep.path.shot||a[1]!==V[0].r)return ['?','pas d’élan '+a];for(n=0;n<4&&s.prep;n++)A.tick(1/60);if(!s.prep)return ['?','élan trop court'];
  if(cas==='tape'){const b=BAL(s.b);PE('pointerdown',b);A.tick(1/60);A.tick(1/60);PE('pointerup',b);n=0;while(s.phase==='aim'&&n++<200)A.tick(1/60);return [s.phase==='fly'&&s.recv===V[0].r?'ok':'RATÉ',[s.phase,s.recv,V[0].r]]}
  const b=TRACE(V[1].P,BAL(s.b));if(b[0]&&b[1]!==V[1].r)return ['?','cible partie ailleurs'];n=0;while(s.phase==='aim'&&n++<200)A.tick(1/60);return [s.phase==='fly'&&s.recv===V[1].r?'ok':'RATÉ',[a,b,s.phase,s.recv,V[0].r,V[1].r]] }
 TRACE(V[0].P,BAL(s.b));n=0;while(s.phase==='aim'&&n++<200)A.tick(1/60);n=0;while(s.phase==='fly'&&s.ft<.2&&n++<90)A.tick(1/60);let F=s.futur();if(!F)return ['?','pas de receveur '+s.phase];const U=CIBLES(F,2);if(cas==='controle'){const Q=CIBLES(F,3,p=>!s.touche1(p)&&!F.conduit(p));if(!Q.length)return ['?','tout se joue en une touche'];const o=U.find(q=>q.r!==Q[0].r);U[0]=Q[0];U[1]=o}if(U.length<2||!U[1])return ['?','une seule suite'];
 const a=TRACE(U[0].P,BAL(F.b));if(!s.cash)return ['?','ordre refusé '+a];for(n=0;n<3;n++)A.tick(1/60);
 if(cas==='controle'){n=0;while(s.phase==='fly'&&n++<300)A.tick(1/60);if(!s.suite)return ['?','joué en une touche'];A.tick(1/60);A.tick(1/60);if(!s.suite&&!s.prep)return ['?','déjà parti'];const b=TRACE(U[1].P,BAL(s.b));n=0;while(s.phase==='aim'&&n++<200)A.tick(1/60);return [s.phase==='fly'&&s.recv===U[1].r?'ok':'RATÉ',[b,s.phase,s.recv,U[0].r,U[1].r]]}
 F=s.futur();if(!F)return ['?','trop tard'];const q=cas==='vol'?BAL(F.b):cas==='ballon'?BAL(s.b):CORPS(s.recv);
 if(cas==='annule'){PE('pointerdown',q);A.tick(1/60);PE('pointerup',q);const m=document.getElementById('geste').textContent;return [!s.cash&&!G.ordre&&m==='Passe annulée'?'ok':'RATÉ',m]}
 const b=TRACE(U[1].P,q),F2=s.futur()||F,r=s.cash?F2.findReceiver(s.cash.path):-9;return [r===U[1].r?'ok':'RATÉ',[b,!!s.cash,s.phase,r,U[0].r,U[1].r]]}"""
async def main():
    g=[int(x[8:]) for x in sys.argv[1:] if x.startswith('graines=')]; K=[x for x in sys.argv[1:] if '=' not in x] or ['place','vite','deuxun','renverse']; n=(g or [4])[0]; mal=0
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740); ev=pg.evaluate; await ev(GO); await ev(OUTILS)
        for cas,nom in (('elan','pendant l’élan'),('vol','pendant le vol, doigt au point d’arrivée'),('ballon','pendant le vol, doigt sur le ballon qui roule'),('receveur','pendant le vol, doigt sur le receveur'),('controle','pendant le contrôle'),('tape','ballon touché sans tracer : la passe part'),('annule','ordre touché sans tracer : annulé'),('tir','un tir armé part quand même')):
            R=[]
            for k in K:
                for i in range(n): R.append((k,i,await ev(JOUE,[k,5+i*7,'receveur' if cas=='receveur' else cas])))
            ok=sum(r[2][0]=='ok' for r in R); rt=[r for r in R if r[2][0]=='RATÉ']; mal+=len(rt); print(f'{nom} : {ok} sur {ok+len(rt)}',rt[:4], 'écartés',sum(r[2][0]=='?' for r in R), sorted({str(r[2][1])[:26] for r in R if r[2][0]=='?'})[:4])
        e=[x[:300] for x in logs if x.startswith('ERR')]; print(e); await b.close(); print('ratés',mal)
if __name__=="__main__": asyncio.run(main())
