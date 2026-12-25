# Plays a full market day in each language. Run: python3 tests/play.py [folder for screenshots]
import sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
U=(Path(__file__).resolve().parents[2]/"index.html").as_uri(); OUT=(sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp())+"/"
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); errs=[]
    for i,l in enumerate(["en","tl","pt","es"]):
        c=b.new_context(viewport={"width":[1280,390,820,320][i],"height":900},reduced_motion="reduce" if i>1 else "no-preference"); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.set_default_timeout(40000)
        g.goto(U); g.click("#"+l); g.click(f"#levels button:nth-child({min(i+1,3)})"); g.click(f"#tpick button:nth-child({i+1})")
        for s in range(5):
            o=g.evaluate("JSON.parse(localStorage.mango1).orders")[s]; r=int({"x":o["a"]*o["b"],"d":o["a"]/o["b"],"m":o["a"]-o["b"]}[o["op"]])
            if s==1: g.fill("#ans",str(r)); g.click("#check")
            else:
                if s==2:
                    for _ in range(300):
                        if g.is_visible("#ask"): break
                        g.click("#card",position={"x":60,"y":60}); g.wait_for_timeout(150)
                else: g.click("#go")
                g.wait_for_selector("#ask:visible")
                j=g.inner_text("#jumps"); sign=g.evaluate("document.getElementById('bnum').textContent+document.getElementById('bword').textContent")
                assert o["op"]=="d" or j.endswith("?"),j
                assert sign=="??",sign
                assert g.locator("#opts button").count()==3
                if s==0:
                    g.wait_for_selector("#opts button:not([disabled])")
                    w=[x for x in g.locator("#opts button").all_inner_texts() if int(x)!=r][0]; g.click(f"#opts [data-n='{w}']"); g.wait_for_timeout(1900)
                    if i==0: g.screenshot(path=OUT+"wrong.png")
                    g.wait_for_selector("#opts button:not([disabled])")
                g.wait_for_selector("#opts button:not([disabled])"); g.click(f"#opts [data-n='{r}']")
            g.wait_for_function("s=>document.querySelectorAll('#route .ok').length==s+1",arg=s)
            assert g.inner_text("#res").strip()=="= "+str(r)
            if s==4: g.wait_for_timeout(500); g.screenshot(path=OUT+f"end-{l}.png",full_page=True)
            else: g.click("#go")
        print(l,"day done", g.evaluate("[document.documentElement.scrollWidth, innerWidth]"), "paints",g.locator("#pots button").count(),flush=True)
        g.reload(); g.click("#mf")
        for t in ["#opd","#opx","#opm"]:
            g.click(t)
            for q in ["#bp","#ap","#bm","#am"]:
                for _ in range(11):
                    if g.is_enabled(q): g.click(q)
        g.click("#opd"); g.click("#go"); g.wait_for_timeout(200); g.click("#opx"); g.click("#again"); g.wait_for_timeout(700)
        assert g.evaluate("document.querySelectorAll('#m0 use:not(.off)').length")==0
        g.click("#help"); g.click("#gx"); c.close()
    g=b.new_page(); g.goto(U); g.click("#mf"); g.click("#opm"); x=g.locator("#ap").bounding_box(); g.mouse.move(x["x"]+9,x["y"]+9); g.mouse.down(); g.wait_for_timeout(1800); g.mouse.up(); g.wait_for_timeout(200); print("hold 52 ->",g.inner_text("#av"))
    d=b.new_page(color_scheme="dark",viewport={"width":1280,"height":950}); d.goto(U); d.click("#es"); d.wait_for_timeout(500); d.screenshot(path=OUT+"dark.png")
    print("errors",errs,"screenshots in",OUT); b.close()
