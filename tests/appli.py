# L'appli posée sur l'accueil : carte d'installation (iPhone, Android), écrans sous l'encoche, jeu sans réseau, mise à jour, partie emportée d'une adresse à l'autre.
# appli_install.png, appli_ecrans.png. python3 appli.py [install] [ecrans] [reseau] [partie] ; python3 appli.py langues 1|2
import functools,http.server,io,os,re,shutil,subprocess,sys,tempfile,threading
from PIL import Image,ImageDraw
from shot import *
W,H=393,852; HAUT,BAS=59,34 # un iPhone à encoche
IPH='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
AND='Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
D=tempfile.mkdtemp(prefix='appli'); shutil.copytree(ICI+'/../jeu',D+'/depot/jeu'); shutil.copy(ICI+'/../index.html',D+'/depot/index.html') # une copie du dépôt, servie comme par GitHub Pages
def pose_empreintes(*a): return subprocess.run([sys.executable,ICI+'/../outils/appli.py',*a],env=dict(os.environ,JEU=D+'/depot/jeu'),capture_output=True,text=True).stdout.strip()
DEM=[]
class Serveur(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self): DEM.append(self.path); super().do_GET()
    def end_headers(self): self.send_header('Cache-Control','max-age=0'); super().end_headers()
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Serveur,directory=D)); threading.Thread(target=S.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{S.server_address[1]}/depot/'
PRET="!!(window.TG&&TG.api&&TG.api.startLevel)"
DEDANS="Object.defineProperty(navigator,'standalone',{get:()=>true});" # comme Safari quand le jeu est ouvert depuis l'icône
async def page(b,ua,js='',sw='allow',insets=True):
    c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True,is_mobile=True,user_agent=ua,locale='fr-FR',service_workers=sw); pg=await c.new_page(); L=[]
    pg.on('pageerror',lambda e:L.append('ERR '+str(e)+' '+(e.stack or '')[:500])); pg.on('console',lambda m:L.append(m.type+' '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and '404' not in m.text else None)
    if js: await pg.add_init_script(js)
    if insets and 'standalone' in js:
        k=await c.new_cdp_session(pg); await k.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':HAUT,'topMax':HAUT,'bottom':BAS,'bottomMax':BAS}})
    return c,pg,L
async def ouvre(pg,h=''): await pg.goto(U+h); await pg.wait_for_function(PRET,timeout=40000); await pg.wait_for_timeout(900)
async def vue(pg,I,nom,encoche=False,t=300):
    await pg.wait_for_timeout(t); im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); d=ImageDraw.Draw(im)
    if encoche: d.rounded_rectangle((W/2-62,11,W/2+62,47),18,fill='#000'); d.rounded_rectangle((W/2-70,H-13,W/2+70,H-8),3,fill='#000') # l'îlot et la barre d'accueil de l'iPhone
    d.rectangle((0,0,8*len(nom)+6,13),fill='#000'); d.text((3,1),nom,fill='#ff0'); I.append(im)
