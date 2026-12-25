/* Mango Market: the island town. The cart always stays at the centre of the scene and the town moves around it,
   so a delivery looks the same wherever it happens. "trip" is where the cart is in the town. */
const town = new T.Group(); scene.add(town);
const PIVOT = V(-.8, 0, 0), ISLE = 52, trip = { x: 0, z: 0, h: 0, v: 0, turn: 0 };
/* One entry for each person in world.js, plus home. x, z is where the cart parks: the building is behind it, to the north */
const PLACES = [
  { x: -31, z: -14, dot: '#8d5bc4' }, { x: 0, z: -31, dot: '#2f6fd0' }, { x: 31, z: -16, dot: '#ef4b3a' },
  { x: 36, z: 17, dot: '#f08a3c' }, { x: 2, z: 3, dot: '#b9743c' }, { x: -33, z: 19, dot: '#f2659e' }, { x: 6, z: 35, dot: '#ffc42e' }
], HOME = PLACES[6];
const blocks = [], wall = (x, z, w, d) => blocks.push({ x, z, w: w / 2, d: d / 2 }), stump = (x, z, r) => blocks.push({ x, z, r });
{
  const g = new T.Group(); add(g, new T.CylinderGeometry(ISLE + 3, ISLE - 1, 1.6, 96), '#f3d48b', 0, -.82, 0); add(g, new T.CylinderGeometry(ISLE - 3.5, ISLE - 3.5, .2, 96), '#8ccb55', 0, -.09, 0); bake(g); g.children[0].castShadow = false; town.add(g);
}
const foam = new T.Mesh(new T.RingGeometry(ISLE, ISLE + 5.4, 96), new T.MeshBasicMaterial({ color: '#d9f6f5', transparent: true, opacity: .6 })); foam.rotation.x = -Math.PI / 2; foam.position.y = -.93; town.add(foam);

/* ---------- roads ---------- */
const ROADS = [
  [[6, 35], [-10, 33], [-24, 27], [-33, 19], [-40, 16.5], [-42.5, 9], [-41, 0], [-37, -8], [-31, -14], [-24, -16], [-18, -22], [-10, -28], [0, -31], [11, -29], [19, -23], [23, -18], [31, -16], [36, -10], [35, -2], [29.5, 5], [29.5, 12.5], [36, 17], [27, 27], [17, 34], [6, 35]],
  [[6, 35], [3, 24], [1, 13], [2, 3], [15, 2], [25, -5], [31, -16]], [[2, 3], [-11, 5], [-18.5, 11], [-21, 18], [-26, 22], [-33, 19]], [[2, 3], [-13, -3], [-22, -9], [-31, -14]], [[2, 3], [16, 9], [28, 14], [36, 17]]
].map(l => new T.CatmullRomCurve3(l.map(([x, z]) => V(x, 0, z)), l === 0));
{
  const lay = (w, y, color) => { const P = []; for (const c of ROADS) { const n = Math.round(c.getLength() / 1.1), a = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); a.push([p.x - t.z * w, p.z + t.x * w, p.x + t.z * w, p.z - t.x * w]); } for (let i = 0; i < n; i++) { const [a1, a2, b1, b2] = a[i], [c1, c2, d1, d2] = a[i + 1]; P.push(a1, y, a2, c1, y, c2, b1, y, b2, b1, y, b2, c1, y, c2, d1, y, d2); } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(P.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); const m = new T.Mesh(q, new T.MeshStandardMaterial({ color, roughness: .9, side: T.DoubleSide })); m.receiveShadow = true; town.add(m); };
  lay(2.75, .03, '#e2bd74'); lay(2.35, .045, '#f3d99a');
  const pads = new T.Group(); for (const p of PLACES) { add(pads, new T.CylinderGeometry(7.3, 7.3, .04, 48), '#e2bd74', p.x, .035, p.z + .6); add(pads, new T.CylinderGeometry(6.9, 6.9, .04, 48), '#f3d99a', p.x, .05, p.z + .6); } bake(pads); pads.children[0].castShadow = false; town.add(pads);
}

