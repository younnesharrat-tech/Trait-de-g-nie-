# L'exemple joué à l'écran avant chaque leçon : réussit-il vraiment le geste qu'il montre ? Durée, et film image par image (ex_N.png).
# python3 exemples.py [1 7] [film] [h=640] [ips=30]   ips : images par seconde irrégulières, comme sur un vrai téléphone
import asyncio,io
from PIL import Image
from shot import *
PAS="n=>{const G=TG.G;for(let i=0;i<n&&G.ex&&!G.ex.z;i++)TG.api.tick((window.__dt||1/60)*(window.__dt?.7+.6*Math.random():1));TG.api.render();const X=G.ex;return [!!X&&!X.z,X?X.ok:0,X?X.f:'',X?X.i+'.'+X.ph:'',document.getElementById('tip').textContent,G.sim.why]}"
async def main():
    a=sys.argv[1:]; H=int(([x[2:] for x in a if x.startswith('h=')] or ['740'])[0]); n=[int(x) for x in a if x.isdigit()] or [1,99]; film='film' in a; ips=int(([x[4:] for x in a if x.startswith('ips=')] or ['0'])[0]); mal=[]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,H); ev=pg.evaluate; await ev("d=>{TG.api.save.seen.tuto=1;window.__dt=d}",1/ips if ips else 0)
        L=await ev("()=>TG.TUTO.map(l=>[l.n,l.reps?l.reps.length:1])")
        for i,(nom,reps) in enumerate(L):
            if not n[0]<=i+1<=n[-1]: continue
            for r in range(reps):
                await ev("([i,r])=>{TG.G.over=false;TG.api.startTuto(i,null,0,r)}",[i,r]); await pg.wait_for_timeout(20)
                if not await ev("()=>!!TG.G.ex"): print(i+1,nom,'pas d’exemple'); continue
                t=0; I=[]; T=[]; ok=False; f=''
                while t<16:
                    s=await ev(PAS,6 if film else 12); t+=.1 if film else .2; ok=s[1] or ok; f=s[2] or f
                    if s[4] not in T: T.append(s[4])
                    if film and round(t*10)%4==0: await pg.wait_for_timeout(25); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((225,225*H//360)))
                    if not s[0]: break
                print(i+1,nom,f'{r+1}/{reps}' if reps>1 else '',round(t,1),'s','OK' if ok else 'RATÉ',f,s[5] or '',' | '.join(T)); 
                if not ok: mal.append((i+1,nom,r+1))
                if I:
                    c=9; S=Image.new('RGB',(c*228,-(-len(I)//c)*(I[0].height+3))); [S.paste(x,(k%c*228,k//c*(x.height+3))) for k,x in enumerate(I)]; S.save(f'ex_{i+1}_{r+1}.png')
        print([x[:300] for x in logs if x.startswith('ERR')],'exemples ratés :',mal); await b.close(); assert not mal
if __name__=="__main__": asyncio.run(main())
