# Action « Zoom et caméra » du tutoriel : l'exemple, un seul doigt, un vrai pincement à deux doigts, puis le bouton. Le zoom du joueur ne doit pas changer. Planche zoom_tuto.png
import asyncio,io
from PIL import Image
from shot import *
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
E_="""([t,id,x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true}))"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'zm':1.3}); ev=pg.evaluate; I=[]
        async def s(n=2): await ev(T_,n); await pg.wait_for_timeout(60); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        D="()=>{const c=TG.G.cam;return [document.getElementById('tip').innerText.replace(/\\n+/g,' | '),+(TG.G.zt||0).toFixed(2),TG.G.ek|0,!!TG.G.ex,TG.api.save.zm,document.getElementById('bCam').classList.contains('pulse'),TG.G.tw|0,+TG.api.cam.position.distanceTo(TG.G.cl).toFixed(1)]}"
        await ev("()=>{TG.api.save.seen.tuto=1;TG.api.startTuto(9,null,0)}"); assert (await ev("()=>TG.G.L.n"))=='Zoom et caméra'
        for k in range(12):
            await s(42); print('exemple',await ev(D))
            if not await ev("()=>!!TG.G.ex&&!TG.G.ex.z"): break
        await pg.wait_for_timeout(900); r=await ev(D); print('à toi',r); assert not r[3] and r[2]==0; await s(70); await s(30)
        await ev(E_,['pointerdown',1,180,400]); await ev(T_,6); await ev(E_,['pointerup',1,180,400]); await s(4); r=await ev(D); print('un doigt',r); assert r[2]==0
        async def pince(a,z):
            await ev(E_,['pointerdown',1,180-a,400]); await ev(T_,2); await ev(E_,['pointerdown',2,180+a,360])
            for k in range(13): u=a+(z-a)*k/12; await ev(E_,['pointermove',1,180-u,400]); await ev(E_,['pointermove',2,180+u,360]); await ev(T_,2)
            await s(12); await ev(E_,['pointerup',1,180-z,400]); await ev(E_,['pointerup',2,180+z,360]); await ev(T_,2)
        await pince(50,53); r=await ev(D); print('à peine',r); assert r[2]==0
        await pince(48,95); r=await ev(D); print('zoomé',r); assert r[2]==1 and r[1]>1.4 and r[5]; await s(50)
        await pg.click('#bCam',force=True); await s(40); r=await ev(D); print('bouton',r); assert r[6]==1; assert await ev("()=>TG.api.save.seen.tl>>9&1")
        assert await ev("()=>TG.api.save.zm")==1.3,'le zoom du joueur a changé'
        S=Image.new('RGB',(243*8,-(-len(I)//8)*496)); [S.paste(x.resize((240,493)),(k%8*243,k//8*496)) for k,x in enumerate(I)]; S.save('zoom_tuto.png'); print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
asyncio.run(main())
