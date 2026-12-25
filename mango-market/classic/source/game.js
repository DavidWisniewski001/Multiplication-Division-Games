/* ---- the maths: pure functions, so the picture can never disagree with the sum ---- */
const result = (op, a, b) => op === "x" ? a * b : op === "d" ? a / b : a - b;
// the steps of a sum. Each step lists [from, to] moves; places are "k" basket, "g" bag, or a crate number
function stepsOf(op, a, b) {
  const out = [];
  if (op === "x") for (let i = 0; i < a; i++) out.push({ jump: b, moves: Array(b).fill(["k", i]), n: (i + 1) * b });
  if (op === "d") for (let i = 1; i <= a / b; i++) out.push({ jump: b, moves: Array.from({ length: b }, (_, c) => ["k", c]), n: a - i * b });
  if (op === "m") {
    // whole tens first, then back to a ten, then the rest: 52 − 17 is 52, 42, 40, 35
    let n = a, full = Math.floor(a / 10) - 1; const loose = a % 10, last = Math.floor(a / 10);
    const take = (k, c) => { if (k) out.push({ jump: k, moves: Array(k).fill([c, "g"]), n: n -= k }); };
    for (let t = Math.floor(b / 10); t > 0; t--) take(10, full--);
    const first = Math.min(b % 10, loose); take(first, last); take(b % 10 - first, full);
  }
  return out;
}
const startFill = (op, a) => Array.from({ length: 10 }, (_, i) => op === "m" ? Math.max(0, Math.min(10, a - i * 10)) : 0);
const cratesFor = (op, a, b) => op === "x" ? a : op === "d" ? b : Math.ceil(a / 10);
const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)), pick = (l) => l[rnd(0, l.length - 1)];
function make(op, lvl) {
  if (op === "m") {
    if (lvl === 1) return [rnd(11, 40), rnd(3, 9)];
    const b = lvl === 2 ? rnd(11, 29) : rnd(16, 68); return [rnd(b + 4, lvl === 2 ? 60 : 100), b];
  }
  let p, q;
  if (lvl === 1) { p = pick([2, 5, 10]); q = rnd(2, 5); } else if (lvl === 2) { p = pick([3, 4, 6]); q = rnd(3, 6); } else { p = pick([6, 7, 8, 9]); q = rnd(4, 10); }
  if (Math.random() < .5) [p, q] = [q, p];
  return op === "x" ? [p, q] : [p * q, p];
}
const DAYS = ["xxxxx", "ddddd", "mmmmm", "xdmxd"];
function makeDay(day, lvl) {
  const who = [0, 1, 2, 3, 4].sort(() => Math.random() - .5), out = [];
  for (const [i, op] of [...DAYS[day]].entries()) {
    let s;
    // never the same sum twice in a day, nor the same answer twice running. The try limit means this always ends
    for (let tries = 0; tries < 60; tries++) {
      s = make(op, lvl); const last = out[i - 1];
      if (!out.some((o) => o.op === op && o.a === s[0] && o.b === s[1]) && !(last && result(last.op, last.a, last.b) === result(op, ...s))) break;
    }
    out.push({ op, a: s[0], b: s[1], who: who[i] });
  }
  return out;
}

