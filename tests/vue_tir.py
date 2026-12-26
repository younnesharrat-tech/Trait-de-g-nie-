# La caméra près du but : chaque situation jouée jusqu'à 20 m du but ou moins, vue au moment de tracer. vue_tir.png
# python3 vue_tir.py [largeur hauteur] [situations] [graine=3] [vue=0]. Vérifie aussi que rien n'est imposé : passe par une pastille depuis la vue de frappe, bouton caméra qui la refuse, réglage « Reste en haut ».
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([k,sd,vue])=>{const A=TG.api,G=TG.G;A.save.vue=vue;const f=()=>A.tick(1/60),D=s=>Math.hypot(s.b.x*.8,s.b.z);
 for(let e=0;e<14;e++){const L=TG.action(.3,sd+e*13,{v:3,kind:k,hero:1,pk:TG.perks(A.save.car.at)});go(L);let n=0;while(G.sim.phase!=='aim'&&n++<300)f();for(let i=0;i<100;i++)f();
  for(let t=0;t<4;t++){const s=G.sim;if(s.phase!=='aim')break;if(D(s)<18&&Math.abs(s.b.x)<11&&!s.mort()){for(let i=0;i<70&&s.phase==='aim';i++)f();if(s.phase!=='aim')break;A.render();return [document.getElementById('cv').toDataURL('image/jpeg',.88),L.label,s.b.x,s.b.z,document.getElementById('cons').textContent]}
   let m=null,b=1e9;for(const o of TG.options(s)){if(o.path.shot)continue;const c=s.clone();c.strike(o.path);if(TG.runOut(c)!=='aim')continue;const v=Math.abs(D(c)-14);if(v<b){b=v;m=o.path}}if(!m)break;s.strike(m);G.pend={P:m};G.acted=true;n=0;f();while((G.sim.phase!=='aim'||G.sim.prep)&&n++<400&&G.sim.phase!=='fail')f();for(let i=0;i<40;i++)f()}}return null}"""
LIBRE="""async()=>{const A=TG.api,G=TG.G,R={pastille:[0,0],bouton:[0,0],reglage:[0,0]},f=()=>A.tick(1/60),D=s=>Math.hypot(s.b.x*.8,s.b.z),K=['place','contre','vol','bas'],t0=performance.now();
 const va=(k,sd)=>{const L=TG.action(.3,sd,{v:3,kind:k,hero:1,pk:TG.perks(A.save.car.at)});go(L);let n=0;while(G.sim.phase!=='aim'&&n++<300)f();for(let i=0;i<90;i++)f();for(let t=0;t<3;t++){const s=G.sim;if(s.phase!=='aim')return false;if(D(s)<17&&Math.abs(s.b.x)<9){for(let i=0;i<50&&s.phase==='aim';i++)f();return s.phase==='aim'}let m=null,b=1e9;for(const o of TG.options(s)){if(o.path.shot)continue;const c=s.clone();c.strike(o.path);if(TG.runOut(c)!=='aim')continue;const v=Math.abs(D(c)-13);if(v<b){b=v;m=o.path}}if(!m)return false;s.strike(m);G.pend={P:m};G.acted=true;n=0;f();while((G.sim.phase!=='aim'||G.sim.prep)&&n++<400&&G.sim.phase!=='fail')f();for(let i=0;i<20;i++)f()}return false};
 for(let e=0;e<16&&performance.now()-t0<55000;e++){if(!va(K[e%4],5+e*29))continue;const bas=()=>(G.cp.y-G.cl.y)/G.cp.distanceTo(G.cl);
  if(e%3===0){A.render();const p=[...document.querySelectorAll('.ep.on')][0];if(!p||!G.vt)continue;const r=p.getBoundingClientRect(),c=document.getElementById('cv'),o={pointerId:4,clientX:r.left+22,clientY:r.top+22,bubbles:true};R.pastille[1]++;c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointerup',o));if(G.sim.prep&&G.pend&&!G.pend.P.shot)R.pastille[0]++}
  else if(e%3===1){if(!G.vt)continue;const a=bas(),v=A.save.vue|0;document.getElementById('bCam').click();for(let i=0;i<70&&G.sim.phase==='aim';i++)f();R.bouton[1]++;if(!G.vt&&bas()>a+.05&&(A.save.vue|0)===v)R.bouton[0]++}
  else{A.save.vt=0;for(let i=0;i<120&&G.sim.phase==='aim';i++)f();if(G.sim.phase!=='aim'){A.save.vt=1;continue}R.reglage[1]++;if(!G.vt)R.reglage[0]++;A.save.vt=1}}
 return R}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; o=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (390,780); sd=int(o.get('graine',3))
    K=a or 'place bas contre loin aile vol deuxun retrait tir dos second renverse'.split(); I=[None]*len(K)
    async def lot(p,L):
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO)
        for i in L: I[i]=await pg.evaluate(JS,[K[i],sd+i*7,int(o.get('vue',0))])
        e=[x[:300] for x in logs if x.startswith('ERR')]; await b.close(); return e
    async with async_playwright() as p:
        async def libre():
            b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); r=await pg.evaluate(LIBRE); print('rien d’imposé (réussis, essayés) :',r); await b.close(); assert all(x[0]==x[1] and x[1] for x in r.values()),'vue de frappe imposée'; return [x[:300] for x in logs if x.startswith('ERR')]
        E=await asyncio.gather(*[lot(p,range(j,len(K),3)) for j in range(3)],libre())
    print([e for e in E if e]); n=6 if w<h else 3; tw=330 if w<h else 640; th=tw*h//w; r=(len(K)+n-1)//n; S=Image.new('RGB',(n*(tw+4),r*(th+4))); d=ImageDraw.Draw(S)
    for i,v in enumerate(I):
        if not v: print(K[i],'aucune'); continue
        x,y=i%n*(tw+4),i//n*(th+4); S.paste(Image.open(io.BytesIO(base64.b64decode(v[0].split(',')[1]))).convert('RGB').resize((tw,th)),(x,y)); t=f'{K[i]} ({v[2]:.0f}, {v[3]:.0f}) {v[4]}'; d.text((x+6,y+6),t,fill='#ff0'); print(t)
    S.save('vue_tir.png')
if __name__=='__main__': asyncio.run(main())
