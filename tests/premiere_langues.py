# Les écrans de la première ouverture dans toutes les langues, à 360 px : langue, carrière expliquée, nation, « Repartir de zéro ». Quatre lignes au plus, rien de coupé. python3 premiere_langues.py 1|2|3 ; captures premiere_l1..3.png
import asyncio,io,sys
from shot import *
from PIL import Image
W,H=360,740; N=int(sys.argv[1]) if len(sys.argv)>1 else 1
VOIR=[['ar','de','ta','ja'],['el','ml','my','th'],['ru','hu','wo','zh']][N-1]
MES="""(sel)=>{const o=[],R=innerWidth;for(const e of document.querySelectorAll(sel)){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'||r.right>R+1||r.left<-1)o.push(e.textContent.slice(0,60))}return o}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,dpr=1); ev=pg.evaluate; I=[]; bad=[]
        L=await ev("()=>TG.Langue.LIST.map(q=>q[0])"); L=L[N-1::3]+[l for l in VOIR if l not in L[N-1::3]]
        async def s(l):
            if l in VOIR: await pg.wait_for_timeout(250); await ev(STEP,1); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        for l in L:
            await ev("l=>TG.Langue.mettre(l)",l); await ev("()=>document.fonts.ready")
            await ev("()=>TG.UI.langues(null)"); await pg.wait_for_timeout(120); r=await ev(MES,'#card h2,#card button,#card input'); r and bad.append((l,'langue',r)); await s(l)
            await ev("()=>TG.UI.regles(()=>TG.api.home())"); await pg.wait_for_timeout(120); r=await ev(MES,'#card h2,#card button,#card p'); r and bad.append((l,'carrière',r))
            r=await ev("()=>{const c=document.getElementById('card');return [c.scrollHeight-c.clientHeight,Math.max(...[...document.querySelectorAll('#card .reg p')].map(q=>Math.round((q.offsetHeight-q.firstChild.offsetHeight)/parseFloat(getComputedStyle(q).lineHeight))))]}"); (r[1]>4 or r[0]>60) and bad.append((l,'défile, lignes',r)); await s(l)
            await ev("()=>{delete TG.api.save.av.nat;TG.api.save.seen.av=0;TG.api.save.car=null;TG.UI.career()}"); await pg.wait_for_timeout(120); await ev("()=>{TG.api.save.av.name='';TG.UI.career()}"); await pg.wait_for_timeout(60); r=await ev(MES,'#edS,#edt,#edn button,#edo label'); r and bad.append((l,'tête',r)); await ev("()=>{TG.api.save.av.name='Samir'}"); await ev("()=>{edS.click();edS.click();edS.click()}"); r=await ev(MES,'#edS,#edo p,#edn button'); r and bad.append((l,'nation',r))
            await ev("()=>{TG.api.home();document.getElementById('bSet').click();document.getElementById('aNf').click()}"); await pg.wait_for_timeout(120); r=await ev(MES,'#card h2,#card button,#card p'); r and bad.append((l,'zéro',r)); await s(l)
        print(len(L),'langues'); [print(q) for q in bad]; print([l[:200] for l in logs if l.startswith('ERR')]); im=Image.new('RGB',(len(I)*(W+6),H)); [im.paste(q,(i*(W+6),0)) for i,q in enumerate(I)]; im.save(f'premiere_l{N}.png'); await b.close()
asyncio.run(main())
