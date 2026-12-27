# La nationalité : toutes les nations, triées, cherchables, puis les trois championnats de départ. nations.png. python3 nations.py [largeur hauteur]
# python3 nations.py langues 1|2|3 : la liste dans un tiers des langues (nom oublié, qui déborde, trois lignes, doublon) ; nations_xx.png pour quelques-unes.
import asyncio,io,sys
from shot import *
from PIL import Image
LG=int(sys.argv[2]) if sys.argv[1:2]==['langues'] else 0
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 and not LG else (360,740)
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,dpr=1); I=[]; ev=pg.evaluate
        async def s(t=350): await pg.wait_for_timeout(t); await ev(STEP,2); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        await ev("()=>{window.__live=false;TG.api.save.car=null;TG.api.save.av.nat='';TG.menus&&0;const s=document.getElementById('bSet');TG.api.home();}")
        await ev("()=>{const q=[...document.querySelectorAll('button')].find(b=>/Carrière/.test(b.textContent)&&b.offsetParent);q.click()}"); await pg.wait_for_timeout(700)
        for t in range(4):
            if await ev("()=>!!document.getElementById('ns')"): break
            await pg.click('#edS'); await pg.wait_for_timeout(350)
        if LG:
            Q=(await ev("()=>TG.Langue.LIST.map(q=>q.l||q[0])"))[LG-1::3]; bad=0; print(len(Q),'langues')
            for l in Q:
                await ev("async l=>{TG.api.save.lang=await TG.Langue.mettre(l);document.querySelector('#edn [data-t=Tenue]').click();document.querySelector('#edn [data-t=Nation]').click()}",l); await pg.wait_for_timeout(260)
                r=await ev("()=>{const L=[...document.querySelectorAll('#nl button')],S=L.map(b=>b.querySelector('span')),t=S.map(b=>b.textContent),lh=S.map(q=>Math.round(q.getBoundingClientRect().height/parseFloat(getComputedStyle(q).lineHeight)));return [L.length,t.filter((x,i)=>t.indexOf(x)!==i),t.filter((x,i)=>L[i].scrollWidth>L[i].clientWidth+1),t.filter((x,i)=>lh[i]>2),document.getElementById('ns').placeholder,L.some(b=>b.scrollWidth>b.clientWidth+1)]}")
                if r[0]!=194 or r[1] or r[2] or r[3] or r[4]=='Chercher un pays' and l!='fr': bad+=1; print(l,r)
                if l in('ar','ja','de','ta','ru','my'): await pg.screenshot(path=f'nations_{l}.png')
            r=[l[:300] for l in logs if l.startswith('ERR')]; print('à revoir',bad,'erreurs',r); await b.close(); return
        r=await ev("()=>{const L=[...document.querySelectorAll('#nl button')],t=L.map(b=>b.textContent);return [L.length,t.every((x,i)=>!i||t[i-1].localeCompare(x,'fr')<=0),t.filter((x,i)=>t.indexOf(x)!==i),L.filter(b=>b.getBoundingClientRect().height<43).length,L.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent),L.filter(b=>!b.querySelector('svg,i,img,span')).length]}"); print('nations, triées, doublons, trop petites, qui débordent',r); assert r[0]==194 and r[1] and not r[2] and not r[3] and not r[4]
        await s()
        for q,k in (('armen','am'),('Coree','kr'),('GERMANY','de'),('sao','st'),('zzz','')):
            await pg.fill('#ns',q); r=await ev("()=>[...document.querySelectorAll('#nl button')].map(b=>b.dataset.v)"); print(' recherche',q,r[:5]); assert (r and r[0]==k) if k else not r,(q,r)
        await pg.fill('#ns','arm'); await s(); await pg.click('#nl button'); await s()
        r=await ev("()=>[TG.api.save.av.nat,edS.disabled]"); assert r==['am',False],r
        await pg.click('#edS'); await s(700)
        print('où débuter',await ev("()=>[...document.querySelectorAll('#cbody button')].map(b=>b.textContent).slice(0,8)")); await ev("()=>document.querySelector('#cbody .cl button').click()"); await s(600)
        im=Image.new('RGB',(len(I)*(W+8),H))
        for i,q in enumerate(I): im.paste(q.resize((W,H)),(i*(W+8),0))
        im.save('nations.png'); r=[l[:300] for l in logs if l.startswith('ERR')]; print('erreurs',r); assert not r; await b.close()
asyncio.run(main())
