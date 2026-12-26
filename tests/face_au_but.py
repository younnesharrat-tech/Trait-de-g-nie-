# Quand on est en face des cages, sont-elles assez grandes à l'image ? Chaque situation, au premier ballon (consigne de passer comprise) puis après une avancée balle au pied.
# python3 face_au_but.py [largeur hauteur] [graines=3] : largeur de la cage en % de l'écran, taille du porteur en pixels, coéquipiers utiles à l'image. Moyennes par distance.
import asyncio
from shot import *
from suivi import GO
JS="""([k,sd])=>{const A=TG.api,G=TG.G,R=[];go(TG.action(.3,sd,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let n=0;while(G.sim.phase!=='aim'&&n++<200)A.tick(1/60);for(n=0;n<110;n++)A.tick(1/60);
 const vu=e=>{const s=G.sim;if(s.phase!=='aim'||!s.L.tac)return;const a=A.toScreen(-3.9,0,0),b=A.toScreen(3.9,0,0),c=s.P[s.c],h=A.toScreen(c.x,0,c.z).y-A.toScreen(c.x,1.85,c.z).y,l=s.libre()?-9:s.offLine(),M=s.P.filter(p=>!p.team&&!p.g&&p.i!==s.c&&p.z>l&&Math.hypot(p.x-s.b.x,p.z-s.b.z)<24&&p.z<s.b.z+4),v=M.filter(p=>{const q=A.toScreen(p.x,1,p.z);return q.x>4&&q.x<innerWidth-4&&q.y>50&&q.y<innerHeight-10}).length,q=A.toScreen(s.b.x,0,s.b.z);R.push({e,k,d:Math.hypot(s.b.x,s.b.z),an:Math.atan2(Math.abs(s.b.x),s.b.z)*57.3,w:Math.abs(b.x-a.x)/innerWidth*100,h,m:M.length,v,by:q.y/innerHeight*100,f:G.cam&&G.cam.f||0,tout:a.x>-9&&b.x<innerWidth+9})};
 vu('premier');const s=G.sim;if(s.phase==='aim'&&!s.mort()&&!s.main()){G.acted=true;for(const p of s.P)if(p.team){p.stun=9}if(s.b.z>17){const x=s.b.x,z=s.b.z,pts=[];for(let i=1;i<13;i++)pts.push({x:x-x*.5*i/12,z:z+(15-z)*i/12});const P=TG.geste(s,{pts,pw:.4,dri:1});if(P)s.strike(P);for(n=0;n<200&&s.porte;n++)A.tick(1/60)}for(n=0;n<50;n++)A.tick(1/60);vu('avancé')}return R}"""
async def main():
    a=[int(x) for x in sys.argv[1:] if '=' not in x]; w,h=(a+[390,780])[:2] if len(a)>1 else (390,780); g=int(dict(x.split('=') for x in sys.argv[1:] if '=' in x).get('graines',3)); K='place bas contre duel tir second vol deuxun dos melee piege dosdef renverse retrait dedouble pen cf avance'.split(); R=[]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1,'cash':9}}); await pg.evaluate(GO)
        for k in K:
            for i in range(g): R+=await pg.evaluate(JS,[k,11+i*37])
        print([x[:200] for x in logs if x.startswith('ERR')]); await b.close()
    L=lambda q,f:sum(f(x) for x in q)/max(1,len(q))
    for e in ('premier','avancé'):
        for d0,d1 in ((9,14),(14,18),(18,22),(22,26),(26,32)):
            q=[x for x in R if x['e']==e and d0<=x['d']<d1 and x['an']<35 and x['k'] not in('pen','cf')]
            if q: print(e,f'{d0}-{d1} m, en face : cage {L(q,lambda x:x["w"]):.0f} % de la largeur, porteur {L(q,lambda x:x["h"]):.0f} px, coéquipiers {100*sum(x["v"] for x in q)/max(1,sum(x["m"] for x in q)):.0f} %, ballon à {L(q,lambda x:x["by"]):.0f} % de la hauteur, vue de frappe {L(q,lambda x:x["f"]):.2f} ({len(q)})')
    for k in K:
        q=[x for x in R if x['k']==k and x['e']=='premier']
        if q: print(f'{k:9}',' '.join(f'{x["d"]:.0f}m/{x["an"]:.0f}°:{x["w"]:.0f}%/{x["h"]:.0f}px/{x["f"]:.1f}' for x in q))
if __name__=='__main__': asyncio.run(main())
