# Filme de vraies actions tracées au doigt, à vitesse réelle : une planche PNG et une vidéo par scène.
# python3 film.py [scène…]
import asyncio,io,sys,shutil,subprocess,os
from shot import *
from gestes import *
from PIL import Image
# niveau, déplacements [points, but, puissance]
SC={'milieu':(0,[[[0,9]],[.6,1.2]],.5),'plongeon':(0,[[[1,9]],[2.5,1.0]],.5),'haut':(0,[[[-1,9]],[-2.4,2.3]],.5),'coin':(0,[[[1.5,9]],[3.9,.5]],.95),'lucarne':(0,[[[-1.6,9]],[-3.9,2.5]],.95),
 'enroule':(3,[[[3.6,17],[5.4,12.5],[5,6]],[2.8,.9]],.5),'flottante':(0,[[[1.4,14.5],[-1.3,11.5],[1.4,8.5],[-1.3,5.5]],[2.9,1.6]],.5),'mur':(8,[[[2.2,10]],[-2.6,2.2]],.5),'passe':(2,[[[.6,19],[1,12]],None],.5),'tendue':(1,[[[0,20],[5.2,14.4]],None],.9),'dehors':(0,[[[2,9]],[5.6,1]],.5)}
async def scene(p,n):
    lv,(pts,goal),fs=SC[n]
    b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1}})
    await pg.evaluate("n=>{TG.G.bg=false;TG.api.startLevel(n)}",lv);await pg.evaluate(STEP,70)
    r=await pg.evaluate(DRAG.replace("fs=high===false?.65:.5",f"fs={fs}"),['ball',pts,goal,False,False]);F=[]
    async def cap(k):
        for _ in range(k): await pg.evaluate("()=>{const A=TG.api;for(let i=0;i<2;i++)A.tick(1/60);A.render()}");F.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
    await cap(8);nom=await pg.evaluate("()=>document.getElementById('geste').textContent+' '+document.getElementById('geste').className");await pg.evaluate("()=>window.__rel()");await cap(42)
    s=await pg.evaluate("()=>{const s=TG.G.sim,k=s.P[s.k];return [s.phase,s.why,s.S.high,k.anim,+(k.d||0).toFixed(2),+(k.T||0).toFixed(2),+(k.miss||0).toFixed(2)]}")
    W,H=F[0].size;G=F[7:36:1][:24];w=230;h=int(w*H/W);im=Image.new('RGB',(8*w,3*h))
    for i,f in enumerate(G): im.paste(f.resize((w,h)),(i%8*w,i//8*h))
    im.save(f'film_{n}.png');print(n,nom,r,s,[x[:300] for x in logs if 'GPU' not in x and 'deprec' not in x and x.strip()])
    ff=shutil.which('ffmpeg')
    if ff:
        q=subprocess.Popen([ff,'-y','-loglevel','error','-f','image2pipe','-r','30','-c:v','png','-i','-','-pix_fmt','yuv420p',f'film_{n}.mp4'],stdin=subprocess.PIPE)
        for f in F: f.crop((0,0,W//2*2,H//2*2)).save(q.stdin,'PNG')
        q.stdin.close();q.wait()
    await b.close()
async def main():
    N=sys.argv[1:] or list(SC)
    async with async_playwright() as p:
        for i in range(0,len(N),3): await asyncio.gather(*[scene(p,n) for n in N[i:i+3]])
asyncio.run(main())