/* ---------- buildings ---------- */
function place(i, f) { const p = PLACES[i], g = new T.Group(); fine = 0; g.position.set(p.x, .02, p.z); f(g, (x, z, w, d) => wall(p.x + x, p.z + z, w, d)); bake(g); town.add(g); return g; }
function gable(g, w, h, d, c, x, y, z) { const s = new T.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath(); const q = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); q.rotateY(Math.PI / 2); q.translate(-w / 2, 0, 0); return add(g, q, c, x, y, z); }
const pane = (g, x, y, z, w = 1, h = 1.1) => { box(g, w + .24, h + .24, .12, '#ffffff', x, y, z, .04); box(g, w, h, .14, '#8fd0e6', x, y, z + .02, .03); box(g, .07, h, .17, '#ffffff', x, y, z + .02, .02); box(g, w, .07, .17, '#ffffff', x, y, z + .02, .02); };
const doorway = (g, x, z, c, h = 2.5) => { box(g, 1.55, h + .15, .14, '#ffffff', x, h / 2 + .05, z, .05); box(g, 1.3, h, .18, c, x, h / 2, z + .02, .05); ball(g, .07, '#ffd34d', x + .45, h * .48, z + .13); };
place(0, (g, w) => { // Lola's bamboo house
  for (const x of [-3, 3]) for (const z of [-4.9, -9]) rod(g, [x, 0, z], [x, 1.4, z], .16, '#96622f'); box(g, 7, .2, 5, '#b77b3f', 0, 1.35, -7, .05); box(g, 6.2, 2.9, 4.2, '#e3c07a', 0, 2.9, -7, .06);
  for (let i = 0; i < 13; i++) rod(g, [-3 + i * .5, 1.5, -4.88], [-3 + i * .5, 4.3, -4.88], .05, i % 2 ? '#d2a95d' : '#c79a4c'); pane(g, 1.7, 3, -4.8, 1.3, 1.2); box(g, 1.3, 2.3, .16, '#7a4a22', -1.4, 2.65, -4.8, .05);
  for (let i = 0; i < 4; i++) { const c = add(g, new T.ConeGeometry(5.7 - i * 1.15, 1.7, 4, 1), i % 2 ? '#c99a48' : '#b98838', 0, 4.9 + i * .85, -7); c.rotation.y = Math.PI / 4; c.scale.z = .82; }
  for (let i = 0; i < 4; i++) box(g, 1.3, .14, .4, '#96622f', -1.4, .25 + i * .32, -3.4 - i * .4, .03); for (const [x, c] of [[4.2, '#f2659e'], [5, '#ffffff'], [5.8, '#1fa3a8']]) box(g, .62, .9, .05, c, x, 2.05, -5.5, .03); rod(g, [3.4, 2.55, -5.5], [6.6, 2.55, -5.5], .02, '#ffffff'); rod(g, [6.6, 0, -5.5], [6.6, 2.7, -5.5], .07, '#96622f'); w(0, -7, 7.4, 5.6);
});
place(1, (g, w) => { // the school
  box(g, 13, 3.9, 5, '#fff0cf', 0, 1.95, -7.4, .08); box(g, 13.1, .5, 5.1, '#2f6fd0', 0, .25, -7.4, .05); gable(g, 14, 2.3, 6.6, '#2f6fd0', 0, 3.9, -7.4); for (const x of [-5, -2.9, 2.9, 5]) pane(g, x, 2.2, -4.85, 1.3, 1.4); doorway(g, 0, -4.85, '#ef4b3a', 2.7);
  box(g, 2, 2, 2, '#fff0cf', 0, 6.3, -7.4, .08); const c = add(g, new T.ConeGeometry(1.8, 1.5, 4), '#ef4b3a', 0, 8, -7.4); c.rotation.y = Math.PI / 4; ball(g, .42, '#ffc42e', 0, 6.3, -6.3, 1, 1.1, .7); rod(g, [7.6, 0, -4], [7.6, 6.4, -4], .07, '#ffffff'); box(g, 1.7, 1, .05, '#ffc42e', 8.5, 5.8, -4, .04); w(0, -7.4, 14, 6);
});
{ const t = label(4.2, .9, 768, 164); const g = t.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 768, 164); g.font = '128px "Lilita One","Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['1', '#ef4b3a'], ['2', '#1fa3a8'], ['3', '#e09a00'], ['4', '#8a4fd0'], ['5', '#3f9b3a']].forEach(([n, c], i) => { g.fillStyle = c; g.fillText(n, 110 + i * 137, 88); }); t.tx.needsUpdate = true; t.m.position.set(PLACES[1].x, 3.55, PLACES[1].z - 4.78); town.add(t.m); }
place(2, (g, w) => { // the jeepney stop
  for (const x of [-5, 5]) for (const z of [-4.6, -9]) rod(g, [x, 0, z], [x, 4.6, z], .15, '#46536b'); box(g, 11.4, .25, 6, '#ef4b3a', 0, 4.75, -6.8, .06); for (let i = 0; i < 6; i++) box(g, .9, .28, 6.1, '#fff6e3', -4.75 + i * 1.9, 4.77, -6.8, .06); box(g, 11, .3, .2, '#46536b', 0, 4.5, -4, .05);
  box(g, 6.6, 1.5, 2.6, '#2f6fd0', -.3, 1.55, -6.8, .15); box(g, 4.9, 1.5, 2.5, '#ffd34d', -1.1, 2.85, -6.8, .15); for (let i = 0; i < 4; i++) box(g, .9, .8, 2.56, '#8fd0e6', -2.9 + i * 1.18, 2.95, -6.8, .08); box(g, 5.2, .18, 2.9, '#ef4b3a', -1.1, 3.65, -6.8, .08); box(g, 1.9, .9, 2.3, '#d9dee6', 2.9, 1.5, -6.8, .18); box(g, .12, .8, 2.2, '#8fd0e6', 1.42, 2.8, -6.8, .04);
  box(g, 6.7, .22, 2.68, '#ef4b3a', -.3, 1.35, -6.8, .05); box(g, 6.7, .12, 2.7, '#ffd34d', -.3, 1.7, -6.8, .04); for (const x of [-2.4, 2.2]) for (const s of [1, -1]) { const t = add(g, new T.CylinderGeometry(.62, .62, .4, 24), '#2c2f38', x, .64, -6.8 + s * 1.2); t.rotation.x = Math.PI / 2; const k = add(g, new T.CylinderGeometry(.3, .3, .43, 16), '#d9dee6', x, .64, -6.8 + s * 1.2); k.rotation.x = Math.PI / 2; } for (const s of [1, -1]) ball(g, .2, '#fff6c9', 3.85, 1.6, -6.8 + s * .75, .5, 1, 1); rod(g, [2.4, 2.05, -6.8], [2.4, 2.4, -6.8], .05, '#d9dee6'); ball(g, .13, '#d9dee6', 2.4, 2.45, -6.8); w(0, -6.8, 10.8, 5);
});
place(3, (g, w) => { // the fisherman's hut and boat
  box(g, 5.6, 3, 4, '#59b7c4', -.6, 1.7, -7, .06); for (let i = 0; i < 8; i++) box(g, .06, 3, 4.06, '#3f9dab', -3.05 + i * .7, 1.7, -7, .02); gable(g, 6.6, 1.9, 5.4, '#c99a48', -.6, 3.15, -7); doorway(g, -1.7, -4.95, '#ffffff', 2.3); pane(g, .9, 1.9, -4.95, 1.1, 1);
  rod(g, [3.4, 0, -5], [3.4, 2.6, -5], .07, '#96622f'); rod(g, [6.6, 0, -5], [6.6, 2.6, -5], .07, '#96622f'); rod(g, [3.4, 2.4, -5], [6.6, 2.4, -5], .03, '#ffffff'); for (let i = 0; i < 5; i++) { ball(g, .2, i % 2 ? '#8fb4c9' : '#f0a050', 3.9 + i * .55, 2.02, -5, .55, 1.4, .4); const t = add(g, new T.ConeGeometry(.16, .24, 4), i % 2 ? '#8fb4c9' : '#f0a050', 3.9 + i * .55, 1.68, -5); t.scale.z = .3; }
  ball(g, 1, '#ef4b3a', 9.6, .55, -2.5, .62, .55, 3.1); ball(g, .93, '#fff6e3', 9.6, .74, -2.5, .56, .5, 3); ball(g, .8, '#a8713d', 9.6, .86, -2.5, .5, .45, 2.8); for (const s of [1, -1]) { rod(g, [9.6 + s * 1.9, .3, -4.6], [9.6 + s * 1.9, .3, -.4], .1, '#ffd34d'); for (const z of [-3.6, -1.4]) rod(g, [9.6, .95, z], [9.6 + s * 1.9, .35, z], .05, '#d9a657'); } rod(g, [9.6, .8, -2.7], [9.6, 4, -2.7], .06, '#96622f'); w(-.6, -7, 6.4, 5); w(9.6, -2.5, 4.4, 6.4);
});
place(4, (g, w) => { // the bakery
  box(g, 7.6, 4, 4.6, '#f7b8a2', 0, 2, -7.2, .1); box(g, 8.1, .45, 5.1, '#8f4d20', 0, 4.15, -7.2, .08); box(g, 7.7, .6, 4.7, '#c98a6a', 0, .3, -7.2, .05); box(g, .9, 2, .9, '#c0533c', 2.4, 5.1, -8.2, .05); doorway(g, -2.3, -4.8, '#8f4d20', 2.5); box(g, 3.9, 1.7, .14, '#ffffff', 1.4, 2, -4.85, .06); box(g, 3.6, 1.4, .18, '#ffe9b8', 1.4, 2, -4.83, .05);
  for (let i = 0; i < 5; i++) ball(g, .25, i % 2 ? '#d9924a' : '#b9743c', .05 + i * .68, 1.62, -4.7, 1.15, .75, .6); for (let i = 0; i < 9; i++) { const a = box(g, .9, .1, 1.5, i % 2 ? '#fff6e3' : '#1fa3a8', -3.6 + i * .9, 3.2, -4.25, .03); a.rotation.x = .5; } const b = ball(g, 1, '#d9924a', 0, 5.25, -5.6, 2, .55, .55); b.rotation.z = .12; for (let i = 0; i < 4; i++) rod(g, [-1.1 + i * .7, 5.55 + i * .09, -5.25], [-.85 + i * .7, 5.35 + i * .09, -5.05], .06, '#ffe0a8'); w(0, -7.2, 8.2, 5.2);
});
place(5, (g, w) => { // the student's house and playground
  box(g, 6.4, 3.4, 4.4, '#ffd97a', -1, 1.7, -7.2, .08); gable(g, 7.4, 2.4, 5.8, '#ef4b3a', -1, 3.35, -7.2); doorway(g, -2.5, -4.95, '#1fa3a8', 2.4); pane(g, .4, 1.9, -4.95, 1.4, 1.2); for (let i = 0; i < 5; i++) ball(g, .3, i % 2 ? '#f2659e' : '#3f9b3a', -.5 + i * .45, .28, -4.7);
  for (const x of [4.2, 7]) { rod(g, [x, 0, -6.4], [x, 2.9, -5.6], .08, '#2f6fd0'); rod(g, [x, 0, -4.8], [x, 2.9, -5.6], .08, '#2f6fd0'); } rod(g, [4.2, 2.9, -5.6], [7, 2.9, -5.6], .08, '#ef4b3a'); for (const x of [5, 6.2]) { for (const s of [-.25, .25]) rod(g, [x + s, 2.9, -5.6], [x + s, 1, -5.6], .02, '#ffffff'); box(g, .7, .08, .34, '#ffd34d', x, .98, -5.6, .03); } const c = box(g, 1, .1, 3.6, '#ffd34d', 9, 1.15, -4.6, .04); c.rotation.x = .62; for (const x of [8.55, 9.45]) rod(g, [x, 0, -6.1], [x, 2.7, -6.1], .07, '#8a4fd0'); w(-1, -7.2, 7, 5.4); w(5.6, -5.6, 3.4, 1.8); w(9, -5, 1.6, 3.4);
});
place(6, g => { // home: the arch over the orchard gate
  for (const x of [-3.4, 3.4]) rod(g, [x, 0, -6.2], [x, 4.4, -6.2], .16, '#96622f'); box(g, 7.8, .95, .22, '#d99a58', 0, 4.4, -6.2, .1); for (const x of [-2.4, 0, 2.4]) { const m = add(g, mangoShape.leafy, '#ffffff', x, 4.4, -6); m.scale.setScalar(1.5); m.rotation.z = .5; }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { rod(g, [s * (3.4 + i * 1.8), .75, -6.2], [s * (5.2 + i * 1.8), .75, -6.2], .06, '#fff6e3'); rod(g, [s * (5.2 + i * 1.8), 0, -6.2], [s * (5.2 + i * 1.8), 1.1, -6.2], .09, '#fff6e3'); }
});
{ // pond with ducks, lighthouse, hills, and flower beds
  const g = new T.Group(); fine = 0; add(g, new T.CylinderGeometry(5.2, 5.2, .08, 40), '#e9dcae', 19, .03, -9.5).scale.z = .8; add(g, new T.CylinderGeometry(4.6, 4.6, .1, 40), '#4cc3da', 19, .05, -9.5).scale.z = .8; stump(19, -9.5, 4.7);
  for (const [x, z, a] of [[17.6, -9, .5], [20.3, -10.6, 2.2], [19.4, -8, 4]]) { const d = new T.Group(); d.position.set(x, .2, z); d.rotation.y = a; ball(d, .32, '#ffd34d', 0, .1, 0, .85, .7, 1.2); ball(d, .2, '#ffd34d', 0, .5, .28); ball(d, .07, '#f08a3c', 0, .46, .5, 1.3, .5, 1.2); for (const s of [1, -1]) ball(d, .03, '#21140d', s * .1, .56, .45); g.add(d); }
  for (let i = 0; i < 5; i++) add(g, new T.CylinderGeometry(1.75 - i * .2, 1.95 - i * .2, 2, 28), i % 2 ? '#ffffff' : '#ef4b3a', 47, 1 + i * 2, -14); add(g, new T.CylinderGeometry(1, 1, 1.2, 20), '#ffe9a8', 47, 10.6, -14); add(g, new T.ConeGeometry(1.4, 1.3, 20), '#ef4b3a', 47, 11.8, -14); stump(47, -14, 2.2);
  for (const [x, z, r] of [[-14, -46, 7], [-24, -43, 5.5], [15, -46.5, 6], [-47, -26, 5], [-49, 2, 4]]) { ball(g, r, '#6fb846', x, -.6, z, 1.3, .75, 1); stump(x, z, r * 1.1); }
  for (const [x, z] of [[-9, 9], [9, 12.5], [-8.5, 19], [11, 22], [-18, 1.5], [-26, 3], [27, 5], [8, -13], [-7, -18], [-18, 32], [27, 33]]) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .25 * Math.sqrt(i) * 1.3; rod(g, [x + Math.cos(a) * r, 0, z + Math.sin(a) * r], [x + Math.cos(a) * r, .34, z + Math.sin(a) * r], .03, '#3f9b3a'); ball(g, .13, ['#ffffff', '#f2659e', '#ffd34d', '#8a4fd0'][(i + x * x) % 4 | 0], x + Math.cos(a) * r, .42, z + Math.sin(a) * r, 1, .7, 1); } }
  bake(g); town.add(g);
}
/* ---------- trees, each kind drawn in one go ---------- */
const treeShape = (() => { const g = new T.Group(); fine = 0; rod(g, [0, 0, 0], [.1, 1.9, 0], .24, '#8a5a30'); rod(g, [.1, 1.6, 0], [.8, 2.6, .2], .13, '#8a5a30'); rod(g, [.1, 1.6, 0], [-.7, 2.7, -.1], .13, '#8a5a30'); for (const [x, y, z, r, c] of [[0, 3.6, 0, 1.45, '#3f9b3a'], [1.1, 3, .3, 1.05, '#4aa83f'], [-1.1, 3.05, -.2, 1.1, '#378f34'], [.1, 3, 1, .95, '#4fb044'], [0, 3, -1, 1, '#378f34']]) ball(g, r, c, x, y, z); for (let i = 0; i < 13; i++) { const a = i * 2.4, m = ball(g, .17, i % 3 ? '#ffb62a' : '#f0703a', Math.cos(a) * 1.65, 2.55 + (i % 4) * .32, Math.sin(a) * 1.5, .85, 1.2, .85); m.castShadow = false; } return join(g); })();
const palmShape = (h, lean) => { const g = new T.Group(), n = 9; let px = 0; for (let i = 0; i < n; i++) { px = lean * (i / n) ** 2; add(g, new T.CylinderGeometry(.17 - i * .006, .13 - i * .006, h / n + .03, 10), i % 2 ? '#a8713d' : '#96622f', px, (i + .5) * h / n, 0).rotation.z = -lean * i / n * .28; }
  for (let i = 0; i < 9; i++) { const f = new T.Group(); f.position.set(px, h, 0); f.rotation.y = i * Math.PI * 2 / 9 + .2; g.add(f); const Ln = 1.7, q = new T.SphereGeometry(1, 12, 6); q.scale(Ln / 2, .035, .24); q.translate(Ln / 2, 0, 0); const p = q.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / Ln; p.setY(k, p.getY(k) + .75 * u - 1.55 * u * u - Math.abs(p.getZ(k)) * .5); } q.computeVertexNormals(); add(f, q, i % 2 ? '#3f9b3a' : '#57b445'); }
  for (let i = 0; i < 3; i++) ball(g, .14, '#7a4a22', px + Math.cos(i * 2.1) * .17, h - .12, Math.sin(i * 2.1) * .17); return join(g); };
