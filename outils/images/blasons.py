"""Peint les blasons des clubs sans image reçue, dans le style de la planche : écu à deux pans, bord épais, emblème en relief.
python3 blasons.py [numéro ...]   (playwright, numpy et scipy ; CHROMIUM = chemin du navigateur si besoin)
Repère des emblèmes : 260 x 300, centre 130 x 145. `F` = couleur du fond (évidements), `E` = couleur de l'emblème."""
import asyncio,io,math,os,sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from playwright.async_api import async_playwright
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../jeu/img/blasons');K=4
ECU='M130 5C160 24 200 33 246 34V148C246 212 198 264 130 295C62 264 14 212 14 148V34C60 33 100 24 130 5Z'
rot=lambda n,s,cx=130,cy=145,a0=0:''.join(f'<g transform="rotate({a0+360/n*i} {cx} {cy})">{s}</g>' for i in range(n))
R=lambda x,y,w,h,c='E',r=0:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'
P=lambda d,c='E':f'<path d="{d}" fill="{c}"/>'
L=lambda d,w,c='E':f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
C=lambda x,y,r,c='E':f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
cren=lambda x,y,w,n,h=14,c='E':''.join(R(x+i*w/(2*n-1)*2,y,w/(2*n-1),h+1,c) for i in range(n))
def raisin():
    g=''.join(C(130+(i-(n-1)/2)*33,y,18.5,'F')+C(130+(i-(n-1)/2)*33,y,15.5) for n,y in ((4,122),(3,149),(2,176),(1,203)) for i in range(n))
    return P('M126 104C122 84 128 72 142 60L150 68C140 78 137 88 138 104Z')+P('M136 92C146 62 176 58 194 68C190 92 164 104 136 92Z')+g+L('M148 88C160 84 170 78 180 73',3,'F')
