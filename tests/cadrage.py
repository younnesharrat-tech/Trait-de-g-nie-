# Pendant la visée, voit-on ses coéquipiers ? Part des joueurs utiles (non hors-jeu, à moins de 26 m) entiers à l'image, ou au moins une pastille au bord, distance de la caméra, par situation.
# python3 cadrage.py [360 740] [situations…]
import asyncio
from shot import *
from suivi import GO
JS="""([kinds,sds])=>{const A=TG.api,G=TG.G,W=innerWidth,H=innerHeight,O={};for(const kind of kinds)for(const sd of sds){go(TG.action(.4,sd,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)}));const f=()=>A.tick(1/40);let k=0;while((G.sim.phase!=='aim'||k<70)&&k++<260)f();const s=G.sim;if(s.phase!=='aim')continue;
 const o=O[kind]||(O[kind]={n:0,ok:0,bord:0,d:0,m:0,past:0}),R=[...document.querySelectorAll('.ep.on b')].map(e=>+e.textContent);for(const p of s.P)if(p.team===0&&p.i!==s.c&&!p.bg&&Math.hypot(p.x-s.b.x,p.z-s.b.z)<26){const q=A.toScreen(p.x,1,p.z);o.n++;if(q.x>12&&q.x<W-12&&q.y>70&&q.y<H-30)o.ok++;else if(R.includes(p.nu))o.past++;if(q.x>12&&q.x<W-12&&q.y>70&&q.y<H-30);else if(q.x>-14&&q.x<W+14)o.bord++}const c=G.cp;o.d+=Math.hypot(c.x-s.b.x,c.y,c.z-s.b.z);o.m++}return O}"""
async def un(p,W,H,L):
    b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); r=await pg.evaluate(JS,[L,[3,11,25,60,88]]); await b.close(); return r,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    a=sys.argv[1:]; W,H=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (360,740); K=a or 'place dosdef bas loin aile contre cf cfx corner centre duel dos vol second tir'.split()
    async with async_playwright() as p: R=await asyncio.gather(*[un(p,W,H,K[i::4]) for i in range(4) if K[i::4]])
    D={}; [D.update(r) for r,e in R]; [print(e) for r,e in R if e]; n=ok=pa=0
    for k in K:
        if k in D: d=D[k]; n+=d['n']; ok+=d['ok']; pa+=d['past']; print(f"{k:9s} visibles {100*d['ok']/max(1,d['n']):4.0f}%  au bord {100*d['bord']/max(1,d['n']):3.0f}%  pastille {100*d['past']/max(1,d['n']):3.0f}%  caméra à {d['d']/d['m']:.0f} m du ballon")
    print(f'total {100*ok/n:.0f}% à l’image, {100*(ok+pa)/n:.0f}% avec les pastilles, de {n}')
if __name__=='__main__': asyncio.run(main())
