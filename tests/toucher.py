# Toucher un coéquipier en match : ce que le jeu dit (toucher sans tracer, tracer sa course, une fois lancé), et la toute première tête. Captures toucher_*.png, planche toucher.png
# python3 toucher.py [graine=5]
import asyncio,io
from PIL import Image
from shot import *
from suivi import GO
from tetes import CENTRE
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
VU="()=>{const t=e=>{const x=document.getElementById(e);return x.classList.contains('on')?x.textContent:''};return {carte:t('tip'),bas:t('cons'),mot:t('geste'),doigt:document.getElementById('hand').style.display!=='none',fleche:TG.G.world?TG.G.world.fleche.visible:null}}"
DO="""([k,x,y])=>{const cv=document.getElementById('cv');cv.dispatchEvent(new PointerEvent(k,{pointerId:6,clientX:x,clientY:y,bubbles:true}))}"""
async def main():
    g=int(([x[7:] for x in sys.argv if x.startswith('graine=')] or ['5'])[0]); I=[]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{}}); ev=pg.evaluate; await ev(GO)
        async def cap(n): await pg.wait_for_timeout(330); await pg.screenshot(path=f'toucher_{n}.png'); I.append(Image.open(f'toucher_{n}.png').convert('RGB')); r=await ev(VU); print(n,r); return r
        await ev("(g)=>{const A=TG.api;go(TG.action(.2,g*31,{v:1,kind:'place',hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));for(let i=0;i<150;i++)A.tick(1/60);A.render()}",g)
        q=await ev("()=>{const s=TG.G.sim,A=TG.api;let m=null,d=1e9;for(const p of s.P)if(!p.team&&!p.g&&p.i!==s.c){const e=A.toScreen(p.x,.9,p.z),l=Math.hypot(p.x-s.b.x,p.z-s.b.z);if(e.x>70&&e.x<290&&e.y>120&&e.y<600&&l>7&&l<d){d=l;m=[e.x,e.y,p.i]}}return m}"); assert q,'aucun coéquipier à l’image'
        await cap(0); await ev(DO,['pointerdown',q[0],q[1]]); await ev(T_,3); r=await cap(1); assert 'Relance' in r['mot'],r
        await ev(DO,['pointerup',q[0],q[1]]); await ev(T_,50); r=await cap(2); assert 'Relance' in r['carte'] and r['doigt'],r
        await ev(T_,30); await cap(3); q=await ev("i=>{const p=TG.G.sim.P[i],e=TG.api.toScreen(p.x,.9,p.z);return [e.x,e.y,i]}",q[2])
        await ev(DO,['pointerdown',q[0],q[1]])
        for i in range(1,13): await ev(DO,['pointermove',q[0]+(180-q[0])*i/16,q[1]-i*9]); await ev(T_,2)
        await cap(4); await ev(DO,['pointerup',q[0]+(180-q[0])*12/16,q[1]-108]); await ev(T_,55); r=await cap(5); assert 'Il court' in r['bas'] and not r['carte'],r
        i=0; r=''
        while isinstance(r,str) and i<12: r=await ev(CENTRE,['centre',g+i*7,.3]); i+=1
        print(r); await cap(6); await ev(T_,60); r=await cap(7); assert 's’arrête' in r['bas'] and r['doigt'],r
        await ev(T_,300); assert await ev("()=>TG.tt.on"),'la première fois, le temps doit attendre'
        S=Image.new('RGB',(243*4,503*2)); [S.paste(x.resize((240,493)),(k%4*243,k//4*503)) for k,x in enumerate(I)]; S.save('toucher.png')
        print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=="__main__": asyncio.run(main())