S={ # numéro : (fond, bord, emblème, dessin)
 12:('#0f6f8c','#f4f7f8','#f4f7f8',P('M44 178C62 104 122 76 168 92C202 104 212 138 194 156C190 136 174 126 158 130C138 136 138 164 160 178Z')+L('M46 200Q67 184 88 200T130 200T172 200T214 200',11)+L('M66 224Q87 208 108 224T150 224T192 224',9)),
 13:('#f3ecdc','#8a1a2c','#8a1a2c',C(130,140,64)+C(130,140,49,'F')+rot(8,R(125,90,10,44))+C(130,140,18)+C(130,140,7,'F')+rot(8,C(130,72,8),130,140,22.5)),
 14:('#a51f2a','#f7f4ec','#f7f4ec',P('M130 44L160 98H100Z')+R(127,36,6,14)+R(104,98,52,112)+R(94,96,72,9)+R(96,206,68,14)+C(130,126,15,'F')+C(130,126,10)+L('M130 126V119M130 126L135 129',3,'F')+P('M114 184V164A7 7 0 0 1 128 164V184ZM132 184V164A7 7 0 0 1 146 164V184Z','F')),
 15:('#c9502a','#f7e6c8','#f7e6c8',P('M130 62L164 104H96Z')+R(102,104,56,104)+P('M62 134L83 112L104 134V208H62ZM156 134L177 112L198 134V208H156Z')+P('M118 208V184A12 12 0 0 1 142 184V208Z','F')+R(124,122,12,20,'F',6)+R(77,148,12,16,'F',5)+R(171,148,12,16,'F',5)+R(54,206,152,12)),
 16:('#28563f','#d9c27a','#d9c27a',cren(58,118,144,6,16)+R(58,132,144,72)+cren(50,88,44,3,14)+R(50,101,44,112)+cren(166,88,44,3,14)+R(166,101,44,112)+P('M112 213V176A18 18 0 0 1 148 176V213Z','F')+R(67,122,10,24,'F',5)+R(183,122,10,24,'F',5)+L('M98 154H162',3,'F')),
 17:('#7460b8','#f3e7b3','#f3e7b3',rot(8,L('M130 90V68',11))+rot(8,L('M130 92V80',8),130,145,22.5)+C(130,145,42)+C(130,145,34,'F')+C(130,145,28)),
 19:('#23408e','#f2c230','#f2c230',C(130,142,70)+C(130,142,60,'F')+rot(8,P('M130 86C147 102 147 116 130 130C113 116 113 102 130 86Z'),130,142)+C(130,142,17)+C(130,142,8,'F')+rot(8,C(130,94,5.5),130,142,22.5)),
 21:('#f7f9fa','#2f9bd6','#1f78b4',P('M130 48L140 62H120Z')+P('M118 64H142V80H118Z')+R(110,79,40,7)+P('M116 86H144L154 192H106Z')+P('M113.500 108H146.500L148 124H112ZM110.500 142H149.500L151 158H109ZM107.500 174H152.500L153.500 186H106.500Z','F')+P('M112 66L58 52V82ZM148 66L202 52V82Z')+L('M56 208Q74 194 93 208T130 208T167 208T204 208',11)+L('M84 230Q99 218 115 230T146 230T176 230',8)),
 27:('#efb51c','#a51f1a','#a51f1a',P('M134 50C140 88 186 104 184 160C183 196 158 218 130 218C102 218 76 196 77 160C78 134 94 122 99 98C112 106 117 116 117 128C131 108 139 82 134 50Z')+P('M132 132C136 152 156 160 154 184C152 200 142 207 130 207C117 207 107 198 107 184C107 171 116 166 119 154C124 158 126 162 126 168C131 158 134 146 132 132Z','F')),
 28:('#2f8fd6','#f7f9fa','#f7f9fa',P('M42 138Q130 88 218 138V194H190V178A19 19 0 0 0 152 178V194H108V178A19 19 0 0 0 70 178V194H42Z')+L('M48 151Q130 103 212 151',4,'F')+L('M52 214Q72 200 91 214T130 214T169 214T208 214',9)),
 29:('#1c2347','#f3e6cd','#f3e6cd',raisin()),
 34:('#a3131f','#e6c15a','#e6c15a',C(130,68,17)+C(130,68,8,'F')+R(122,84,16,122)+R(94,98,72,13,'E',5)+P('M58 160L88 152L83 166C90 190 108 200 130 202C152 200 170 190 177 166L172 152L202 160L204 192L193 182C180 210 158 222 130 230C102 222 80 210 67 182L56 192Z')),
 35:('#c21f33','#f7f9fa','#f7f9fa',P('M44 184L104 88L128 124L148 96L216 184Z')+P('M104 108L90 132L101 127L109 137L117 129Z','F')+P('M148 113L139 127L148 134L156 125Z','F')+P('M130 152L146 178H138L152 200H136V214H124V200H108L122 178H114Z','F')+P('M130 160L142 181H134L146 197H114L126 181H118Z')+R(127,196,6,20)),
 36:('#15181c','#2b67c9','#3f7fe0',R(102,84,56,102)+cren(94,66,72,4,18)+R(94,83,72,11)+P('M118 186V156A12 12 0 0 1 142 156V186Z','F')+C(130,120,13,'F')+C(130,120,7)+L('M56 200Q74 186 93 200T130 200T167 200T204 200',10)+L('M84 222Q99 210 115 222T146 222T176 222',8)),
 37:('#f7f9fa','#15181c','#20262c',rot(10,P('M118 92L122 72H138L142 92Z'))+C(130,145,56)+C(130,145,40,'F')+rot(5,R(125,104,10,40))+C(130,145,17)+C(130,145,8,'F')),
 39:('#f7f4ec','#d8341a','#d8341a',P('M130 56C144 70 150 82 150 94C158 82 168 76 180 72C186 116 170 144 130 146C90 144 74 116 80 72C92 76 102 82 110 94C110 82 116 70 130 56Z')+R(125,142,10,82,'#2f7a3d')+P('M126 220C94 218 76 196 76 162C104 166 124 186 126 220ZM134 220C166 218 184 196 184 162C156 166 136 186 134 220Z','#2f7a3d')),
}
svg=lambda b:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 300" width="{260*K}" height="{300*K}">{b}</svg>'
T=lambda s,cx=130,cy=145:f'transform="translate({cx} {cy}) scale({s}) translate({-cx} {-cy})"'
blur=lambda a,r:gaussian_filter(a.astype(np.float32),r*K)
def relief(m,r,f): # éclairage d'en haut à gauche sur un masque adouci
    h=blur(m,r);gy,gx=np.gradient(h);return np.clip((gx*.62+gy*.78)*r*K*f,-.42,.42)
