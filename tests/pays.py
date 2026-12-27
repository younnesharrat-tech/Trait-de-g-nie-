# Choix du pays puis de la langue, au doigt : première ouverture, recherche, pays à une ou plusieurs langues, toutes les langues, drapeaux moitié-moitié. pays_<l>.png. python3 pays.py [largeur hauteur]
import asyncio,io,sys
from shot import *
from PIL import Image
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,dpr=2); I=[]; ev=pg.evaluate
        async def s(t=350): await pg.wait_for_timeout(t); await ev(STEP,2); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        LG="()=>[TG.Langue.code,TG.api.save.pays,document.querySelector('#sheet').offsetParent!==null||getComputedStyle(document.getElementById('sheet')).display!=='none',document.querySelector('#card h2')&&document.querySelector('#card h2').textContent]"
        await ev("()=>{delete TG.api.save.pays;TG.UI.langues(null,1)}"); await s(900); print('ouverture',await ev(LG))
        n=await ev("()=>{const o={};for(const k of TG.Pays.L){document.querySelector(`#qk [data-k=\"${k}\"]`).click();o[k]=document.querySelectorAll('#ql button').length}return o}"); print('pays',n,sum(n.values())); assert sum(n.values())==191,n
        await ev("()=>document.querySelector('#qk [data-k=\"Afrique\"]').click()"); await s()
        await pg.fill('#qs','bres'); r=await ev("()=>[...document.querySelectorAll('#ql button')].map(b=>b.dataset.c)"); print('recherche « bres »',r); assert r==['br']
        await s(); await pg.click('#ql button'); await pg.wait_for_timeout(500); r=await ev(LG); print('Brésil',r); assert r[0]=='pt' and r[1]=='br'; await s()
        await ev("()=>TG.UI.langues(null)"); await s(); await pg.fill('#qs','suic'); r=await ev("()=>[...document.querySelectorAll('#ql button')].map(b=>b.dataset.c)"); print('Suisse en portugais',r); assert r==['ch']
        await pg.click('#ql button'); await s(); print('Suisse',await ev(LG)); await pg.click('#ql [data-k="de"]'); await pg.wait_for_timeout(500); r=await ev(LG); print('allemand',r); assert r[0]=='de' and r[1]=='ch'
        await ev("()=>TG.UI.langues(null)"); await pg.click('#aT'); await s(); await ev("()=>{const c=document.getElementById('card');c.scrollTop=c.scrollHeight}"); await s()
        r=await ev("()=>{const L=TG.Langue.LIST.filter(q=>q[2][0]!=='=').map(q=>q[0]),o=[];for(const c in TG.Pays.P){const g=TG.Pays.langues(c);if(!g.length)o.push(c)}return [L.filter(l=>!TG.Pays.FL[l]),o]}"); print('langues sans drapeau',r[0],'· pays dont la langue manque encore',len(r[1]),r[1]); assert not r[0]
        o=await ev("()=>[...document.querySelectorAll('#card button')].filter(b=>b.getBoundingClientRect().height<43).length"); assert not o,('boutons trop petits',o)
        await ev("()=>TG.Langue.mettre('fr')"); print([l[:300] for l in logs if l.startswith('ERR')]); await b.close(); n=len(I); im=Image.new('RGB',(n*(W+8),H))
        for i,q in enumerate(I): im.paste(q.resize((W,H)),(i*(W+8),0))
        im.save(f'pays_{W}.png'); I[0].save('pays_1.png'); I[-1].save('pays_2.png'); print(im.size)
asyncio.run(main())
