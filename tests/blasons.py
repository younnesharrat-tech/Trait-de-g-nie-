import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1}})
        await pg.evaluate("()=>{fetch('index.html').then(r=>r.text()).then(t=>{const i=t.indexOf('<div id=\"load\">'),j=t.indexOf('</i></div>',i)+10;document.body.insertAdjacentHTML('beforeend',t.slice(i,j))})}"); await pg.wait_for_timeout(700); await pg.screenshot(path='g_load.png')
        await pg.evaluate("()=>{document.querySelectorAll('#load').forEach(e=>e.remove());const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#fff6e3;z-index:99;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:6px;align-content:start';d.innerHTML=TG.Car.CLUBS?TG.Car.CLUBS.map(c=>{const s=TG.crest?TG.crest(c):'';return ''}).join(''):'';document.body.append(d);window.__d=d}")
        print(await pg.evaluate("()=>Object.keys(TG).join(' ')+' | '+Object.keys(TG.Car).join(' ')"))
        await pg.evaluate("()=>{const K=TG.Car,f=TG.crest||K.crest,cl=TG.CLUBS||K.CLUBS;__d.innerHTML=cl.map(c=>{const s=f(c);return `<div style=\"text-align:center;font:600 11px sans-serif\">${s[0]==='<'?s.replace('width=\"200\" height=\"232\"','width=\"58\" height=\"67\" style=\"margin:auto\"'):`<img src=\"${s}\" width=58 height=67>`}${c.s}</div>`}).join('')}"); await pg.wait_for_timeout(700); await pg.screenshot(path='g_cr.png')
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
