import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
const W = 760, H = 640, T = 40;
const BASE = { x: -114, y: -90, w: 236, d: 224, r: 12 };
export const P = k.fitProjection([...k.boxCorners(BASE, -10, 0), [-60, -53, 163], [-98, -70, 158]], W, H, { pad: 10, azimuth: 50, elevation: 41 });
const at = (p) => k.iso(p, P), S = (p, o = {}) => k.solidSvg(p, { tone: "mid", ...o }), L = (d, o) => k.lineSvg(d, o), D = (pts, o) => k.dotsSvg(pts.map(at), { size: .9, ...o });
const g = (cls, ...a) => `<g class="${cls}">${a.join("")}</g>`;
const box = (x, y, z, w, d, h, o = {}) => S(k.slabOf({ x, y, w, d, r: o.r ?? 1 }, z, h, P, 4, o.bevel ?? 0), o);
const poly = (pts, cls, extra = "") => `<path class="${cls}" ${extra} d="${pts.map((p, i) => (i ? "L" : "M") + at(p).map((v) => v.toFixed(1)).join(" ")).join("")}Z"/>`;
const text = (p, str, size, cls, face = "left", id = "") => `<text ${id ? `id="${id}"` : ""} class="ft ${cls}" transform="${sm(p, face)}" font-size="${size}" text-anchor="middle">${str}</text>`;
// text on an upright face, straight from the camera
const O = at([0, 0, 0]), X = at([1, 0, 0]).map((v, i) => v - O[i]), Y = at([0, 1, 0]).map((v, i) => v - O[i]), Z = at([0, 0, 1]).map((v, i) => v - O[i]);
function sm(p, face) { const o = at(p), a = face === "left" ? X : Y.map((v) => -v); return `matrix(${[...a, -Z[0], -Z[1], ...o].map((v) => +v.toFixed(4)).join(" ")})`; }
const up = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const F = (o, a = [0, 0, 1]) => a[2] ? { ...up, o } : G.frameAlong(o, a);

/* ---- one mango, drawn once and reused ---- */
// a real mango shape: a fat shoulder at the stem, a curved belly and a beak at the tip. 30 x 20 px, lying along x
export const MANGO = `<g class="mg"><path class="m1" d="M-12.6 -7.4C-8.4 -11.6 -1 -10.6 5 -6.2C10.4 -2.4 15.4 1.8 15.2 6.4C15 10.4 10 11 5.4 10.4C-1.6 9.8 -9.4 7.8 -13 2.6C-15 -.6 -15.2 -4.8 -12.6 -7.4Z"/><path class="m2" d="M-13.9 1C-9 5.8 -1.6 6.8 4.6 6.9C9.4 7 13 6.6 15.2 5.6C15.4 10.2 10.2 11 5.4 10.4C-1.6 9.8 -10.6 7.6 -13.9 1Z"/><path class="m3" d="M-12.6 -7.4C-8.8 -11.2 -2.6 -10.7 2.6 -7.8C1 -3.4 -4.6 -1.6 -9 -2.2C-12 -2.6 -14 -3.6 -14.2 -4.4C-14 -5.6 -13.4 -6.6 -12.6 -7.4Z"/><path class="m4" d="M1.6 -4.6Q6.8 -1.6 9.6 2.2"/><path class="m0" d="M-12.6 -7.4C-8.4 -11.6 -1 -10.6 5 -6.2C10.4 -2.4 15.4 1.8 15.2 6.4C15 10.4 10 11 5.4 10.4C-1.6 9.8 -9.4 7.8 -13 2.6C-15 -.6 -15.2 -4.8 -12.6 -7.4Z"/><path class="stem" d="M-11.6 -8L-13 -11"/><path class="leafy" d="M-12.6 -10.6Q-8.6 -14.6 -3.6 -12.4Q-7.4 -9 -12.6 -10.6Z"/></g>`;

