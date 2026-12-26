# Appui long puis trait = dribble ; trait tout de suite = passe ou tir. Au doigt imité, posé sur le ballon ou loin de lui, dans les trois vues. Captures ap_*.png
# python3 appui.py [vue 0|1|2] [graines=2]
import asyncio
from shot import *
from suivi import GO
from annuler import AIM
# h = durée de l'appui (s), t = durée du trait (s) ; le jeu tourne pour de vrai entre deux mouvements du doigt
JS="""([x,y,h,X,Y,t,fin,id])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),e=(k,x,y)=>cv.dispatchEvent(new PointerEvent(k,{pointerId:id||7,clientX:x,clientY:y,bubbles:true}));let P=null;
 e('pointerdown',x,y);for(let i=0;i<Math.round(h*60);i++){e('pointermove',x+Math.sin(i*1.7)*2.5,y+Math.cos(i*2.3)*2.5);A.tick(1/60)}
 const n=Math.max(2,Math.round(t*60)),R={dri:!!(G.draw&&G.draw.dri),mot0:document.getElementById('geste').textContent};if(X!==null)for(let i=1;i<=n;i++){const u=i/n;e('pointermove',x+(X-x)*u,y+(Y-y)*u);A.tick(1/60)}A.render();
 const d=G.draw,Q=d&&d.path;if(Q){const a=A.toScreen(Q.X[0],Q.Y[0],Q.Z[0]),f=A.toScreen(Q.ex,Q.shot?Q.Y[48]:.1,Q.ez);R.part=Math.round(Math.hypot(a.x-A.toScreen(s.b.x,s.b.y,s.b.z).x,a.y-A.toScreen(s.b.x,s.b.y,s.b.z).y));R.bout=[Math.round(f.x-(X??x)),Math.round(f.y-(Y??y))]}
 R.mot=document.getElementById('geste').textContent;if(fin){const k0=s.strike,p0=s.prepare;s.strike=function(o){P=o;return k0.call(s,o)};s.prepare=function(o){P=o;return p0.call(s,o)};/* seulement ici : une copie du moteur garderait ces deux fonctions */e('pointerup',X??x,Y??y);R.k=P?P.shot?'tir':P.cond?'dribble':'passe':'rien';R.a=P&&!P.shot&&!P.cond?(P.vl&&P.vl.i>=0?P.vl.i:s.findReceiver(P)):-1;s.strike=k0;s.prepare=p0}return R}"""
