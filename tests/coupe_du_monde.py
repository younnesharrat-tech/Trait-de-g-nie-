# Coupe du monde expliquée (réputation trop basse, prête dans deux saisons, cette saison), la carte « La carrière expliquée », la baisse à partir de 34 ans, la fin à 40 ans et le journal après un titre. coupe_du_monde_<l>.png
# python3 coupe_du_monde.py [largeur hauteur]
import asyncio,io,sys
from shot import *
from PIL import Image
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
MES="""()=>{const o=[],R=innerWidth;for(const e of document.querySelectorAll('#cbody *,#card *')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width&&(r.right>R+1||r.left<-1)&&!e.closest('.br'))o.push(e.className+' '+e.textContent.slice(0,30));}return o.slice(0,5)}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1},'av':{'name':'Génie','num':10,'hair':4,'hc':0,'skin':3,'beard':1,'nat':'ma'}}); ev=pg.evaluate; I=[]
        async def s(t=350):
            await pg.wait_for_timeout(t); await ev(STEP,2); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); d=await ev(MES); assert not d,('déborde',d)
        txt=lambda q:ev("q=>document.querySelector(q).innerText",q)
        async def car(sa,rep): await ev("([sa,rep])=>{const K=TG.Car,c=K.create(TG.LG.ma.D[0].ids[7],null,'ma');c.seed=4242;c.season=sa;c.age=16+sa;K.start(c);c.rep=rep;TG.api.save.car=c;TG.UI.hub('Compétitions')}",[sa,rep])
        await ev("()=>TG.UI.regles(()=>TG.api.home())"); t=await txt('#card'); print(t); assert 'Coupe du monde' in t and 'prolongation' in t; await s(500); print('défilement de la carte',await ev("()=>{const c=document.getElementById('card');return c.scrollHeight-c.clientHeight}"))
        for sa,rep,att in ((1,14,'Dans 3 saisons'),(2,80,'Dans 2 saisons'),(3,80,'Saison prochaine'),(4,80,'Sélectionné')):
            await car(sa,rep); await ev("()=>document.querySelector('[data-k=Nwc]').scrollIntoView({block:'center'})"); t=await txt('[data-k=Nwc]'); print('saison',sa,'réputation',rep,'|',t.replace('\n',' : ')); assert att in t
            if sa in (1,4): await s()
            await ev("()=>document.querySelector('[data-k=Nwc]').click()"); t=await txt('#cbody'); assert att in t and 'Comment y arriver' in t
            if sa in (1,2,4): await s()
        # fin de saison à 34, 38 puis 40 ans
        for sa,at in ((17,34),(21,38),(23,40)):
            await ev("""sa=>{const K=TG.Car,c=K.create(TG.LG.ma.D[0].ids[7],null,'ma');c.seed=99;c.season=sa;c.age=16+sa;K.start(c);c.rep=70;for(const k in c.at)c.at[k]=8;TG.api.save.car=c;let m;while(m=K.next(c))K.played(c,m,{us:2,them:1,g:1,a:1,style:3,miss:1,pen:0});{const f=c.fin=K.finish(c,'Samir');f.vs=1;if(f.to)f.to.vu=1;TG.UI.season()}}""",sa)
            t=await txt('#cbody'); r=await ev("()=>{const c=TG.api.save.car;return [c.fin.age,c.fin.us,c.fin.off.length,!!c.fin.fini,document.querySelectorAll('#cbody .cl button').length,c.at]}"); print(r); assert r[0]==at
            assert ('baissent' in t)==(at<40) and r[3]==(at==40) and (r[4]==0)==(at==40)
            await ev("()=>{const e=document.getElementById('cbody');e.scrollTop=e.scrollHeight}"); await s()
        await ev("()=>document.querySelector('#cEnd').click()"); t=await txt('#card'); print(t.replace('\n',' | ')); assert '40 ans' in t and not await pg.query_selector('#aN'); await s()
        # journal : le titre gagné la saison passée, puis une finale gagnée
        await ev("()=>{const K=TG.Car,c=K.create(TG.LG.ma.D[0].ids[7],null,'ma');c.pal.push({s:1,t:'Champion · Maroc',c:c.club},{s:1,t:'Coupe du monde · Maroc',c:c.club},{s:1,t:'Meilleur buteur',c:c.club});c.season=2;K.start(c);TG.api.save.car=c;TG.UI.hub('Match')}"); t=await txt('.jo'); print('journal',t.replace('\n',' | ')); assert 'Maroc soulève le trophée' in t; await ev("()=>document.querySelector('.jo').scrollIntoView({block:'center'})"); await s()
        r=[l[:300] for l in logs if l.startswith('ERR')]; print('erreurs',r); assert not r; await b.close(); n=7; h=-(-len(I)//n); im=Image.new('RGB',(n*(W+8),h*(H+8)))
        for i,q in enumerate(I): im.paste(q.resize((W,H)),(i%n*(W+8),i//n*(H+8)))
        im.save(f'coupe_du_monde_{W}.png'); print(im.size)
asyncio.run(main())
