# Autopilot: drives the cart and plays whole delivery days. Run: python3 tools/play.py [en:x:1 ...]  (language:day:level)
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
U=(Path(__file__).resolve().parents[1]/"index.html").as_uri()
A=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
PILOT="""()=>{SPEED=3;window.log=[];window.stuck=0;setInterval(()=>{if(state!=='drive'||!goal){stuck=0;return}
 const a=turnTo;joy.x=Math.sin(a);joy.y=Math.cos(a);},50)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=A); errs=[]
    which=sys.argv[1:] or ["en:x:1","tl:d:2","pt:m:3","es:mix:3"]
    for i,w in enumerate(which):
        l,day,lv=w.split(":"); V=[(568,320),(390,760),(420,560),(700,350)][i%4]
        g=b.new_page(viewport={"width":V[0],"height":V[1]}); g.set_default_timeout(45000); g.on("pageerror",lambda e:errs.append(str(e)+(e.stack or '')[:200]))
        g.goto(U); g.evaluate("window.R0=renderer.render.bind(renderer);renderer.render=()=>{};0"); g.click(f"#langs [data-k={l}]"); g.click(f"#days [data-k={day}]"); g.click(f"#lvls [data-k='{lv}']"); g.evaluate(PILOT); g.click("#go")
        n=0
        while True:
            try: g.wait_for_function("state=='ask'&&!busy||state=='end'")
            except Exception:
                print("STUCK",w,n,g.evaluate("[state,busy,who,trip.x,trip.z,trip.h,trip.v,stuck,vendor.path.length,joy.x,joy.y,people[who].path.length,tweens.length,now,served,calm]"),errs); break
            if g.evaluate("state")=="end": break
            o=g.evaluate("[order.op,order.a,order.b,result(order.op,order.a,order.b),who,served]"); r=o[3]
            if n==1:
                g.click("#help"); g.wait_for_function("!busy")
            if n==2:
                for t in range(2):
                    for ch in str(r+1): g.click(f"#keys [data-n='{ch}']")
                    g.click("#keys [data-n=ok]"); g.wait_for_function("!busy&&state=='ask'")
                    assert "?" in g.inner_text("#eq"); 
                    if o[0]!='d': assert g.inner_text("#jumps").strip().endswith("?"),g.inner_text("#jumps")
                assert g.locator("#opts button").count()==3; g.click(f"#opts [data-n='{r}']")
            else:
                for ch in str(r): g.keyboard.press(ch)
                g.keyboard.press("Enter")
            g.wait_for_function("s=>served==s+1",arg=o[5])
            chk=g.evaluate("(async()=>{while(state==='right'&&!(done===plan.length&&!mango.every(m=>1)))break;return 1})()")
            n+=1
            if day=="rush" and n==3: g.evaluate("rush=2")
        g.evaluate('void(renderer.render=R0)'); g.wait_for_timeout(2500);
        print(w,"deliveries",n,g.evaluate("[served,earned,st.coins,JSON.stringify(st.stars),JSON.stringify(st.best),document.documentElement.scrollWidth]"),flush=True)
        g.click("#toShop2"); g.click("#goods [data-k=teal]"); print("  bought",g.evaluate("[st.on.canopy,st.coins]")); g.reload(); print("  kept",g.evaluate("[st.on.canopy,st.coins,st.lang]")); g.evaluate("startDay()"); assert g.evaluate("marketBack()")==1 and g.evaluate("marketBack()")==0; g.close()
    print("errors",errs); b.close()
