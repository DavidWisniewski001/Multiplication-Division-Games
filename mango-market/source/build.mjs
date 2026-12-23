// Builds ../index.html. Run: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { SVG, GEO } from "./art.mjs";
const rd = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
// fonts, drawing and base styles are shared with "Hop on, hop off"
const styles = ["fonts", "drawing", "base"].map((f) => rd(`styles/${f}.css`));
let page = styles.at(-1).split("/* painted toy")[0], toy = styles.at(-1).split("/* painted toy")[1].split("\n");
const rule = (n) => toy.find((l) => l.startsWith(".t-" + n + "{"));
page = page.replace(/:root\{color-scheme:light;[^}]*\}/, ":root{color-scheme:light;--box:#eef6ff;--bg:#7fcf8a;--ink:#17283a;--panel:#fff;--sky:#fdf1cf;--a:#1f4fc4;--b:#b8320f;--rule:#17283a33;--go:#c9360f}")
  .replace(/:root\{color-scheme:dark;[^}]*\}/, ":root{color-scheme:dark;--box:#12332f;--bg:#12332f;--ink:#fff6dc;--panel:#1c4741;--sky:#2b5c55;--a:#a9c6ff;--b:#ffb09a;--rule:#fff6dc3a;--go:#d63a14}");
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (h, t, to) => "#" + hex(h).map((v) => Math.round(v + (to - v) * t).toString(16).padStart(2, "0")).join("");
const tone = (h) => `--pt:${h};--anatomy-paper:${h};--anatomy-top:${mix(h, .22, 255)};--anatomy-shade-0:${mix(h, .34, 0)};--anatomy-shade-1:${mix(h, .25, 0)};--anatomy-shade-2:${mix(h, .12, 0)};--anatomy-shade-3:${h};--anatomy-hi:${mix(h, .72, 0)};--anatomy-mid:${mix(h, .6, 0)};--anatomy-lo:${mix(h, .42, 0)};--anatomy-faint:${mix(h, .3, 0)}`;
const PAINT = ["#df4422", "#2a5bd0", "#1f9a78", "#7a45c9", "#dc3f8c"], SHIRT = ["#7a45c9", "#2a5bd0", "#df4422", "#1f9a78", "#e65fa8"];
const darkVars = page.match(/:root\{(color-scheme:dark;[^}]*)\}/)[1], lightVars = page.match(/:root\{(color-scheme:light;[^}]*)\}/)[1];
page += `:root[data-theme=light]{${lightVars}}:root[data-theme=dark]{${darkVars}}`;
const css = page + `/* painted toy: the same colours day and night */
#fig{--anatomy-weight:.9px;--anatomy-dot:#3a2a1a;--anatomy-halo:#0d1b3a;--anatomy-halo-opacity:.28;max-height:66vh}
${["steel", "road", "road2", "seat", "blue", "red", "yellow", "tyre", "leaf", "skin"].map(rule).join("\n")}
.t-wood{${tone("#dcae74")};--anatomy-mid:#6e4a22}.t-weave{${tone("#d9a441")};--anatomy-mid:#6b4608;--anatomy-faint:#9a6c15}
${PAINT.map((c, i) => `[data-paint="${i}"] .t-paint,[data-paint="${i}"] .awn{${tone(c)}}`).join("\n")}
${SHIRT.map((c, i) => `[data-who="${i}"] .shirt{${tone(c)}}`).join("\n")}
.mg path{vector-effect:none}.m1{fill:#ffc22e}.m2{fill:#ee9a16}.m3{fill:#ea5a2c;opacity:.62}.m4{fill:none;stroke:#fff3b8;stroke-width:2;stroke-linecap:round}.m0{fill:none;stroke:#8a4600;stroke-width:1.1}.stem{fill:none;stroke:#5a3a16;stroke-width:1.8;stroke-linecap:round}.leafy{fill:#3f9a52;stroke:#1a4c29;stroke-width:.7}
.under{fill:#1c2740;opacity:.34;filter:blur(5px)}.hollow{fill:#6b4608}.off{display:none}
.aw{stroke:#3b2a20;stroke-width:.8;stroke-linejoin:round}.aw.pt{fill:var(--pt)}.aw.cream{fill:#fff4dc}.aw.val{filter:brightness(.92)}
.plate{fill:#fff;stroke:#647186;stroke-width:.8}.needle{stroke:#c4330f;stroke-width:2.4;stroke-linecap:round;fill:none}
.ft{font-family:Andika,Verdana,sans-serif;font-weight:700;fill:#1c2340}.ft.spot{fill:#6e4322;opacity:.6}.ft.name{font-family:"Lilita One",Andika,sans-serif;font-weight:400;fill:#c4330f;letter-spacing:.06em}
.bit0{fill:#e8472b;stroke:#771c09}.bit1{fill:#3f9a52;stroke:#1a4c29}.bit2{fill:#e65fa8;stroke:#7d1f55}
.parol{fill:#e65fa8;stroke:#7d1f55}.parolstar{fill:#ffdc6b;stroke:#8a6400}.parolmid{fill:#e8472b}
.fl circle{fill:#fff;stroke:#8c98aa;stroke-width:.6}.fl.f1 circle{fill:#e65fa8;stroke:#7d1f55}.fl .mid.mid{fill:#ffcb2e;stroke:#8a6400}
.prize{visibility:hidden}.prize.show{visibility:visible;animation:pop .5s cubic-bezier(.3,1.8,.5,1)}@keyframes pop{from{opacity:0;transform:translateY(-14px)}}
.hair{fill:#2a2230;stroke:#120e16;stroke-width:.9}.w0 .hair{fill:#a9adb8;stroke:#5e6370}.eye{fill:#2a1a10}.smile{fill:none;stroke:#5b2a17;stroke-width:1.6;stroke-linecap:round}
.who{display:none}${[0, 1, 2, 3, 4].map((i) => `[data-who="${i}"] .w${i}`).join(",")}{display:inline}
.specs{fill:none;stroke:#1c2340;stroke-width:1.8}.cap{fill:#2a5bd0;stroke:#0c1f52}.peak{fill:#1a3d92}.straw{fill:#f0d48a;stroke:#8a6400}.chef{fill:#fff;stroke:#647186}.chefl{fill:none;stroke:#8c98aa}
#shopper .in{transform-origin:center;animation:nod 3.4s ease-in-out infinite}@keyframes nod{50%{transform:translateY(-3px)}}
.crate .in{transition:transform .18s}.crate.count .in{transform:translateY(-12px)}.crate use{transition:transform .15s}.crate use.up{transform:translateY(-14px)}
#jumps{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 7px;min-height:2.1em;font-size:19px;line-height:1.4}#jumps i{font-style:normal;font-size:15px;color:var(--b)}#jumps b{background:var(--panel);border-radius:9px;padding:1px 9px}
#ans{width:2.1em}#off{font-size:15px;text-align:center}#gbody .get+p{margin-bottom:8px}
/* older iPads: no subgrid before iPadOS 16, no <dialog> before 15.4, no clamp() before 13.4 */
@supports not (grid-template-rows:subgrid){#story{grid-template-rows:auto}#story>div{display:block;grid-row:auto}#story>div>div,#story form{display:block}#story small{display:block;margin-top:4px}}
#guide:not([open]){display:none}#guide.plain{position:fixed;left:0;right:0;top:4vh;margin:0 auto;z-index:20;box-shadow:0 0 0 100vmax #0d1330b3}
@supports not (width:clamp(1px,2px,3px)){h1{font-size:36px}#story p{font-size:19px}#story .n{font-size:46px}}.seg3{display:grid!important;grid-template-columns:repeat(3,1fr)}.seg3 button{padding:6px 4px}#tpick{grid-template-columns:1fr 1fr!important}
.lv{display:grid;grid-template-columns:1fr 2fr;align-items:center;gap:10px}.lv h3{margin:0!important}.row button{touch-action:manipulation;user-select:none;-webkit-user-select:none}
@media(max-width:640px){#jumps{font-size:16px}#jumps i{font-size:13px}#story .n{font-size:34px}#card{padding:4px 2px 8px}#fig{width:104%;margin-left:-2%}}
`;
const fig = SVG;
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Mango Market</title>
<meta name="claude:search" content="A free game for children aged 7 and 8 that explains multiplication, division and subtraction with a toy mango cart. Children fill crates to multiply, share a basket equally to divide, and sell mangoes to subtract. Four market days, three levels and a free mode up to 100. Switches between English, Tagalog, Portuguese and Spanish. Also: times tables, maths game.">
<meta name="description" content="A free game about multiplication, division and subtraction for children aged 7 and 8, in English, Tagalog, Portuguese and Spanish.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="theme-color" content="#7fcf8a" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#12332f" media="(prefers-color-scheme:dark)">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mango Market">
<style>${styles[0]}</style>
<!-- The drawing styles below come from Anatomy, copyright (c) 2026 Ryan, MIT License: https://github.com/wheresryan22/anatomy -->
<style>${styles[1]}</style>
<style>${css}</style></head><body>
<header class="w"><h1 data-t="title"></h1><button id="help" data-t="how" aria-haspopup="dialog"></button><div class="seg" role="group" id="modes2"><button id="mt" data-t="mt"></button><button id="mf" data-t="mf"></button></div><div class="seg" role="group" id="langs" aria-label="Language / Wika / Idioma"><button id="en" lang="en">English</button><button id="tl" lang="tl">Tagalog</button><button id="pt" lang="pt-BR">Português</button><button id="es" lang="es">Español</button></div></header>
<main>
<section class="w" id="story"><div id="s0"><p></p><div><div class="n ca"></div><small></small></div></div><div id="s1"><p></p><div><div class="n cb"></div><small></small></div></div><div id="s2"><p></p><form id="ansf" autocomplete="off"><div class="n"><span id="res"></span><input id="ans" inputmode="numeric" maxlength="3" enterkeyhint="done" placeholder="?"></div><div class="r3"><button id="check" data-t="check"></button><small></small></div></form></div></section>
<section class="w play">
<div id="card" class="iso" role="button" tabindex="0">${fig}<div id="jumps"></div><p id="live" aria-live="polite"></p></div>
<div class="pan">
<button id="go"></button>
<div id="ask" hidden><p id="q"></p><div id="opts"></div></div>
<div id="trip"><h2 id="tname"></h2><ol id="route"></ol><div class="lv"><h3 data-t="level"></h3><div class="seg seg3" role="group" id="levels"></div></div><h3 data-t="pickday"></h3><div id="tpick"></div><div id="paint" hidden><h3 data-t="paint"></h3><div id="pots"></div></div></div>
<div id="free">
<div class="seg seg3" role="group"><button id="opx"></button><button id="opd"></button><button id="opm"></button></div>
<div class="row ca"><span id="alab"></span><button id="am">−</button><b id="av"></b><button id="ap">+</button></div>
<div class="row cb"><span id="blab"></span><button id="bm">−</button><b id="bv"></b><button id="bp">+</button></div>
<button id="swap"></button>
<div id="tries"><h3 data-t="try"></h3><div class="two"></div></div>
<div class="two"><button id="quiz" data-t="quiz"></button><button id="words" data-t="words"></button></div>
</div>
<div class="two"><button id="voice"></button><button id="sound"></button></div><button id="again" data-t="again"></button><button id="inst" hidden></button><p id="off" hidden></p>
</div></section>
<section class="low"><div class="w" id="low"></div></section>
</main>
<dialog id="guide" aria-labelledby="gt"><div id="gbody"></div><button id="gx" data-t="close"></button></dialog>
<script type="module">
const GEO = ${JSON.stringify(GEO)};
${rd("lang.js")}
${rd("game.js")}</script></body></html>
`;
writeFileSync(new URL("../index.html", import.meta.url), html);
// a new build gets a new cache name, so installed copies update themselves
const version = createHash("sha256").update(html).digest("hex").slice(0, 10);
writeFileSync(new URL("../sw.js", import.meta.url), rd("sw.js").replace("VERSION", version)); console.log("Built index.html,", html.length, "characters");
