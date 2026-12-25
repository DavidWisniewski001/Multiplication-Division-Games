# Makes the promotional pictures in ../promo. Run: python3 promo.py [en tl pt es]
# Needs: pip install playwright segno
import sys
import segno
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]; OUT=D.parent/"promo"; U=(D/"index.html").as_uri()
URL="davidwisniewski001.github.io/<br>Multiplication-Division-Games"
QR=segno.make("https://davidwisniewski001.github.io/Multiplication-Division-Games/",error="m").svg_inline(scale=1,border=3,dark="#17283a",light="#fff",omitsize=True)
T={
"en":dict(f="en",title=["Mango","Market"],sub="Multiply, divide and subtract at a mango cart. For ages 7 and 8.",free="Free game",off="No ads. Works offline.",x="Fill the crates",d="Share them equally",m="Sell some mangoes"),
"tl":dict(f="tl",title=["Tindahan","ng Mangga"],sub="Mag-multiply, mag-divide at magbawas sa kariton ng mangga. Para sa edad 7 at 8.",free="Libreng laro",off="Walang ads. Gumagana kahit walang internet.",x="Punuin ang mga kahon",d="Hatiin nang pantay",m="Magbenta ng mangga"),
"pt":dict(f="pt-BR",title=["Feira das","Mangas"],sub="Multiplique, divida e subtraia num carrinho de mangas. Para 7 e 8 anos.",free="Jogo grátis",off="Sem anúncios. Funciona sem internet.",x="Encha as caixas",d="Reparta igualmente",m="Venda algumas mangas"),
"es":dict(f="es",title=["Mercado","de Mangos"],sub="Multiplica, divide y resta en un carrito de mangos. Para 7 y 8 años.",free="Juego gratis",off="Sin anuncios. Funciona sin internet.",x="Llena las cajas",d="Reparte por igual",m="Vende algunos mangos")}
LANGS="English, Tagalog, Português, Español"
# name: op, size, ground, ink, accent, cart paint, shopper
SHOTS={"1-main":("x",1080,1080,"#7fcf8a","#17283a","#a82a0a",0,0),"2-multiply":("x",1080,1080,"#ffc83d","#17283a","#a82a0a",1,1),"3-divide":("d",1080,1080,"#8fd3f0","#17283a","#a82a0a",3,4),"4-subtract":("m",1080,1080,"#ff9d86","#17283a","#7a1504",2,2),"5-story":("x",1080,1920,"#7fcf8a","#17283a","#a82a0a",0,0)}
CSS="""
#ad{position:fixed;inset:0;z-index:9;overflow:hidden;background:var(--g);color:var(--k);font:34px/1.35 Andika}
#ad>*{position:absolute}#ad .t{font:150px/.98 'Lilita One';white-space:nowrap}#ad .t span{color:var(--c)}
#ad #fig{max-height:none;margin:0}#ad p{margin:0;text-wrap:balance}
#ad .qr svg{display:block;width:100%;height:100%;border-radius:18px}#ad .foot{left:0;right:0;bottom:0;background:var(--k);color:#fff;padding:22px 56px;display:flex;justify-content:space-between;align-items:center;gap:30px;font-size:29px;line-height:1.25}
#ad .foot b{font:400 42px/1.05 'Lilita One';color:#ffcb2e;white-space:nowrap}#ad .foot span{text-align:right}
#ad .eq{font:176px/1 'Lilita One';white-space:nowrap}#ad .eq i{font-style:normal;color:var(--c)}
#ad .h{font:400 60px/1.05 'Lilita One';white-space:nowrap}
#ad .jump{display:flex;align-items:center;gap:9px;font-size:31px;font-weight:700}#ad .jump b{background:#fff;border-radius:14px;padding:2px 12px}#ad .jump i{font-style:normal;font-size:24px;color:var(--c)}
*{animation:none!important}
"""
JS="""([k,op,H,t,langs,url,paint,who,qr])=>{
 const q=(s)=>document.querySelector(s),fig=q('#fig'),ad=document.createElement('div');ad.id='ad';ad.className='iso';
 fig.dataset.paint=paint;q('#shopper').classList.remove('off');q('#shopper').dataset.who=who;
 for(const i of [1,2,3,4])q('#d'+i).classList.toggle('show',k[0]=='1'||k[0]=='5'||i==1);
 const eq=[q('#s0 .n').textContent,...q('#s1 .n').textContent.split(' ')],ans=op=='d'?'?':q('#res').textContent.replace(/\\D/g,'');
 if(op=='d'){ // the fourth round is in the air: 12 in crates, 4 flying, 8 in the basket
  [...document.querySelectorAll('#bk use')].forEach((u,i)=>u.classList.toggle('off',i>=8));q('#bkn').textContent=8;
  const b=[...document.querySelectorAll('#bk use')][0],bx=+b.getAttribute('x'),by=+b.getAttribute('y');
  [.86,.68,.48,.24].forEach((e,i)=>{const s=q('#m'+i+' [data-j="3"]'),x=+s.getAttribute('x'),y=+s.getAttribute('y'),u=s.cloneNode();u.setAttribute('class','');u.setAttribute('x',bx+(x-bx)*e);u.setAttribute('y',by+(y-by)*e-62*4*e*(1-e));q('#fly').append(u)});}
 const story=H>1200,E=(c,h,s)=>`<div class="${c}" style="${s}">${h}</div>`,foot=`<div class="foot"><b>${t.free}</b><span>${langs}</span></div>`;
 const title=`${t.title[0]}<br><span>${t.title[1]}</span>`;
 let h='',f='';
 if(k[0]=='1'){h=E('t fit',title.replace('<br>',' '),'left:56px;top:48px;height:170px;display:flex;align-items:center;gap:.22em;font-size:190px')+E('','<p>'+t.sub+'</p>','left:60px;top:250px;width:400px;font-size:36px')+foot;f='left:226px;top:216px;width:840px;height:840px';}
 else if(story){h=E('t fit',title,'left:70px;top:130px;font-size:200px')+E('','<p>'+t.sub+'</p>','left:76px;top:540px;width:900px;font-size:46px')+E('',`<b style="font:400 84px/1.1 'Lilita One';color:var(--c)">${t.free}</b><p>${t.off}</p><p style="margin-top:14px">${langs}</p><p style="margin-top:14px;font-weight:700;font-size:32px;text-wrap:wrap">${url}</p>`,'left:76px;width:680px;bottom:70px;font-size:36px')+E('qr',qr,'right:66px;bottom:84px;width:250px;height:250px');f='left:120px;top:672px;width:860px;height:860px';}
 else{const say=q('#s0 p').textContent+' '+q('#s1 p').textContent;
  h=E('eq fit',`${eq[0]} <i>${eq[1]}</i> ${eq[2]} = ${ans}`,'left:56px;top:44px')+E('h fit',t[op],'left:60px;top:232px')+E('','<p>'+say+'</p>','left:60px;top:312px;width:390px;font-size:33px')
   +foot.replace(t.free,t.title.join(' ')).replace(langs,t.free+'<br>'+langs);f='left:246px;top:252px;width:810px;height:810px';
  if(op=='m')h+=E('jump',q('#jumps').innerHTML,'left:60px;bottom:128px');}
 ad.innerHTML=h;for(const p of ad.querySelectorAll('p:not([style*="32px"])'))p.innerHTML=p.textContent.replace(/\\S+-\\S+/g,'<span style="white-space:nowrap">$&</span>');fig.style.cssText='position:absolute;'+f;ad.prepend(fig);document.body.append(ad);
 for(const e of ad.querySelectorAll('.t,.fit')){let z=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>(story?930:968))e.style.fontSize=--z+'px';}
}"""
want=sys.argv[1:] or list(T)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    for l in want:
        t=T[l]; (OUT/t["f"]).mkdir(parents=True,exist_ok=True)
        for k,(op,W,H,g,ink,c,paint,who) in SHOTS.items():
            s=b.new_page(viewport={"width":W,"height":H},reduced_motion="reduce",color_scheme="light"); s.goto(U); s.click("#"+l); s.click("#mf")
            if op!="x": s.click("#op"+op)
            if op=="d":
                for n in (2,3,4): s.click("#card",position={"x":40,"y":40}); s.wait_for_function("n=>document.querySelectorAll('#jumps b').length==n&&!document.getElementById('go').disabled",arg=n)
            else: s.click("#go"); s.wait_for_function("document.getElementById('res').textContent.length>2&&!document.getElementById('go').disabled",timeout=60000)
            s.add_style_tag(content=CSS+f"#ad{{--g:{g};--k:{ink};--c:{c}}}"); s.evaluate(JS,[k,op,H,t,LANGS,URL,paint,who,QR]); s.wait_for_timeout(700)
            s.screenshot(path=str(OUT/t["f"]/f"mango-market-{k}.png")); s.close()
    b.close()
