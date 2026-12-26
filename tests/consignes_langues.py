# Dans chaque langue, à 360 px : les consignes du tutoriel tiennent-elles en quatre lignes, et celles des matchs en deux ? Change de langue sans recharger la page.
# python3 consignes_langues.py [de ru …]  ->  consignes_langues.png (deux consignes par langue)
import asyncio,io,sys
from PIL import Image
from shot import *
TIP="""()=>{const o=[],e=document.getElementById('tip'),s=e.innerHTML,q=(a,x)=>{e.innerHTML=(a?'<b>'+a+'</b>':'')+(x?(a?'<small>'+x+'</small>':'<b>'+x+'</b>'):'')};const L=[];TG.TUTO.forEach((Q,i)=>{L.push([i+1,Q.tip,Q.pq],[i+1,Q.tip,Q.no]);for(const x of Q.et||[])if(x)L.push([i+1,x,Q.ep]);for(const E of Q.ex||[])for(const x of E.t||[])L.push([i+1,'',x])});const R=[];return new Promise(async ok=>{for(const [i,a,x] of L){q(a,x||'');await 0;await 0;const h=e.getBoundingClientRect().height;if(h>104)R.push([i,Math.round(h),e.innerText.replace(/\\n+/g,' | ')])}e.innerHTML=s;ok(R)})}"""
CONS="""()=>new Promise(async ok=>{const e=document.getElementById('cons'),s=e.textContent,R=[];const L=[...Object.values(TG.AIDE||{}).flat(),...Object.values(TG.POURQUOI||{}).flat()].filter(x=>typeof x==='string');for(const x of L){e.textContent=x;await 0;await 0;const h=e.offsetHeight;if(h>62)R.push([h,e.innerText])}e.textContent=s;ok([L.length,R])})"""
async def main():
    async with async_playwright() as p:
        W,H=360,640; b,pg,l=await boot(p,W,H); ev=pg.evaluate; I=[]
        await ev("()=>{TG.api.save.seen.tuto=1;TG.api.save.seen.dri=9;TG.api.startTuto(0,null,2);TG.G.paused=true}")
        for c in sys.argv[1:] or await ev("()=>TG.Langue.LIST.map(q=>q[0])"):
            await ev("l=>TG.Langue.mettre(l)",c); await pg.wait_for_timeout(900 if await ev("()=>!!document.getElementById('f-'+TG.Langue.ALPHA[TG.Langue.code])") else 150); await ev("()=>document.fonts.ready.then(()=>1)")
            a=await ev(TIP); q=await ev(CONS); print(c,'tutoriel :',a or 'ok','· match :',q[1] or 'ok (%d)'%q[0])
            for i in (4,6): await ev("i=>{TG.G.over=false;TG.api.startTuto(i,null,2);for(let k=0;k<30;k++)TG.api.tick(1/60);TG.G.paused=true}",i); await pg.wait_for_timeout(60); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        print([x[:200] for x in l if x.startswith('ERR')]); n=8; h=-(-len(I)//n); im=Image.new('RGB',(n*(W+6),h*(H+6)))
        for i,x in enumerate(I): im.paste(x,(i%n*(W+6),i//n*(H+6)))
        im.save('consignes_langues.png'); await b.close()
asyncio.run(main())
