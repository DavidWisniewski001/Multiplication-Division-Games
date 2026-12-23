# Remakes the four preview images. Run: python3 previews.py
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]; R=str(D)+"/"; U=(D/"index.html").as_uri()
T={"en":("Mango","Market","Learn times, share and take away at a mango cart.<br>In English, Tagalog, Portuguese and Spanish.",""),
"tl":("Tindahan","ng Mangga","Matutong magparami, maghati at magbawas sa kariton ng mangga.<br>Sa Tagalog, English, Portuguese at Spanish.","-tl"),
"pt":("Feira das","Mangas","Aprenda a multiplicar, dividir e subtrair num carrinho de mangas.<br>Em português, inglês, tagalo e espanhol.","-pt-BR"),
"es":("Mercado","de Mangos","Aprende a multiplicar, dividir y restar en un carrito de mangos.<br>En español, inglés, tagalo y portugués.","-es")}
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    for l,(a,c,d,x) in T.items():
        g=b.new_page(viewport={"width":1200,"height":630},reduced_motion="reduce"); g.goto(U); g.click("#"+l); g.click("#mf"); g.click("#opx"); g.click("#go"); g.wait_for_function("document.querySelectorAll('#jumps b').length==5&&!document.getElementById('go').disabled",timeout=60000)
        g.evaluate("""([a,c,d])=>{for(const i of ['d1','d2','d3','d4'])document.getElementById(i).classList.add('show');const s=document.getElementById('shopper');s.classList.remove('off');s.dataset.who=1;
        const f=document.getElementById('fig'),w=document.createElement('div');w.className='iso';w.style.cssText='position:fixed;inset:0;background:#7fcf8a;z-index:9;overflow:hidden';f.style.cssText='position:absolute;right:14px;top:0;width:630px;height:630px;max-height:none;margin:0';
        w.innerHTML=`<div style="position:absolute;left:56px;top:120px;width:500px;color:#17283a"><div style="font:96px/1.05 'Lilita One';white-space:nowrap" id=tt>${a}<br><span style="color:#a82a0a">${c}</span></div><div style="font:26px/1.45 Andika;margin-top:26px;width:480px">${d}</div></div>`;w.append(f);document.body.append(w);
        const t=document.getElementById('tt');let z=96;const r=document.createRange();r.selectNodeContents(t);while(r.getBoundingClientRect().width>500)t.style.fontSize=--z+'px'}""",[a,c,d])
        g.wait_for_timeout(500); g.screenshot(path=R+"preview"+x+".png"); g.close()
    b.close()