let st = { lang: "en", op: "x", a: 4, b: 6, v: 0, quiz: false, voice: true, sound: true, mode: "day", day: 0, lvl: 1, stop: 0, orders: null, free: { op: "x", a: 4, b: 6 }, won: [], paint: 0 };
try { st = { ...st, ...JSON.parse(localStorage.getItem("mango1") || "{}") }; } catch {}
// when opened as a Claude artifact, keep the place across an update
const hot = self.claude && self.claude.hot;
if (hot && hot.data && hot.data.lang) st = { ...st, ...hot.data };
if (hot && hot.snapshot) hot.snapshot(() => st);
if (!st.orders) st.orders = makeDay(st.day, st.lvl);
const home = matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
let offline = false, box = null, installed = false;
let typed = false, guess = null, asking = false, done = 0, busy = false, answered = false, run = 0, picks = [], msg = null, steps = [], fill = [], bk = 0, bag = 0, shown = [];
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const T = () => L[st.lang], total = () => result(st.op, st.a, st.b);
const finished = () => done === steps.length, quizOn = () => st.quiz || typed || st.mode === "day", known = () => finished() && (!quizOn() || answered);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const VOICES = { en: [/^en/i], tl: [/^(fil|tl)/i], pt: [/^pt[-_]br/i, /^pt/i], es: [/^es[-_](us|mx|419)/i, /^es/i] };
const voiceFor = () => { try { const all = speechSynthesis.getVoices(); return VOICES[st.lang].map((c) => all.find((v) => c.test(v.lang))).find(Boolean); } catch { return null; } };
const strip = (h) => h.replace(/<[^>]+>/g, "");
function say(text, max = 7000) {
  const v = st.voice && voiceFor();
  if (!v) return Promise.resolve();
  return Promise.race([wait(max), new Promise((r) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(strip(text)); u.voice = v; u.lang = v.lang; u.rate = .88; u.onend = u.onerror = r; speechSynthesis.speak(u); })]);
}
const hush = () => { try { speechSynthesis.cancel(); } catch {} };

