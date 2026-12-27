"""Images des dix trophées (jeu/img/trophee-0..9.webp), photographiées depuis les modèles 3D de js/sacre.js : celui qu'on voit dans les menus est celui qu'on soulève. À relancer après un changement de FORMES. Ordre : T.Sacre.CLES."""
import asyncio, base64, io, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(ICI)); sys.path.insert(0, R + '/tests')
from shot import *
from PIL import Image
JS = """(k)=>{const T=TG,W=1200,H=1680,R=window.__R||(window.__R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}));R.setSize(W,H,false);R.setClearColor(0,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.3;
const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(18,W/H,.1,20),m=T.Sacre.trophee(T.Sacre.CLES[k],R);s.add(m);m.rotation.y=k===2?.13:.2;const b=new THREE.Box3().setFromObject(m),h=b.max.y,w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z),t=Math.tan(9*Math.PI/180),d=Math.max(h,w/(W/H))*1.08/2/t+w*.4;c.position.set(0,h*.5+d*.09,d);c.lookAt(0,h*.5,0);R.render(s,c);return R.domElement.toDataURL()}"""
async def main():
    async with async_playwright() as p:
        b, pg, logs = await boot(p, dpr=1)
        for k in range(10):
            u = await pg.evaluate(JS, k); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((300, 420), Image.LANCZOS); im.save(R + f'/jeu/img/trophee-{k}.webp', quality=88, method=6)
        print([l[:300] for l in logs if l.startswith('ERR')]); await b.close()
asyncio.run(main())
