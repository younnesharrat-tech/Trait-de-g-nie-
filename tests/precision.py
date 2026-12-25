# Le trait suit-il vraiment le doigt ? Doigt imité : il part à côté du ballon, tremble un peu et glisse quand il se lève.
# python3 precision.py [largeur hauteur] [n=8]   Écarts en pixels (doigt / trait) et en mètres (visé / joué)
import asyncio
from shot import *
from suivi import GO
MES="""([K,g0,n])=>{let clk=performance.now();performance.now=()=>clk;const A=TG.api,G=TG.G,cv=document.getElementById('cv'),R={},T=TG,f=()=>A.tick(1/60),r=T.rng(g0*13+5),gs=()=>(r()+r()+r()+r()-2)*1.73;
 const add=(k,v)=>{(R[k]=R[k]||[]).push(v)},e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true})),scr=(x,y,z)=>A.toScreen(x,y,z);
 const fin=P=>scr(P.ex,P.shot?P.ey:.05,P.ez);
 // px : trajet du doigt ; rend ce que le jeu a compris
 const trace=(L)=>{e('pointerdown',L[0].x,L[0].y);if(!G.draw||G.draw.k!=='ball'){e('pointercancel',L[0].x,L[0].y);return null}let q=null,ql=null,sm=0;const c0=scr(0,1,0);for(let i=1;i<L.length;i++){clk+=14+20*i/L.length;e('pointermove',L[i].x,L[i].y);if(i%2)f();const d=G.draw,P=d&&d.path;if(!P){q=null;continue}const o=fin(P);if(q&&i>L.length*.45&&P.shot===ql){const df=Math.hypot(L[i].x-L[i-1].x,L[i].y-L[i-1].y);sm=Math.max(sm,Math.hypot(o.x-q.x,o.y-q.y)-df)}q=o;ql=P.shot}{const c1=scr(0,1,0);add('image qui glisse pendant le trait (px)',Math.hypot(c1.x-c0.x,c1.y-c0.y))}return {P:G.draw&&G.draw.path,sm}};
 const doigt=(a,b,co,dec,nb,bruit,ex=1.6)=>{const L=[],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,dx0=dec.x,dy0=dec.y;for(let i=0;i<=nb;i++){const u=i/nb,w=co*4*u*(1-u)*l,k=Math.pow(1-u,ex);L.push({x:a.x+dx*u-dy/l*w+dx0*k+gs()*bruit*(i<nb?1:0),y:a.y+dy*u+dx/l*w+dy0*k+gs()*bruit*(i<nb?1:0)})}return L};
 for(let j=0;j<n;j++)for(const k of K){go(T.action(.3,(g0+j)*31+7,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let m=0;while(G.sim.phase!=='aim'&&m++<200)f();for(m=0;m<75;m++)f();A.render();const s=G.sim;if(s.phase!=='aim'||s.main())continue;
  const b=scr(s.b.x,s.b.y,s.b.z),an=r()*6.28,ra=25+r()*40,dec={x:Math.cos(an)*ra,y:Math.abs(Math.sin(an))*ra};
  // 1. passes : dans les pieds, puis 3 m devant le coéquipier
  const M=s.P.filter(p=>!p.team&&!p.g&&p.i!==s.c&&!p.bg).map(p=>({p,q:scr(p.x,.05,p.z),d:Math.hypot(p.x-s.b.x,p.z-s.b.z)})).filter(o=>o.q.v&&o.q.x>12&&o.q.x<innerWidth-12&&o.q.y>60&&o.q.y<innerHeight-10&&o.d>6&&o.d<26).slice(0,3);
  for(const o of M)for(const av of [0,3]){const gx=o.p.x,gz=o.p.z-av;if(gz<2)continue;const t=scr(gx,.05,gz),co=(r()-.5)*.16,L=doigt(b,t,co,dec,22,.7),v=trace(L);if(!v||!v.P||v.P.shot||v.P.cond){e('pointercancel',0,0);continue}const P=v.P,o2=fin(P);
    add(av?'passe dans la course : visé / joué (m)':'passe dans les pieds : visé / joué (m)',Math.hypot(P.ex-gx,P.ez-gz));add('passe : saut du bout du trait (px)',v.sm);
    let ec=0,c=0;for(let i=Math.round(L.length*.45);i<L.length;i++){let md=1e9;for(let q=0;q<P.X.length;q++){const w=scr(P.X[q],P.high?0.05:P.Y[q],P.Z[q]);md=Math.min(md,Math.hypot(w.x-L[i].x,w.y-L[i].y))}ec+=md;c++}add('passe : écart doigt / trait (px)',ec/c);
    e('pointercancel',0,0)}
  // 2. passe droite commencée à côté du ballon : courbe que personne n'a dessinée
  if(M[0]){const L=doigt(b,M[0].q,0,dec,22,.7,1),v=trace(L);if(v&&v.P&&!v.P.shot)add('trait droit : fausse courbe (% de la longueur)',100*Math.abs(v.P.curve)/v.P.len);e('pointercancel',0,0)}
  // 3. tirs : quatre points de la cage, puis le doigt glisse en se levant
  if(s.b.z<24&&Math.abs(s.b.x)<s.b.z)for(const [gx,gy] of [[-3,.5],[3,.5],[-2.6,1.9],[2.6,1.9]]){const t=scr(gx,gy,0),L=doigt(b,t,(r()-.5)*.14,dec,24,.7),v=trace(L);if(!v||!v.P||!v.P.shot){e('pointercancel',0,0);continue}const P0=v.P;{const w=100*Math.hypot(P0.ex-gx,P0.ey-gy);add('tir : visé / joué (cm)',w);if(w>10)(R.zz=R.zz||[]).push([k,g0+j,gx,gy,P0.ex,P0.ey,s.b.x|0,s.b.z|0].join(' '))};add('tir : saut du bout du trait (px)',v.sm);
    for(let i=0;i<6;i++)f();clk+=100;const g=6+r()*8,a2=r()*6.28,l=L[L.length-1];e('pointermove',l.x+Math.cos(a2)*g*.5,l.y+Math.sin(a2)*g*.5);clk+=9;e('pointermove',l.x+Math.cos(a2)*g,l.y+Math.sin(a2)*g);clk+=9;const pk=s.strike;let S=null;s.strike=P=>{S=P};e('pointerup',l.x+Math.cos(a2)*g,l.y+Math.sin(a2)*g);s.strike=pk;G.pend=null;if(S)add('tir : décalé en levant le doigt (cm)',100*Math.hypot(S.ex-P0.ex,S.ey-P0.ey));}
 }return R}"""
async def main():
    a=sys.argv[1:]; n=int(([x[2:] for x in a if x.startswith('n=')] or [8])[0]); a=[x for x in a if '=' not in x]; w,h=(int(a[0]),int(a[1])) if len(a)>1 else (360,740)
    K=['place','contre','vol','loin','bas','aile','retrait','deuxun','tir']
    async with async_playwright() as p:
        async def lot(g,ks):
            b,pg,logs=await boot(p,w,h); await pg.evaluate(GO); r=await pg.evaluate(MES,[ks,g,n]); await b.close(); return r,[x[:300] for x in logs if x.startswith('ERR')]
        L=await asyncio.gather(*[lot(3+j*50,K[j::3]) for j in range(3)]); R={}
        for r,e in L:
            if e: print(e)
            for k,v in r.items(): R.setdefault(k,[]).extend(v)
        zz=R.pop('zz',[])
        for k in sorted(R):
            v=sorted(R[k]); print(f'{k:48s} milieu {v[len(v)//2]:6.2f}  neuf sur dix sous {v[int(len(v)*.9)]:7.2f}  pire {v[-1]:7.2f}  ({len(v)})')
        for z in zz: print('tir à côté de la visée :',z)
if __name__=="__main__": asyncio.run(main())