function plant(shape, list) { const m = new T.InstancedMesh(shape, paintMat, list.length); list.forEach(([x, z, s, a], i) => { dummy.position.set(x, 0, z); dummy.rotation.set(0, a, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); stump(x, z, .5 * s); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; town.add(m); return m; }
const onRoad = (x, z, gap) => ROADS.some(c => { for (let i = 0; i <= 60; i++) { const p = c.getPointAt(i / 60); if (Math.hypot(p.x - x, p.z - z) < gap) return true; } return false; }) || PLACES.some(p => Math.hypot(p.x - x, p.z - z) < 10.5 || (Math.abs(p.x - x) < 10.5 && z < p.z && z > p.z - 12)) || Math.hypot(x - 19, z + 9.5) < 7;
{
  const trees = [], palms = [], small = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) trees.push([HOME.x + [-13, -8, 5.5, 10.5][i], HOME.z - 9.2 - k * 4.6, 1, rnd() * 6]); // the orchard
  for (let i = 0; i < 900 && trees.length < 38; i++) { const a = rnd() * 6.283, r = 6 + rnd() * 37, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!onRoad(x, z, 5.6) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 5)) trees.push([x, z, .85 + rnd() * .4, rnd() * 6]); }
  for (let i = 0; i < 600 && palms.length + small.length < 40; i++) { const a = rnd() * 6.283, r = 45.5 + rnd() * 5, x = Math.cos(a) * r, z = Math.sin(a) * r, l = i % 2 ? palms : small; if (!onRoad(x, z, 5) && Math.hypot(x - 47, z + 14) > 5 && ![...palms, ...small].some(t => Math.hypot(t[0] - x, t[1] - z) < 4)) l.push([x, z, 1.25 + rnd() * .4, rnd() * 6]); }
  // the two palms beside the cart in the original picture
  palms.push([HOME.x - 5.5, HOME.z - 2.6, 1, 0]); small.push([HOME.x + 5.2, HOME.z - 2.8, 1, 0]);
  plant(treeShape, trees); plant(palmShape(4.2, -.6), palms); plant(palmShape(3.5, .55), small);
}
const cloudMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: .25, fog: false }), clouds = [];
for (let i = 0; i < 16; i++) { const g = new T.Group(), a = i / 16 * 6.283 + rnd() * .2, r = 62 + rnd() * 30, s = 4 + rnd() * 3.5; g.position.set(Math.cos(a) * r, 13 + rnd() * 15, Math.sin(a) * r); g.scale.setScalar(s); g.rotation.y = Math.PI / 2 - a; for (const [x, y, q] of [[0, 0, .6], [.7, -.1, .45], [-.7, -.12, .42], [.3, .3, .42]]) add(g, new T.SphereGeometry(q, 16, 12), cloudMat, x, y, 0).castShadow = false; town.add(g); clouds.push(g); }
const boat = new T.Group(); ball(boat, 1.6, '#ef4b3a', 0, 0, 0, 1.7, .5, .7); rod(boat, [0, .4, 0], [0, 5, 0], .1, '#96622f'); { const s = new T.Shape(); s.moveTo(.2, .9); s.lineTo(3, 1); s.lineTo(.2, 5); s.closePath(); add(boat, new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), '#fff6e3'); } bake(boat); town.add(boat);

