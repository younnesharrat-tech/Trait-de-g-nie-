# Planche des drapeaux (jeu/img/drapeaux.webp), dans l'ordre de TG.Pays.ORD (jeu/js/pays.js).
# Dessins : flag-icons, licence MIT, Panayiotis Lipiridis. npm pack flag-icons, puis : python3 outils/images/drapeaux.py <dossier flags/4x3>
import asyncio, io, json, os, subprocess, sys
from PIL import Image
from playwright.async_api import async_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); W, H = 88, 66
O = json.loads(subprocess.check_output(['node', '-e', "require('./jeu/js/langue.js');require('./jeu/js/pays.js');console.log(JSON.stringify([TG.Pays.ORD,TG.Pays.COL]))"], cwd=R))
async def main():
    ord_, col = O; lig = -(-len(ord_) // col); D = os.path.abspath(sys.argv[1])
    h = f'<body style="margin:0;display:grid;grid-template-columns:repeat({col},{W}px);background:#fff">' + ''.join(f'<img src="file://{D}/{c}.svg" style="width:{W}px;height:{H}px;display:block">' for c in ord_)
    f = '/tmp/drapeaux.html'; open(f, 'w').write(h)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None); g = await b.new_page(viewport={'width': W * col, 'height': H * lig}, device_scale_factor=1); await g.goto('file://' + f); await g.wait_for_timeout(500)
        im = Image.open(io.BytesIO(await g.screenshot())).convert('RGB'); await b.close(); os.remove(f); s = os.path.join(R, 'jeu', 'img', 'drapeaux.webp'); im.save(s, quality=82, method=6); print(im.size, len(ord_), os.path.getsize(s) // 1024, 'Ko')
asyncio.run(main())