def planche(I,f,n=8):
    im=Image.new('RGB',(min(n,len(I))*(W+8),-(-len(I)//n)*(H+8)))
    for i,q in enumerate(I): im.paste(q,((i%n)*(W+8),i//n*(H+8)))
    im.save(f)
TITRE="()=>{const h=document.querySelector('#card h2');return getComputedStyle(sheet).display!=='none'&&h?h.textContent:TG.api.G.scr}"
# Rien d'utile sous l'encoche ni sous la barre d'accueil : boutons et textes visibles qui touchent ces deux bandes.
CACHE="([a,b])=>[...document.querySelectorAll('.scr.on button,.scr.on h2,.scr.on p,.scr.on b,.scr.on input,.scr.on label,.scr.on span,#skip')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||s.visibility==='hidden'||s.display==='none'||!e.textContent.trim()&&e.tagName!=='BUTTON'&&e.tagName!=='INPUT')return false;for(let p=e;p;p=p.parentElement){const q=getComputedStyle(p);if(+q.opacity<.1||q.visibility==='hidden')return false;if(/auto|scroll/.test(q.overflowY)&&p.scrollHeight>p.clientHeight+2)return false}return r.top<a-1&&r.bottom>0||r.bottom>innerHeight-b+1&&r.top<innerHeight}).map(e=>(e.id||e.tagName)+':'+e.textContent.trim().slice(0,24)+' '+Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom))"
CAR="()=>{const K=TG.Car,c=K.create(21,null,'fr'),s=TG.api.save;s.av.name='Samir';s.av.nat='fr';s.av.f=0;s.seen.nom=1;s.seen.tuto=1;s.lang='fr';delete s.deb;c.seed=9;c.rep=72;c.season=4;c.age=20;K.start(c);let m,i=0;while(i++<6&&(m=K.next(c)))K.played(c,m,{us:2,them:1,g:1,a:1,style:2,miss:1,pen:0});s.car=c;TG.api.keep();TG.api.show('home');TG.api.home()}"
async def install(p,b):
    I=[]
    for n,ua in (('iphone',IPH),('android',AND)):
        c,pg,L=await page(b,ua); await ouvre(pg); assert '/depot/jeu/' in pg.url,pg.url; t=await pg.evaluate(TITRE); print(n,t); assert t=='Mets le jeu sur ton accueil'; await vue(pg,I,n)
        if n=='android':
            await pg.evaluate("()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.dem=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)}"); await vue(pg,I,'android, bouton'); await pg.click('#aI'); await pg.wait_for_timeout(300); assert await pg.evaluate("()=>window.dem===1&&!document.getElementById('aI')&&document.querySelectorAll('.pas li').length===1"); await vue(pg,I,'android, accepté')
        await pg.click('#aO'); await pg.wait_for_timeout(400); t=await pg.evaluate(TITRE); print(' ensuite',t); assert t=='Choisis ta langue'; await vue(pg,I,'puis la langue'); await ouvre(pg); assert await pg.evaluate(TITRE)=='Choisis ta langue'
        await pg.evaluate(CAR); await pg.click('#bSet'); await pg.wait_for_timeout(300); assert await pg.query_selector('#aIn'); await pg.evaluate("()=>card.scrollTop=9999"); await vue(pg,I,'réglages'); print(L); assert not L; await c.close()
    c,pg,L=await page(b,IPH,DEDANS); await ouvre(pg,'jeu/'); t=await pg.evaluate(TITRE); print('depuis l’icône',t); assert t=='Choisis ta langue'; await c.close()
    planche(I,'appli_install.png')
async def ecrans(p,b):
    I=[]; c,pg,L=await page(b,IPH,DEDANS,'block'); ev=pg.evaluate; await ouvre(pg,'jeu/'); print('env',await ev("()=>[getComputedStyle(home).borderTopWidth,getComputedStyle(home).borderBottomWidth,document.querySelector('meta[name=viewport]').content.includes('cover')]"))
    async def s(nom,t=300):
        await vue(pg,I,nom,True,t); r=await ev(CACHE,[HAUT-6,BAS-10]); print(f'{nom:12}',r or 'ok'); return r
    F=[]; F+=await s('langue'); await ev(CAR); F+=await s('accueil'); await pg.click('#bSet'); F+=await s('réglages'); await ev("()=>TG.UI.emporter()"); F+=await s('emporter'); await ev("()=>TG.UI.coller(()=>{})"); F+=await s('coller')
    for o in ('Match','Club','Compétitions'): await ev("(o)=>TG.UI.hub(o)",o); F+=await s(o)
    await ev("()=>TG.UI.editor(()=>{})"); F+=await s('éditeur',900); await ev("()=>TG.api.show('map')"); F+=await s('niveaux')
    await ev("()=>{TG.api.G.bg=false;TG.api.startLevel(6)}"); F+=await s('jeu',4000); await pg.click('#bPause'); F+=await s('pause')
    await ev("()=>TG.api.startTuto(1,()=>{})"); F+=await s('exemple',2600)
    await ev("()=>{TG.api.homeScene();TG.UI.hub('Match');document.getElementById('cPl').click()}"); F+=await s('avant-match',2600)
    await pg.wait_for_function("TG.api.G.scr==='hud'&&TG.api.G.sim&&TG.api.G.sim.phase==='aim'",timeout=60000); F+=await s('match',1500)
    planche(I,'appli_ecrans.png',7); print('erreurs',L); assert not L and not F,F; await c.close()
async def reseau(p,b):
    c,pg,L=await page(b,IPH,DEDANS); ev=pg.evaluate; n0=len(DEM); await ouvre(pg,'jeu/'); await ev(CAR); await pg.wait_for_function("navigator.serviceWorker.controller",timeout=60000); await pg.wait_for_timeout(1500)
    k=await ev("async()=>{const K=await caches.keys(),c=await caches.open(K.find(k=>k!=='kickline-polices'));return [K,(await c.keys()).length]}"); print('réserve',k,'demandes',len(DEM)-n0); assert k[1]>90
    await c.set_offline(True); n1=len(DEM); await ouvre(pg,'jeu/'); r=await ev("()=>[TG.api.G.scr,TG.api.save.car&&TG.api.save.car.season,document.querySelector('#home>img').naturalWidth]"); print('sans réseau',r,'demandes au serveur',len(DEM)-n1); assert r[0]=='home' and r[1]==4 and r[2]
    await ev("()=>{TG.UI.hub('Match');document.getElementById('cPl').click()}"); await pg.wait_for_timeout(3000); e=await ev("()=>TG.api.G.mode"); print('match sans réseau',e); assert e=='match'
    await c.set_offline(False)
    # une nouvelle version : préparée en silence, elle ne coupe pas un match et ne recharge que ce qui a changé
    f=D+'/depot/jeu/js/menus.js'; t=open(f,encoding='utf8').read(); open(f,'w',encoding='utf8').write(t+'\nTG.NOUVEAU = 1;\n'); assert 'pas à jour' in pose_empreintes('verifie'); print('empreintes',pose_empreintes()); n2=len(DEM)
    await ev("async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}"); await pg.wait_for_function("async()=>!!(await navigator.serviceWorker.getRegistration()).waiting",timeout=30000); q=[x.split('/jeu/')[-1] for x in DEM[n2:]]; print('rechargé pour la mise à jour',q); assert set(q)<={'sw.js','js/menus.js'}
    v="()=>document.dispatchEvent(new Event('visibilitychange'))"; await ev(v); await pg.wait_for_timeout(1200); assert await ev("()=>TG.api.G.mode==='match'&&!TG.NOUVEAU"); print('pendant le match : rien ne bouge')
    await ev("()=>{TG.api.G.match=null;TG.api.homeScene();TG.api.show('home');TG.api.home()}"); await ev(v); await pg.wait_for_function("!!(window.TG&&TG.NOUVEAU&&TG.api&&TG.api.startLevel)",timeout=40000); r=await ev("async()=>[TG.api.save.car.season,await caches.keys()]"); print('à l’accueil : nouvelle version, partie gardée',r); assert r[0]==4 and len([x for x in r[1] if 'polices' not in x])==1
    # un fichier abîmé en route n'entre jamais dans la réserve
    s=D+'/depot/jeu/js/vie.js'; open(s,'a').write('\n// x'); pose_empreintes(); open(s,'a').write('y'); await ev("async()=>{const r=await navigator.serviceWorker.getRegistration();try{await r.update()}catch(e){}}"); await pg.wait_for_timeout(2500); r=await ev("async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r.waiting}"); print('fichier qui ne correspond pas : version refusée',not r); assert not r; print(L); assert not L; await c.close()
async def partie(p,b):
    I=[]; c,pg,L=await page(b,IPH,sw='block'); ev=pg.evaluate; await c.grant_permissions(['clipboard-read','clipboard-write'],origin=U[:-7]); await pg.add_init_script("localStorage.setItem('kickline-accueil','1')"); await ouvre(pg,'jeu/'); await ev(CAR); await ev("()=>{TG.api.save.av.name='Zoé<3';TG.api.keep()}"); await pg.click('#bSet'); await ev("()=>aEm.scrollIntoView()"); await pg.click('#aEm'); await pg.wait_for_function("qc.value.length>50"); await vue(pg,I,'emporter'); await pg.click('#aCo'); await pg.wait_for_timeout(300); await vue(pg,I,'copié')
    code=await ev("()=>navigator.clipboard.readText()"); av=await ev("()=>localStorage.getItem('trait-de-genie-1')"); print('partie',len(av),'caractères, code',len(code)); assert code==await ev("()=>qc.value") and await ev("()=>aCo.textContent")=='C’est copié !'
    vieux=await ev("async()=>{const C=window.CompressionStream;window.CompressionStream=undefined;const t=await TG.Partie.code();window.CompressionStream=C;return [t.slice(0,10),(await TG.Partie.lire(t))!==null]}"); print('sans compression',vieux); assert vieux==['KICKLINE0.',True]; await c.close()
    c,pg,L2=await page(b,IPH,DEDANS,'block'); ev=pg.evaluate; await ouvre(pg,'jeu/'); await pg.click('#aD'); await vue(pg,I,'coller',True); await pg.fill('#qc',code[:len(code)//2]); await pg.wait_for_timeout(300); await pg.click('#aD'); await pg.wait_for_timeout(300); assert await ev("()=>!qe.hidden"); await vue(pg,I,'code coupé',True)
    await pg.fill('#qc','Voici ma partie :\n'+code[:900]+'\n'+code[900:]+' à plus'); await pg.wait_for_timeout(1800); r=await ev("()=>[TG.api.G.scr,TG.api.save.car&&TG.api.save.car.season,TG.api.save.av.name,TG.Partie.autre(),TG.Langue.code]"); print('collée',r); assert r==['home',4,'Zoé‹3',False,'fr']; ap=await ev("()=>localStorage.getItem('trait-de-genie-1')"); x,y=json.loads(av),json.loads(ap); y['av']['name']=x['av']['name']; assert x['car']==y['car'],'carrière différente'; await vue(pg,I,'à l’accueil',True)
    # sur une partie en cours : elle est mise de côté, et l'échange la rend
    await ev("()=>{TG.api.save.car.season=2;TG.api.keep()}"); await ev("()=>TG.UI.coller(()=>{})"); await vue(pg,I,'sur une partie',True); await pg.fill('#qc',code); await pg.wait_for_timeout(1800); r=await ev("()=>[TG.api.save.car.season,TG.Partie.autre(),JSON.parse(localStorage.getItem('trait-de-genie-1-avant')).car.season]"); print('par-dessus',r); assert r==[4,True,2]
    await ev("()=>TG.UI.coller(()=>{})"); t=await ev("()=>card.textContent"); assert 'Elle remplace' in t; await vue(pg,I,'deux parties',True); planche(I,'appli_partie.png'); print(L,L2); assert not L and not L2; await c.close()
# Les cartes nouvelles dans toutes les langues, à 360 px : rien ne déborde, rien d'oublié. python3 appli.py langues 1|2 (deux moitiés)
async def langues(p,b0):
    b,pg,L=await boot(p,360,640,dpr=1); ev=pg.evaluate; T=await ev("()=>TG.Langue.LIST.map(q=>q[0])"); m=int(sys.argv[2]) if len(sys.argv)>2 else 0; T=T[m-1::2] if m else T; V=('fr','ar','de','my','th','ml','ka','ru','fi','ja','am','el'); I=[]; mal=[]
    for l in T:
        await ev("async(l)=>{await TG.Langue.mettre(l)}",l); await pg.wait_for_timeout(60)
        for n,c in (('ios',"TG.Appli.ios=true;TG.Appli.invite=null;TG.UI.installer(()=>{},1)"),('droid',"TG.Appli.ios=false;TG.UI.installer(()=>{})"),('bouton',"TG.Appli.invite={};TG.UI.installer(()=>{})"),('emporter',"TG.UI.emporter()"),('coller',"TG.UI.coller(()=>{});qe.hidden=false;TG.Appli.invite=null")):
            await ev("()=>{%s}"%c); await pg.wait_for_timeout(45); r=await ev("()=>{const F=/Emporter|Copie|partie|accueil|Touche|Choisis|Ouvre|Installer le jeu|Retour/,o=[];for(const e of card.querySelectorAll('h2,p,li span,button')){if(e.scrollWidth>e.clientWidth+1&&e.clientWidth)o.push('déborde '+e.textContent);if(TG.Langue.code!=='fr'&&F.test(e.textContent))o.push('français '+e.textContent);if(e.tagName==='BUTTON'&&e.offsetHeight<44)o.push('petit '+e.textContent)}if(card.scrollHeight>card.clientHeight+1)o.push('défile de '+(card.scrollHeight-card.clientHeight));if(card.scrollWidth>card.clientWidth+1)o.push('large');return o}")
            if r: mal.append((l,n,r)); print(l,n,r)
            if l in V and n in ('ios','coller'): I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
    if I:
        im=Image.new('RGB',(min(8,len(I))*368,-(-len(I)//8)*648)); [im.paste(q,((i%8)*368,i//8*648)) for i,q in enumerate(I)]; im.save(f'appli_langues{m or ""}.png')
    L=[x for x in L if x.startswith('ERR')]; print(len(T),'langues',L); assert not mal and not L; await b.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for f in (install,ecrans,reseau,partie,langues):
            if len(sys.argv)<2 or f.__name__ in sys.argv: print('==',f.__name__); await f(p,b)
        await b.close()
try: asyncio.run(main())
finally: shutil.rmtree(D,ignore_errors=True)
