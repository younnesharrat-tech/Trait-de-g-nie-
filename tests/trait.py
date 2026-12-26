# Le trait glisse-t-il d'une forme à l'autre ? Doigt imité (il trace, corrige, hésite) ; on lit le ruban affiché à chaque image.
# python3 trait.py [largeur hauteur]   Sortie : saut du corps du trait d'une image à l'autre (px), écart entre le bout du trait et le doigt ; trait.png = le trait de près
import asyncio,io
from PIL import Image
from shot import *
from suivi import GO
from annuler import AIM
MES="""([sd,forme])=>{let clk=performance.now();performance.now=()=>clk;const A=TG.api,G=TG.G,cv=document.getElementById('cv'),r=TG.rng(sd*7+3),s=G.sim,e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true}));
 const M=s.P.filter(p=>!p.team&&!p.g&&p.i!==s.c).map(p=>A.toScreen(p.x,.05,p.z)).filter(q=>q.v&&q.x>14&&q.x<innerWidth-14&&q.y>70),b=A.toScreen(s.b.x,s.b.y,s.b.z);
 const but=forme==='tir'||!M.length,t=but?A.toScreen(r()<.5?-3:3,.7,0):M[Math.floor(r()*M.length)],n=46,co=(r()-.5)*.5,D=[];let q=null,qx=0;
 const lit=()=>{const m=A.line;if(!m.mesh.visible)return null;const F=G.draw&&G.draw.fin?G.draw.uc:1;/* le trait plein : du ballon au doigt, sans la suite pâle */const p6=m.g.attributes.position.array,nb=Math.max(2,((m.g.drawRange.count/6+1|0)-1)*F+1|0),o=[];let l=0;for(let i=0;i<Math.min(nb,48);i++){const j=i*6,p=A.toScreen((p6[j]+p6[j+3])/2,(p6[j+1]+p6[j+4])/2,(p6[j+2]+p6[j+5])/2);if(i)l+=Math.hypot(p.x-o[i-1][0],p.y-o[i-1][1]);o.push([p.x,p.y,l])}return o};
 const at=(o,l)=>{let i=1;while(i<o.length-1&&o[i][2]<l)i++;const a=o[i-1],c=o[i],u=(l-a[2])/((c[2]-a[2])||1);return [a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u]};
 e('pointerdown',b.x+18,b.y+20);const dx=t.x-b.x,dy=t.y-b.y,l=Math.hypot(dx,dy);
 for(let i=1;i<=n+24;i++){clk+=16.7;const u=Math.min(1,i/n),c2=co*(i>n?1+Math.sin((i-n)*.35)*.5:1),w=c2*4*u*(1-u)*l*.5,k=1-u,x=b.x+dx*u-dy/l*w+18*k+(i>n?Math.sin((i-n)*.4)*16:0)+(r()-.5)*1.4,y=b.y+dy*u+dx/l*w+20*k+(r()-.5)*1.4;e('pointermove',x,y);A.tick(1/60);
  const o=lit();if(o&&q){const m=Math.min(o[o.length-1][2],q[q.length-1][2])*.8;let g=0;for(let a=.15;a<1;a+=.17){const A1=at(o,m*a),B=at(q,m*a);g=Math.max(g,Math.hypot(A1[0]-B[0],A1[1]-B[1]))}D.push(g)}q=o}
 return D}"""
async def main():
    a=sys.argv[1:]; w,h=(int(a[0]),int(a[1])) if len(a)>1 else (390,780)
    async with async_playwright() as p:
        b,pg,l=await boot(p,w,h,dpr=2); ev=pg.evaluate; await ev(GO); T=[]; I=[]
        for k,sd,f in (('place',9,'passe'),('contre',3,'passe'),('loin',4,'passe'),('bas',5,'tir'),('tir',2,'tir'),('duel',7,'tir'),('aile',6,'passe'),('dosdef',8,'passe')):
            await ev(AIM,[k,sd]); D=await ev(MES,[sd,f]); T+=D; await ev("()=>TG.api.render()"); await pg.wait_for_timeout(40)
            if len(I)<6: I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
            await ev("()=>{document.getElementById('cv').dispatchEvent(new PointerEvent('pointercancel',{pointerId:7,bubbles:true}))}")
        T.sort(); print('saut du corps du trait (px par image) : moitié',round(T[len(T)//2],1),'neuf sur dix sous',round(T[int(len(T)*.9)],1),'99 %',round(T[int(len(T)*.99)],1),'pire',round(T[-1],1),len(T),[x[:200] for x in l if x.startswith('ERR')])
        W=Image.new('RGB',(len(I)*(w+6),h)); [W.paste(i.resize((w,h)),(j*(w+6),0)) for j,i in enumerate(I)]; W.save('trait.png'); I[0].crop((int(w*.4),int(h*.5),int(w*1.8),int(h*1.5))).save('trait_pres.png'); await b.close()
if __name__=="__main__": asyncio.run(main())
