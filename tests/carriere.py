# Vie de la carrière à l'écran : moment à choix, club, argent, ma carrière, fin de match, bilan de saison, Trait d'or, retraite. carriere_<l>.png.
import asyncio,io,sys
from shot import *
from PIL import Image
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,800)
DEB="""()=>{const K=TG.Car,V=TG.Vie,c=K.create(21,null,'fr');c.seed=4242;c.rep=60;K.start(c);TG.api.save.car=c;let m,i=0;while(i++<7&&(m=K.next(c))){V.moment(c,m);V.choix(c,m,0);K.played(c,m,{us:3,them:1,g:2,a:1,style:2,miss:1,pen:0,co:1,ck:'win'})}c.vi.or=900;TG.UI.hub('Match')}"""
CTA="()=>{const b=document.getElementById('cPl');return b?Math.round(b.getBoundingClientRect().bottom):0}"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1},'av':{'name':'Génie','num':10,'hair':4,'hc':0,'skin':3,'beard':1,'nat':'fr'}}); I=[]
        async def s(t=350): await pg.wait_for_timeout(t); await pg.evaluate(STEP,2); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        async def bas(): await pg.evaluate("()=>{const e=document.getElementById('cbody');e.scrollTop=e.scrollHeight}")
        async def clic(q): await pg.evaluate("q=>document.querySelector(q).click()",q)
        ev=pg.evaluate; await ev(DEB); print('moment',await ev("()=>TG.api.save.car.vi.mo"),'bas du bouton Jouer',await ev(CTA)); await s(900)
        await ev("()=>{const c=TG.api.save.car,K=TG.Car,V=TG.Vie,m=K.next(c);V.moment(c,m);c.vi.mo='duo';c.vi.mr=null;TG.UI.hub('Match');document.getElementById('cbody').scrollTop=170}"); await s()
        if await pg.query_selector('[data-m]'): await clic('[data-m="0"]'); await s()
        await bas(); await s(); await ev("()=>TG.UI.hub('Club')"); await s(); await bas(); await s()
        for v in ('ent','car','eff'):
            await ev("()=>TG.UI.hub('Club')"); await clic(f'.cp[data-v="{v}"]'); await s()
            if v=='ent': await clic('[data-b="tr"]'); await clic('[data-b="mai"]'); await bas(); await s(); print('achats',await ev("()=>{const v=TG.api.save.car.vi;return [v.en,v.pr,Math.round(v.or)]}"))
            if v=='car': await bas(); await s()
        # fin de saison, avec le Trait d'or
        await ev("""()=>{const K=TG.Car,V=TG.Vie,c=TG.api.save.car;c.club=30;c.season=8;c.age=24;K.start(c);let m;while(m=K.next(c)){V.moment(c,m);K.played(c,m,{us:4,them:1,g:3,a:1,style:4,miss:0,pen:0,co:1,ck:'win'})}c.fin=K.finish(c,'Génie');c.fin.vs=1;TG.UI.season()}"""); print('Trait d’or',await ev("()=>TG.api.save.car.fin.to.pos"))
        await pg.wait_for_timeout(900); await s(4200); await pg.wait_for_timeout(9500); await s(1500); print('fini',await ev("()=>TG.G.scr"))
        if await ev("()=>TG.G.scr!=='sac'"): await clic('#tS'); await pg.wait_for_timeout(900)
        if await ev("()=>TG.G.scr==='sac'"): await ev("()=>{for(let i=0;i<800;i++)TG.api.tick(1/40)}"); await s(900); await clic('#saC')
        await pg.wait_for_timeout(900); await s(); await bas(); await s()
        await ev("()=>{const c=TG.api.save.car;c.fin.stop=true;TG.UI.season()}"); await clic('#cEnd'); await s(); await clic('#aY'); await ev("()=>TG.UI.choose()"); await bas(); await s()
        print([l[:400] for l in logs if l.startswith('ERR')]); await b.close(); n=len(I) if W<H else 4; h=-(-len(I)//n); im=Image.new('RGB',(n*(W+8),h*(H+8)))
        for i,q in enumerate(I): im.paste(q.resize((W,H)),(i%n*(W+8),i//n*(H+8)))
        im.save(f'carriere_{W}.png'); print(im.size)
asyncio.run(main())
