import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image
BASE="http://127.0.0.1:5190"
W=int(sys.argv[1]); paths=sys.argv[2:]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={"width":W,"height":900 if W>800 else 844},device_scale_factor=1)
        pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: m.type=="error" and errs.append(m.text))
        for path in paths:
            await pg.goto(BASE+path,wait_until="networkidle")
            await pg.evaluate("async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,70))}document.querySelectorAll('.reveal,.reveal-img').forEach(e=>e.classList.add('in'));for(const i of document.images)i.loading='eager';await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,4000)})));scrollTo(0,0);await new Promise(r=>setTimeout(r,700))}")
            sw=await pg.evaluate("document.documentElement.scrollWidth")
            name=(path.strip('/').replace('/','_').replace('?','_').replace('=','-').replace('#','') or 'home')
            f=f"/tmp/ms_{W}_{name}.png"; await pg.screenshot(path=f,full_page=True)
            im=Image.open(f); print(path,"h=",im.height,"sw",sw)
            tw=480 if W>800 else 300; sc=tw/W; s=im.resize((tw,int(im.height*sc)))
            seg=1300; n=(s.height+seg-1)//seg
            sheet=Image.new("RGB",(n*(tw+10),min(seg,s.height)),"white")
            for i in range(n): sheet.paste(s.crop((0,i*seg,tw,(i+1)*seg)),(i*(tw+10),0))
            sheet.save(f"/tmp/mss_{W}_{name}.jpg",quality=80)
        print("errors",errs[:6])
        await b.close()
asyncio.run(main())
