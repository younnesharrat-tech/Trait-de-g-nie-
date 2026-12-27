# Notre gardien perd le ballon = but contre nous : tacle, relance coupée devant sa cage, scène passée au doigt, sans fin. Vérifie le score, le buteur, le fil du match, le ballon dans notre cage. Captures cg_*.png
# python3 contre_gardien.py [largeur hauteur]
import asyncio,io
from shot import *
from suivi import GO
from PIL import Image
JS="""([cas,sd])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v:3,kind:'relance',hero:1,pk:TG.perks(A.save.car.at)}));const M=G.match;M.P.n=3;M.P.h=[.3,.3,.3];M.P.ev=[{m:20,k:'act',i:0},{m:40,k:'act',i:1},{m:70,k:'act',i:2}];M.acts=[0,1,2].map(i=>Promise.resolve(TG.action(.3,60+i,{v:3,hero:1})));M.i=1;M.min=20;M.us=0;M.them=0;M.tb=[];TG.UI.score(document.getElementById('obj'));
 for(let i=0;i<60;i++)A.tick(1/60);const s=G.sim,b=s.b,g=s.P.find(p=>p.g);let w=null,d=1e9;for(const p of s.P)if(p.team&&p.role==='f'){const e=Math.hypot(p.x-b.x,p.z-b.z);if(e<d){d=e;w=p}}
 if(cas==='tacle'){w.x=b.x+.6;w.z=b.z-1;s.play(w,'slide');s.play(g,'fall');s.fail('tacle',w.i)}else{s.last=g.i;b.x+=5;b.z-=11;w.x=b.x;w.z=b.z-.5;s.play(w,'ctrl');s.fail('interception',w.i)}
 return [!!s.contre,M.them,M.tb.length,s.P[s.contre.i].nm]}"""
ETAT="""()=>{const G=TG.G,s=G.sim,M=G.match;return s?{ph:s.phase,e:s.contre&&s.contre.e,b:[s.b.x,s.b.y,s.b.z].map(v=>+v.toFixed(1)),sc:document.getElementById('obj').textContent,over:G.over}:{fil:[...document.querySelectorAll('#fd span')].map(x=>x.textContent),sc:document.querySelector('#sb em').textContent,miss:M.miss}}"""
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); ev=pg.evaluate; await ev(GO); ko=0
        def dit(n,ok,*x):
            nonlocal ko; ko+=not ok; print('ok ' if ok else 'KO ',n,*x,flush=True)
        for cas,sd in (('tacle',41),('passe',44)):
            r=await ev(JS,[cas,sd]); P=[]; vu=None; hors=0; nb=0
            for i in range(110): # 5,5 s de scène
                await ev("()=>{for(let i=0;i<3;i++)TG.api.tick(1/60)}"); e=await ev(ETAT)
                if 'ph' not in e: break
                if e['e']==3 and vu is None: vu=i*.05
                q=await ev("()=>{const s=TG.G.sim,q=TG.api.toScreen(s.b.x,s.b.y,s.b.z);return [q.x/innerWidth,q.y/innerHeight,q.v]}"); nb+=1; hors+=not(q[2] and 0<q[0]<1 and 0<q[1]<1)
                if i%6==0: await ev("()=>TG.api.render()"); P.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg',quality=70))))
                if e['e']==3: der=e
                if not e['over']: break
            c=6; H=Image.new('RGB',(w*c,h*((len(P)+c-1)//c)))
            for i,x in enumerate(P): H.paste(x,(w*(i%c),h*(i//c)))
            H.resize((H.width//2,H.height//2)).save(f'cg_{cas}.png')
            n=await ev('()=>[TG.G.match.them,TG.G.match.tb.map(x=>x.n).join()]'); dit(cas+' : le but compte',r[0] and n==[1,r[3]],r,n); dit(cas+' : ballon dans notre cage',vu is not None and abs(der['b'][0])<4 and 87.9<der['b'][2]<90.3,vu,der); dit(cas+' : ballon toujours à l’image',hors==0,hors,'/',nb); dit(cas+' : score affiché','0 – 1' in der['sc'],der['sc'])
            e={}
            for i in range(60): # le fil du match, dès que les deux phrases sont là
                await pg.wait_for_timeout(60); q=await ev(ETAT)
                if 'fil' in q: e=q
                if any('reste' in x for x in e.get('fil',[])): break
            dit(cas+' : fil du match',e.get('sc')=='0–1' and e.get('miss')==1 and any('cage vide' in x for x in e['fil']) and not any('ccasion' in x for x in e['fil']),e); await pg.screenshot(path=f'cg_fil_{cas}.png')
            for i in range(80): # l'occasion suivante commence bien
                await pg.wait_for_timeout(60); e=await ev(ETAT)
                if 'ph' in e: break
            dit(cas+' : l’occasion suivante commence',e.get('ph')=='aim' and '40’' in e['sc'] and 'ccasion' not in e['sc'],e); await pg.wait_for_timeout(600)
        r=await ev(JS,['tacle',47]); await ev("([w,h])=>{const A=TG.api;for(let i=0;i<40;i++)A.tick(1/60);document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,clientX:w/2,clientY:h/2,bubbles:true}));for(let i=0;i<4;i++)A.tick(1/60)}",[w,h]); await pg.wait_for_timeout(1200); e=await ev(ETAT); dit('scène passée au doigt : le but compte une seule fois',e.get('sc')=='0–1',e)
        r=await ev("()=>{const A=TG.api,G=TG.G;G.match=null;A.startEndless();for(let i=0;i<30;i++)A.tick(1/60);A.begin(TG.action(.4,41,{v:1,kind:'relance',endless:1}));for(let i=0;i<60;i++)A.tick(1/60);const s=G.sim,g=s.P.find(p=>p.g),w=s.P.find(p=>p.team&&p.role==='f');w.x=s.b.x;w.z=s.b.z-1;s.play(g,'fall');s.fail('tacle',w.i);for(let i=0;i<420&&G.scr==='hud';i++)A.tick(1/60);return [G.scr,(document.querySelector('#card h2')||{}).textContent,document.getElementById('card').textContent.slice(0,140)]}"); dit('sans fin : la série s’arrête sur ce but',r[0]=='sheet' and 'gardien' in r[2],r)
        print('erreurs',ko,[x[:400] for x in logs if x.startswith('ERR')]); await b.close(); sys.exit(1 if ko else 0)
if __name__=="__main__": asyncio.run(main())
