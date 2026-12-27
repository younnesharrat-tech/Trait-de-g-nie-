# Le nom du joueur : demandé à la création (premier onglet), et une seule fois à qui avait commencé sa carrière avec « Génie ». Captures nom_*.png, planche nom.png
import asyncio
from PIL import Image
from shot import *
async def main():
    I=[]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'nom':0,'av':0},'av':{'name':'Génie'}}); ev=pg.evaluate
        async def s(n): await pg.wait_for_timeout(450); await ev(STEP,2); await pg.screenshot(path=f'nom_{n}.png'); I.append(Image.open(f'nom_{n}.png').convert('RGB'))
        B="()=>[edS.disabled,edS.textContent,TG.api.save.av.name]"
        await s(0); await ev("()=>bCar.click()"); await s(1); r=await ev(B); print('création',r); assert r==[True,'Écris son nom',''],r
        # on saute l'onglet : à la fin, on y revient
        await ev("()=>{const L=document.querySelectorAll('#edn button');L[L.length-1].click()}"); await ev("()=>document.querySelector('#nl [data-v=ma]').click()"); await ev("()=>edS.click()"); r=await ev("()=>[document.querySelector('#edn [aria-selected=true]').textContent,edS.textContent]"); print('nom oublié',r); assert r==['Tête','Écris son nom'],r
        await pg.fill('#f_name',' Yanis '); await s(2); r=await ev(B); print('écrit',r); assert not r[0]
        for i in range(4):
            if await ev("()=>TG.api.G.scr")!='ed': break
            await ev("()=>edS.click()"); await pg.wait_for_timeout(200)
        r=await ev("()=>[TG.api.save.av.name,TG.api.save.seen.nom,document.querySelector('#chd h2').textContent]"); print('gardé',r); assert r[:2]==['Yanis',1],r; await pg.context.close()
        # carrière déjà commencée
        car=None; b2,pg,logs2=await boot(p,360,740); car=await pg.evaluate("()=>{const c=TG.Car.create(5,null,'ma');c.seed=31;TG.Car.start(c);return JSON.parse(JSON.stringify(c))}"); await b2.close()
        b,pg,logs3=await boot(p,360,740,storage={'car':car,'seen':{'nom':0,'av':1},'av':{'name':'Génie','nat':'ma','hair':4}}); ev=pg.evaluate
        await ev("()=>bCar.click()"); await s(3); r=await ev("()=>[document.querySelector('#card h2').textContent,nmO.disabled]"); print('carte',r); assert r[1]
        await pg.fill('#nmI','Yanis'); await s(4); await pg.keyboard.press('Enter'); await s(5); r=await ev("()=>[TG.api.save.av.name,TG.api.G.scr,JSON.parse(localStorage.getItem('trait-de-genie-1')).av.name]"); print('ensuite',r); assert r==['Yanis','club','Yanis'],r
        await ev("()=>TG.api.home()"); await ev("()=>bCar.click()"); assert await ev("()=>TG.api.G.scr")=='club','redemandé'
        S=Image.new('RGB',(243*6,493)); [S.paste(x.resize((240,493)),(k*243,0)) for k,x in enumerate(I)]; S.save('nom.png'); print([x[:300] for x in logs+logs2+logs3 if x.startswith('ERR')]); await b.close()
asyncio.run(main())
