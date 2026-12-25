/* Mango Market: orders, tapping, answers, coins, the cart shop, sound and screens */
const $ = id => document.getElementById(id);
let st = { lang: 'en', day: 'x', lvl: 1, coins: 0, own: ['red', 'straw'], on: { canopy: 'red', hat: 'straw', decor: [] }, stars: {}, best: {}, sound: true, music: true, voice: true };
try { st = { ...st, ...JSON.parse(localStorage.getItem('mangoMarket3d') || '{}') }; } catch (e) {}
const keep = () => { try { localStorage.setItem('mangoMarket3d', JSON.stringify(st)); } catch (e) {} };
// set inside the Number Gym app: window.NUMBER_GYM (iPhone) or #app / #app-mute (web, Android)
const host = window.NUMBER_GYM || (/^#app/.test(location.hash) ? { sound: location.hash !== '#app-mute' } : null);
if (host && host.sound === false) st.sound = st.music = st.voice = false; else if (host && !st.sound) st.sound = true;
const W = () => L[st.lang];
let SPEED = 1, state = 'load', order = null, orders = [], past = [], who = 0, line = [], served = 0, earned = 0, streak = 0, perfect = 0, tries = 0, used = 0, tipT = 0, typed = '', done = 0, plan = [], filled = [], busy = false, choice = false, rush = 0, run = 0, now = 0, carry = null, seen = {};

/* ---------- timing: everything that belongs to an order stops when run changes ---------- */
let tweens = [];
const tween = (dur, f, delay = 0) => new Promise(r => tweens.push({ t: -delay, dur: calm ? Math.min(dur, .12) : dur, f, r, id: run }));
const wait = s => tween(calm ? s : s, () => {}, 0);
function moveTweens(dt) { const a = tweens; tweens = []; for (const w of a) { if (w.id !== run) continue; w.t += dt; if (w.t >= 0) w.f(Math.min(1, w.t / w.dur)); if (w.t >= w.dur) w.r(); else tweens.push(w); } }

/* ---------- sound ---------- */
let ac, bus;
function audio() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = .5; bus.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
function note(f, at = 0, len = .16, type = 'triangle', vol = .3) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02); }
const fx = (...a) => st.sound && note(...a), scale = n => 262 * 2 ** (([0, 2, 4, 7, 9][n % 5] + 12 * (n / 5 | 0)) / 12);
const SFX = { land: () => fx(150 + Math.random() * 40, 0, .08, 'sine', .22), step: n => { fx(scale(n), 0, .3); fx(scale(n) * 2, .02, .2, 'sine', .1); }, key: () => fx(520, 0, .05, 'sine', .14), right: () => [523, 659, 784, 1047].forEach((f, i) => fx(f, i * .08, .3)), no: () => { fx(294, 0, .2, 'sine', .25); fx(247, .15, .28, 'sine', .25); }, coin: n => { for (let i = 0; i < n; i++) { fx(988, i * .09, .08, 'square', .06); fx(1319, i * .09 + .05, .16, 'square', .06); } }, end: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => fx(f, i * .12, .35)), hop: () => fx(420, 0, .12, 'sine', .2) };
const TUNE = [[0, 4, 7, 4], [2, 5, 9, 5], [4, 7, 12, 7], [2, 7, 11, 7]].flat(), BASS = [0, 0, -3, -3, 5, 5, -5, -5]; let beat = 0, beatAt = 0;
function music() { if (!ac || ac.state !== 'running') return; if (!st.music || document.hidden) { beatAt = 0; return; } if (beatAt < ac.currentTime) beatAt = ac.currentTime + .05; while (beatAt < ac.currentTime + .25) { const at = beatAt - ac.currentTime, f = n => 330 * 2 ** (n / 12); if (beat % 2 === 0 || beat % 7 === 3) note(f(TUNE[beat % 16]), at, .32, 'sine', .07); if (beat % 4 === 0) note(f(BASS[(beat / 4 | 0) % 8]) / 4, at, .4, 'triangle', .11); if (beat % 4 === 2) note(1800, at, .025, 'square', .008); beat++; beatAt += state === 'play' && rush > 0 ? .17 : .24; } }
setInterval(music, 90);
const VOICES = { en: [/^en/i], tl: [/^(fil|tl)/i], pt: [/^pt[-_]br/i, /^pt/i], es: [/^es[-_](us|mx|419)/i, /^es/i] };
const voiceFor = () => { try { const all = speechSynthesis.getVoices(); return VOICES[st.lang].map(c => all.find(v => c.test(v.lang))).find(Boolean); } catch (e) { return null; } };
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };
function say(s) { const v = st.voice && voiceFor(); if (!v) return; hush(); const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u); }

