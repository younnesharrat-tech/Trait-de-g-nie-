# Tutoriel. Sans numéro : proposition au premier match, l'essentiel joué d'une traite au doigt (avec un geste raté à l'étape 3), filmé dans tuto.png avec sa durée, carte de fin, liste, départ au match.
# python3 tuto.py [largeur hauteur] [premier dernier] : les gestes en plus, un par un (7 à 28), chacun ramène à la liste. À lancer en morceaux : 7 12, 13 17, 18 22, 23 28. Captures u_*.png
import asyncio,io
from PIL import Image
from shot import *
from gestes import *
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
GLISSE="""()=>{const A=TG.api,cv=document.getElementById('cv'),e=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:9,clientX:x,clientY:innerHeight*.7,bubbles:true}));let n=0;while(TG.G.sim.phase!=='fly'&&n++<60)A.tick(1/60);A.tick(1/60);e('pointerdown',innerWidth*.4);for(let i=1;i<14;i++){e('pointermove',innerWidth*(.4+i*.035));A.tick(1/60)}A.render();e('pointerup',innerWidth*.85)}"""
PINCE="""([a,b])=>{const A=TG.api,cv=document.getElementById('cv'),x=innerWidth/2,y=innerHeight*.55,e=(t,i,d)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x+d,clientY:y,bubbles:true}));e('pointerdown',4,a);e('pointerdown',5,-a);for(let i=1;i<=20;i++){const d=a+(b-a)*i/20;e('pointermove',4,d);e('pointermove',5,-d);A.tick(1/60)}e('pointerup',4,b);e('pointerup',5,-b);for(let i=0;i<30;i++)A.tick(1/60);A.render();return [A.zoom(),TG.G.tz,document.getElementById('tip').textContent]}"""
JOUE="""()=>{const A=TG.api,G=TG.G;for(let t=0;t<4;t++){const s=G.sim;if(s.phase!=='aim')break;let best=null,bv=-1e9;for(const o of TG.options(s)){const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='goal'?(s.b.z<17||t>1?90:20):e==='aim'?45-c.b.z*.5-t*10:-50;if(v>bv){bv=v;best=o}}s.kick(best.path);G.acted=true;let n=0;while((s.phase==='fly'||s.phase==='loose')&&n++<400)A.tick(1/60);for(let i=0;i<30&&s.phase==='aim';i++)A.tick(1/60)}A.render();return [G.sim.phase,G.sim.why]}"""
MONTRE="()=>{const A=TG.api,G=TG.G;let n=0;while(G.sim.phase!=='aim'&&n++<400)A.tick(1/60);for(n=0;n<45;n++)A.tick(1/60);A.render();const P=G.dem&&G.dem.s===G.sim&&G.dem.P;if(!P)return 'pas de démonstration';G.sim.strike(P);G.pend={P};G.acted=true;return [G.sim.P[G.sim.c].ax,G.L.kind,G.sim.S.dos]}"
# le doigt suit le geste montré, écran contre écran
DOIGT="""fs=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');let n=0;while(G.sim.phase!=='aim'&&n++<400)A.tick(1/60);for(n=0;n<60;n++)A.tick(1/60);const P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';A.render();const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),b=G.sim.b,p0=A.toScreen(b.x,b.y,b.z),X=[];for(let i=2;i<49;i+=2){const q=A.toScreen(P.X[i],0,P.Z[i]);X.push({x:q.x,y:q.y})}if(P.shot){X.length=0;for(let i=2;i<49;i+=2){const q=A.toScreen(P.X[i],P.Y[i],P.Z[i]);X.push({x:q.x,y:q.y})}}e('pointerdown',{x:p0.x,y:p0.y});G.draw.fs=fs;for(const q of X){e('pointermove',q);A.tick(1/60);A.tick(1/60)}const g=document.getElementById('geste').textContent;A.render();e('pointerup',X[X.length-1]);return g}"""
GB="()=>{const A=TG.api,cv=document.getElementById('cv');for(let i=0;i<80;i++)A.tick(1/60);A.render();const e=document.getElementById('gb'),r=e.getBoundingClientRect(),h=document.getElementById('hand');if(!e.classList.contains('on'))return 'pas de pastille';const o={pointerId:3,clientX:r.left+r.width/2,clientY:r.top+r.height/2,bubbles:true};cv.dispatchEvent(new PointerEvent('pointerdown',o));cv.dispatchEvent(new PointerEvent('pointerup',o));return [r.height,h.style.display,!!TG.G.sim.prep]}"
# la passe montrée, puis la suite tracée pendant qu'elle roule
CASH="""()=>{const A=TG.api,G=TG.G;let n=0;for(;n<60;n++)A.tick(1/60);const P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';G.sim.strike(P);G.pend={P};G.acted=true;for(n=0;n<200&&!(G.sim.phase==='fly'&&G.dem&&G.dem.v===G.sim.path);n++)A.tick(1/60);for(n=0;n<14;n++)A.tick(1/60);
 const Q=G.dem&&G.dem.P,F=G.sim.futur();if(!Q||!F)return 'pas de démonstration en vol '+G.sim.phase;A.render();const cv=document.getElementById('cv'),e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));const X=[];for(let i=3;i<Q.X.length;i+=3)X.push(A.toScreen(Q.X[i],Q.Y[i],Q.Z[i]));const h=document.getElementById('hand').style.display;e('pointerdown',A.toScreen(F.b.x,F.b.y,F.b.z));for(const q of X){e('pointermove',q);A.tick(1/60)}window.__fin=X[X.length-1];A.render();return [h,G.sim.phase,document.getElementById('geste').textContent]}"""