ECR="()=>{const A=TG.api,s=TG.G.sim,q=A.toScreen(s.b.x,s.b.y,s.b.z),g=A.toScreen(2.2,.8,0),L=TG.G.sim.P.filter(p=>!p.team&&!p.g&&p.i!==s.c).map(p=>{const q=A.toScreen(p.x,.1,p.z);return [p.i,q.x,q.y]}).filter(m=>m[1]>20&&m[1]<innerWidth-20&&m[2]>90&&m[2]<innerHeight-40&&Math.hypot(m[1]-q.x,m[2]-q.y)>70);return {b:[q.x,q.y],g:[g.x,g.y],m:L,z:s.b.z,dr:s.dribblable()}}"
async def main():
    a=[int(x) for x in sys.argv[1:] if '=' not in x]; o=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=360,740; ko=0
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1,'cash':9,'cam':9,'dri':9}}); ev=pg.evaluate; await ev(GO)
        async def pret(k='place',sd=5):
            await ev(AIM,[k,sd]); await ev("()=>{for(let i=0;i<30;i++)TG.api.tick(1/60)}"); return await ev(ECR)
        def dit(n,bon,*r):
            nonlocal ko; ko+=not bon; print('ok ' if bon else 'KO ',n,*r)
        async def photo(n): await pg.wait_for_timeout(120); await pg.screenshot(path=f'ap_{n}.png')
        up="([x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,clientX:x,clientY:y,bubbles:true}))"
        for vt in a or [1,0,2]:
            await ev("v=>{TG.api.save.vt=v}",vt); V=['large','auto','de dos'][vt]; T={}
            for k in ['place','tir','bas','deuxun','duel']:
                for sd in range(int(o.get('graines',2))):
                    s0=5+sd*13; q=await pret(k,s0); bx,by=q['b']; loin=(w*.8 if bx<w/2 else w*.2, min(h-50,by+150))
                    for nom,(x,y) in (('ballon',(bx+3,by+8)),('loin',loin)):
                        # appui long puis trait : dribble, toujours
                        dx=60 if bx<w/2 else -60; q=await pret(k,s0); r=await ev(JS,[x,y,.42,x+dx,y-70,.3,1]); T.setdefault((nom,'appui long'),[]).append((r['k']=='dribble',r))
                        # trait rapide vers la cage, puis vers chaque coéquipier (pas ceux qui sont déjà sous le doigt) : jamais un dribble
                        q=await pret(k,s0)
                        if q['z']<24: r=await ev(JS,[x,y,.03,q['g'][0],q['g'][1],.22,1]); T.setdefault((nom,'rapide, cage'),[]).append((r['k']=='tir',r))
                        for m in [m for m in q['m'] if abs(m[1]-x)+abs(m[2]-y)>130][:2]: q=await pret(k,s0); r=await ev(JS,[x,y,.03,m[1],m[2],.25,1]); T.setdefault((nom,'rapide, coéquipier'),[]).append((r['k']=='passe' and r['a']==m[0],dict(r,vise=m[0])))
            for (n,g),L in sorted(T.items()):
                bon=sum(x for x,_ in L); dr=sum(r['k']=='dribble' for _,r in L); bt=[max(abs(r['bout'][0]),abs(r['bout'][1])) for _,r in L if 'bout' in r]; dit(f'{V:6s} doigt posé {n:6s} {g:18s}',bon>=len(L)*.8 and (dr==0 or g=='appui long'),f'{bon}/{len(L)} bons, dribbles {dr}, trait parti à {max(r.get("part",0) for _,r in L)} px du ballon, bout à {sorted(bt)[len(bt)//2] if bt else "-"} px du doigt',[(r['k'],r.get('a'),r.get('vise')) for x,r in L if not x][:5])
        await ev("()=>{TG.api.save.vt=1}")
        q=await pret(); x,y=q['b']; r=await ev(JS,[x,y+10,.2,None,None,.03,0]); await photo('anneau'); await ev(up,[x,y+10]); q=await pret(); r=await ev(JS,[x,y+10,.45,None,None,.03,0]); await photo('plein'); dit('anneau plein',r['dri'] and 'ribble' in r['mot0'],r); await ev(up,[x,y+10]); r=await ev("()=>[TG.G.sim.phase,!!TG.G.sim.porte,!!TG.G.sim.prep,!!TG.G.draw]"); dit('appui long puis on lève : rien ne part',r==['aim',False,False,False],r)
        q=await pret(); r=await ev(JS,[x,y+10,.45,x-125,y-75,.35,0]); await photo('trait'); await ev(up,[x-125,y-75]); r=await ev("()=>{const s=TG.G.sim,A=TG.api;for(let i=0;i<30;i++)A.tick(1/60);A.render();return [!!s.porte,s.phase]}"); await photo('course'); dit('il suit le trait',r[0] or r[1]=='aim',r)
        q=await pret(); r=await ev(JS,[w*.75,h-120,.45,w*.75+50,h-210,.35,0]); await photo('loin'); await ev(up,[w*.75+50,h-210]); q=await pret(); r=await ev(JS,[x,y+10,.45,x+60,y-90,.3,0]); r=await ev("([x,y])=>{const A=TG.api,cv=document.getElementById('cv');for(let i=1;i<=12;i++){cv.dispatchEvent(new PointerEvent('pointermove',{pointerId:7,clientX:x+60-60*i/12,clientY:y-90+100*i/12,bubbles:true}));A.tick(1/60)}const m=document.getElementById('geste').textContent;cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,clientX:x,clientY:y+10,bubbles:true}));return [m,!!TG.G.sim.porte,!!TG.G.sim.prep]}",[x,y]); dit('dribble tracé, retour au départ : annulé',not r[1] and not r[2],r)
        # en plein dribble : on enchaîne sans attendre la fin, passe ou tir (trait rapide), nouveau dribble (appui long)
        for nom,h,but in (('passe',.03,'passe'),('tir',.03,'tir'),('dribble',.45,'dribble')):
            q=await pret('place',5); r=await ev("""()=>{const A=TG.api,s=TG.G.sim,b=s.b;let P=null;for(const u of [2.6,-2.6,2,-2,1.6,-1.6,3.1]){const pts=[];for(let i=1;i<20;i++)pts.push({x:b.x+Math.sin(u)*i*.35,z:b.z+Math.cos(u)*i*.35});P=TG.geste(s,{pts,pw:.4,dri:1});const V=new TG.Prevu(s,P);let n=0;while(!V.pas(80)&&n++<9);if(V.r==='ok')break}s.strike(P);TG.G.acted=true;for(let i=0;i<34;i++)A.tick(1/60);return !!s.porte}"""); q=await ev(ECR); x,y=q['b']; c=q['g'] if nom=='tir' else max(q['m'],key=lambda m:abs(m[1]-x)+abs(m[2]-y))[1:] if nom=='passe' else (x+70 if x<w/2 else x-70,y-60); r2=await ev(JS,[x,y,h,c[0],c[1],.25,1]); z=await ev("()=>{const s=TG.G.sim,A=TG.api;let v=0,p=0;for(let i=0;i<60;i++){A.tick(1/60);if(s.phase==='fly')v=1;if(s.porte)p=1}return [v,p,s.phase]}"); dit(f'en plein dribble : {nom}',r and r2['k']==but and (z[0] if but!='dribble' else z[1]),r,r2,z)
        for k in ('corner','cf','pen','touche'):
            q=await pret(k,5); x,y=q['b']; g=q['m'][0][1:] if q['m'] and k in('corner','touche') else q['g']; r=await ev(JS,[x,y+8,.45,g[0],g[1],.3,1]); dit(f'{k} : appui long sans effet, le trait joue le ballon',not r['dri'] and r['k'] in('passe','tir'),r)
        # pendant une passe : appui long, puis trait depuis le point d'arrivée
        q=await pret('place',9); r=await ev("""()=>{const A=TG.api,G=TG.G,s=G.sim;let P=null;for(const o of TG.options(s))if(!o.path.shot&&o.path.len>9){const c=s.clone();c.strike(o.path);if(TG.runOut(c)==='aim'&&c.c!==s.c&&!c.P[c.c].g){P=o.path;break}}if(!P)return null;s.strike(P);G.pend={P};G.acted=true;for(let i=0;i<60&&s.phase!=='fly';i++)A.tick(1/60);for(let i=0;i<8;i++)A.tick(1/60);const f=s.futur();if(!f)return null;const q=A.toScreen(f.b.x,f.b.y,f.b.z);return [q.x,q.y,s.phase,s.recv]}""")
        if r: r2=await ev(JS,[r[0],r[1],.6,r[0]+50,r[1]-60,.25,1]); dit('le ballon roule, le doigt attend puis trace : une relance, jamais un dribble',not r2['dri'] and r2['k'] in('passe','tir'),r2)
        q=await pret('place',9); r=await ev("""()=>{const A=TG.api,G=TG.G,s=G.sim;let P=null;for(const o of TG.options(s))if(!o.path.shot&&o.path.len>9){const c=s.clone();c.strike(o.path);if(TG.runOut(c)==='aim'&&c.c!==s.c&&!c.P[c.c].g){P=o.path;break}}if(!P)return null;s.strike(P);G.pend={P};G.acted=true;for(let i=0;i<60&&s.phase!=='fly';i++)A.tick(1/60);for(let i=0;i<8;i++)A.tick(1/60);const f=s.futur();if(!f)return null;const q=A.toScreen(f.b.x,f.b.y,f.b.z);return [q.x,q.y,s.phase,s.recv]}""")
        if r: r2=await ev(JS,[r[0],r[1],.1,None,None,.03,0]); z=await ev("()=>{const s=TG.G.sim,A=TG.api,cv=document.getElementById('cv'),e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true}));let n=0;while(s.phase==='fly'&&n++<900)A.tick(1/60);for(let i=0;i<24;i++)A.tick(1/60);const d=TG.G.draw,dri=!!(d&&d.dri);if(d){const x=d.cx,y=d.cy;for(let i=1;i<14;i++){e('pointermove',x+i*4,y-i*5);A.tick(1/60)}e('pointerup',x+56,y-70)}let v=0;for(let i=0;i<90;i++){A.tick(1/60);if(s.porte)v=1}return [dri,v,s.phase]}"); dit('doigt gardé jusqu’à la réception : appui long, il dribble',z[0] and z[1]==1,z)
        else: dit('pendant une passe',False,'aucune passe trouvée')
        q=await pret(); r=await ev("""([w,h])=>{const A=TG.api,cv=document.getElementById('cv'),e=(t,i,d)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:w/2+d,clientY:h*.8,bubbles:true}));const z=A.zoom();e('pointerdown',4,40);A.tick(1/60);e('pointerdown',5,-40);for(let i=1;i<=30;i++){e('pointermove',4,40+i*2);e('pointermove',5,-40-i*2);A.tick(1/60)}e('pointerup',4,100);e('pointerup',5,-100);const r=[z,A.zoom(),!!TG.G.draw];TG.api.save.zm=1;return r}""",[w,h]); dit('deux doigts : le zoom marche encore',r[1]!=r[0] and not r[2],r)
        r=await ev("""()=>{const A=TG.api,G=TG.G;A.startLevel(3);for(let i=0;i<30;i++)A.tick(1/60);return !!G.sim.L.tac}"""); q=await ev(ECR); x,y=q['b']; r=await ev(JS,[x,y+8,.45,q['g'][0],q['g'][1],.3,1]); dit('niveaux : appui long sans effet',not r['dri'] and r['k']!='dribble',r)
        print('erreurs',ko,[x[:300] for x in logs if x.startswith('ERR')]); await b.close(); sys.exit(1 if ko else 0)
if __name__=='__main__': asyncio.run(main())
