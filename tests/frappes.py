# Banc d'essai des frappes : chaque geste image par image autour de l'impact, vu de côté et de face. Planche frappes_N.png (une ligne par geste et par vue).
# python3 frappes.py [numéros des gestes]. Mesure : distance entre le pied et le ballon à l'impact, glissement du pied d'appui.
import asyncio,base64,io
from shot import *
from PIL import Image,ImageDraw
NOMS=['passe','puissante','placée','enroulée','extérieur','piquée','volée','tête','talonnade','flottante','retourné','demi-tour','passe côté','pied faible']
JS="""([n,lf])=>{const A=TG.api,G=TG.G,s0={v:3,kind:'tir',hero:1};A.save.av.foot=lf?1:0;const L=TG.action(.2,3,s0);L.a=[[0,20],[-9,13],[9,13],[2,30]].map((q,i)=>[...q,0,{l:i>2?1:3,u:i-1}]);L.d=[[-12,8,'t',{l:1,u:-.5}],[12,8,'t',{l:1,u:.5}]];L.xa=[];L.xd=[];L.slow=.3;L.hero=0;L.off=0;
 A.show('hud');G.mode='end';A.begin(L);G.bg=false;const s=G.sim,c=s.P[s.c];for(let i=0;i<50;i++)A.tick(1/60);const b=s.b,mk=(o)=>TG.makePath(Object.assign({x:b.x,y:b.y,z:b.z,k:1,pw:.5,tac:1},o)),arc=(tx,tz,cv)=>{const p=[];for(let j=1;j<9;j++){const u=j/9,k=cv*4*u*(1-u),dx=tx-b.x,dz=tz-b.z;p.push({x:b.x+dx*u-dz*k,z:b.z+dz*u+dx*k})}return p};let P;
 if(n===0)P=mk({pts:arc(-3,9,0).concat([{x:-3,z:9}]),pw:.4});if(n===1)P=mk({pts:arc(3,0,0),goal:{x:3,y:.7},pw:.95});if(n===2)P=mk({pts:arc(-3,0,0),goal:{x:-3,y:.7},pw:.35});
 if(n===3)P=mk({pts:arc(lf?-3.2:3.2,0,lf?-.13:.13),goal:{x:lf?-3.2:3.2,y:1.4},pw:.4});if(n===4)P=mk({pts:arc(lf?-3:3,0,lf?.13:-.13),goal:{x:lf?-3:3,y:.8},pw:.8});if(n===5)P=mk({pts:arc(0,0,0),goal:{x:2,y:1.2},high:true,over:[.4]});
 if(n===6||n===7||n===10){s.volT=1;b.y=s.volY=n===6?1.1:n===7?2.1:1.2;if(n===10)c.yaw=.1;P=mk({pts:arc(2.5,0,0),goal:{x:2.5,y:1.2},volley:true})}
 if(n===8){const m=s.P[3];m.x=1.2;m.z=b.z+7.6;P=mk({pts:arc(1,b.z+7,0).concat([{x:1,z:b.z+7}]),pw:.4})}if(n===9)P=mk({pts:arc(-2,0,0),goal:{x:-2,y:1.2},pw:.5,flot:true});if(n===11)P=mk({pts:arc(1,b.z+16,0).concat([{x:1,z:b.z+16}]),pw:.5});if(n===12)P=mk({pts:arc(9,b.z-1,0).concat([{x:9,z:b.z-1}]),pw:.5});if(n===13)P=mk({pts:arc(9*(lf?1:-1),b.z-1,0).concat([{x:9*(lf?1:-1),z:b.z-1}]),pw:.5});
 s.vise=false;s.strike(P);if(!s.prep)return 'rien';G.pend={P};G.acted=true;G.ts=1;const TT=[n===11?-.5:-.28,-.18,-.12,-.06,0,.05,.11,.18,.28,.42],out=[],cam=new THREE.PerspectiveCamera(24,.8,.1,200),sq=A.squad,R=A.R,up=sq.update;sq.update=function(F,D,q){return up.call(this,F,D,q,null)};
 const kx=c.kx,kz=c.kz,kd=c.kd;let pd=null,g=0,o=null,ga=0;const an=S=>sq.h[s.c].b['to'+S].matrixWorld.elements;
 for(const t of TT){let k=0;while(c.at<t-1e-4&&k++<400){A.tick(1/120);const S=c.ay?'R':'L',e=an(S);if(c.at>-.10&&c.at<.12){if(o)g+=Math.hypot(e[12]-o[0],e[14]-o[1]);o=[e[12],e[14]];ga=Math.max(ga,e[13])}}
  if(t===0){const S=c.ay?'L':'R',a=sq.h[s.c].b['an'+S].matrixWorld.elements,q=an(S);pd=Math.min(Math.hypot(a[12]-kx,a[13]-(c.hb||.15),a[14]-kz),Math.hypot(q[12]-kx,q[13]-(c.hb||.15),q[14]-kz))}
  sq.h[s.c].setLod('hi');for(const v of [0,1]){const q=kd+(v?.35:1.57)*1;cam.position.set(kx+Math.sin(q)*6.2,1.5,kz+Math.cos(q)*6.2);cam.lookAt(kx-Math.sin(kd)*.25,1.0,kz-Math.cos(kd)*.25);R.setRenderTarget(null);R.setSize(190,236,false);R.render(sq.group.parent,cam);out.push(R.domElement.toDataURL('image/png'))}}
 return {st:c.ax,kf:c.ay,pied:pd,glisse:g,out}}"""
async def un(p,ns,lf):
    b,pg,logs=await boot(p,390,780,storage={'seen':{'av':1,'tuto':1}}); R=[]
    for n in ns: R.append((n,await pg.evaluate(JS,[n,lf])))
    await b.close(); return R,logs
async def main():
    a=[x for x in sys.argv[1:] if x!='g']; ns=[int(x) for x in a] or list(range(len(NOMS))); lf='g' in sys.argv
    async with async_playwright() as p:
        k=3; res=await asyncio.gather(*[un(p,ns[i::k],lf) for i in range(k) if ns[i::k]]); D={}
        for R,l in res:
            D.update(dict(R)); print([x[:300] for x in l if x.startswith('ERR')])
        o=Image.new('RGB',(10*192,len(ns)*2*238)); d=ImageDraw.Draw(o)
        for j,n in enumerate(ns):
            r=D[n]
            if isinstance(r,str): print(NOMS[n],r); continue
            print(NOMS[n].ljust(12),'geste',r['st'],'pied','gauche' if r['kf'] else 'droit','| pied-ballon %.2f m | appui glisse %.2f m'%(r['pied'] or 9,r['glisse']))
            for i,u in enumerate(r['out']): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'),(i//2*192,(j*2+i%2)*238))
            d.text((4,j*2*238+4),NOMS[n],fill='#ff0')
        o.save('frappes_%s.png'%('-'.join(map(str,ns[:3]))))
if __name__=='__main__': asyncio.run(main())
