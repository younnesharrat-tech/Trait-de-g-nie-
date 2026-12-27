# Un vrai pouce réussit-il chaque étape du tutoriel ? Doigt imité lent et imprécis : il réagit en « reac » s, trace en « duree » s, tremble de « px » pixels.
# python3 essais.py [1 9] [n=8] [px=9] [reac=.7] [duree=.6]   il vise la cible lui-même (coéquipier, cage, cercle), sans suivre le trait montré
import asyncio
from shot import *
JOUE="""([i,r,px,reac,duree,seed])=>{const A=TG.api,cv=document.getElementById('cv');let g=seed*7919+13;const rnd=()=>{g=(g*16807)%2147483647;return g/2147483647},nor=()=>(rnd()+rnd()+rnd()-1.5)*1.4;
TG.G.over=false;A.startTuto(i,null,1,r);TG.G.tf=0;const G=TG.G,L=G.L,e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));let T=0,etat=0,X=null,n=0,q0=0,fait=0,h=[];const ph=rnd()*6;
const ecran=(x,y,z)=>A.toScreen(x,y,z),lisse=(P)=>{const o=[nor()*px,nor()*px],f=[nor()*px*1.3,nor()*px*1.3];X=P.map((p,k)=>{const u=k/(P.length-1),w=Math.sin(u*9+ph)*px*.3;return {x:p.x+o[0]*(1-u)+f[0]*u+w,y:p.y+o[1]*(1-u)+f[1]*u}});};
const ligne=(a,b,c)=>{const P=[];for(let k=0;k<=30;k++){const u=k/30,v=1-u;P.push(c?{x:v*v*a.x+2*u*v*c.x+u*u*b.x,y:v*v*a.y+2*u*v*c.y+u*u*b.y}:{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});}lisse(P)};
const cible=(k,vol)=>{const s=G.sim,t=s.P[k]||s.P.find(p=>!p.team&&!p.g&&p.i!==s.c);const F=vol&&A.futur?A.futur(s):s;const p=F&&F.P&&F.P[k]||t;return ecran(p.x,.1,p.z)};let ordre=0;
for(let f=0;f<60*14&&!G.tw;f++){A.tick(1/60);T+=1/60;const s=G.sim,b=s.b;
 if(etat===0){ // il attend, puis pose son doigt
  let ok=0;const q=L.dq;
  if(s.phase==='aim'&&!G.pend&&!s.prep&&!s.porte&&T-q0>reac+(fait?0:.6)){ok=1;const a=ecran(b.x,b.y,b.z);
   if(L.dri){const Z=L.but,c=ecran(Z[0],0,Z[1]),w=(rnd()<.5?1:-1)*(3.4+rnd()*1.4),l=Math.hypot(Z[0]-b.x,Z[1]-b.z),m=ecran((b.x+Z[0])/2-(Z[1]-b.z)/l*w*1.1,0,(b.z+Z[1])/2+(Z[0]-b.x)/l*w*1.1);ligne(a,c,m);/* il contourne le défenseur, d'un côté ou de l'autre */if(fait%2)X=X.map(p=>({x:p.x+90*(a.x<180?1:-1),y:p.y+70}));/* une fois sur deux, il pose le doigt loin du ballon */e('pointerdown',X[0]);etat=3;n=0;h.push('appui');continue}
   if(q==='lance'){const l=s.P.findIndex(p=>p.ord);if(l<0){/* il pose le doigt sur un coéquipier et trace une course vers le but, à peu près */const i=1+fait%2,p=s.P[i];if(p.team||i===s.c){ok=0}else ligne(ecran(p.x,.9,p.z),rnd()<.5?ecran(p.x*(.8+rnd()*.4),.1,p.z-7-rnd()*4):ecran(p.x*rnd()*.4,.1,p.z-7-rnd()*3))}else if(l!==s.c)ligne(a,cible(l));/* puis il passe à celui qui court, là où il le voit */}
   else if(q==='tete')ligne(a,cible(1));
   else if(q==='passe'||q==='cash')ligne(a,cible(q==='passe'?s.P.findIndex((p,k)=>!p.team&&k!==s.c&&!p.g&&p.x>s.P[s.c].x):1));
   else {const gd=q==='courbe',k=s.K||s.P.find(p=>p.role==='k'||p.role==='gk');const cote=gd&&L.kind!=='cf'?(b.x<-1?1:b.x>1?-1:(rnd()<.5?1:-1)):L.kind==='cf'?-1:(rnd()<.5?1:-1);const c=ecran(cote*(TG.GW||3.9)*(gd?.72:.8),.7+rnd()*.8,0);let m=null;if(gd){if(L.kind==='cf'){const W=L.d.filter(p=>p[2]==='w'),v=ecran(Math.min(...W.map(p=>p[0]))-1.4,.1,W[0][1]);m={x:2*v.x-(a.x+c.x)/2,y:2*v.y-(a.y+c.y)/2}}else{const dx=c.x-a.x,dy=c.y-a.y,D=s.P.find(p=>p.team&&p.role==='f'),d=ecran(D.x,.1,D.z),cr=dx*(d.y-a.y)-dy*(d.x-a.x),w=(cr>0?1:-1)*(.3+rnd()*.3);m={x:(a.x+c.x)/2+dy*w,y:(a.y+c.y)/2-dx*w}}}ligne(a,c,m)}}
  else if(s.phase==='fly'&&q==='cash'&&!s.path.shot&&s.recv>=0&&T-q0>reac&&ordre<1){const r2=s.P[s.recv];ok=1;const a=ecran(r2.x,.4,r2.z);ligne(a,cible(2,1));ordre++}
  else if(s.phase==='fly'&&q==='tete'&&TG.tt.on&&TG.tt.t>reac+.6&&!s.cash){const r2=s.P[s.recv];ok=1;ligne(ecran(r2.x,1.7,r2.z),ecran((rnd()<.5?1:-1)*2.8,.7+rnd(),0))} /* le temps s'est arrêté : il lit, puis trace de la tête à la cage */
  if(ok){e('pointerdown',X[0]);if(G.draw){let l=0;for(let k=1;k<X.length;k++)l+=Math.hypot(X[k].x-X[k-1].x,X[k].y-X[k-1].y);G.draw.fs=Math.max(0,Math.min(1,(l/innerHeight/duree-.4)/1.8))}/* la vitesse de son doigt : l'horloge du navigateur ne vaut rien ici */n=0;etat=1;h.push(s.phase)}
 } else if(etat===1){n+=1/60/duree;const k=Math.min(30,Math.round(30*(n<1?n*n*(3-2*n):1)));e('pointermove',X[k]);if(n>=1.12){e('pointerup',X[30]);etat=0;q0=T;fait++}}
 else if(etat===3){n+=1/60;e('pointermove',{x:X[0].x+Math.sin(T*5+ph)*px*.25,y:X[0].y+Math.cos(T*4+ph)*px*.25});if(G.draw&&G.draw.dri&&n>.5){h.push('anneau');etat=1;n=0}else if(n>1.5){h.push('rien');e('pointerup',X[0]);etat=0;q0=T;fait++}} // appui long : il attend l'anneau, avec son tremblement
}
const ok=G.tw&&!document.getElementById('tip').classList.contains('on');return [ok?1:0,G.sim.why||G.sim.phase,h.join('>'),+T.toFixed(1),G.sim.S.runs|0,document.getElementById('tip').classList.contains('on')?document.getElementById('tip').textContent.slice(0,40):'']}"""
async def main():
    a=sys.argv[1:]; o={k:float(([x[len(k)+1:] for x in a if x.startswith(k+'=')] or [d])[0]) for k,d in (('n',8),('px',9),('reac',.7),('duree',.6))}; N=[int(x) for x in a if x.isdigit()] or [1,9]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740); ev=pg.evaluate; await ev("()=>{TG.api.save.seen.tuto=1}")
        L=await ev("()=>TG.TUTO.filter(l=>!l.cam).map(l=>[l.n,1])")
        for i,(nom,reps) in enumerate(L):
            if not N[0]<=i+1<=N[-1]: continue
            for r in range(reps):
                R=[await ev(JOUE,[i,r,o['px'],o['reac'],o['duree'],k+1]) for k in range(int(o['n']))]
                print(i+1,nom,r+1,f"{sum(x[0] for x in R)}/{len(R)}",'ratés :',[x[1:] for x in R if not x[0]][:4],flush=True)
        print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=="__main__": asyncio.run(main())
