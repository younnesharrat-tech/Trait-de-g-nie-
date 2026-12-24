# Suit des joueurs de très près pendant une vraie action (passe puis attente) : appels, virages, freinages, replacements. Une ligne par joueur, une image tous les 1/10 s.
# python3 courses.py [graine] [joueurs]. Mesure aussi les pieds : glissement moyen d'un pied posé (0 = parfait, sous .1 en course). Planche courses_N.png
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image
JS="""sd=>{const A=TG.api,G=TG.G;let L;for(let s=sd;s<900;s++){L=TG.action(.4,s*31,{v:3,kinds:1,hero:1,pk:TG.perks(A.save.car.at)});if(L.label==='Attaque placée'||L.label==='Longue action')break}go(L);
 const cam=new THREE.PerspectiveCamera(26,.8,.1,200),sq=A.squad,up=sq.update;sq.update=function(F,D,b){return up.call(this,F,D,b,null)};let n=0;const dir={},gl={n:0,s:0,m:0},old={};
 window.pas=(k,who)=>{const s=G.sim;for(let i=0;i<k;i++){n++;if(n===70||n===230){let best=null,bv=-1e9;if(s.phase==='aim')for(const o of TG.options(s)){if(o.path.shot)continue;const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='aim'?45-c.b.z*.5:-50;if(v>bv){bv=v;best=o}}if(best)s.kick(best.path)}
   A.tick(1/60);if(n>10&&(s.phase==='aim'||s.phase==='fly'))for(const p of s.P){const h=sq.h[p.i];if(p.v<1.2||p.anim!=='move')continue;for(const S of 'LR'){const t=h.b['to'+S].matrixWorld.elements,key=p.i+S,o=old[key];if(o&&t[13]<.052&&o[1]<.052&&o[3]===n-1){const g=Math.hypot(t[12]-o[0],t[14]-o[2])*60;gl.n++;gl.s+=g/p.v;if(g>p.v*.5)gl.m++}old[key]=[t[12],t[13],t[14],n]}}}
  if(!who)return gl;const out=[];for(const i of who){const p=s.P[i],R=A.R;cam.position.set(p.x+4.6,2.6,p.z+2.6);cam.lookAt(p.x,.95,p.z);sq.h[i].setLod('hi');R.setRenderTarget(null);R.setSize(176,220,false);R.render(sq.group.parent,cam);out.push([R.domElement.toDataURL('image/png'),p.v.toFixed(1),p.ak,s.phase])}return out};return [L.label,G.sim.P.filter(p=>p.sl&&!p.team).map(p=>[p.i,p.sl.l,p.sl.u])]}"""
async def main():
    sd=int(sys.argv[1]) if len(sys.argv)>1 else 60; who=[int(x) for x in sys.argv[2:]]
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); r=await pg.evaluate(JS,sd); print(r)
        who=who or [q[0] for q in r[1] if q[1]>1][:3]+[13,15]; await pg.evaluate("()=>pas(60,null)"); F=[]; T=[]
        for i in range(22):
            q=await pg.evaluate("w=>pas(6,w)",who); F.append([Image.open(io.BytesIO(base64.b64decode(x[0].split(',')[1]))).convert('RGB') for x in q]); T.append([x[1] for x in q])
        n=11; o=Image.new('RGB',(n*178,len(who)*2*222))
        for i,f in enumerate(F):
            for j,im in enumerate(f): o.paste(im,(i%n*178,(j*2+i//n)*222))
        o.save(f'courses_{sd}.png'); print('vitesses',[' '.join(t[j] for t in T) for j in range(len(who))]); g=await pg.evaluate("()=>pas(120,null)"); print('pied posé : glissement moyen %.2f, au-dessus de la moitié de la vitesse %.0f %%'%(g['s']/max(1,g['n']),100*g['m']/max(1,g['n'])),g['n'],'mesures',[x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=='__main__': asyncio.run(main())
