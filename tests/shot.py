# Ouvre le jeu dans Chromium, avec three.js et les polices servis localement. L'horloge du jeu est pilotée à la main (STEP).
import sys,os,glob,asyncio,json
ICI=os.path.dirname(os.path.abspath(__file__))
from playwright.async_api import async_playwright
three=open(ICI+'/node_modules/three/build/three.min.js').read()
CSS=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(https://fonts.gstatic.com/%s-latin-%s-normal.woff2) format('woff2')}"%(f,w,f.lower().replace(' ','-'),w) for f,ws in (('Barlow',[500,600,700]),('Barlow Condensed',[600,700])) for w in ws)+"@font-face{font-family:'Kanit';font-style:italic;font-weight:800;src:url(https://fonts.gstatic.com/kanit-latin-800-italic.woff2) format('woff2')}"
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
    storage=dict(storage or {}); storage['seen']=dict({'tuto':1},**storage.get('seen',{})) # pas de proposition de tutoriel pendant les tests
    b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True)
    pg=await c.new_page()
    async def r(route):
        u=route.request.url
        if 'three' in u: await route.fulfill(body=three,content_type='application/javascript')
        elif '127.0.0.1' in u: await route.continue_()
        elif 'fonts.googleapis' in u: await route.fulfill(body=CSS,content_type='text/css')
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