# il trace vers un coéquipier, revient sur le ballon et lâche
ANNULE="""()=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),P=G.dem&&G.dem.P,Y=i=>P.shot?P.Y[i]:0;if(!P)return 'pas de démonstration';A.render();const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),b=G.sim.b,X=[A.toScreen(b.x,b.y,b.z)];for(let i=4;i<49;i+=4)X.push(A.toScreen(P.X[i],Y(i),P.Z[i]));e('pointerdown',X[0]);for(const q of [...X.slice(1),...X.slice(1,-1).reverse(),{x:X[0].x+25,y:X[0].y+20}]){e('pointermove',q);A.tick(1/60)}const g=document.getElementById('geste').textContent;A.render();e('pointerup',{x:X[0].x+25,y:X[0].y+20});return [g,G.sim.phase,!!G.sim.prep]}"""
# dribble en direct : le doigt posé à côté du ballon, qui réagit à ce qu'il voit (avance, cond = contourne, crochet quand il se jette, garde = protège, pont)
MANCHE="""q=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv');let n=0,x=innerWidth*(innerWidth<innerHeight?.66:.76),y=innerHeight*.86,f=-1,sd=1;const e=t=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:x,clientY:y,bubbles:true})),v=(dx,dy)=>{x+=dx;y+=dy;e('pointermove')},h=document.getElementById('hand').style.display;while(s.phase!=='aim'&&n++<300)A.tick(1/60);const pris=()=>G.gd?1:0;e('pointerdown');A.tick(1/60);const O=[h,pris()];
 for(n=0;n<150&&s.phase==='aim';n++){const p=s.P[s.press],d=p?Math.hypot(p.x-s.b.x,p.z-s.b.z):9;if(n<6)v(q==='cond'?-8:0,q==='pont'?-5:q==='cond'?-8:-10);
  if(q==='avance'&&n>60)break;if(q==='cond'){if(n>50&&n<58)v(6,-8);if(n>110)break}
  if(q==='crochet'){if(f<0&&p&&p.jt>0&&p.jt<p.j0-.2){f=n;sd=p.x>s.b.x?-1:1}if(f>=0&&n-f<5)v(sd*15,0);if(f>=0&&n-f>25&&n-f<32)v(-sd*8,-12);if(f>=0&&n-f>62)break}
  if(q==='garde'){if(f<0&&d<2.4)f=n;if(f>=0&&n-f<7)v(0,18);if(f>=0&&n-f>75)break}
  if(q==='gardien'){const g=s.P[s.k],e=Math.hypot(g.x-s.b.x,g.z-s.b.z);if(f<0&&e<3){f=n;sd=g.vx>0?-1:1}if(f>=0&&n-f<5)v(sd*15,0);if(f>=0&&n-f>30)break}
  if(q==='pont'){if(f<0&&d<1.9)f=n;if(f>=0&&n-f<4)v(0,-32);if(f>=0&&n-f>45)break}A.tick(1/60)}A.render();window.__m=[x,y];O.push(s.phase,+(s.S.mene||0).toFixed(1),s.S.feinte|0,s.S.pont|0);return O}"""
