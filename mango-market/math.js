/* Mango Market: the sums. Pure functions, so the picture can never disagree with the answer.
   x = a crates of b, d = a mangoes shared into b crates, m = a mangoes on the cart, b of them sold */
const SIGN = { x: '×', d: '÷', m: '−' };
const result = (op, a, b) => op === 'x' ? a * b : op === 'd' ? a / b : a - b;
/* The steps of a sum. moves are [from, to]: 'k' is the cart or basket, 'g' the shopper's bag, a number is a crate or a row of ten.
   n is what has been counted so far (x) or what is left (d, m) */
function stepsOf(op, a, b) {
  const out = [];
  if (op === 'x') for (let i = 0; i < a; i++) out.push({ jump: b, moves: Array(b).fill(['k', i]), n: (i + 1) * b });
  if (op === 'd') for (let i = 1; i <= a / b; i++) out.push({ jump: b, moves: Array.from({ length: b }, (_, c) => ['k', c]), n: a - i * b });
  if (op === 'm') { // whole tens first, then back to a ten, then the rest: 52 − 17 is 52, 42, 40, 35
    let n = a, full = Math.floor(a / 10) - 1; const loose = a % 10, last = Math.floor(a / 10);
    const take = (k, c) => { if (k) out.push({ jump: k, moves: Array(k).fill([c, 'g']), n: n -= k }); };
    for (let t = Math.floor(b / 10); t > 0; t--) take(10, full--);
    const first = Math.min(b % 10, loose); take(first, last); take(b % 10 - first, full);
  }
  return out;
}
const cratesFor = (op, a, b) => op === 'x' ? a : op === 'd' ? b : 0;
const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)), pick = l => l[randInt(0, l.length - 1)];
function make(op, lvl) {
  if (op === 'm') { if (lvl === 1) return [randInt(11, 40), randInt(3, 9)]; const b = lvl === 2 ? randInt(11, 29) : randInt(16, 68); return [randInt(b + 4, lvl === 2 ? 60 : 100), b]; }
  let p, q;
  if (lvl === 1) { p = pick([2, 5, 10]); q = randInt(2, 5); } else if (lvl === 2) { p = pick([3, 4, 6]); q = randInt(3, 6); } else { p = pick([6, 7, 8, 9]); q = randInt(4, 10); }
  if (Math.random() < .5) [p, q] = [q, p];
  return op === 'x' ? [p, q] : [p * q, p];
}
const DAYS = { x: 'xxxxxx', d: 'dddddd', m: 'mmmmmm', mix: 'xdmxdm' }, MIXED = 'xdm';
/* Never a sum that was asked in the last few orders, nor the same answer twice running. The try limit means it always ends */
function nextOrder(op, lvl, past) {
  let s; const recent = past.slice(-8), last = past[past.length - 1];
  for (let t = 0; t < 60; t++) { s = make(op, lvl); if (!recent.some(o => o.op === op && o.a === s[0] && o.b === s[1]) && !(last && result(last.op, last.a, last.b) === result(op, ...s))) break; }
  return { op, a: s[0], b: s[1] };
}
function makeDay(day, lvl) { const out = []; for (const op of DAYS[day]) out.push(nextOrder(op, lvl, out)); return out; }
/* Wrong choices are the slips children really make: one group too many or too few, or a lost ten */
function choicesFor({ op, a, b }) {
  const r = result(op, a, b), near = (op === 'x' ? [r + b, r - b, r + a, r - a, r + 1] : op === 'd' ? [r + 1, r - 1, r + 2] : [r + 10, r - 10, r + 1, r - 1, r + 2]).filter((n, i, l) => n > 0 && n !== r && n <= 100 && l.indexOf(n) === i);
  return [r, ...near.sort(() => Math.random() - .5).slice(0, 2)].sort((x, y) => x - y);
}