/* ---------- coins to pick up, the arrival ring and the arrow ---------- */
const COINS = 48, coinAt = [], coinMesh = new T.InstancedMesh(new T.CylinderGeometry(.42, .42, .12, 20), new T.MeshStandardMaterial({ color: '#ffc52e', roughness: .3, emissive: '#b87400', emissiveIntensity: .35 }), COINS); coinMesh.frustumCulled = false; coinMesh.castShadow = true; town.add(coinMesh);
function layCoins() { coinAt.length = 0; for (let i = 0; i < 400 && coinAt.length < COINS; i++) { const p = pick(ROADS).getPointAt(Math.random()), x = p.x + Math.random() * 3 - 1.5, z = p.z + Math.random() * 3 - 1.5; if (PLACES.some(q => Math.hypot(q.x - x, q.z - z) < 7) || coinAt.some(c => Math.hypot(c.x - x, c.z - z) < 3.4)) continue; coinAt.push({ x, z, on: true, up: 0 }); } }
const ring = new T.Mesh(new T.TorusGeometry(3.1, .13, 8, 48), new T.MeshBasicMaterial({ color: '#ff5a36' })); ring.rotation.x = Math.PI / 2; ring.position.y = .2; town.add(ring);
const beam = new T.Mesh(new T.CylinderGeometry(2.9, 2.9, 26, 32, 1, true), new T.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false, fog: false })); beam.position.y = 13; town.add(beam);
const arrow = new T.Group(), arrowTilt = new T.Group(); { fine = 0; const s = new T.Shape(); s.moveTo(0, 1.05); s.lineTo(.8, 0); s.lineTo(.32, 0); s.lineTo(.32, -.9); s.lineTo(-.32, -.9); s.lineTo(-.32, 0); s.lineTo(-.8, 0); s.closePath(); const q = new T.ExtrudeGeometry(s, { depth: .2, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); q.rotateX(-Math.PI / 2); add(arrow, q, new T.MeshStandardMaterial({ color: '#ff5a36', roughness: .5, emissive: '#c02a0c', emissiveIntensity: .35 })); } arrow.visible = false; arrowTilt.add(arrow); arrowTilt.rotation.z = .85; arrowTilt.position.set(1.2, 5.2, 0); scene.add(arrowTilt);

/* ---------- moving ---------- */
const spin = (x, z, h) => [x * Math.cos(h) + z * Math.sin(h), -x * Math.sin(h) + z * Math.cos(h)]; // turn by h about the upright axis
function setTown() { const [x, z] = spin(trip.x, trip.z, -trip.h); town.rotation.y = -trip.h; town.position.set(PIVOT.x - x, 0, PIVOT.z - z); const [sx, sz] = spin(sunDir.x, sunDir.z, -trip.h); sun.position.set(sx, sunDir.y, sz); }
function roll(jx, jy, dt) { // jx right, jy forward, both -1 to 1
  const m = Math.min(1, Math.hypot(jx, jy)), a = m > .08 ? Math.atan2(jx, jy) : 0; const want = m > .08 ? 10.5 * m * Math.max(.28, Math.cos(a)) : 0;
  trip.v += (want - trip.v) * (1 - Math.exp(-dt * (want > trip.v ? 3.2 : 5))); trip.turn += ((m > .08 ? clamp(a * 2, -2.1, 2.1) : 0) - trip.turn) * (1 - Math.exp(-dt * 7)); trip.h -= trip.turn * dt;
  let x = trip.x + Math.cos(trip.h) * trip.v * dt, z = trip.z - Math.sin(trip.h) * trip.v * dt, bump = false; const R = 1.75;
  for (const b of blocks) {
    if (b.r) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), q = b.r + R; if (d < q && d > .001) { x = b.x + dx / d * q; z = b.z + dz / d * q; bump = true; } }
    else { const cx = clamp(x, b.x - b.w, b.x + b.w), cz = clamp(z, b.z - b.d, b.z + b.d), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < R) { if (d > .001) { x = cx + dx / d * R; z = cz + dz / d * R; } else z = b.z + b.d + R; bump = true; } }
  }
  const far = Math.hypot(x, z), lim = ISLE - 1.6; if (far > lim) { x *= lim / far; z *= lim / far; bump = true; }
  if (bump) trip.v *= 1 - Math.min(.9, dt * 3.5); trip.x = x; trip.z = z; wheels.forEach(w => { w.rotation.z -= trip.v * dt / .55; });
}
/* ---------- the way there: always along the roads, never through a house ---------- */
const nodes = []; for (const c of ROADS) { const n = Math.round(c.getLength() / 2.2); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); nodes.push({ x: p.x, z: p.z, to: [] }); if (i) { nodes[nodes.length - 1].to.push(nodes.length - 2); nodes[nodes.length - 2].to.push(nodes.length - 1); } } }
nodes.forEach((a, i) => nodes.forEach((b, j) => { if (i !== j && !a.to.includes(j) && Math.hypot(a.x - b.x, a.z - b.z) < 2.6) a.to.push(j); }));
const nearest = (x, z) => { let k = 0, m = 1e9; nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.z - z); if (d < m) { m = d; k = i; } }); return k; };
let wayFor = null, wayCost = [];
function wayTo(g) { // cost of reaching the goal from every point of the road
  wayFor = g; wayCost = nodes.map(() => 1e9); const start = nearest(g.x, g.z), open = [start]; wayCost[start] = 0;
  while (open.length) { let b = 0; open.forEach((n, i) => { if (wayCost[n] < wayCost[open[b]]) b = i; }); const n = open.splice(b, 1)[0]; for (const k of nodes[n].to) { const c = wayCost[n] + Math.hypot(nodes[n].x - nodes[k].x, nodes[n].z - nodes[k].z); if (c < wayCost[k] - .001) { wayCost[k] = c; if (!open.includes(k)) open.push(k); } } }
}
function route(g) { if (wayFor !== g) wayTo(g); let n = nearest(trip.x, trip.z); const out = [nodes[n]]; for (let i = 0; i < 200 && wayCost[n] > .01; i++) { n = nodes[n].to.reduce((a, b) => wayCost[b] < wayCost[a] ? b : a); out.push(nodes[n]); } out.push(g); return out; }
/* where the arrow points: a little further along the route */
function ahead(way, far = 6.5) { let x = trip.x, z = trip.z, left = far; if (Math.hypot(way[0].x - x, way[0].z - z) > 5) return way[0]; for (const p of way.slice(1)) { const d = Math.hypot(p.x - x, p.z - z); if (d >= left) return p; left -= d; x = p.x; z = p.z; } return way[way.length - 1]; }
/* people wait outside their homes; the scene and the town share them */
const waitAt = i => [PLACES[i].x - 4, .05, PLACES[i].z - 1.6];
function sendHome(i) { const p = people[i], r = p.root; p.path = []; p.arrive = null; town.add(r); r.position.set(...waitAt(i)); r.rotation.y = p.turn = p.face = .45; p.home = true; }
people.forEach((p, i) => sendHome(i));

