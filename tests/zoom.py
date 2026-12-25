# Les zooms : taille d'un joueur à l'écran (à l'endroit du ballon) tout au long d'une occasion, avec la vraie caméra.
# python3 zoom.py [largeur hauteur] [situations…] [graines=2] [vue=0]. zoom.png = une courbe par occasion. Repère : plus grand / plus petit sous 1.6 pendant le jeu, moins de 2 allers-retours. pivot = de combien de degrés l'image tourne d'une visée à la suivante (l'image qui bascule à chaque passe a été reprochée).
import asyncio
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([kinds,seeds,vue])=>{const A=TG.api,G=TG.G,D=1/60,sq=A.squad,U=Object.getPrototypeOf(sq).update;A.save.vue=vue;let cm=null;sq.update=function(F,dt,b,c){if(c)cm=c;U.call(this,F,dt,b,c)};const R=[];
 for(const kind of kinds)for(let n=0;n<seeds;n++){const L=TG.action(.45,(n*37+11)*31,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)});go(L);const C=[],rr=TG.rng(n+5);const f=()=>{A.tick(D);const s=G.sim;if(!s||!cm)return;const c=cm.position,d=Math.hypot(c.x-s.b.x,c.y-1,c.z-s.b.z);C.push([+(1.8/(d*2*Math.tan(cm.fov*Math.PI/360))*innerHeight).toFixed(1),s.phase,G.intro?1:0,+d.toFixed(1),+(Math.atan2(G.cl.x-G.cp.x,G.cp.z-G.cl.z)*57.3).toFixed(1)])};
  for(let i=0;i<110;i++)f();
  for(let t=0;t<5&&G.sim;t++){let g=0;while(G.sim.phase!=='aim'&&g++<300&&G.sim.phase!=='fail'&&G.sim.phase!=='goal')f();const s=G.sim;if(s.phase!=='aim')break;for(let i=0;i<50;i++)f();if(s.phase!=='aim')continue;
   const os=TG.options(s),P=os.filter(o=>!o.path.shot),Q=t<3&&P.length?P:os;if(!Q.length)break;const o=Q[Math.floor(rr()*Q.length)];s.strike(o.path);G.pend={P:o.path};G.acted=true}
  R.push([kind+'#'+n,C])}
 sq.update=U;return R}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; O=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (390,780); K=a or 'place bas contre loin aile vol'.split()
    async with async_playwright() as p:
        b,pg,l=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); R=await pg.evaluate(JS,[K,int(O.get('graines',2)),int(O.get('vue',0))]); await b.close()
    im=Image.new('RGB',(900,len(R)*92),'#111'); g=ImageDraw.Draw(im); T=[0,0,0]; PV=[]
    for j,(n,C) in enumerate(R):
        J=[c for c in C if c[1] in('aim','fly','loose') and not c[2]]; sh=False; v=[]
        for c in J: v.append(c[0])
        lo,hi=min(v),max(v); al=0; d=0; ref=v[0]
        for x in v:
            if d>=0 and x<ref*.85: al+=d!=0; d=-1; ref=x
            elif d<=0 and x>ref*1.18: al+=d!=0; d=1; ref=x
            elif d>=0 and x>ref or d<=0 and x<ref: ref=x
        A=[c[4] for i,c in enumerate(J) if c[1]=='aim' and (i+1==len(J) or J[i+1][1]!='aim')]; dv=[abs(A[i]-A[i-1]) for i in range(1,len(A))]; PV+=dv
        T[0]+=hi/lo; T[1]+=al; T[2]+=1; print(f"{n:12s} joueur de {lo:.0f} à {hi:.0f} px, rapport {hi/lo:.2f}, allers-retours {al}, entrée en scène {max([c[0] for c in C if c[2]] or [0]):.0f} px, distance {min(c[3] for c in J):.0f} à {max(c[3] for c in J):.0f} m, pivots {' '.join(f'{x:.0f}' for x in dv)}°")
        y0=j*92+88; col={'aim':'#7f7','fly':'#ff7','loose':'#fa5','goal':'#5af','fail':'#f55'}
        for i in range(1,len(C)): g.line([(i-1)*900/len(C),y0-C[i-1][0]*.55,i*900/len(C),y0-C[i][0]*.55],fill='#c9f' if C[i][2] else col.get(C[i][1],'#fff'),width=2)
        g.text((4,j*92+2),n,fill='#fff')
    print(f"moyenne : rapport {T[0]/T[2]:.2f}, allers-retours {T[1]/T[2]:.1f}, pivot par passe {sum(PV)/max(1,len(PV)):.0f}° en moyenne, {100*sum(x>15 for x in PV)/max(1,len(PV)):.0f} % au-dessus de 15°",[x[:200] for x in l if x.startswith('ERR')]); im.save('zoom.png')
if __name__=='__main__': asyncio.run(main())
