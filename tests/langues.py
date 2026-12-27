# Tous les écrans dans une langue : textes oubliés, textes qui débordent, et des captures à regarder. langues.py en 1|2|3 [360 740] → langues_en_1.png (1 menus, 2 carrière, 3 match et saison)
import asyncio,io,sys,os
os.environ['LANGUE']=sys.argv[1] if len(sys.argv)>1 else 'en'
from shot import *
from PIL import Image
L=os.environ['LANGUE']; P=int(sys.argv[2]) if len(sys.argv)>2 else 0; W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (360,740)
# Un texte déborde s'il sort de l'écran ou s'il est coupé par sa boîte.
DEB="""()=>{const o=[],W=innerWidth,v=document.querySelector('.scr.on')||document.body;const w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t)continue;const e=n.parentElement,cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0||!e.offsetParent&&cs.position!=='fixed')continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(!b.width)continue;let c=e;while(c&&!/hidden|auto|scroll/.test(getComputedStyle(c).overflowX))c=c.parentElement;const q=c&&c!==document.body?c.getBoundingClientRect():{left:0,right:W};if(cs.textOverflow==='ellipsis'){if(e.scrollWidth>e.clientWidth+1)o.push('… '+t.slice(0,60));continue}if(b.right>q.right+2||b.left<q.left-2||b.right>W+1||b.left<-1)o.push(t.slice(0,60)+' ['+Math.round(b.left)+'→'+Math.round(b.right)+' dans '+Math.round(q.left)+'→'+Math.round(q.right)+']')}return [...new Set(o)]}"""
# Deux textes qui se chevauchent.
CHE="""()=>{const v=document.querySelector('.scr.on')||document.body,w=document.createTreeWalker(v,NodeFilter.SHOW_TEXT),R=[];let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t)continue;const e=n.parentElement,cs=getComputedStyle(e);if(cs.visibility==='hidden'||!e.offsetParent&&cs.position!=='fixed')continue;const r=document.createRange();r.selectNodeContents(n);let l=0,q=0,d=innerWidth,b=innerHeight;for(let c=e;c&&c!==document.body;c=c.parentElement)if(/hidden|auto|scroll/.test(getComputedStyle(c).overflowY)){const k=c.getBoundingClientRect();l=Math.max(l,k.left);q=Math.max(q,k.top);d=Math.min(d,k.right);b=Math.min(b,k.bottom)}for(const k of r.getClientRects()){const a={t,e,l:Math.max(l,k.left),h:Math.max(q,k.top)+k.height*.2,d:Math.min(d,k.right),b:Math.min(b,k.bottom-k.height*.2)};if(a.d-a.l>3&&a.b-a.h>3)R.push(a)}}const o=[];for(let i=0;i<R.length;i++)for(let j=0;j<i;j++){const a=R[i],c=R[j];if(a.t!==c.t&&Math.min(a.d,c.d)-Math.max(a.l,c.l)>3&&Math.min(a.b,c.b)-Math.max(a.h,c.h)>3)o.push(c.t.slice(0,30)+' × '+a.t.slice(0,30))}return [...new Set(o)]}"""
MISS="()=>{const K=TG.Car,noms=new Set(['vs'].concat(TG.Langue.LIST.map(q=>q[1])));for(const c of TG.CLUBS){noms.add(c.n);noms.add(c.s);for(const p of TG.squadOf(c))noms.add(p.n)}for(const n of TG.NATS){noms.add(n.s);for(const o of [0,100]){const c=K.club(null,n.id+o);if(c){noms.add(c.s);for(const p of TG.squadOf(c))noms.add(p.n)}}}const s=TG.api.save;noms.add(s.av.name);if(s.car&&s.car.sc)for(const q of s.car.sc)noms.add(q.n);return [...TG.Langue.miss].filter(t=>!noms.has(t)&&!/^[A-Z]{2,3}$/.test(t)&&!/^[\\d.,+−-]+ ?[kM]€$/.test(t))}"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1,'tv':4},'av':{'name':'Génie','num':10,'hair':4,'hc':0,'skin':3,'beard':1,'nat':'fr'}}); I=[]; ev=pg.evaluate; D={}
        await pg.wait_for_timeout(500)
        async def s(n,t=300):
            await pg.wait_for_timeout(t); await ev(STEP,2); d=await ev(DEB)+await ev(CHE)
            if d: D[n]=d
            I.append((n,Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')))
        async def clic(q): await ev("q=>document.querySelector(q).click()",q)
        async def bas(e='cbody'): await ev("e=>{const q=document.getElementById(e);q.scrollTop=q.scrollHeight}",e)
        if P in (0,1):
            await s('accueil',700); await clic('#bLg'); await s('langues'); await clic('#aO'); await clic('#bSet'); await s('réglages'); await bas('card'); await s('réglages bas'); await clic('#aO')
            await clic('#bAv')
            for i in range(4): await ev("i=>document.querySelectorAll('#edn button')[i].click()",i); await s('éditeur %d'%i)
            await clic('#edb'); await clic('#bTr'); await s('entraînement'); await clic('#tG'); await s('gestes'); await clic('#aO'); await clic('#tV'); await s('vestiaire'); await clic('#aO'); await clic('#tNv'); await s('niveaux'); await ev("()=>TG.api.home()"); await clic('#bHelp'); await s('tutoriel'); await clic('#aR'); await s('comment jouer'); await bas('card'); await s('comment jouer bas'); await ev("()=>TG.api.home()")
            await clic('#bCar'); await s('choix du club')
        await ev("""()=>{const K=TG.Car,V=TG.Vie,c=K.create(21,null,'ma');c.seed=4242;c.rep=74;K.start(c);TG.api.save.car=c;TG.api.save.av.nat='ma';let m,i=0;while(i++<9&&(m=K.next(c))){V.moment(c,m);V.choix(c,m,0);K.played(c,m,{us:3,them:1,g:2,a:1,style:2,miss:1,pen:0,co:1,ck:'win'})}c.vi.or=900;c.vi.mo='duo';c.vi.mr=null;TG.UI.hub('Match')}""")
        if P in (0,2):
            await s('match'); await bas(); await s('match bas')
            if await pg.query_selector('[data-m]'): await clic('[data-m="0"]'); await s('moment')
            await ev("()=>TG.UI.hub('Compétitions')"); await s('compétitions')
            for k in ('L','C','E1','Ncont'):
                await ev("()=>TG.UI.hub('Compétitions')"); await clic(f'.cp[data-k="{k}"]'); await s('comp. '+k)
            await ev("()=>TG.UI.hub('Club')"); await s('club'); await bas(); await s('club bas')
            for v in ('ent','car','eff'): await ev("()=>TG.UI.hub('Club')"); await clic(f'.cp[data-v="{v}"]'); await s('club '+v); await bas(); await s('club '+v+' bas')
        if P in (0,3):
            # match : fil, jeu, pause, fin
            await ev("()=>TG.UI.hub('Match')"); await pg.wait_for_timeout(600); await ev("()=>TG.UI.kickoff()"); await s('coup d’envoi',2000)
            for _ in range(40):
                if await ev("()=>TG.api.G.scr==='hud'"): break
                await ev("()=>TG.api.G.skip&&TG.api.G.skip()"); await pg.wait_for_timeout(250); await ev(STEP,4)
            await ev(STEP,60); await pg.wait_for_timeout(900); await s('occasion',500); await clic('#bPause'); await s('pause'); await ev("()=>{const G=TG.api.G,M=G.match;G.paused=false;M.i=M.P.ev.length;M.us=3;M.them=1;M.g=2;M.a=1;M.gl=[{m:12,n:'Génie',h:1,S:{}},{m:55,n:'Génie',h:1,S:{}},{m:70,n:'Petit',S:{}}];M.tb=[{m:33,n:'Vascari'}];M.min=80;TG.api.show('mt');G.flow=0;TG.UI.flow()}")
            for _ in range(40):
                if await ev("()=>TG.api.G.scr==='sheet'"): break
                await ev("()=>TG.api.G.skip&&TG.api.G.skip()"); await pg.wait_for_timeout(250)
            await s('fin du match'); await bas('card'); await s('fin du match bas')
            await clic('#aC'); await pg.wait_for_timeout(900); await ev(STEP,2)
            await ev("""()=>{const K=TG.Car,V=TG.Vie,c=TG.api.save.car;c.season=8;c.club=30;c.age=24;delete c.fin;K.start(c);let m;while(m=K.next(c)){V.moment(c,m);K.played(c,m,{us:4,them:1,g:3,a:1,style:4,miss:0,pen:0,co:1,ck:'win'})}c.fin=K.finish(c,'Génie');TG.UI.season()}""")
            for q in ('titre','Trait d’or'): # les deux cinématiques, puis le bilan
                for _ in range(40):
                    if await ev("()=>TG.api.G.scr==='sac'||TG.api.G.scr==='club'&&!!document.getElementById('cbody').querySelector('.tro')"): break
                    await ev("()=>TG.api.G.scr==='tir'&&document.getElementById('tS').click()"); await pg.wait_for_timeout(300)
                if await ev("()=>TG.api.G.scr==='sac'"): await ev("()=>{for(let i=0;i<820;i++)TG.api.tick(1/40);TG.api.render()}"); await s(q,900); await clic('#saC'); await pg.wait_for_timeout(900)
            await s('bilan',700); await bas(); await s('bilan bas')
            await ev("()=>{TG.api.save.car.fin.stop=true;TG.UI.season()}"); await clic('#cEnd'); await pg.wait_for_timeout(900); await s('retraite')
        print('==',L,'· erreurs',[l[:300] for l in logs if l.startswith('ERR')]); print('oubliés :',await ev(MISS)); print('débordent :',D); await b.close()
        n=9; h=-(-len(I)//n); im=Image.new('RGB',(n*(W+6),h*(H+6)))
        for i,(q,x) in enumerate(I): im.paste(x.resize((W,H)),(i%n*(W+6),i//n*(H+6)))
        im.save(f'langues_{L}_{P}.png'); print(im.size,' | '.join(f'{i+1} {q}' for i,(q,_) in enumerate(I)))
asyncio.run(main())