async def main(ids):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None);pg=await b.new_page(viewport={'width':260*K,'height':300*K})
        async def ras(body):
            await pg.set_content('<body style="margin:0;background:transparent">'+svg(body));return np.asarray(Image.open(io.BytesIO(await pg.screenshot(omit_background=True))).convert('RGBA')).astype(np.float32)/255
        out=(await ras(f'<path d="{ECU}"/>'))[...,3];inn=(await ras(f'<path d="{ECU}" {T(.865)}/>'))[...,3];lis=(await ras(f'<path d="{ECU}" {T(.895)}/>'))[...,3]
        rng=np.random.default_rng(7);H,W=out.shape;gr=blur(rng.normal(size=(H,W)),.9);gr/=gr.std();big=blur(rng.normal(size=(H,W)),9);big/=big.std();y,x=np.mgrid[0:H,0:W];xx=x/W;yy=y/H
        for i in ids:
            f,r,e,d=S[i];cut='#ff00ff';q=await ras(f'<g {T(1.04,130,141)}>'+d.replace('"F"',f'"{cut}"').replace('"E"',f'"{e}"')+'</g>')
            a=q[...,3];rgb=q[...,:3]/np.maximum(a,.004)[...,None];k=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1],0,1)
            col=lambda c:np.array([int(c[j:j+2],16)/255 for j in (1,3,5)],np.float32)
            ce=col(e);base=np.array([1,0,1],np.float32)-ce;t=np.clip(((rgb-ce)*base).sum(-1)/(base*base).sum(),0,1) # part évidée, bords lissés compris
            vert=(rgb[...,1]>rgb[...,0]*1.3)&(rgb[...,1]>rgb[...,2]*1.3)&(a>.5) if '2f7a3d' in d else np.zeros_like(a,bool);m=a*(1-np.where(vert,0,t))
            ec=np.where(vert[...,None],rgb,ce)
            c=np.ones((H,W,3),np.float32)*col(r)*(1.06-.16*yy)[...,None]
            c=c*(1-lis[...,None])+col(f)*.30*lis[...,None]
            fond=col(f)*(np.where(xx<.5,1.05,.86)*(1.06-.16*yy))[...,None];c=c*(1-inn[...,None])+fond*inn[...,None]
            sh=np.roll(np.roll(blur(m,2.2),int(3.2*K),0),int(2.4*K),1)*inn;c*=(1-.42*sh*(1-m))[...,None]
            c=c*(1-m[...,None])+ec*(np.where(xx<.5,1.03,.95)*(1.05-.14*yy))[...,None]*m[...,None]
            c*=(1-.55*np.clip(blur(m,.9)-m,0,1)*inn)[...,None]
            lum=relief(m,1.5,1.05)*m+relief(out-inn,2.2,1.1)*(1-lis)*out+(gr*.012+big*.018)
            c=np.where(lum[...,None]>0,c+(1-c)*lum[...,None]*.75,c*(1+lum[...,None]))
            im=Image.fromarray((np.dstack([c,out]).clip(0,1)*255).astype(np.uint8)).resize((260,300),Image.LANCZOS);im.save(f'{O}/{i:02d}.webp',quality=90,method=6);print(i,os.path.getsize(f'{O}/{i:02d}.webp')//1024,'Ko')
        await b.close()
asyncio.run(main([int(v) for v in sys.argv[1:]] or list(S)))
