# Homme ou femme : choisi en premier à la création, rien d'avance ; avec une joueuse, que des femmes sur le terrain (les deux équipes, les gardiennes) ; l'étoile au-dessus de son joueur. Planches sexe_editeur.png et sexe_match.png
import asyncio,io
from PIL import Image
from shot import *
from suivi import GO
F="()=>TG.api.squad.h.slice(0,TG.api.squad.n).map(h=>[!!h.a.f,h.a.beard&&!h.a.f?1:0])"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,dpr=2,storage={'av':{'name':'','f':None},'seen':{'tuto':1}}); ev=pg.evaluate; I=[]
        async def s(n=20): await ev(STEP,n); await pg.wait_for_timeout(120); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        def planche(n,c=6):
            S=Image.new('RGB',(363*c,-(-len(I)//c)*743)); [S.paste(x.resize((360,740)),(k%c*363,k//c*743)) for k,x in enumerate(I)]; S.save(n); I.clear()
        bt=lambda:ev("()=>[document.getElementById('edS').textContent,document.getElementById('edS').disabled]")
        await ev("()=>document.getElementById('bCar').click()"); await s(40); print(await bt()); assert (await bt())==['Homme ou femme ?',True]
        await pg.click('.sx button >> nth=1'); await s(40); print(await bt()); assert (await bt())==['Écris son nom',True]; assert await ev("()=>TG.api.save.av.f===1&&TG.api.save.av.hair===12&&TG.api.save.av.beard===0")
        assert not await ev("()=>[...document.querySelectorAll('#edo .lb')].some(e=>e.textContent==='Barbe')")
        await pg.fill('#f_name','Lina'); assert (await bt())==['Continuer',False]
        await ev("()=>{document.getElementById('edo').scrollTop=9999}"); await s(4); await pg.click('#edS'); await s(50)
        for k in (0,2): await pg.click(f'[data-k=sil] button >> nth={k}'); await s(20)
        # changer d'avis : la coiffure d'avant revient
        await ev("()=>{document.querySelector('[data-t=\"Tête\"]').click()}"); await pg.click('.sx button >> nth=0'); await s(30); assert await ev("()=>TG.api.save.av.f===0&&TG.api.save.av.hair===2&&TG.api.save.av.beard===1"); await pg.click('.sx button >> nth=1'); assert await ev("()=>TG.api.save.av.hair===12&&TG.api.save.av.sil===2")
        planche('sexe_editeur.png')
        for i,k in enumerate(['placee','corner','centre','cf','pen','touche']):
            if not i: await b.close(); b,pg,logs=await boot(p,360,740,dpr=2,storage={'seen':{'av':1,'tuto':1},'av':{'name':'Lina','f':1,'sil':1,'hair':12,'beard':0,'hc':3,'skin':2,'nat':'fr'}}); ev=pg.evaluate; await ev(GO)
            await ev("([k,i])=>{const L=TG.action(.4,40+i,{v:i%5,kind:k,hero:1,pk:TG.perks(TG.api.save.car.at)});go(L);let n=0;while(TG.G.sim.phase!=='aim'&&n++<300)TG.api.tick(1/60)}",[k,i]); await s(125); r=await ev(F); print(k,len(r),all(x[0] for x in r)); assert all(x[0] and not x[1] for x in r)
        planche('sexe_match.png'); print([x[:400] for x in logs if x.startswith('ERR')]); await b.close()
asyncio.run(main())
