# Ouvre le jeu dans Chromium, avec three.js et les polices servis localement. L'horloge du jeu est pilotée à la main (STEP).
import sys,os,glob,asyncio,json
ICI=os.path.dirname(os.path.abspath(__file__))
from playwright.async_api import async_playwright
three=open(ICI+'/node_modules/three/build/three.min.js').read()
# Polices servies localement, par alphabet comme chez Google Fonts.
RG={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2212','latin-ext':'U+0100-0130,U+0132-0151,U+0154-02AF,U+1E00-1EFF','cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','cyrillic-ext':'U+0460-048F,U+0492-04AF,U+04B2-052F,U+20B4','greek':'U+0370-03FF','thai':'U+0E01-0E5B,U+200C-200D,U+25CC','vietnamese':'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB','georgian':'U+10A0-10FF,U+1C90-1CBA,U+1CBD-1CBF','armenian':'U+0530-058F','bengali':'U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+25CC','devanagari':'U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A830-A839','arabic':'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+204F,U+FB50-FDFF,U+FE70-FEFF'}
FC=lambda f,ws,al,st='normal':''.join("@font-face{font-family:'%s';font-style:%s;font-weight:%s;src:url(https://fonts.gstatic.com/%s-%s-%s-%s.woff2) format('woff2');unicode-range:%s}"%(f,st,w,f.lower().replace(' ','-'),a,w,st,RG[a]) for w in ws for a in al)
LA=['latin','latin-ext','vietnamese']; CY=['cyrillic','cyrillic-ext']
CSS=FC('Barlow',[500,600,700],LA)+FC('Barlow Condensed',[600,700],LA)+FC('Kanit',[800],LA+['thai'],'italic')
CSSL={'Exo+2':FC('Exo 2',[800],CY,'italic')+FC('Roboto Condensed',[600,700],CY)+FC('Roboto',[500,700],CY),'Roboto+Condensed:ital':FC('Roboto Condensed',[600,700],['greek'])+FC('Roboto Condensed',[800],['greek'],'italic')+FC('Roboto',[500,700],['greek']),'Sarabun':FC('Sarabun',[500,600,700,800],['thai','latin']),'Vazirmatn':FC('Vazirmatn',[500,600,700,800],['arabic','latin']),'Khand':FC('Khand',[600,700],['devanagari'])+FC('Mukta',[500,600,700,800],['devanagari']),'Cairo':FC('Cairo',[500,600,700,800],['arabic','latin'])}
def reelle(u): # police sans copie locale (bengali, géorgien, arménien…) : la vraie, gardée d'un test à l'autre
    import hashlib,urllib.request
    d=ICI+'/node_modules/.polices'; os.makedirs(d,exist_ok=True); f=d+'/'+hashlib.md5(u.encode()).hexdigest()
    if not os.path.exists(f):
        b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'}),timeout=20).read()
        t=f+str(os.getpid()); open(t,'wb').write(b); os.replace(t,f)
    return open(f,'rb').read()
FEMME=dict(f=1,sil=1,hair=12,beard=0,brow=0,hc=3) if os.environ.get('FEMME') else {} # FEMME=1 python3 match.py : le même test avec une joueuse
LANGUE=os.environ.get('LANGUE','fr') # LANGUE=ar python3 menus.py : le même test dans une autre langue
PORT=8123
def servir(): # le jeu est servi par le test lui-même si serve.py ne tourne pas
    global PORT
    import socket,threading,http.server,functools
    with socket.socket() as k:
        k.settimeout(.3)
        if k.connect_ex(('127.0.0.1',PORT))==0: return
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
    h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.join(ICI,'..','jeu'))); PORT=h.server_address[1]
    threading.Thread(target=h.serve_forever,daemon=True).start()
servir()
async def boot(p,w=390,h=780,dpr=1,storage=None):
    if storage is not False: storage=dict({'lang':LANGUE},**(storage or {})); storage['av']={'f':0,**(storage.get('av') or {'name':'Samir'}),**FEMME}; storage['seen']=dict({'tuto':1,'nom':1},**storage.get('seen',{})) # pas de proposition de tutoriel pendant les tests ; storage=False : téléphone où le jeu n'a jamais été ouvert
    b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,service_workers='block',locale='fr-FR',timezone_id='Europe/Paris')
    pg=await c.new_page()
    async def r(route):
        u=route.request.url
        if 'three' in u: await route.fulfill(body=three,content_type='application/javascript')
        elif '127.0.0.1' in u: await route.continue_()
        elif 'fonts.googleapis' in u:
            k=next((CSSL[k] for k in CSSL if k in u),CSS if 'Barlow' in u else None); await route.fulfill(body=k or await asyncio.to_thread(reelle,u),content_type='text/css')
        elif 'fonts.gstatic.com/s/' in u or 'fonts.gstatic.com/l/' in u: await route.fulfill(body=await asyncio.to_thread(reelle,u),content_type='font/woff2',headers={'access-control-allow-origin':'*'})
        elif 'fonts.gstatic' in u:
            n=u.split('/')[-1]; f=glob.glob(ICI+'/node_modules/@fontsource/*/files/'+n)[0]; await route.fulfill(body=open(f,'rb').read(),content_type='font/woff2',headers={'access-control-allow-origin':'*'})
        else: await route.abort()
    await pg.route('**/*',r)
    logs=[]
    pg.on('console',lambda m:logs.append(m.type+': '+m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    # stop the live loop: we step the clock by hand
    await pg.add_init_script("window.__raf=[];const _r=window.requestAnimationFrame.bind(window);window.__live=true;window.requestAnimationFrame=f=>window.__live?_r(f):(window.__raf.push(f),0);"+("localStorage.setItem('trait-de-genie-1',%s);"%json.dumps(json.dumps(storage)) if storage else ''))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    try: await pg.wait_for_function("!!(window.TG&&TG.api&&TG.api.startLevel)",timeout=25000)
    except Exception: raise SystemExit('Le jeu ne démarre pas : '+' | '.join(x[:500] for x in logs if x.startswith('ERR') or 'rror' in x))
    await pg.evaluate("window.__live=false")
    return b,pg,logs
STEP="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/40);TG.api.render()}"