MLEVE="()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:__m[0],clientY:__m[1],bubbles:true}))"
LACHE="""()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:__fin.x,clientY:__fin.y,bubbles:true}))"""
# l'essentiel : à chaque étape le doigt suit le geste montré, dès qu'il a été montré une fois
ETAT="()=>{const G=TG.G;return [G.scr,G.lv,G.sim&&G.sim.phase,!!(G.dem&&G.dem.P),G.acted,G.playT,G.tw|0,document.getElementById('tip').textContent,document.getElementById('obj').lastChild.textContent,G.tf,G.vt]}"
SUIS="""([rate])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),P=G.dem.P,b=G.sim.b,e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));const X=[A.toScreen(b.x,b.y,b.z)];for(let i=2;i<49;i+=2)X.push(A.toScreen(rate&&P.shot?P.X[i]*(1-i/49):P.X[i],P.shot?(rate?.8*i/49:P.Y[i]):0,P.Z[i]));window.__X=X;e('pointerdown',X[0]);window.__k=1}"""
TRAIT="""()=>{const A=TG.api,cv=document.getElementById('cv'),X=window.__X,e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));for(let i=0;i<3&&window.__k<X.length;i++,window.__k++){e('pointermove',X[window.__k]);A.tick(1/60)}A.render();if(window.__k>=X.length){e('pointerup',X[X.length-1]);return true}return false}"""
async def essentiel(pg,w,h,tag):
    ev=pg.evaluate; I=[]; t=0; ph=''; lv=0; rate=True; R=[]; deb=0; trait=False; joue=0
    async def photo(): I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
    for k in range(1100):
        s=await ev(ETAT)
        if s[1]!=lv: print('étape',lv+1,round(t-deb,1),flush=True); R.append((lv+1,round(t-deb,1))); lv=s[1]; deb=t
        if s[0]=='sheet': R.append((lv+1,round(t-deb,1))); break
        if trait: trait=not await ev(TRAIT); t+=.08
        elif s[1]==0 and s[2]=='aim' and not s[6] and not s[4] and s[5]>2.2: print('avance',await ev(MANCHE,'avance')); await photo(); await ev(MLEVE); t+=1.1; await ev(T_,5)
        elif s[2]=='aim' and not s[6] and not s[4] and 0<s[1]<5 and s[3] and s[5]>2.2:
            f=rate and s[1]==2; rate=rate and not f; await ev(SUIS,[f]); trait=True
        elif s[1]==5 and s[2]=='aim' and not s[6] and s[5]>1.2 and joue<4: joue+=1; print('vraie action',await ev(JOUE))
        else: await ev(T_,5); await pg.wait_for_timeout(60); t+=.083
        if k%9==0 or trait and k%4==0: await photo()
    print('étapes (secondes, démonstrations comprises) :',R,'total',round(t),'s'); tw=150 if w<h else 300; th=tw*h//w; n=14 if w<h else 7; I=I[:n*9]; S=Image.new('RGB',(n*(tw+3),((len(I)+n-1)//n)*(th+3)))
    for i,m in enumerate(I): S.paste(m.resize((tw,th)),(i%n*(tw+3),i//n*(th+3)))
    S.save(tag+'essentiel.png'); assert (await ev("()=>TG.G.scr"))=='sheet','le parcours ne finit pas'
async def main():
    if len(sys.argv)==3 and int(sys.argv[1])<30: sys.argv[1:1]=['360','740'] # « tuto.py 7 10 » : seulement des gestes
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':0}}); ev=pg.evaluate; tag='u_' if w<h else 'up_'
        async def shot(n): await pg.wait_for_timeout(450); await pg.screenshot(path=tag+n+'.png')
        async def geste(f,pts,goal=None,fs=.5): return await ev(DRAG.replace("fs=high===false?.65:.5",f"fs={fs}"),[f,pts,goal,False,True])
        async def fin(n=8):
            for _ in range(n): await ev(T_,20); await pg.wait_for_timeout(130)
        await ev("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.pts=3;TG.api.save.car=c;TG.api.home()}"); await ev(STEP,20); a=[int(x) for x in sys.argv[3:5]]
        if not a:
            await shot('accueil'); await ev("()=>document.getElementById('bAv').click()"); await ev(STEP,20); await shot('qualites')
            r=await ev("()=>{const c=TG.api.save.car,a=c.at.tir;document.querySelector('[data-q=tir]').click();return [a,c.at.tir,c.pts,document.querySelector('#edn u').textContent]}"); print('point placé',r); assert r[1]==r[0]+1 and r[2]==2 and r[3]=='2'
            await ev("()=>document.getElementById('edb').click()"); await ev("()=>document.getElementById('bTr').click()"); await shot('entrainement')
            await ev("()=>{TG.UI.hub('Match');document.getElementById('cPl').click()}"); await shot('proposition'); await ev("()=>document.getElementById('aT').click()"); await pg.wait_for_timeout(700)
            await essentiel(pg,w,h,tag); r=await ev("()=>TG.api.save.seen.tl"); E=1<<17|1|2|16|8|1<<11; assert r&E==E,('étapes pas validées',r)
            await shot('fin'); await ev("()=>document.getElementById('aA').click()"); await shot('liste'); print('liste',await ev("()=>[document.querySelectorAll('.lec button').length,document.querySelectorAll('.lec .ok').length,Math.min(...[...document.querySelectorAll('.lec button')].map(b=>b.offsetHeight)),document.getElementById('card').scrollHeight-document.getElementById('card').clientHeight,document.getElementById('aO').textContent]"))
            await ev("()=>document.getElementById('aO').click()"); await pg.wait_for_timeout(900); r=await ev("()=>[TG.G.scr,TG.G.mode,!!TG.G.match]"); print('après',r); assert r[2],'le match ne démarre pas'
        else:
            L=['vue','zoom','m:cond','m:crochet','m:garde','m:pont','m:gardien','leurre','courbe','cote','cote','cash','montre','appel','gb','montre','annule',('ball',[[-1,10]],[-3.1,.8],.95),'effet','montre','montre','montre']
            for i in range(a[0]-1,a[1]):
                g=L[i-6]; await ev("i=>TG.api.startTuto(i)",i); await pg.wait_for_timeout(300); bit=await ev("i=>TG.TUTO[i].b",i); await ev(T_,40 if bit==13 else 150); await shot(f'lecon{i+1}'); k=0; z0=await ev("()=>[TG.G.z0,TG.api.save.vue|0,TG.G.L.n]")
                while k<5:
                    k+=1
                    if g=='appel': await geste(1,[[-8.5,17],[-7,10.5]]); await ev(T_,40); await geste('ball',[[-3,17],[-7.2,11.5]])
                    elif g=='effet': await geste('ball',[[1,12]],[2.2,.9]); await ev(GLISSE)
                    elif g=='zoom':
                        print('zoom écarté',await ev(PINCE,[60,110])); await shot('zoom1'); print('zoom resserré',await ev(PINCE,[150,70])); await shot('zoom2')
                    elif g=='vue':
                        for _ in range(2): await pg.click('#bCam',force=True); await ev(T_,60); await shot('vue%d'%_)
                        print('geste montré',await ev(MONTRE)); await shot('vue2')
                    elif g=='montre': print('geste montré',await ev(MONTRE)); await shot(f'geste{i+1}')
                    elif g in('cond','cote','pont','courbe'): print(g,await ev(DOIGT,.9 if g=='pont' else .4)); await shot(f'geste{i+1}'); await ev(T_,60)
                    elif g[0:2]=='m:': print(g,await ev(MANCHE,g[2:])); await shot(f'geste{i+1}'); await ev(MLEVE); await ev(T_,30)
                    elif g=='gb': print('pastille',await ev(GB))
                    elif g=='cash': print('une touche',await ev(CASH)); await shot('cash1'); await ev(LACHE); await ev(T_,30); await shot('cash2')
                    elif g in('annule','leurre'): print('annulé',await ev(ANNULE)); await shot(g); await ev(T_,9); await shot(g+'2')
                    else: await geste(*g)
                    await fin(14); await pg.wait_for_timeout(1900); await ev(T_,100)
                    if await ev("()=>TG.G.scr==='sheet'"): break
                r=await ev("()=>[TG.G.scr,!!document.querySelector('.lec'),TG.api.save.seen.tl|0,TG.api.save.zm,TG.api.save.vue|0]"); print('geste',i+1,z0,'essais',k,r); assert r[2]>>bit&1 and r[1],'geste pas validé, ou pas de retour à la liste'
        await b.close(); print([x[:500] for x in logs if x.startswith('ERR')])
asyncio.run(main())
