# Les rebondissements d'une occasion : corner et touche qui s'enchaînent, ballon perdu puis repris. suites.png
import asyncio,base64,io
from shot import *
from PIL import Image
JS="""async([quoi,sd])=>{try{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),R=[],o=[];const cl=ms=>new Promise(r=>setTimeout(r,ms)),film=()=>{A.render();R.push(cv.toDataURL('image/jpeg',.85))},f=(n=1)=>{for(let i=0;i<n;i++)A.tick(1/60)};
 G.match=null;G.bg=false;A.show('hud');A.startEndless();G.n=6;await cl(300);const L=TG.action(.45,sd,{v:3,kind:'place',hero:1,pk:{tir:1,eff:1,effv:3,vis:1,vit:1,enc:1}});A.begin(L);f(100);const s=G.sim;s.phase='aim';o.push([G.mode,s.rec]);film();
 if(quoi==='perdu'){let ok=0;for(let t=0;t<40&&!ok;t++){const w=s.P.filter(p=>p.team===1&&p.role==='f').sort((a,b)=>Math.hypot(a.x-s.b.x,a.z-s.b.z)-Math.hypot(b.x-s.b.x,b.z-s.b.z))[0];f(1);s.b.x+=.031;const h=Math.sin(s.b.x*37.1+s.b.z*91.7+s.t*11.3)*9731.7;if(h-Math.floor(h)<=.42){s.bv.x=s.bv.z=0;s.fail('interception',w.i);ok=1}}
  o.push(['reprend',s.pr2]);for(let i=0;i<6;i++){f(14);film();o.push([s.phase,s.why])}return[R,o]}
 s.tl=0;const c=quoi==='corner';s.kick(TG.makePath({x:s.b.x,y:.15,z:s.b.z,pts:[{x:s.b.x*.8,z:s.b.z-3},{x:s.b.x*.6,z:s.b.z-6}],pw:.5,tac:1}));f(2);s.tl=1;s.b.x=c?9:27;s.b.z=c?4:16;s.loose(c?2:7,2,c?-7:-1);f(20);film();for(let i=0;i<40&&s.phase!=='fail';i++)f(4);film();o.push([s.phase,s.why,s.tl,G.out]);f(110);for(let i=0;i<40&&G.sim===s;i++){await cl(120);f(6)}await cl(500);f(120);film();o.push([G.sim!==s,G.L.kind,G.L.txt,G.sf,G.sim.b.x,G.sim.b.z,G.sim.phase]);return[R,o]}catch(e){return[[],[String(e.stack).slice(0,600)]]}}"""
async def main():
    async def un(p,q,sd):
        b,pg,l=await boot(p,390,780,storage={'seen':{'av':1,'tuto':1,'end':1}}); r=await pg.evaluate(JS,[q,sd]); e=[x[:300] for x in l if x.startswith('ERR')]; await b.close(); print(q,r[1],e); return r[0]
    async with async_playwright() as p: L=await asyncio.gather(un(p,'corner',11),un(p,'touche',12),un(p,'perdu',13))
    o=Image.new('RGB',(7*264,3*524)); [o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((260,520)),(i*264,j*524)) for j,R in enumerate(L) for i,u in enumerate(R)]; o.save('suites.png')
asyncio.run(main())
