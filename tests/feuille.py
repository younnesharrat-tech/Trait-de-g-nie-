# Début et fin de match (consigne du coach, buteurs, faits marquants) en 390, 360 et paysage. feuille.png. Affiche hauteur du contenu, hauteur visible : les deux doivent être égales.
import asyncio,io
from shot import *
from PIL import Image
FIN="""([us,th,k])=>{const G=TG.G,M=G.match,E=M.P.ev;M.us=us;M.them=th;M.g=Math.max(0,us-1);M.a=1;const N=['Lemaire','Novak'];M.gl=[];for(let i=0;i<us;i++)M.gl.push({m:12+i*19,n:i<us-1?'Génie':N[i%2],h:i<us-1?1:0,k:'cf',S:{dist:22,curve:2,ex:3,passes:2,volley:1}});M.tb=[];for(let i=0;i<th;i++)M.tb.push({m:20+i*25,n:['Marin','Berthier'][i%2]});M.i=E.length;}"""
async def un(p,W,H,us,th,g):
    b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1},'av':{'name':'Génie','num':10,'hair':4,'hc':0,'skin':3,'beard':1,'nat':'fr'}}); ims=[]
    async def s(): ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
    await pg.evaluate("g=>{const c=TG.Car.create(12,null,'fr');c.seed=77;TG.Car.start(c);c.cf=3;c.tot.g=g;c.tot.m=9;TG.api.save.car=c;TG.UI.hub('Match');TG.UI.kickoff()}",g)
    await pg.wait_for_timeout(1700); await s()
    await pg.evaluate(FIN,[us,th,0]); await pg.wait_for_timeout(3400); await s(); print(await pg.evaluate("()=>{const e=document.getElementById('card');return [e.scrollHeight,e.clientHeight,TG.api.save.car.cf,TG.api.save.car.pts]}"),[l for l in logs if l.startswith('ERR')]); await b.close(); return ims
async def main():
    async with async_playwright() as p:
        R=await asyncio.gather(un(p,390,800,4,2,8),un(p,360,640,0,3,0),un(p,800,390,2,1,0))
        L=sum(R,[]); im=Image.new('RGB',(sum(i.width+8 for i in L),800)); x=0
        for i in L: im.paste(i,(x,0)); x+=i.width+8
        im.save('feuille.png'); print(im.size)
asyncio.run(main())
