# Makes the app icons from the game's own mango. Run: python3 icons.py
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    for name,size,k in (("icon-180",180,.80),("icon-192",192,.80),("icon-512",512,.80),("icon-mask",512,.60)):
        g=b.new_page(viewport={"width":size,"height":size}); g.goto((D/"index.html").as_uri())
        g.evaluate("""k=>{const m=document.querySelector('#mango').innerHTML,d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;background:#7fcf8a';
        const s=k/.8;d.innerHTML=`<svg viewBox="-20 -20 40 40" style="width:100%;height:100%"><g transform="scale(${s}) translate(-.4 1.4)">${m}</g></svg>`;document.body.append(d)}""",k)
        g.screenshot(path=str(D/(name+".png"))); g.close()
    b.close()
