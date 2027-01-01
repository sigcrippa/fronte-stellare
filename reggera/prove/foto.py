# foto e partite automatiche: python3 prove/foto.py
import asyncio,http.server,threading,functools,os,sys
from playwright.async_api import async_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q);threading.Thread(target=S.serve_forever,daemon=True).start()
O='/tmp/foto';os.makedirs(O,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_page(viewport={'width':844,'height':390},device_scale_factor=1)
        visti=set();c.on('console',lambda m:(visti.add(m.text[:60]),print('LOG',m.text[:900])) if m.type in('error','warning') and m.text[:60] not in visti and 'GPU stall' not in m.text and 'deprecated' not in m.text else None);c.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:400]))
        await c.goto('http://127.0.0.1:8123/');await c.wait_for_timeout(1500)
        # ciclo fermo: lo muoviamo noi
        await c.evaluate("window.requestAnimationFrame=()=>0;const rr=R.render.bind(R);window.vai=(n,dt=1/30)=>{for(let i=0;i<n;i++){R.render=i<n-1?()=>0:rr;passoG(dt)}R.render=rr;R.getContext().finish()}")
        async def foto(n):await c.screenshot(path=f'{O}/{n}.png');print('foto',n)
        exec(open(sys.argv[1]).read() if len(sys.argv)>1 else '',dict(globals(),**locals()))
        import builtins
        await builtins.scena(c,foto)
        await b.close()
asyncio.run(main())