/* ---------- laying out an order ---------- */
let stock = [], inCrate = [], loose = [], inBag = 0;
const put = (m, [x, y, z], s = .62) => Object.assign(m, { on: true, x, y, z, s, hop: 0, rx: Math.PI / 2 - .25 + Math.random() * .3, ry: Math.random() * .8 - .4, rz: Math.random() * .6 - .3 });
const nap = m => Object.assign(m, { on: false });
function setTable() {
  const { op, a, b } = order; mango.forEach(nap); carry = null; stock = Array.from({ length: 10 }, () => []); inCrate = Array.from({ length: 10 }, () => []); loose = []; inBag = 0; filled = [];
  placeCrates(cratesFor(op, a, b)); bigBasket.visible = op === 'd'; heap.visible = op !== 'm';
  bag.visible = op === 'm'; bag.position.set(-2.1, .02, 2.35); bag.rotation.y = 0;
  const rows = Math.ceil(a / 10); steps3.forEach((m, i) => { m.visible = op === 'm' && i < Math.max(3, rows); }); liftAim = op === 'm' && rows > 6 ? 1.1 : op === 'm' && rows > 4 ? .5 : 0;
  if (op === 'm') for (let i = 0; i < a; i++) { const m = put(mango[i], cartSlot(i / 10 | 0, i % 10), .56); m.rx = .1; m.rz = Math.random() * .3 - .15; m.row = i / 10 | 0; stock[m.row].push(m); }
  if (op === 'd') for (let i = 0; i < a; i++) loose.push(put(mango[i], heapSlot(bigBasket, i)));
  plan = stepsOf(op, a, b); done = used = tries = 0; typed = ''; choice = false; tipT = 0;
}
const tall = () => innerWidth <= innerHeight;
function orderShot(cut) {
  const { op, a, b } = order, n = cratesFor(op, a, b), p = [[-3.95, 0, 2], [-3.1, 3.9, 1.9], [-3.9, 2, 1.9]];
  if (op === 'm') { p.push([-3.4, 0, 2.9], [1.05, .5, .9], [1.05, 3.4 + liftAim, .9], [-2.6, 3.75 + liftAim, 0], [.9, 3.75 + liftAim, 0]); if (!tall()) p.push([2.7, 0, .8], [2.5, 3.1, .5]); setShot({ yaw: -.06, pitch: .2, pts: p }, cut); }
  else { const x = Math.max(Math.abs(crateAt[0][0] + .15) + .3, .6), z = n > 5 ? 4.2 : 3.1; p.push([x, 0, z], [-3.1, 0, z]); if (op === 'd') p.push([3.15, .1, 3.7], [3.1, 1.2, 3]); if (!tall()) p.push([2.9, 3.1, 1.2], [1, 3.3, 0]); else p.push([x, 2.2, .8]); setShot({ yaw: 0, pitch: n > 5 ? .62 : .5, pts: p }, cut); }
}
const SPOT = [-3.1, 1.9];
const quick = () => rush > 0 || mode() === 'rush' ? 2.1 : 1.25, mode = () => st.day;