/* ---------- map ---------- */
const mapBack = document.createElement('canvas'); mapBack.width = mapBack.height = 260; const M = v => 130 + v / (ISLE + 4) * 128;
{ const g = mapBack.getContext('2d'); g.fillStyle = '#f3d48b'; g.beginPath(); g.arc(130, 130, 128, 0, 7); g.fill(); g.fillStyle = '#8ccb55'; g.beginPath(); g.arc(130, 130, 114, 0, 7); g.fill(); g.strokeStyle = '#fff3cf'; g.lineWidth = 11; g.lineCap = 'round'; for (const c of ROADS) { g.beginPath(); c.getPoints(60).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](M(p.x), M(p.z))); g.stroke(); } g.fillStyle = '#4cc3da'; g.beginPath(); g.ellipse(M(19), M(-9.5), 11, 9, 0, 0, 7); g.fill(); for (const p of PLACES) { g.fillStyle = p.dot; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(M(p.x) - 9, M(p.z - 6) - 9, 18, 18, 5) : g.rect(M(p.x) - 9, M(p.z - 6) - 9, 18, 18); g.fill(); g.stroke(); } }
function drawMap(c, goal, t, way) { const g = c.getContext('2d'); g.clearRect(0, 0, 260, 260); g.drawImage(mapBack, 0, 0); if (way) { g.strokeStyle = '#ff6a3c'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(M(trip.x), M(trip.z)); way.forEach(p => g.lineTo(M(p.x), M(p.z))); g.stroke(); } if (goal) { g.strokeStyle = '#e02d12'; g.lineWidth = 6; g.beginPath(); g.arc(M(goal.x), M(goal.z), 13 + Math.sin(t * 5) * 4, 0, 7); g.stroke(); g.fillStyle = '#e02d12'; g.beginPath(); g.arc(M(goal.x), M(goal.z), 6, 0, 7); g.fill(); } g.save(); g.translate(M(trip.x), M(trip.z)); g.rotate(-trip.h + Math.PI / 2); g.fillStyle = '#3a2010'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -16); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath(); g.stroke(); g.fill(); g.restore(); }
light(); trip.x = HOME.x; trip.z = HOME.z; setTown();
