# Installs the game from a local server, cuts the internet and plays. Run: python3 tests/offline.py
import functools,http.server,re,shutil,tempfile,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
SRC=Path(__file__).resolve().parents[3]; T=Path(tempfile.mkdtemp()); shutil.copytree(SRC,T/"site",ignore=shutil.ignore_patterns(".git","promo"))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve():
    s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=str(T))); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
srv=serve(); port=srv.server_address[1]; U=f"http://127.0.0.1:{port}/site/"
def play(g):
    g.click("#mf"); g.click("#opd"); g.click("#go"); g.wait_for_function("document.getElementById('res').textContent.includes('6')&&!document.getElementById('go').disabled",timeout=30000)
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); errs=[]
    c=b.new_context(viewport={"width":820,"height":1180},has_touch=True,is_mobile=True); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.goto(U); g.wait_for_url("**/mango-market/"); g.wait_for_selector("#off:visible",timeout=15000); print("saved for offline:",g.inner_text("#off"))
    g.click("#inst"); assert g.is_visible("#gbody .get"); g.click("#gx")
    man=g.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>Promise.all(m.icons.map(i=>fetch(i.src).then(r=>r.ok))))"); assert all(man)
    c.set_offline(True); srv.shutdown(); srv.server_close(); g.close()
    g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.goto(U+"mango-market/"); play(g); print("plays with no internet")
    # a newer version replaces the saved one
    srv=http.server.ThreadingHTTPServer(("127.0.0.1",port),functools.partial(H,directory=str(T))); threading.Thread(target=srv.serve_forever,daemon=True).start(); c.set_offline(False)
    f=T/"site/mango-market/index.html"; f.write_text(f.read_text(encoding="utf8").replace("<title>Mango Market","<title data-new>Mango Market"),encoding="utf8")
    w=T/"site/mango-market/sw.js"; w.write_text(re.sub(r"mango-market-\w{10}","mango-market-newversion",w.read_text()))
    g.reload(); g.wait_for_timeout(2500); g.reload(); assert g.evaluate("!!document.querySelector('title[data-new]')"); assert g.evaluate("caches.keys().then(k=>k.length)")==1; print("updates itself")
    c.close()
    # an older iPad: no <dialog>, no subgrid, no clamp, no newer script functions
    c=b.new_context(viewport={"width":768,"height":1024},has_touch=True); g=c.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.add_init_script("delete HTMLDialogElement.prototype.showModal;delete Element.prototype.replaceChildren;delete Array.prototype.at;delete window.speechSynthesis;window.webkitAudioContext=window.AudioContext;delete window.AudioContext;")
    old=(SRC/"mango-market/index.html").read_text(encoding="utf8").replace("grid-template-rows:subgrid","grid-template-rows:oldgrid").replace("clamp(","oldclamp("); o=T/"old.html"; o.write_text(old,encoding="utf8")
    g.goto(o.as_uri()); play(g); g.click("#help"); assert g.is_visible("#gx"); g.screenshot(path=str(T/"old-guide.png")); g.click("#gx"); assert not g.is_visible("#guide"); g.screenshot(path=str(T/"old.png")); print("plays with older features only")
    print("errors",errs,T); b.close(); srv.shutdown()