/* ---- the picture ---- */
const NS = "http://www.w3.org/2000/svg";
const xy = ([x, y, z]) => [GEO.o[0] + x * GEO.x[0] + y * GEO.y[0] + z * GEO.z[0], GEO.o[1] + x * GEO.x[1] + y * GEO.y[1] + z * GEO.z[1]];
const slots = Array.from({ length: 10 }, (_, i) => { const l = []; for (const u of $("m" + i).children) l[+u.dataset.j] = u; return l; });
const heaps = { k: [...$("bk").querySelectorAll("use")], g: [...$("bag").querySelectorAll("use")] };
let dial = 0, dialTo = 0, dialOn = false;
function needle() {
  const a = (225 - 270 * dial / 100) * Math.PI / 180, [x, y, z] = GEO.sc.c, r = GEO.sc.r, c = Math.cos(a), s = Math.sin(a);
  const f = (d) => xy([x + c * d, y, z + s * d]).map((v) => v.toFixed(1)).join(" ");
  $("needle").setAttribute("d", `M${f(-3)}L${f(r)}`);
}
function weigh(n) {
  dialTo = n; if (dialOn) return; if (calm.matches) { dial = n; return needle(); }
  dialOn = true; let last;
  const tick = (t) => { const dt = Math.min(.05, (t - (last === undefined ? t : last)) / 1000); last = t; dial += (dialTo - dial) * (1 - Math.exp(-dt * 7)); if (Math.abs(dialTo - dial) < .05) { dial = dialTo; dialOn = false; } needle(); if (dialOn) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const onCart = () => fill.reduce((x, y) => x + y, 0);
function draw() {
  fill.forEach((n, i) => slots[i].forEach((u, j) => u.classList.toggle("off", j >= n)));
  // the heap shows every mango until it is too big to see; the card always has the true number
  heaps.k.forEach((u, i) => u.classList.toggle("off", i >= bk)); heaps.g.forEach((u, i) => u.classList.toggle("off", i >= bag));
  weigh(onCart());
}
function lay() {
  const { op, a, b } = st, n = cratesFor(op, a, b);
  steps = stepsOf(op, a, b); fill = startFill(op, a); bk = op === "x" ? a * b : op === "d" ? a : 0; bag = 0;
  for (let i = 0; i < 10; i++) { $("c" + i).classList.toggle("off", i >= n); if (i < 5) $("h" + i).classList.toggle("off", i >= n); }
  $("bk").classList.toggle("off", op === "m"); $("bag").classList.toggle("off", op !== "m");
  $("fly").textContent = ""; $("shopper").dataset.who = st.mode === "day" ? st.orders[st.stop].who : 0; $("shopper").classList.toggle("off", st.mode !== "day");
  draw();
}
function fly(from, to, delay, id) {
  if (calm.matches) return Promise.resolve();
  const u = document.createElementNS(NS, "use"); u.setAttribute("href", "#mango");
  return new Promise((res) => {
    let t0; const p0 = xy(from), p1 = xy(to), lift = 70;
    const step = (t) => {
      if (id !== run) { u.remove(); return res(); }
      if (t0 === undefined) t0 = t + delay; const q = Math.min(1, (t - t0) / 480);
      if (q >= 0) { if (!u.parentNode) $("fly").append(u); const e = q * q * (3 - 2 * q); u.setAttribute("x", (p0[0] + (p1[0] - p0[0]) * e).toFixed(1)); u.setAttribute("y", (p0[1] + (p1[1] - p0[1]) * e - lift * 4 * e * (1 - e)).toFixed(1)); }
      if (q < 1) requestAnimationFrame(step); else { u.remove(); res(); }
    };
    requestAnimationFrame(step);
  });
}
const spot = (p, j) => p === "k" ? GEO.bk : p === "g" ? GEO.bag : GEO.slots[p][Math.max(0, Math.min(9, j))];
async function one(id) {
  const s = steps[done], gap = Math.min(45, 320 / s.moves.length);
  await Promise.all(s.moves.map(async ([from, to], i) => {
    const target = to === "g" ? 0 : fill[to] + (from === "k" && st.op === "x" ? i : 0);
    if (!calm.matches) await wait(i * gap);
    if (id !== run) return;
    let j = 0;
    if (from === "k") bk--; else j = --fill[from];
    draw();
    await fly(spot(from, j), spot(to, target), 0, id);
    if (id !== run) return;
    if (to === "g") bag++; else fill[to]++;
    draw(); tock();
  }));
  if (id !== run) return;
  done++; const secret = quizOn() && finished();
  pop(st.op === "m" ? steps.length - done + 1 : done);
  const k = done;
  msg = () => { const m = T().step[st.op](st.op === "x" ? k : s.jump, s.n); return secret && st.op !== "d" ? m[0] : m[0] + " " + m[1]; };
  text();
  await Promise.all([secret ? 0 : say(T().num(st.op === "d" ? done : s.n), 2500), wait(calm.matches ? 900 : 330)]);
}
async function play(all) {
  if (busy || finished()) return;
  busy = true; const id = ++run; text();
  if (all && !done) { await say(sent(0) + " " + sent(1)); if (id !== run) return; }
  do { await one(id); if (id !== run) return; } while (all && !finished());
  if (finished()) {
    if (guess !== null) { const g = guess; guess = null; choose(); text(); return answer(g); }
    if (quizOn()) { choose(); if (matchMedia("(pointer:fine)").matches) setTimeout(() => $("ans").focus({ preventScroll: true })); msg = () => T().think; } else { msg = () => strip(sent(2)); }
    text(); await say(quizOn() ? T().ask[st.op] : sent(2)); if (id !== run) return;
  }
  busy = false; text();
}
function choose() {
  asking = true; const r = total(), { op, a, b } = st;
  // wrong choices are the slips children really make: one group too many or too few, or a lost ten
  const near = (op === "x" ? [r + b, r - b, r + a, r - a, r + 1] : op === "d" ? [r + 1, r - 1, r + 2] : [r + 10, r - 10, r + 1, r - 1, r + 2]).filter((n, i, l) => n > 0 && n !== r && n <= 100 && l.indexOf(n) === i);
  picks = [r, ...near.sort(() => Math.random() - .5).slice(0, 2)].sort((x, y) => x - y);
}
async function bounce(i, words, id) {
  if (id !== run) return;
  msg = () => words; text(); $("c" + i).classList.add("count"); pop(i + 1);
  await Promise.all([say(words, 2500), wait(620)]); $("c" + i).classList.remove("count");
}
async function answer(n) {
  hush(); const id = ++run, r = total(); clear();
  if (n === r) {
    if (st.mode === "day") return win(id);
    chime(); answered = true; asking = busy = false; msg = () => T().yes(r) + " " + strip(sent(2)); text(); say(T().yes(r) + " " + sent(2)); return;
  }
  $("ans").value = ""; busy = true; msg = () => T().no; text(); await Promise.all([say(T().no), wait(1300)]);
  if (st.op === "d") {
    // count the mangoes in the first crate, one by one
    for (let j = 0; j < r; j++) { if (id !== run) return; msg = () => String(j + 1); text(); slots[0][j].classList.add("up"); pop(j + 1); await Promise.all([say(String(j + 1), 2000), wait(480)]); slots[0][j].classList.remove("up"); }
  } else {
    // count on, a crate at a time
    let n = 0; for (const i of fill.map((f, i) => i).filter((i) => fill[i]).sort((x, y) => fill[y] - fill[x] || x - y)) { n += fill[i]; await bounce(i, String(n), id); if (id !== run) return; }
  }
  if (id !== run) return;
  busy = false; msg = () => T().ask[st.op]; text(); say(T().ask[st.op]);
}
const clear = () => document.querySelectorAll("#fig .count, #fig .up").forEach((e) => e.classList.remove("count", "up"));
function reset() { run++; asking = typed = false; guess = null; $("ans").value = ""; hush(); done = 0; busy = answered = false; msg = null; clear(); lay(); text(); }

function sent(i) {
  const day = st.mode === "day";
  return T()[st.op](day ? 0 : st.v, st.a, st.b, total(), day ? T().who[st.orders[st.stop].who] : null)[i];
}
const SIGN = { x: "×", d: "÷", m: "−" };
function fit(el, max, size) { el.setAttribute("font-size", size); const n = el.getComputedTextLength(); if (n > max) el.setAttribute("font-size", (size * max / n).toFixed(2)); }
function text() {
  const t = T(), N = t.num, ok = known(), { op, a, b } = st, r = total(), day = st.mode === "day", last = st.stop === 4;
  document.documentElement.lang = st.lang === "pt" ? "pt-BR" : st.lang; document.title = t.title;
  document.querySelectorAll("[data-t]").forEach((e) => e.textContent = t[e.dataset.t]);
  for (const l of LANGS) $(l).setAttribute("aria-pressed", st.lang === l);
  $("mt").setAttribute("aria-pressed", day); $("mf").setAttribute("aria-pressed", !day);
  $("trip").hidden = !day; $("free").hidden = day;
  // the day
  $("tname").textContent = t.dayname[st.day];
  $("route").innerHTML = st.orders.map((o, i) => { const got = i < st.stop || (i === st.stop && answered && day); return `<li class="${got ? "ok" : i === st.stop ? "at" : ""}"><i>${got ? TICK : i + 1}</i><span><b>${i <= st.stop ? t.who[o.who][0] : t.secret}</b><small>${got ? t.got : t.prize}${t.prizes[i]}</small></span></li>`; }).join("");
  $("levels").innerHTML = [1, 2, 3].map((n) => `<button data-i="${n}" aria-label="${t.level} ${n}" aria-pressed="${n === st.lvl}">${n}</button>`).join("");
  $("tpick").innerHTML = t.days.map((q, i) => `<button data-i="${i}" aria-pressed="${i === st.day}">${q}</button>`).join("");
  $("paint").hidden = !st.won.length;
  $("pots").innerHTML = PAINTS.map((c, i) => i && !st.won.includes(i - 1) ? "" : `<button data-i="${i}" style="background:${c}" aria-label="${t.colors[i]}" aria-pressed="${i === st.paint}"></button>`).join("");
  $("fig").dataset.paint = st.paint;
  const got = day ? st.stop + (answered ? 1 : 0) : 0;
  for (let i = 1; i < 5; i++) $("d" + i).classList.toggle("show", i <= got);
  // the sentence and the sum
  const words = [N(a), t.small[op] ? t.small[op] + N(b) : "na " + tig(b), t.small.eq + N(r)], n = [a, SIGN[op] + " " + b, "= " + r];
  [0, 1, 2].forEach((i) => {
    const s = $("s" + i);
    s.querySelector("p").innerHTML = i === 2 && !ok ? t.ask[op] : sent(i);
    (i === 2 ? $("res") : s.querySelector(".n")).textContent = i === 2 && !ok ? "= " : n[i];
    s.querySelector("small").textContent = words[i];
  });
  $("ans").hidden = $("check").hidden = ok; $("s2").querySelector("small").hidden = !ok;
  $("ans").ariaLabel = t.ask[op];
  // cards and signs. While the child is thinking, the answer is a question mark everywhere
  const hide = quizOn() && finished() && !answered, ask = hide && asking, cart = onCart(), crates = cratesFor(op, a, b);
  for (let i = 0; i < 10; i++) {
    const card = op === "x" ? (i < done ? (hide && i === a - 1 ? "?" : (i + 1) * b) : "") : op === "d" ? (hide ? "?" : done) : i < crates ? startFill("m", a)[i] : "";
    const el = $("t" + i); if (op === "m") el.textContent = busy || done ? "" : card; else el.textContent = card; fit(el, 22, 13.5);
    if (op === "m" && (busy || done)) el.textContent = hide ? "?" : steps.slice(0, done).some((s) => s.moves[0][0] === i) || i < crates ? fillAt(i) : "";
  }
  const big = op === "d" ? (hide ? null : done) : hide ? null : op === "x" ? done * b : done ? steps[done - 1].n : a;
  $("bnum").textContent = big === null ? "?" : big; fit($("bnum"), 35, 19); $("bword").textContent = big === null ? "?" : N(big); fit($("bword"), 80, 13);
  $("bkn").textContent = op === "d" ? a - done * b : ""; fit($("bkn"), 22, 13); $("bk").querySelector(".tagc").classList.toggle("off", op !== "d");
  $("bagn").textContent = op === "m" ? steps.slice(0, done).reduce((x, s) => x + s.jump, 0) : ""; $("cname").textContent = t.cart; fit($("cname"), 84, 11.5);
  // the jumps, written down
  const from = op === "x" ? 0 : a;
  $("jumps").innerHTML = `<b>${from}</b>` + steps.slice(0, done).map((s, i) => { const h = hide && op !== "d" && i === steps.length - 1; return `<i>${op === "x" ? "+" : "−"}${s.jump}</i><b>${h ? "?" : s.n}</b>`; }).join("");
  $("live").textContent = msg ? msg() : t.ready[op];
  // my numbers
  for (const o of "xdm") { $("op" + o).textContent = t.ops[o]; $("op" + o).setAttribute("aria-pressed", op === o); }
  $("alab").textContent = t.rows[op][0]; $("blab").textContent = t.rows[op][1]; $("av").textContent = a; $("bv").textContent = b;
  const lim = limits();
  $("am").disabled = a <= lim.a[0]; $("ap").disabled = a >= lim.a[1]; $("bm").disabled = b <= lim.b[0]; $("bp").disabled = b >= lim.b[1];
  $("am").ariaLabel = t.less(t.rows[op][0]); $("ap").ariaLabel = t.more(t.rows[op][0]); $("bm").ariaLabel = t.less(t.rows[op][1]); $("bp").ariaLabel = t.more(t.rows[op][1]);
  $("swap").hidden = op !== "x" || a === b; $("swap").textContent = `${t.swap}${b} × ${a}`;
  $("go").textContent = !finished() || hide ? t.go : !day ? t.turn[op] : last ? t.newday : t.nextc; $("go").disabled = busy || hide; $("go").hidden = ask;
  $("card").ariaLabel = t.pic; $("quiz").setAttribute("aria-pressed", st.quiz);
  $("sound").textContent = st.sound ? t.soundOn : t.soundOff; $("sound").setAttribute("aria-pressed", st.sound);
  const v = voiceFor(); $("voice").disabled = !v; $("voice").setAttribute("aria-pressed", !!v && st.voice); $("voice").textContent = !v ? t.noVoice : st.voice ? t.voiceOn : t.voiceOff;
  $("inst").hidden = !offline || home || installed; $("inst").textContent = t.install; $("off").hidden = !offline; $("off").textContent = t.saved;
  $("ask").hidden = !ask; $("q").textContent = t.ask[op];
  if (ask) $("opts").innerHTML = picks.map((p) => `<button data-n="${p}"${busy ? " disabled" : ""}>${p}</button>`).join("");
  if ($("low").dataset.l !== st.lang) { $("low").innerHTML = t.low; $("gbody").innerHTML = t.guide + t.get; $("low").dataset.l = st.lang; }
  try { localStorage.setItem("mango1", JSON.stringify(st)); } catch {}
}
const TICK = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.4 3.5L13 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// what is in crate i after the finished steps
const fillAt = (i) => startFill("m", st.a)[i] - steps.slice(0, done).reduce((x, s) => x + (s.moves[0][0] === i ? s.jump : 0), 0);
const PAINTS = ["#df4422", "#2a5bd0", "#1f9a78", "#7a45c9", "#dc3f8c"];

/* ---- my numbers ---- */
const limits = () => st.op === "x" ? { a: [1, 10], b: [1, 10] } : st.op === "d" ? { a: [st.b, st.b * 10], b: [1, 10] } : { a: [st.b, 100], b: [1, st.a] };
const setFree = (o) => { Object.assign(st, o); st.free = { op: st.op, a: st.a, b: st.b }; reset(); };
function bump(k, d) {
  const lim = limits()[k];
  if (st.op === "d" && k === "b") { const q = total(), b = Math.max(1, Math.min(10, st.b + d)); return setFree({ b, a: b * q }); }
  if (st.op === "d") d *= st.b;
  const n = st[k] + d; if (n >= lim[0] && n <= lim[1]) setFree({ [k]: n });
}
function hold(id, k, d) {
  let t; const stop = () => { clearTimeout(t); t = 0; };
  $(id).addEventListener("pointerdown", (e) => { if (e.button) return; stop(); let n = 0; const go = () => { bump(k, d); if (!$(id).disabled) t = setTimeout(go, n++ < 8 ? 160 : 60); }; t = setTimeout(go, 450); });
  for (const e of ["pointerup", "pointerleave", "pointercancel", "blur"]) $(id).addEventListener(e, stop);
  $(id).onclick = () => bump(k, d); $(id).oncontextmenu = (e) => e.preventDefault();
}
hold("am", "a", -1); hold("ap", "a", 1); hold("bm", "b", -1); hold("bp", "b", 1);
const turn = () => st.op === "x" ? { op: "d", a: total(), b: st.a } : st.op === "d" ? { op: "x", a: st.b, b: total() } : {};
const START = { x: { a: 4, b: 6 }, d: { a: 24, b: 4 }, m: { a: 52, b: 17 } };
for (const o of "xdm") $("op" + o).onclick = () => st.op !== o && setFree({ op: o, ...START[o] });
$("swap").onclick = () => setFree({ a: st.b, b: st.a });

/* ---- market day ---- */
function load() { const o = st.orders[st.stop]; st.op = o.op; st.a = o.a; st.b = o.b; }
function goDay(day, lvl = st.lvl) { Object.assign(st, { mode: "day", day, lvl, stop: 0, orders: makeDay(day, lvl) }); load(); reset(); }
async function win(id) {
  const r = total(), last = st.stop === 4, k = st.stop;
  answered = true; asking = busy = false;
  if (last && !st.won.includes(st.day)) { st.won = [...st.won, st.day]; st.paint = st.day + 1; }
  msg = () => last ? T().bye : T().yes(r) + " " + T().newp(T().prizes[k]);
  text(); chime(last); if (last) confetti();
  await say(T().yes(r) + " " + sent(2)); if (id === run && last) say(T().bye);
}
function next() { st.stop++; load(); reset(); }
function confetti() {
  if (calm.matches) return;
  for (let i = 0; i < 70; i++) { const b = document.createElement("div"); b.className = "bit"; b.style.cssText = `left:${Math.random() * 100}%;background:${["#ffcb2e", "#e8472b", "#2a5bd0", "#e65fa8", "#3f9a52"][i % 5]};animation-delay:${Math.random() * .9}s;--dx:${Math.random() * 120 - 60}px;--r:${Math.random() * 900}deg`; $("card").append(b); setTimeout(() => b.remove(), 4000); }
}
let ac;
function audio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
function note(f, at = 0, len = .16, type = "triangle", vol = .16) {
  if (!ac || !st.sound) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
const tock = () => note(150 + Math.random() * 25, 0, .07, "sine", .1);
// one rung up the scale for each jump
const pop = (n) => note(262 * 2 ** (([0, 2, 4, 7, 9][n % 5] + 12 * (n / 5 | 0)) / 12), 0, .22);
const chime = (big) => (big ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 659, 784]).forEach((f, i) => note(f, i * .12, .3));

/* ---- buttons ---- */
// iPads from before 2022 have no <dialog>, so it is shown as a plain panel there
const modal = typeof $("guide").showModal === "function";
function openGuide(install) { if (modal) $("guide").showModal(); else { $("guide").setAttribute("open", ""); $("guide").classList.add("plain"); } $("guide").scrollTop = 0; if (install) document.querySelector("#gbody .get").scrollIntoView(); }
function closeGuide() { if (modal) $("guide").close(); else $("guide").removeAttribute("open"); }
$("help").onclick = () => openGuide(false);
$("gx").onclick = closeGuide;
$("guide").onclick = (e) => { if (e.target === $("guide")) closeGuide(); };
$("mt").onclick = () => { if (st.mode !== "day") { st.mode = "day"; load(); reset(); } };
$("mf").onclick = () => { if (st.mode !== "free") { st.mode = "free"; setFree(st.free); } };
$("tpick").onclick = (e) => { if (e.target.dataset.i) goDay(+e.target.dataset.i); };
$("levels").onclick = (e) => { if (e.target.dataset.i) goDay(st.day, +e.target.dataset.i); };
$("pots").onclick = (e) => { if (e.target.dataset.i) { st.paint = +e.target.dataset.i; audio(); chime(); text(); } };
$("sound").onclick = () => { st.sound = !st.sound; audio(); text(); pop(3); };
// a number typed before the mangoes move is a guess: the steps play, then the guess is checked
$("ansf").onsubmit = (e) => {
  e.preventDefault(); audio();
  const v = $("ans").value; if (!v) return $("ans").focus();
  if (asking) return answer(+v);
  typed = true; guess = +v; msg = () => T().see(v);
  if (busy) return text();
  if (finished()) { choose(); guess = null; return answer(+v); }
  text(); play(true);
};
$("ans").oninput = () => { $("ans").value = $("ans").value.replace(/\D/g, ""); };
$("opts").addEventListener("pointerdown", audio);
$("opts").onclick = (e) => { const n = e.target.dataset.n; if (n) answer(+n); };
for (const l of LANGS) $(l).onclick = () => { hush(); st.lang = l; text(); };
$("go").onclick = () => {
  audio();
  if (finished()) { if (st.mode === "day") return st.stop < 4 ? next() : goDay((st.day + 1) % 4); setFree(turn()); }
  play(true);
};
const TRY = [["x", 5, 3], ["x", 7, 8], ["d", 24, 6], ["m", 52, 17]];
$("tries").lastElementChild.innerHTML = TRY.map(([o, a, b], i) => `<button data-i="${i}">${a} ${SIGN[o]} ${b}</button>`).join("");
$("tries").onclick = (e) => { const x = TRY[e.target.dataset.i]; if (x) setFree({ op: x[0], a: x[1], b: x[2] }); };
$("again").onclick = reset;
$("words").onclick = () => { st.v = 1 - st.v; text(); if (!busy) say(sent(0) + " " + sent(1) + (known() ? " " + sent(2) : "")); };
$("quiz").onclick = () => { st.quiz = !st.quiz; reset(); };
$("voice").onclick = () => { st.voice = !st.voice; hush(); text(); };
$("card").onclick = () => { audio(); play(false); };
$("card").onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) { audio(); play(false); } } };
try { speechSynthesis.addEventListener("voiceschanged", () => text()); } catch {}
if (st.mode === "day") load();
needle(); lay(); text(); if (document.fonts) document.fonts.ready.then(text);

/* ---- install on a phone, tablet or computer, then play with no internet ---- */
if (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  if ("serviceWorker" in navigator && window === window.top) {
    navigator.serviceWorker.register("../sw.js").then(() => navigator.serviceWorker.ready).then(() => { offline = true; text(); }).catch(() => {});
    if (navigator.storage && navigator.storage.persist && home) navigator.storage.persist().catch(() => {});
  }
}
// Chrome and Edge hand over their own install box; on an iPad the steps are shown instead
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); box = e; text(); });
addEventListener("appinstalled", () => { box = null; installed = true; text(); });
$("inst").onclick = () => { if (box) { const b = box; box = null; b.prompt(); b.userChoice.then(() => text(), () => {}); return; } openGuide(true); };
