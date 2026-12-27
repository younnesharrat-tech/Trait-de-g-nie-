# Tutoriel : proposition au premier match, les dix actions jouées d'une traite au doigt (chaque exemple regardé en entier, un tir raté exprès), filmé dans u_essentiel.png avec sa durée,
# carte de fin, liste, une seule action revue depuis la liste, départ au match. python3 tuto.py [largeur hauteur]   (une minute et demie)
import asyncio,io
from PIL import Image
from shot import *
from gestes import *
# le centre est en l'air, le temps attend : de la tête du receveur à la cage, le long du trait montré
TETE="""()=>{const A=TG.api,G=TG.G,s=G.sim,P=TG.tt.P,cv=document.getElementById('cv');if(!P)return [false,'pas de tête montrée'];const X=[];for(let i=0;i<49;i+=2)X.push(A.toScreen(P.X[i],P.Y[i],P.Z[i]));window.__X=X;cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:6,clientX:X[0].x,clientY:X[0].y,bubbles:true}));window.__k=1;return [!!G.draw]}"""
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
# dribble : appui long sur le ballon, puis le doigt suit le trait montré
DRIB="""fs=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv');let n=0;while(s.phase!=='aim'&&n++<400)A.tick(1/60);for(n=0;n<60;n++)A.tick(1/60);const P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';A.render();const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),X=[{x:s.b.x,z:s.b.z}].concat(P.brut||P.X.map((x,i)=>({x,z:P.Z[i]}))).map(p=>A.toScreen(p.x,.1,p.z)),h=document.getElementById('hand').style.display;e('pointerdown',X[0]);for(n=0;n<26;n++)A.tick(1/60);const O=[h,!!(G.draw&&G.draw.dri),document.getElementById('geste').textContent];if(!O[1])return O;G.draw.fs=fs;for(const q of X.slice(1)){e('pointermove',q);A.tick(1/60)}O.push(document.getElementById('geste').textContent);A.render();e('pointerup',X[X.length-1]);for(n=0;n<360&&!G.tw&&s.phase!=='fail';n++)A.tick(1/60);A.render();O.push(s.phase,s.S.feinte|0,s.S.pont|0,s.S.battu|0,G.tw|0);return O}"""
# l'essentiel : l'exemple se joue tout seul, puis le doigt imité refait le geste montré
ETAT="()=>{const G=TG.G;return {scr:G.scr,lv:G.lv,ph:G.sim&&G.sim.phase,dem:!!(G.dem&&(G.dem.P||G.dem.pts)&&G.dem.s===G.sim),vol:!!(G.dem&&G.dem.P&&G.dem.v===G.sim.path&&G.sim.phase==='fly'),acted:G.acted,tete:!!(TG.tt.on&&TG.tt.t>1&&!G.sim.cash&&G.L.dq==='tete'),t:G.playT,tw:G.tw|0,ex:!!G.ex,tf:G.tf,tip:document.getElementById('tip').textContent,et:document.getElementById('obj').lastChild.textContent,cash:!!(G.sim&&G.sim.cash)}}"
SUIS="""([rate])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),P=G.dem.P,e0=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));if(!P){/* relance : du coéquipier, le long de la course montrée */const p=G.sim.P[G.dem.from],W=[[p.x,p.z]].concat(G.dem.pts),X=[A.toScreen(p.x,.9,p.z)];for(let i=1;i<W.length;i++)for(let k=1;k<11;k++)X.push(A.toScreen(W[i-1][0]+(W[i][0]-W[i-1][0])*k/10,.1,W[i-1][1]+(W[i][1]-W[i-1][1])*k/10));window.__X=X;e0('pointerdown',X[0]);window.__k=1;return [!!G.draw&&G.draw.k==='run',0]}const b=G.sim.phase==='fly'?{x:P.X[0],y:P.Y[0],z:P.Z[0]}:G.sim.b,e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));const X=[A.toScreen(b.x,b.y,b.z)];for(let i=2;i<49;i+=2)X.push(A.toScreen(rate&&P.shot?P.X[i]*(1-i/49):P.X[i],P.shot?(rate?.8*i/49:P.Y[i]):.1,P.Z[i]));window.__X=X;e('pointerdown',X[0]);window.__k=1;return [!!G.draw,G.draw&&G.draw.vol|0]}"""
TRAIT="""()=>{const A=TG.api,cv=document.getElementById('cv'),X=window.__X,e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));for(let i=0;i<3&&window.__k<X.length;i++,window.__k++){e('pointermove',X[window.__k]);A.tick(1/60)}A.render();if(window.__k>=X.length){e('pointerup',X[X.length-1]);return true}return false}"""
async def essentiel(pg,w,h,tag):
    ev=pg.evaluate; I=[]; t=0; cle=0; rate=True; R=[]; deb=0; trait=False; exs=0; vu=False
    async def photo(): I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
    for k in range(2200):
        s=await ev(ETAT); c=s['lv']
        if s['ex'] and not vu: exs+=1
        vu=s['ex']
        if c!=cle: print('action',cle+1,round(t-deb,1),'s',flush=True); R.append((cle+1,round(t-deb,1))); cle=c; deb=t
        if s['scr']=='sheet': R.append((cle+1,round(t-deb,1))); break
        pret=not s['ex'] and not s['tw'] and not trait and s['t']>1.2
        if trait: trait=not await ev(TRAIT); t+=.08
        elif pret and c==9: await photo(); await ev(PINCE); await ev(T_,10); await photo(); assert await ev("()=>TG.G.ek===1&&TG.G.zt>1.3"),'zoom pas compris'; t+=1.5; await pg.click('#bCam',force=True); await ev(T_,30); await photo(); print('caméra',await ev("()=>document.getElementById('tip').textContent")); t+=.6; await pg.wait_for_timeout(300)
        elif pret and c==0 and s['ph']=='aim' and not s['acted']: await photo(); r=await ev(DRIB,.4); print('dribble',r); t+=3; await photo()
        elif pret and s['ph']=='aim' and not s['acted'] and s['dem']:
            f=rate and c==5; rate=rate and not f; r=await ev(SUIS,[f]); assert r[0],'trait refusé'; trait=True
        elif pret and s['ph']=='fly' and s['tete']: r=await ev(TETE); print('tête',r,s['tip'][:60]); trait=r[0]; await photo()
        elif pret and s['ph']=='fly' and s['vol'] and not s['cash']: r=await ev(SUIS,[False]); print('une touche',r,s['tip'][:40]); trait=r[0]
        else: await ev(T_,5); await pg.wait_for_timeout(45); t+=.083
        if k%14==0 or trait and k%6==0: await photo()
    print('secondes par essai, exemples compris :',R,'total',round(t),'s, exemples vus',exs); tw=150 if w<h else 300; th=tw*h//w; n=14 if w<h else 7; I=I[:n*11]; S=Image.new('RGB',(n*(tw+3),((len(I)+n-1)//n)*(th+3)))
    for i,m in enumerate(I): S.paste(m.resize((tw,th)),(i%n*(tw+3),i//n*(th+3)))
    S.save(tag+'essentiel.png'); assert (await ev("()=>TG.G.scr"))=='sheet','le parcours ne finit pas'
# Deux vrais doigts s'écartent sur l'écran, puis se lèvent
PINCE="""()=>{const c=document.getElementById('cv'),E=(t,i,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true})),X=innerWidth/2,Y=innerHeight/2;E('pointerdown',21,X-45,Y+20);TG.api.tick(1/60);E('pointerdown',22,X+45,Y-20);for(let k=1;k<=12;k++){const u=45+k*4;E('pointermove',21,X-u,Y+20);E('pointermove',22,X+u,Y-20);TG.api.tick(1/60)}E('pointerup',21,X-93,Y+20);E('pointerup',22,X+93,Y-20)}"""
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':0}}); ev=pg.evaluate; tag='u_' if w<h else 'up_'
        async def shot(n): await pg.wait_for_timeout(450); await pg.screenshot(path=tag+n+'.png')
        await ev("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.pts=4;TG.api.save.car=c;TG.api.home()}"); await ev(STEP,20)
        await shot('accueil'); await ev("()=>document.getElementById('bAv').click()"); await ev(STEP,20); await shot('qualites')
        r=await ev("()=>{const c=TG.api.save.car,a=c.at.tir;document.querySelector('[data-q=tir]').click();return [a,c.at.tir,c.pts,document.querySelector('#edn [data-t] u').textContent]}"); print('point placé',r); assert r[1]==r[0]+1 and r[2]==2 and r[3]=='2'
        await ev("()=>document.getElementById('edb').click()"); await ev("()=>document.getElementById('bTr').click()"); await shot('entrainement')
        await ev("()=>{TG.UI.hub('Match');document.getElementById('cPl').click()}"); await shot('proposition'); await ev("()=>document.getElementById('aT').click()"); await pg.wait_for_timeout(700)
        await essentiel(pg,w,h,tag); r=await ev("()=>TG.api.save.seen.tl"); E=sum(1<<b for b in (17,0,5,20,6,1,12,16,3,9)); assert r==E,('actions pas validées',r)
        await shot('fin'); await ev("()=>document.getElementById('aA').click()"); await shot('liste'); r=await ev("()=>[document.querySelectorAll('.lec button').length,document.querySelectorAll('.lec .ok').length,Math.min(...[...document.querySelectorAll('.lec button')].map(b=>b.offsetHeight)),document.getElementById('card').scrollHeight-document.getElementById('card').clientHeight,document.getElementById('aO').textContent]"); print('liste',r); assert r[0]==r[1]==10 and r[2]>=44,'liste'
        # une seule action revue depuis la liste : la relance, puis retour à la liste
        await ev("()=>[...document.querySelectorAll('.lec button')].find(b=>b.textContent.includes('Relance')).click()"); await pg.wait_for_timeout(700); r=await ev("()=>[TG.G.L.n,!!TG.G.ex,TG.G.seul]"); print('revue',r); assert r==['Relance',True,1]
        await pg.evaluate("()=>document.getElementById('bPause').click()"); await pg.wait_for_timeout(400); await pg.click('#aN'); await pg.wait_for_timeout(900); assert await ev("()=>!!document.querySelector('.lec')&&TG.G.scr==='sheet'"),'pas de retour à la liste'
        await ev("()=>document.getElementById('aO').click()"); await pg.wait_for_timeout(900); r=await ev("()=>[TG.G.scr,TG.G.mode,!!TG.G.match]"); print('après',r); assert r[2],'le match ne démarre pas'
        await b.close(); print([x[:500] for x in logs if x.startswith('ERR')])
asyncio.run(main())