/* ---------- a day of deliveries ---------- */
const PUSH = [-3.55, 0];
async function startDay() {
  audio(); hush(); run++; tweens = []; served = earned = streak = perfect = 0; past = []; carry = null; todAim = 0;
  const isRush = mode() === 'rush'; rush = isRush ? 120 : 0; orders = isRush ? [] : makeDay(st.day, st.lvl);
  line = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5); people.forEach((p, i) => sendHome(i)); layCoins(); clearTable(); show('drive'); nextTrip();
}
function clearTable() { mango.forEach(nap); placeCrates(0); bag.visible = bigBasket.visible = false; steps3.forEach(m => { m.visible = false; }); heap.visible = true; liftAim = 0; carry = null; }
let goal = null, joy = { x: 0, y: 0 };
/* drive to the next home: the player steers, and the cart parks itself inside the ring */
function nextTrip() {
  const isRush = mode() === 'rush'; if (!isRush || !past.length) who = line[served % 6]; else { let w; do w = randInt(0, 5); while (w === who); who = w; }
  order = isRush ? nextOrder(pick(MIXED.split('')), st.lvl, past) : orders[served]; past.push(order); goal = PLACES[who]; state = 'drive'; mapT = 0; busy = false; trip.v = 0;
  vendor.path = []; vendor.arrive = null; walk(vendor, [[-3.55, -1.2], PUSH], Math.PI / 2, 1.8); driveShot(); show('drive'); hud(); say(`${W().next}: ${W().who[who]}`);
}
async function arrive() {
  const id = run, from = { ...trip }, p = people[who]; state = 'walk'; busy = false; joy.x = joy.y = 0; SFX.step(4); setTable(); drawPool(); hush();
  let turn = -Math.atan2(Math.sin(from.h), Math.cos(from.h)); orderShot(); show('play'); orderShot(); hud(); vendor.path = []; vendor.arrive = null;
  await tween(.9, u => { const e = ease(u); trip.x = lerp(from.x, goal.x, e); trip.z = lerp(from.z, goal.z, e); trip.h = from.h + turn * e; trip.v = 0; }); if (id !== run) return;
  scene.attach(p.root); p.home = false; const round = order.op === 'm' ? [2, .45] : order.op === 'd' ? [2.35, 1.5] : [2.2, 1.35]; walk(vendor, [[-3.4, -1.5], [1.7, -1.6], round], -.35, 2.6);
  await walk(p, [[-4.3, 1.1], SPOT], .75, quick()); if (id !== run) return;
  state = 'ask'; bubble(true); hud(); fitScreen(); say(W().say[order.op](order.a, order.b) + ' ' + W().ask[order.op]);
}
async function doStep(crate, fast) {
  const { op } = order, s = plan[done]; if (!s) return;
  const id = run, k = done, gap = fast ? .012 : .04, dur = fast ? .26 : .46; done++; let into = 0;
  if (op === 'x') { into = crate !== undefined && !filled.includes(crate) ? crate : crates.findIndex((c, i) => !filled.includes(i)); filled.push(into); }
  vendor.hop = Math.max(vendor.hop, .5);
  await Promise.all(s.moves.map(([from, to], i) => {
    let m, slot;
    if (op === 'x') { m = mango[k * order.b + i]; const a = Math.random() * 2.6 - 2.1; put(m, [a, 2.35, .3 + Math.random() * .3]); m.on = false; slot = crateSlot(into, i); inCrate[into].push(m); }
    if (op === 'd') { m = loose.pop(); slot = crateSlot(to, inCrate[to].length); inCrate[to].push(m); }
    if (op === 'm') { m = stock[from].pop(); slot = heapSlot(bag, inBag++); m.bagged = true; }
    return fly(m, slot, dur, i * gap, 1 + Math.random() * .4).then(() => { if (id === run && (i % 2 === 0 || s.moves.length < 6)) SFX.land(); });
  }));
  if (id !== run) return;
  const last = done === plan.length, secret = last && state !== 'right';
  if (op === 'x') { crates[into].hop = 1; setCard(into, secret ? '?' : String(s.n)); }
  if (op === 'd') { crates.forEach(c => { c.hop = 1; }); for (let i = 0; i < order.b; i++) setCard(i, secret ? '?' : String(done)); }
  SFX.step(op === 'm' ? plan.length - k : k); hud();
}
function fly(m, [x, y, z], dur, delay, high) { const f = [m.x, m.y, m.z, m.rx, m.s], r = Math.PI / 2 - .25 + Math.random() * .3; return tween(dur, u => { m.on = true; const e = ease(u); m.x = lerp(f[0], x, e); m.z = lerp(f[2], z, e); m.y = lerp(f[1], y, e) + Math.sin(u * Math.PI) * high; m.rx = lerp(f[3], r, e) + Math.sin(u * Math.PI) * 3; m.s = lerp(f[4], .62, e); }, delay); }
async function help(crate) { if (state !== 'ask' || busy || done >= plan.length) return; audio(); busy = true; used++; seen[order.op] = 1; const id = run; await doStep(crate); if (id === run) { busy = false; hud(); } }
/* counting together after a wrong answer. The last number stays a question */
async function countAll() {
  const { op, a, b } = order, id = run, r = result(op, a, b);
  if (op === 'x') { for (let i = 0; i < filled.length; i++) { const c = filled[i], [x, z] = crateAt[c]; crates[c].hop = 1; floatText(i === a - 1 ? '?' : String((i + 1) * b), x, 1, z); SFX.step(i); await wait(.5); if (id !== run) return; } }
  if (op === 'd') { const l = inCrate[0]; for (let i = 0; i < l.length; i++) { hopMango(l[i]); floatText(i === r - 1 ? '?' : String(i + 1), l[i].x, .9, l[i].z); SFX.step(i); await wait(.42); if (id !== run) return; } }
  if (op === 'm') { let n = 0; const rows = stock.map((l, i) => [i, l]).filter(q => q[1].length).sort((p, q) => q[1].length - p[1].length || p[0] - q[0]); for (const [i, l] of rows) { l.forEach(hopMango); n += l.length; floatText(l.length === 10 ? String(n) : '+' + l.length, l[l.length - 1].x + .3, l[0].y + .3, l[0].z + .3); SFX.step(i); await wait(.6); if (id !== run) return; } }
}
const hopMango = m => tween(.34, u => { m.hop = Math.sin(u * Math.PI) * .28; });
async function answer(v) {
  if (state !== 'ask' || v === '') return; while (busy) { await wait(.05); if (state !== 'ask') return; }
  const id = run, r = result(order.op, order.a, order.b), p = people[who], isRush = mode() === 'rush'; hush();
  if (+v !== r) {
    tries++; streak = 0; busy = true; typed = ''; vendor.no = 1; p.no = 1; SFX.no(); toast(W().no); say(W().no); hud(true);
    while (done < plan.length) { await doStep(undefined, isRush); if (id !== run) return; }
    await wait(.3); await countAll(); if (id !== run) return;
    if (tries > 1) choice = choicesFor(order); busy = false; hud(); if (choice) toast(W().pick); return;
  }
  state = 'right'; typed = String(r); served++; const inHead = used === 0 && tries === 0; if (!tries) { perfect++; streak++; } const tip = tips(), gold = streak && streak % 3 === 0;
  const pay = 4 + tip + (inHead ? 2 : 0) + (gold ? 5 : 0); earned += pay; st.coins += pay; keep();
  p.cheer = 1.6; vendor.cheer = 1.6; vendor.hop = 1; SFX.right(); hud(); bubble('thanks');
  const good = pick(W().yes); toast(gold ? W().gold : inHead ? W().head : good, true); say(good);
  const [x, z] = [p.root.position.x, p.root.position.z]; burst(x, p.tall, z, Math.min(18, pay + 3)); SFX.coin(Math.min(5, tip + 2)); floatText('+' + pay, x + .7, p.tall + .4, z, '#ffd34d'); if (gold) burst(vendor.root.position.x, 3, vendor.root.position.z, 30, true);
  todAim = isRush ? .5 : served / orders.length;
  while (done < plan.length) { await doStep(undefined, true); if (id !== run) return; }
  for (let i = 0; i < 10; i++) if (order.op === 'x' && filled.includes(i)) setCard(i, String((filled.indexOf(i) + 1) * order.b)); else if (order.op === 'd' && i < order.b) setCard(i, String(r));
  hud(); await wait(isRush ? .35 : 1); if (id !== run) return;
  // everything ordered goes into the shopper's basket, and off they go
  bag.visible = true; const all = inCrate.flat(); let n = inBag;
  await Promise.all(all.map((m, i) => { const top = n++; return fly(m, heapSlot(bag, Math.min(top, 24)), .32, i * .4 / all.length, 1.1).then(() => { if (top > 24) nap(m); else m.bagged = true; }); })); if (id !== run) return;
  mango.forEach(m => { if (m.on && m.bagged) m.off = [m.x - bag.position.x, m.y - bag.position.y, m.z - bag.position.z]; }); crates.forEach(c => { c.gone = 1; }); carry = p; bubble(false); SFX.hop();
  state = 'gone'; const home2 = walk(p, [[-4.4, 1.2], [waitAt(who)[0] - goal.x - .8, -1.6]], .45, quick() * 1.2), i = who; await home2; if (id !== run) return; await wait(isRush ? .1 : .35); if (id !== run) return; sendHome(i); clearTable();
  if (isRush ? rush <= 0 : served >= orders.length) return endDay(); nextTrip();
}
const tips = () => tipT < (st.lvl === 1 ? 25 : 18) ? 3 : tipT < 45 ? 2 : 1;
async function endDay() {
  const id = run, isRush = mode() === 'rush', key = st.day + st.lvl; state = 'end'; bubble(false); clearTable(); hush(); goal = null;
  const stars = isRush ? 0 : perfect >= 6 ? 3 : perfect >= 4 ? 2 : 1, old = isRush ? st.best[key] || 0 : st.stars[key] || 0, record = isRush && served > old; if (isRush) st.best[key] = Math.max(old, served); else st.stars[key] = Math.max(old, stars); keep();
  goHome(); vendor.cheer = 3; titleShot(); SFX.end(); burst(vendor.root.position.x - .6, 2.6, .8, 60, true); burst(-1.6, 3.6, .8, 60, true);
  $('endT').textContent = isRush ? W().time : W().close; $('stars').innerHTML = isRush ? '' : [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= stars ? 'on' : ''}"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.4l-6.4 3.7 1.6-7.100L1.8 9.2 9 8.400z"/></svg>`).join('');
  $('endS').textContent = W().served(served); $('endC').textContent = W().earned(earned); $('endR').textContent = record && served ? W().record : isRush ? W().best(st.best[key]) : W().rest; say($('endT').textContent); show('end'); if (id !== run) return;
}

/* ---------- screens ---------- */
const PATHS = { x: '<path d="M6 6l12 12M18 6L6 18"/>', d: '<path d="M4 12h16"/><circle cx="12" cy="5.5" r="1.6" fill="currentColor"/><circle cx="12" cy="18.5" r="1.6" fill="currentColor"/>', m: '<path d="M4 12h16"/>', mix: '<path d="M3 6l5 5M8 6l-5 5M14 8h7M3 17h7M14 17h7"/><circle cx="17.5" cy="14" r=".9" fill="currentColor"/><circle cx="17.5" cy="20" r=".9" fill="currentColor"/>', rush: '<circle cx="12" cy="13.5" r="8"/><path d="M12 9v4.500l3 2M9.5 2.500h5"/>' };
const star = '<svg viewBox="0 0 24 24"><path d="M12 1.800l3 6.6 7.200.8-5.4 4.8 1.6 7.100L12 17.400l-6.4 3.7 1.6-7.100L1.8 9.2 9 8.400z"/></svg>';
function show(s) { for (const i of ['menu', 'shop', 'end']) $(i).hidden = s !== i; $('pad').hidden = s !== 'play'; $('top').hidden = s !== 'play' && s !== 'drive'; $('road').hidden = s !== 'drive'; $('purse').hidden = s === 'menu' && !st.coins; if (s !== 'play') bubble(false); words(); fitScreen(); }
function driveShot(cut) { shot = null; aim = { yaw: -Math.PI / 2, pitch: tall() ? .5 : .4, d: tall() ? 20 : 16.5, look: V(1.1, 1.75, 0) }; nudge.yaw = nudge.pitch = 0; nudge.zoom = 1; if (cut) view = { ...aim, look: aim.look.clone() }; }
function titleShot(cut) { setShot({ yaw: .16, pitch: .17, pts: [[-3.25, 0, .9], [-2.7, 3.8, 0], [1.1, 3.75, 0], [2.9, 0, .8], [2.85, 2.9, .5], [-.8, 0, 1.4], [2, 3.1, .5]] }, cut); }
function shopShot() { setShot({ yaw: .2, pitch: .13, pts: [[-2.8, .3, .9], [-2.7, 4.3, 0], [1.1, 4.3, 0], [3.5, 0, 1.5], [2.85, 3.2, .5]] }); }
function goHome() { trip.x = HOME.x; trip.z = HOME.z; trip.h = trip.v = trip.turn = 0; vendor.path = []; vendor.arrive = null; vendor.root.position.set(2, .05, .45); vendor.turn = vendor.root.rotation.y = -.12; vendor.push = 0; }
function menu(cut) { run++; tweens = []; hush(); state = 'menu'; rush = 0; order = null; todAim = 0; goal = null; clearTable(); people.forEach((p, i) => sendHome(i)); goHome(); titleShot(cut); show('menu'); }
function words() {
  const w = W(); document.documentElement.lang = st.lang === 'pt' ? 'pt-BR' : st.lang; document.title = w.title; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = w[e.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach(e => { e.setAttribute('aria-label', w[e.dataset.l]); }); paintSign(w.sign);
  $('langs').innerHTML = LANGS.map(([k, n]) => `<button data-k="${k}" lang="${k}" aria-pressed="${k === st.lang}">${n}</button>`).join('');
  $('days').innerHTML = ['x', 'd', 'm', 'mix', 'rush'].map(k => { const n = st.stars[k + st.lvl] || 0, b = st.best[k + st.lvl]; return `<button data-k="${k}" aria-pressed="${k === st.day}"><svg class="ic" viewBox="0 0 24 24">${PATHS[k]}</svg><span><b>${w.days[k]}</b><small>${w.info[k]}</small></span><span class="got">${k === 'rush' ? b ? w.best(b) : '' : star.repeat(n)}</span></button>`; }).join('');
  $('lvls').innerHTML = [1, 2, 3].map(n => `<button data-k="${n}" aria-label="${w.level} ${n}" aria-pressed="${n === st.lvl}">${n}</button>`).join('');
  const v = voiceFor(); $('toggles').innerHTML = [['sound', w.sound], ['music', w.music], ['voice', w.voice]].map(([k, n]) => `<button data-k="${k}" role="switch" aria-checked="${!!st[k] && (k !== 'voice' || !!v)}" ${k === 'voice' && !v ? `disabled title="${w.novoice}"` : ''}>${n}</button>`).join('');
  $('coins').textContent = st.coins; $('gbody').innerHTML = w.guide + (host ? '' : w.get); $('exit').hidden = !host; $('inst').hidden = !offline || home || !!host; $('off').hidden = !offline || !!host; if (!$('shop').hidden) stockShop(); if (order) { hud(); if (!$('bubble').hidden) bubble(state === 'right' ? 'thanks' : true); }
}
function bubble(on) { $('bubble').hidden = !on; if (!on || !order) return; const w = W(); $('bn').textContent = w.who[who]; $('bt').textContent = on === 'thanks' ? (w.thanksF && [0, 1, 5].includes(who) ? w.thanksF : w.thanks) : w.say[order.op](order.a, order.b); $('tips').hidden = on === 'thanks'; }
function hud(clear) {
  if (!order) return; $('next').innerHTML = `<small>${W().next}</small>${W().who[who]}`; const w = W(), { op, a, b } = order, r = result(op, a, b), open = state === 'ask', left = plan.length - done, isRush = mode() === 'rush';
  $('eq').innerHTML = `<span>${a} <i>${SIGN[op]}</i> ${b} =</span> <b class="${state === 'right' || state === 'gone' ? 'ok' : ''}">${typed || '?'}</b>`; $('q').textContent = w.ask[op];
  const hide = done === plan.length && state === 'ask';
  $('jumps').innerHTML = done ? (op === 'x' ? '' : `<b>${a}</b>`) + plan.slice(0, done).map((s, i) => (op === 'x' && !i ? '' : `<i>${op === 'x' ? '+' : '−'}${s.jump}</i>`) + `<b>${hide && op !== 'd' && i === done - 1 ? '?' : s.n}</b>`).join('') : `<span>${open || state === 'walk' ? w.tip[op] : ''}</span>`; $('jumps').scrollLeft = 9999;
  $('help').textContent = w.help[op]; $('help').disabled = !open || busy || !left; $('help').classList.toggle('glow', open && !busy && left > 0 && !seen[op]);
  $('keys').hidden = !!choice; $('opts').hidden = !choice; if (choice) $('opts').innerHTML = choice.map(n => `<button data-n="${n}">${n}</button>`).join('');
  $('keys').classList.toggle('wait', !open || busy); $('opts').classList.toggle('wait', !open || busy); $('coins').textContent = st.coins;
  $('prog').innerHTML = isRush ? `<b>${served}</b>` : orders.map((o, i) => `<i class="${i < served ? 'ok' : i === served ? 'at' : ''}"></i>`).join(''); $('clock').hidden = !isRush;
}
let toastT = 0; function toast(s, good) { const e = $('toast'); e.textContent = s; e.className = good ? 'good show' : 'show'; toastT = 1.7; }
function key(k) { if (state !== 'ask' || choice) return; audio(); if (k === 'ok') return answer(typed); if (k === 'del') typed = typed.slice(0, -1); else if (typed.length < 3) typed = (typed === '0' ? '' : typed) + k; SFX.key(); hud(); }

/* ---------- cart shop ---------- */
const PRICE = { red: 0, teal: 20, purple: 30, pink: 30, flags: 25, flowers: 35, lamps: 45, lights: 60, parrot: 80, cat: 90, straw: 0, cap: 20, party: 35, chef: 50, crown: 120 };
const GROUPS = [['canopy', ['red', 'teal', 'purple', 'pink']], ['decor', ['flags', 'flowers', 'lamps', 'lights', 'parrot', 'cat']], ['hat', ['straw', 'cap', 'party', 'chef', 'crown']]];
const isOn = (g, k) => g === 'decor' ? st.on.decor.includes(k) : st.on[g] === k;
function dress() { stripe.color.set(CANOPY[st.on.canopy]); document.documentElement.style.setProperty('--stripe', CANOPY[st.on.canopy]); for (const k in decor) decor[k].visible = st.on.decor.includes(k); wearHat(st.on.hat); }
function stockShop() { const w = W(); $('goods').innerHTML = GROUPS.map(([g, l], i) => `<h3>${w.parts[i]}</h3><div>${l.map(k => { const own = st.own.includes(k), on = isOn(g, k), short = PRICE[k] - st.coins; return `<button data-g="${g}" data-k="${k}" aria-pressed="${on}" ${!own && short > 0 ? 'class="far"' : ''}>${g === 'canopy' ? `<i style="background:${CANOPY[k]}"></i>` : ''}<b>${w.item[k]}</b><small>${own ? on ? w.using : g === 'decor' ? w.off : w.use : short > 0 ? w.need(short) : `${w.buy}: ${PRICE[k]}`}</small></button>`; }).join('')}</div>`).join(''); $('coins').textContent = st.coins; }
$('goods').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const { g, k } = b.dataset; audio();
  if (!st.own.includes(k)) { if (PRICE[k] > st.coins) { SFX.no(); return; } st.coins -= PRICE[k]; st.own = [...st.own, k]; SFX.coin(4); burst(-.8, 3.8, .8, 40, true); vendor.cheer = 1.4; if (g === 'decor') st.on.decor = [...st.on.decor, k]; else st.on[g] = k; }
  else { if (g === 'decor') st.on.decor = isOn(g, k) ? st.on.decor.filter(x => x !== k) : [...st.on.decor, k]; else st.on[g] = k; SFX.hop(); }
  keep(); dress(); stockShop();
};

/* ---------- buttons ---------- */
$('langs').onclick = e => { const k = e.target.dataset.k; if (k) { st.lang = k; keep(); words(); fitScreen(); } };
$('days').onclick = e => { const b = e.target.closest('button'); if (b) { st.day = b.dataset.k; keep(); audio(); SFX.key(); words(); } };
$('lvls').onclick = e => { const k = +e.target.dataset.k; if (k) { st.lvl = k; keep(); audio(); SFX.key(); words(); } };
$('toggles').onclick = e => { const k = e.target.dataset.k; if (k) { st[k] = !st[k]; keep(); audio(); if (k === 'voice') hush(); words(); } };
$('go').onclick = startDay; $('again').onclick = startDay; $('toMenu').onclick = () => menu(); $('leave').onclick = () => { keep(); menu(); };
const openShop = () => { audio(); state = 'shop'; shopShot(); show('shop'); stockShop(); $('goods').scrollTop = 0; }; $('toShop').onclick = $('toShop2').onclick = openShop; $('shopX').onclick = () => menu();
$('keys').onclick = e => { const b = e.target.closest('button'); if (b) key(b.dataset.n); }; $('opts').onclick = e => { const n = e.target.dataset.n; if (n && !busy) { typed = n; hud(); answer(n); } };
$('help').onclick = () => help(); $('howto').onclick = () => { $('guide').hidden = false; $('gx').focus(); }; $('gx').onclick = () => { $('guide').hidden = true; }; $('guide').onclick = e => { if (e.target === $('guide')) $('guide').hidden = true; };
$('exit').href = location.protocol === 'file:' ? 'numbergym://games' : '../../index.html#games';
addEventListener('keydown', e => { if (!$('guide').hidden) { if (e.key === 'Escape') $('guide').hidden = true; return; } if (e.ctrlKey || e.metaKey || e.altKey || state !== 'ask') return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') { e.preventDefault(); key('del'); } else if (e.key === 'Enter' && typed) { e.preventDefault(); key('ok'); } });
// Android's back button: returns 1 when the game used it
window.marketBack = () => { if (!$('guide').hidden) { $('guide').hidden = true; return 1; } if (state !== 'menu' && state !== 'load') { keep(); menu(); return 1; } return 0; };

/* ---------- touch: tap things, drag to look around, pinch to zoom ---------- */
const stick = $('stick'); let stickId = null, stickAt = null; const keysDown = new Set();
function stickMove(e) { const dx = e.clientX - stickAt[0], dy = e.clientY - stickAt[1], d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 54); joy.x = dx / d * k; joy.y = -dy / d * k; stick.firstElementChild.style.transform = `translate(${dx / d * k * 40}px,${dy / d * k * 40}px)`; }
function stickEnd() { stickId = null; joy.x = joy.y = 0; stick.style.cssText = ''; stick.firstElementChild.style.transform = ''; }
const STEER = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' };
addEventListener('keydown', e => { const k = STEER[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k && state === 'drive') { e.preventDefault(); audio(); keysDown.add(k); } }); addEventListener('keyup', e => keysDown.delete(STEER[e.key.length === 1 ? e.key.toLowerCase() : e.key])); addEventListener('blur', () => keysDown.clear());
const held = new Map(), ray = renderer && new T.Raycaster(); let moved = 0, gap = 0;
const spread = () => { const [a, b] = [...held.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', e => { if (state === 'drive') { audio(); if (stickId === null) { try { canvas.setPointerCapture(e.pointerId); } catch (x) {} stickId = e.pointerId; stickAt = [e.clientX, e.clientY]; stick.style.cssText = `left:${e.clientX - 62}px;top:${e.clientY - 62}px;bottom:auto;opacity:1`; seen.drive = 1; } return; } try { canvas.setPointerCapture(e.pointerId); } catch (x) {} held.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (held.size === 1) moved = 0; else { moved = 99; if (held.size === 2) gap = spread(); } });
canvas.addEventListener('pointermove', e => { if (e.pointerId === stickId) return stickMove(e); const o = held.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (held.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 10) { const lim = state === 'menu' || state === 'shop' ? 9 : .7; nudge.yaw = clamp(nudge.yaw - dx * .006, -lim, lim); nudge.pitch = clamp(nudge.pitch + dy * .004, -.3, .5); } } else if (held.size === 2) { const g = spread(); nudge.zoom = clamp(nudge.zoom * gap / g, .6, 1.4); gap = g; } });
canvas.addEventListener('pointerup', e => { if (e.pointerId === stickId) return stickEnd(); if (!held.has(e.pointerId)) return; held.delete(e.pointerId); if (moved > 10) return; audio(); tap(e.clientX, e.clientY); });
canvas.addEventListener('pointercancel', e => { if (e.pointerId === stickId) stickEnd(); held.delete(e.pointerId); });
canvas.addEventListener('wheel', e => { e.preventDefault(); nudge.zoom = clamp(nudge.zoom * Math.exp(e.deltaY * .001), .6, 1.4); }, { passive: false });
const inside = (o, g) => { while (o) { if (o === g) return true; o = o.parent; } return false; };
function tap(x, y) {
  ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera); pool.boundingSphere = null;
  const hit = ray.intersectObjects(scene.children, true).find(h => h.object.visible && !h.object.isSprite); if (!hit) return; const o = hit.object;
  if (state === 'ask' && order) { const { op } = order; if (o.userData.crate !== undefined && op === 'x') return help(o.userData.crate); if (o === pool || o.userData.crate !== undefined || inside(o, bigBasket) || (op === 'm' && inside(o, cart))) return help(); }
  for (const p of [vendor, ...people]) if (inside(o, p.root)) { p.hop = 1; SFX.hop(); return; }
  if (inside(o, decor.parrot)) { petHop = 1; SFX.hop(); fx(1400, .05, .1, 'sine', .15); fx(1750, .14, .12, 'sine', .15); } else if (inside(o, decor.cat)) { petHop = 1; SFX.hop(); }
}
let driven = 0, petHop = 0, mapT = 0, way = [], toward = HOME, turnTo = 0;
function drive(dt) {
  const go = state === 'drive', push = go ? 1 : 0; vendor.push = lerp(vendor.push, push && !vendor.path.length ? 1 : 0, 1 - Math.exp(-dt * 9));
  ring.visible = beam.visible = arrow.visible = go && !!goal; coinMesh.visible = state !== 'menu' && state !== 'shop';
  if (go) {
    let x = joy.x, y = joy.y; if (keysDown.size) { x = (keysDown.has('r') ? 1 : 0) - (keysDown.has('l') ? 1 : 0); y = (keysDown.has('u') ? 1 : 0) - (keysDown.has('d') ? 1 : 0); if (x && y > 0) x *= .75; if (x && !y) y = .35; }
    if (vendor.path.length) x = y = 0; roll(x, y, dt); if (Math.abs(trip.v) > .5) { driven += dt; if (driven > 2.5) $('tipD').hidden = true; vendor.step = 1; vendor.phase += dt * trip.v * 1.1; }
    const dx = goal.x - trip.x, dz = goal.z - trip.z, d = Math.hypot(dx, dz); if ((mapT -= dt) < 0) { mapT = .08; way = route(goal); toward = d < 8 ? goal : ahead(way); drawMap($('map'), goal, now, way); } const [ax, az] = spin(toward.x - trip.x, toward.z - trip.z, -trip.h); turnTo = Math.atan2(az, ax);
    ring.position.set(goal.x, .22, goal.z); beam.position.set(goal.x, 13, goal.z); if (!calm) ring.scale.setScalar(1 + Math.sin(now * 5) * .06); arrow.position.y = calm ? 0 : Math.sin(now * 4) * .1; { const a = Math.atan2(-ax, -az) - arrow.rotation.y; arrow.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 8)); } arrow.scale.setScalar(d < 6 ? .001 : 1);
    if (d < 3 && !vendor.path.length) return arrive();
  }
  if (coinMesh.visible) { coinAt.forEach((c, i) => { if (c.on && go && Math.hypot(c.x - trip.x, c.z - trip.z) < 2.3) { c.on = false; c.up = 1; st.coins++; earned++; fx(988, 0, .07, 'square', .07); fx(1319, .06, .16, 'square', .07); $('coins').textContent = st.coins; } c.up = Math.max(0, c.up - dt * 2.4); dummy.position.set(c.x, .85 + (c.up ? (1 - c.up) * 2.4 : 0), c.z); dummy.rotation.set(Math.PI / 2, 0, calm ? 0 : now * 2.4 + i); dummy.scale.setScalar(c.on ? 1 : c.up); dummy.updateMatrix(); coinMesh.setMatrixAt(i, dummy.matrix); }); coinMesh.instanceMatrix.needsUpdate = true; }
}

/* ---------- the frame ---------- */
function fitScreen() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return; const box = e => $(e).getBoundingClientRect(), panel = ['menu', 'shop', 'end', 'pad'].find(i => !$(i).hidden), r = panel && box(panel), top = $('top').hidden ? 8 : box('top').bottom + 4;
  free = { x: 0, y: top, w, h: h - top }; if (r) { if (!tall()) { if (r.left > w / 2) free.w = r.left; else { free.x = r.right; free.w = w - r.right; } } else free.h = Math.max(120, r.top - top); }
  if (!$('road').hidden) free = { x: 0, y: 0, w, h }; if (renderer) { renderer.setSize(w, h, false); if (shot) reframe(); else { camera.clearViewOffset(); camera.aspect = w / h; camera.updateProjectionMatrix(); } }
}
let sized = 0; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { if (order && !$('pad').hidden) orderShot(); else if (!$('road').hidden) driveShot(); fitScreen(); }, 60); });
const head2d = new T.Vector3(); let last = 0, slow = 0;
function tick(ms) {
  requestAnimationFrame(tick); const real = Math.min((ms - last) / 1000, .1), dt = Math.min(real, .05) * SPEED; if (last && real > .034 && !document.hidden) slow++; else slow = Math.max(0, slow - 2); last = ms; now += dt; if (document.hidden) return;
  if (slow > 50 && ratio > 1) { ratio = Math.max(1, ratio - .5); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); slow = 0; } else if (slow > 90 && sun.castShadow) { sun.castShadow = false; slow = 0; } // slower devices give up sharpness first, then shadows
  moveTweens(dt); movePerson(vendor, dt, now); people.forEach((p, i) => { if (state === 'drive' && i === who) p.cheer = .5; movePerson(p, dt, now); }); drive(dt);
  if (carry) { const r = carry.root, y = r.rotation.y; bag.position.set(r.position.x + Math.sin(y) * .62, .95 * r.scale.x, r.position.z + Math.cos(y) * .62); mango.forEach(m => { if (m.on && m.off && m.bagged) { m.x = bag.position.x + m.off[0]; m.y = bag.position.y + m.off[1]; m.z = bag.position.z + m.off[2]; } }); carry.arms.forEach(a => { a.rotation.x = -1.15; }); }
  crates.forEach(c => { if (!c.g.visible) return; c.size = clamp(c.size + (c.gone ? -dt * 4 : dt * 4), 0, 1); if (c.gone && !c.size) { c.g.visible = false; c.gone = 0; return; } c.hop = Math.max(0, c.hop - dt * 3.5); const s = Math.max(.001, ease(c.size)); c.g.scale.set(s, s * (1 - Math.sin(c.hop * Math.PI) * .14), s); });
  lift += (liftAim - lift) * (1 - Math.exp(-dt * 6)); posts.scale.y = (2.45 + lift) / 2.45; canopy.position.y = lift; decor.parrot.position.y = 3.62 + lift + Math.sin(petHop * Math.PI) * .4 + (vendor.cheer ? Math.abs(Math.sin(now * 9)) * .15 : 0); petHop = Math.max(0, petHop - dt * 2); decor.parrot.rotation.y = calm ? 0 : Math.sin(now * .9) * .5 - (state === 'drive' ? -1.5 : 0); decor.cat.scale.y = 1 + (calm ? 0 : Math.sin(now * 2.2) * .02);
  if (!calm) { clouds.forEach((c, i) => { c.position.y += Math.sin(now * .3 + i) * .002; }); foam.scale.setScalar(1 + Math.sin(now * 1.3) * .006); boat.position.set(Math.cos(now * .03) * 72, -.7, Math.sin(now * .03) * 72); boat.rotation.y = -now * .03 - Math.PI / 2; boat.rotation.z = Math.sin(now) * .05; }
  if (Math.abs(tod - todAim) > .001) { tod += (todAim - tod) * (1 - Math.exp(-dt * 1.2)); light(); }
  moveBits(dt); moveFloats(dt); drawPool(); if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
  if (state === 'ask' && !busy) { const was = tips(); tipT += dt; if (was !== tips() || tipT < .1) $('tips').dataset.n = tips(); }
  if (rush > 0 && state !== 'end') { rush = Math.max(0, rush - dt); $('clock').firstElementChild.style.width = rush / 1.2 + '%'; if (!rush && ((state === 'ask' && !busy) || state === 'drive')) { run++; tweens = []; endDay(); } }
  if (aim) { const k = calm ? 1 : 1 - Math.exp(-dt * 4.5); view.yaw = lerp(view.yaw, aim.yaw + nudge.yaw - (state === 'drive' ? trip.turn * .14 : 0) + (state === 'menu' && !calm ? Math.sin(now * .25) * .12 : 0), k); view.pitch = lerp(view.pitch, clamp(aim.pitch + nudge.pitch, .03, 1.25), k); view.d = lerp(view.d, aim.d * nudge.zoom, k); view.look.lerp(aim.look, k); }
  setTown(); pose(view); renderer.render(scene, camera);
  if (!$('bubble').hidden && people[who]) { const p = people[who], b = $('bubble'); head2d.set(p.root.position.x, p.tall, p.root.position.z).project(camera); const x = (head2d.x + 1) / 2 * innerWidth, y = (1 - head2d.y) / 2 * innerHeight, bw = b.offsetWidth, bh = b.offsetHeight, l = clamp(x - 46, free.x + 8, free.x + free.w - bw - 8); b.style.transform = `translate(${Math.round(l)}px,${Math.round(Math.max(free.y + 2, y - bh - 12))}px)`; b.style.setProperty('--tail', clamp(x - l - 9, 14, bw - 34) + 'px'); }
}

/* ---------- install and offline play, only on the game's own web page ---------- */
const home = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true; let offline = false, installBox = null;
if (!host && document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && window === window.top && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { offline = true; words(); fitScreen(); }).catch(() => {});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBox = e; });
$('inst').onclick = () => { if (installBox) { const b = installBox; installBox = null; b.prompt(); } else { $('guide').hidden = false; const g = document.querySelector('#gbody .get'); if (g) g.scrollIntoView(); } };
try { speechSynthesis.addEventListener('voiceschanged', () => words()); } catch (e) {}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); last = 0; });

if (renderer) { dress(); menu(true); requestAnimationFrame(tick); if (document.fonts) document.fonts.load('40px "Lilita One"').then(() => { words(); fitScreen(); if (state === 'menu') reframe(true); }, () => {}); }
else { show('menu'); $('go').disabled = true; $('no3d').hidden = false; $('flat').hidden = !document.querySelector('link[rel=manifest]'); }