/* ---- crates ---- */
export const CR = Array.from({ length: 10 }, (_, i) => [(i % 5 - 2) * 36, i < 5 ? 33 : -33]);
const CW = 32, CD = 61;
export const SLOT = (i, j) => [CR[i][0] + (j < 5 ? -7.4 : 7.4), CR[i][1] - 23 + (j % 5) * 11.5, T + 6.6];
const order10 = [...Array(10).keys()].sort((a, b) => k.depthOf(SLOT(0, a), P) - k.depthOf(SLOT(0, b), P));
const card = (x, y, z, w, h, id, sz) => box(x - w / 2 - .8, y - 1.4, z - .8, w + 1.6, 1.4, h + 1.6, { r: .2, tone: "mid" }) + poly([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + h], [x - w / 2, y, z + h]], "plate") + text([x, y, z + h / 2 - sz * .36], "", sz, "num", "left", id);
function crate(i) {
  const [x, y] = CR[i], x0 = x - CW / 2, y0 = y - CD / 2, h = 7.4, o = { tone: "mid" };
  const wallY = (yy) => box(x0, yy, T, CW, 1.6, h, { r: .2 }), wallX = (xx) => box(xx, y0, T, 1.6, CD, h, { r: .2 });
  const slat = L(k.segment([x0, y0 + CD, T + 3.7], [x0 + CW, y0 + CD, T + 3.7], P), { tone: "lo" }) + L(k.segment([x0 + CW, y0, T + 3.7], [x0 + CW, y0 + CD, T + 3.7], P), { tone: "lo" });
  const nails = D([[x0 + 2.5, y0 + CD, T + 5.6], [x0 + 2.5, y0 + CD, T + 1.9], [x0 + CW - 2.5, y0 + CD, T + 5.6], [x0 + CW - 2.5, y0 + CD, T + 1.9], [x0 + CW, y0 + 3, T + 5.6], [x0 + CW, y0 + 3, T + 1.9], [x0 + CW, y0 + CD - 3, T + 5.6], [x0 + CW, y0 + CD - 3, T + 1.9]], { tone: "hi" });
  const frame = [...Array(10).keys()].map((j) => { const s = SLOT(i, j); return k.ring(s[0], s[1], 4.4, T + 1, P, 20); }).join("");
  const tag = i < 5 ? "" : g("tag t-seat", box(x - .8, y0 - 3.4, T, 1.6, 1.6, 6, { r: .2 }), g("t-steel", card(x, y0 - 1.8, T + 5.5, 25, 15.5, "t" + i, 14)));
  return `<g class="crate" id="c${i}">${tag}<g class="t-wood">${box(x0, y0, T, CW, CD, 1, { r: .4 })}${L(frame, { tone: "lo" })}${wallY(y0)}${wallX(x0)}</g><g class="in" id="m${i}">${order10.map((j) => `<use href="#mango" data-j="${j}" ${xy(SLOT(i, j))}/>`).join("")}</g><g class="t-wood">${wallX(x0 + CW - 1.6)}${wallY(y0 + CD - 1.6)}${slat}${nails}</g></g>`;
}
const xy = (p) => { const [x, y] = at(p); return `x="${x.toFixed(1)}" y="${y.toFixed(1)}"`; };

/* ---- ground ---- */
const out = [];
out.push(g("t-road", `<path class="iso-halo" d="${k.haloOf(BASE, -10, 10, P)}"/>`, S(k.slabOf(BASE, -10, 10, P, 8, 1.6)), L(k.planOutline(k.insetPlan(BASE, 5), 0, P), { tone: "lo" }), L(k.corners(BASE, 11).map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(""), { tone: "mid" }), D(k.corners(BASE, 11).map(([x, y]) => [x, y, 0]))));
const WALK = { x: -106, y: 76, w: 220, d: 50, r: 6 };
out.push(g("t-road2", S(k.slabOf(WALK, 0, 2.4, P, 6, .8)), ...[1, 2, 3, 4, 5].map((i) => L(k.lineOnTop([WALK.x + i * 220 / 6, WALK.y], [WALK.x + i * 220 / 6, WALK.y + WALK.d], 2.4, P), { tone: "lo" }))));
/* ---- the cart ---- */
const BX = -94, BY = -73, BW = 188, BD = 142, FY = BY + BD, FX = BX + BW;
out.push(`<path class="under" d="${k.planOutline({ x: BX + 2, y: BY + 4, w: BW + 10, d: BD + 8, r: 8 }, 0, P)}"/>`);
const wheel = (x, y) => { const f = G.frameOf([x, y, 11], [0, 1, 0], [1, 0, 0], [0, 0, 1]); return g("t-tyre", S(G.disc(-5, 0, 11, f, P))) + g("t-yellow", S(G.disc(-.4, .5, 7.6, f, P)), L(G.spokesOf(f, .5, 2.4, 7.4, 8, P), { tone: "hi" })) + g("t-steel", S(G.disc(.4, 2, 2.4, f, P))); };
const cross = (y) => g("t-steel", box(-70, y - 6, 9, 140, 3, 3));
out.push(cross(-60), wheel(-66, -56), wheel(66, -56), g("t-seat", box(50, -60, 14, 6, 124, 6), box(-56, -60, 14, 6, 124, 6)), cross(62), wheel(-66, 66), wheel(66, 66));
out.push(g("t-paint", S(k.slabOf({ x: BX, y: BY, w: BW, d: BD, r: 3 }, 19, 18, P, 5)), L(k.sideSeam({ x: BX, y: BY, w: BW, d: BD, r: 3 }, 22, P, 5), { tone: "lo" })));
out.push(g("t-seat", S(k.slabOf({ x: BX - 2.5, y: BY - 2.5, w: BW + 5, d: BD + 5, r: 4 }, 36.5, 3.5, P, 5, .8)), ...Array.from({ length: 7 }, (_, i) => { const y = BY + (i + 1) * BD / 8; return L(k.lineOnTop([BX - 2.5, y], [FX + 2.5, y], T, P), { tone: "faint" }); })));
out.push(g("t-steel", ...[[BX + 5, FY], [FX - 5, FY]].map(([x, y]) => box(x - 3, y, 20, 6, .8, 16, { r: .2 })), D([[BX + 5, FY + .8, 24], [BX + 5, FY + .8, 32], [FX - 5, FY + .8, 24], [FX - 5, FY + .8, 32]], { tone: "hi", size: 1.2 })));
// name board on the short side
out.push(g("t-steel", box(FX, -46, 21.5, 1.6, 92, 14, { r: .3 }), D([[FX + 1.6, -43, 28.5], [FX + 1.6, 43, 28.5]], { tone: "hi", size: 1.2 }), text([FX + 1.6, 0, 24.4], "", 11.5, "name", "right", "cname")));
// empty numbered places on the table
out.push(g("places t-seat", ...CR.map(([x, y], i) => L(k.planOutline({ x: x - CW / 2, y: y - CD / 2, w: CW, d: CD, r: 2 }, T, P, 3), { tone: "lo" }) + `<text class="ft spot" transform="${k.topMatrix([x, y + 6], T, P)}" font-size="17" text-anchor="middle">${i + 1}</text>`)));
/* ---- frame, awning, sign, scale: all behind the crates ---- */
const AZ = 116;
const post = (x) => g("t-steel", S(G.disc(0, 3, 4, F([x, -69, T]), P)), S(G.disc(3, AZ - T - 1, 2, F([x, -69, T]), P)));
out.push(post(-88), post(88), g("t-steel", box(-88, -70.5, 62, 176, 3, 3)));
// scale
{
  const c = [106, -66, 72], f = G.frameOf(c, [0, 1, 0], [1, 0, 0], [0, 0, 1]), R = 14;
  out.push(g("t-steel", box(86, -70, 96, 24, 3, 3), L(k.segment([106, -67, 96], [106, -67, 86], P), { tone: "hi" })), g("t-red", S(G.disc(-4, 0, R, f, P))), g("t-steel", S(G.disc(-.2, .4, R - 2.2, f, P))));
  const dir = (n) => { const a = (225 - 270 * n / 100) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
  const tick = (n, l) => { const [a, b] = dir(n); return k.segment([c[0] + a * (R - 2.8), c[1] + .4, c[2] + b * (R - 2.8)], [c[0] + a * (R - 2.8 - l), c[1] + .4, c[2] + b * (R - 2.8 - l)], P); };
  out.push(g("t-steel", L(Array.from({ length: 11 }, (_, i) => tick(i * 10, i % 5 ? 2 : 3.6)).join(""), { tone: "hi" })));
  globalThis.SC = { c: [c[0], c[1] + .4, c[2]], r: R - 5 };
  out.push(`<path id="needle" class="needle"/>`, g("t-red", S(G.disc(.4, 1.6, 1.7, f, P))), g("t-steel", L([-9, 9].map((d) => k.segment([106 + d * .3, -66, 58.6], [106 + d, -66, 48], P)).join(""), { tone: "hi" }), S(G.solidOf([[0, 7], [3, 10.5]], F([106, -66, 45]), P)), L(G.circleOf(F([106, -66, 48]), 0, 8.6, P, 40), { tone: "mid" })));
}
// awning
const A0 = [-76, AZ + 6], A1 = [-36, AZ - 8], N = 10, SW = 200 / N;
out.push(`<g class="awn">`);
for (let i = 0; i < N; i++) {
  const x = -100 + i * SW, c = i % 2 ? "cream" : "pt";
  out.push(poly([[x, A0[0], A0[1]], [x + SW, A0[0], A0[1]], [x + SW, A1[0], A1[1]], [x, A1[0], A1[1]]], "aw " + c));
  const pts = [[x, A1[0], A1[1]], [x + SW, A1[0], A1[1]], ...Array.from({ length: 11 }, (_, j) => { const t = j / 10 * Math.PI; return [x + SW / 2 + Math.cos(t) * SW / 2, A1[0], A1[1] - 5 - Math.sin(t) * 5]; })];
  out.push(poly(pts, "aw val " + c));
}
out.push(poly([[100, A0[0], A0[1]], [100, A1[0], A1[1]], [100, A1[0], A1[1] - 5], [100, A0[0], A0[1] - 5]], "aw val pt"), `</g>`);
// sign on top
const SY = -52, SZ = 122, SH = 26;
out.push(g("t-steel", ...[-44, 44].map((x) => box(x - 1.5, SY - 3, SZ - 11, 3, 3, 12, { r: .3 }))));
out.push(g("t-paint", box(-66, SY - 3, SZ, 132, 4, SH, { r: 1 })), poly([[-63, SY + 1, SZ + 3], [-24, SY + 1, SZ + 3], [-24, SY + 1, SZ + SH - 3], [-63, SY + 1, SZ + SH - 3]], "plate"), poly([[-21, SY + 1, SZ + 3], [63, SY + 1, SZ + 3], [63, SY + 1, SZ + SH - 3], [-21, SY + 1, SZ + SH - 3]], "plate"));
out.push(text([-43.5, SY + 1, SZ + 6.2], "", 19, "num", "left", "bnum"), text([21, SY + 1, SZ + 8.6], "", 13, "", "left", "bword"));
// prizes 1, 2, 4
const pen = (x, i) => L(k.segment([x, SY - 1, SZ + SH], [x, SY - 1, SZ + SH + 15], P), { tone: "hi" }) + poly([[x, SY - 1, SZ + SH + 15], [x + 13, SY - 1, SZ + SH + 11], [x, SY - 1, SZ + SH + 7]], "bit" + i % 3);
out.push(`<g class="prize" id="d1">${[-60, -38, -16, 6, 28, 50].map(pen).join("")}</g>`);
const star = (p) => { const [x, y] = at(p), r = (n, a, b, o = -90) => Array.from({ length: n }, (_, i) => { const q = i % 2 ? b : a, t = (o + i * 360 / n) * Math.PI / 180; return `${(x + q * Math.cos(t)).toFixed(1)},${(y + q * Math.sin(t)).toFixed(1)}`; }).join(" "); const top = at([p[0], p[1], A1[1] - 9]); return `<path class="iso-line" data-tone="hi" d="M${top.join(" ")}L${x} ${y - 14}"/><circle class="parol" cx="${x}" cy="${y}" r="16"/><polygon class="parolstar" points="${r(10, 15, 6.4)}"/><circle class="parolmid" cx="${x}" cy="${y}" r="3.6"/>`; };
out.push(`<g class="prize" id="d2">${star([-96, A1[0], 82])}${star([84, A1[0], 82])}</g>`);
const ball = (p, r, c) => g(c, L(k.segment([-97, -74, AZ + 4], [p[0], p[1], p[2] - r], P), { tone: "hi" }), S(G.sphereOf(p, r, P)));
out.push(`<g class="prize" id="d4">${ball([-106, -76, 142], 9, "t-leaf")}${ball([-88, -76, 147], 9, "t-blue")}${ball([-98, -70, 150], 9, "t-red")}</g>`);
/* ---- crates ---- */
out.push([5, 6, 7, 8, 9, 0, 1, 2, 3, 4].map(crate).join(""));
for (let i = 0; i < 5; i++) out.push(g("tag t-steel", `<g id="h${i}">${card(CR[i][0], FY + 1.6, 20.6, 25, 14.6, "t" + i, 13.5)}</g>`));
/* ---- pavement: basket, shopper, bag ---- */
const heap = (cx, cy, z, R, n) => { const p = []; for (let i = 0; i < n; i++) { const lay = i < n * .62 ? 0 : i < n * .92 ? 1 : 2, cnt = lay === 0 ? Math.ceil(n * .62) : lay === 1 ? Math.ceil(n * .3) : 1, idx = lay === 0 ? i : lay === 1 ? i - Math.ceil(n * .62) : 0, a = idx / cnt * 6.283 + lay * .5, r = lay === 0 ? (idx % 2 ? R * .42 : R * .82) : lay === 1 ? R * .42 : 0; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z + lay * 5.5]); } return p.sort((a, b) => k.depthOf(a, P) - k.depthOf(b, P)); };
function basket(x, y, r, h, id, n, sz) {
  const f = F([x, y, 2.4]), r0 = r * .8, rr = (s) => r0 + (r - r0) * s / h;
  const rows = Array.from({ length: 6 }, (_, i) => (i + 1) * h / 7);
  const weave = rows.map((s) => G.arcOf(f, s, rr(s), P, { slope: (r - r0) / h })).join("") + G.ribsOf(f, 0, h - 2, r0, 30, P, { r1: rr(h - 2) });
  const pts = heap(x, y, 2.4 + h + 1, r - 3, n);
  const body = g("t-weave", S(G.solidOf([[0, r0], [h, r]], f, P), { inner: L(weave, { tone: "faint" }) }), S(G.disc(h - 2.2, h, r + .8, f, P)), `<path class="hollow" d="${G.circleOf(f, h, r - 1.8, P, 48)}"/>`);
  const cx = x + 0, cy = y + r + 1.4;
  return `<g id="${id}">${body}<g class="in heap">${pts.map((p, i) => `<use href="#mango" ${xy(p)}/>`).join("")}</g><g class="t-steel tagc">${card(cx, cy, 4.5, sz * 1.95, sz * 1.15, id + "n", sz)}</g></g>`;
}
const BK = [-62, 98], BG = [34, 99], DL = [80, 100];
out.push(basket(...BK, 21, 20, "bk", 14, 13));
function doll([x, y]) {
  const z = 2.4, f = F([x, y, z]), hd = at([x, y, z + 31]), R = 9.4 * G.scaleOf(P), [hx, hy] = hd, q = (a, b) => `${(hx + a * R).toFixed(1)} ${(hy + b * R).toFixed(1)}`;
  const hair = `M${q(-1, .12)}A${R} ${R} 0 0 1 ${q(1, .12)}Q${q(.72, -.42)} ${q(.1, -.38)}Q${q(-.7, -.32)} ${q(-1, .12)}Z`;
  const eye = [-.34, .34].map((d) => `<circle class="eye" cx="${hx + d * R}" cy="${hy + .14 * R}" r="2"/>`).join("");
  const hats = {
    0: `<circle class="hair" cx="${hx}" cy="${hy - R * 1.12}" r="${R * .34}"/><path class="hair" d="${hair}"/>`,
    1: `<path class="hair" d="${hair}"/><g class="specs">${[-.34, .34].map((d) => `<circle cx="${hx + d * R}" cy="${hy + .14 * R}" r="${R * .25}"/>`).join("")}<path d="M${q(-.09, .12)}L${q(.09, .12)}"/></g>`,
    2: `<path class="hair" d="${hair}"/><path class="cap" d="M${q(-1, -.22)}Q${q(-.95, -1.2)} ${q(0, -1.2)}Q${q(.95, -1.2)} ${q(1, -.22)}Q${q(0, -.62)} ${q(-1, -.22)}Z"/><path class="cap peak" d="M${q(-.7, -.42)}Q${q(0, -.78)} ${q(.7, -.42)}Q${q(.5, -.02)} ${q(0, -.02)}Q${q(-.5, -.02)} ${q(-.7, -.42)}Z"/>`,
    3: `<path class="hair" d="${hair}"/><path class="straw" d="M${q(-1.6, -.28)}Q${q(-.6, -.62)} ${q(0, -1.62)}Q${q(.6, -.62)} ${q(1.6, -.28)}Q${q(0, .06)} ${q(-1.6, -.28)}Z"/>`,
    4: `<path class="hair" d="${hair}"/><path class="chef" d="M${q(-.72, -.45)}L${q(-.72, -.95)}Q${q(-1.3, -1.35)} ${q(-.6, -1.62)}Q${q(0, -2.05)} ${q(.6, -1.62)}Q${q(1.3, -1.35)} ${q(.72, -.95)}L${q(.72, -.45)}Q${q(0, -.72)} ${q(-.72, -.45)}Z"/><path class="chefl" d="M${q(-.72, -.92)}Q${q(0, -1.18)} ${q(.72, -.92)}"/>`,
  };
  const cloth = S(G.solidOf([[0, 9.6], [2, 10.4, 1], [6, 10.4, 1], [14, 9, 1], [21, 6.4, 1], [25, 4]], f, P, { smooth: true }));
  return `<g id="shopper" data-who="0"><g class="in"><g class="shirt">${cloth}</g><g class="t-skin">${S(G.sphereOf([x, y, z + 31], 9.4, P))}</g>${eye}<path class="smile" d="M${q(-.28, .42)}Q${q(0, .74)} ${q(.28, .42)}"/>${Object.entries(hats).map(([i, s]) => `<g class="who w${i}">${s}</g>`).join("")}</g></g>`;
}
out.push(basket(...BG, 15, 15, "bag", 9, 10.5), doll(DL));
const pot = (x, y) => { const f = F([x, y, 2.4]); return g("t-red", S(G.solidOf([[0, 4.6], [7, 6], [7, 6.8], [9, 6.8]], f, P))) + g("t-leaf", S(G.sphereOf([x, y, 16], 7, P))) + [[-3, 3, 20], [4, 0, 21], [2, 6, 15], [-5, 5, 14], [6, 2, 14.5]].map(([a, b, c], i) => { const [u, v] = at([x + a, y + b, c]); return `<g class="fl f${i % 2}">${[0, 1, 2, 3, 4].map((n) => `<circle cx="${(u + 3.4 * Math.cos(n * 1.257)).toFixed(1)}" cy="${(v + 3.4 * Math.sin(n * 1.257)).toFixed(1)}" r="2.6"/>`).join("")}<circle class="mid" cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="2.2"/></g>`; }).join(""); };
out.push(`<g class="prize" id="d3">${pot(-97, 117)}${pot(-14, 100)}</g>`, `<g id="fly"></g>`);
const r2 = (v) => v.map((n) => +n.toFixed(4));
export const GEO = { o: r2(O), x: r2(X), y: r2(Y), z: r2(Z), slots: CR.map((_, i) => Array.from({ length: 10 }, (_, j) => r2(SLOT(i, j)))), bk: [...BK, 28], bag: [...BG, 23], sc: SC };
export const SVG = `<svg class="iso-svg" id="fig" viewBox="60 0 640 ${H}" role="img" aria-labelledby="live"><defs><g id="mango">${MANGO}</g></defs>${out.join("")}</svg>`;
