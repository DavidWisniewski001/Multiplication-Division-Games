/* Mango Market: the 3D world. The cart, vendor, mangoes, baskets, palms and clouds are David's
   "Cartoon mango cart" models; the customers, crates, pier and decorations are built from the same parts. */
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t);
const canvas = document.getElementById('gl');
let renderer = null;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) {}
let ratio = Math.min(devicePixelRatio || 1, 2);
if (renderer) { renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
const scene = new T.Scene(), camera = new T.PerspectiveCamera(33, 1, .1, 420);
scene.background = new T.Color('#7fd3ea'); scene.fog = new T.Fog('#7fd3ea', 48, 175);
const hemi = new T.HemisphereLight('#ffffff', '#e8c98a', 2.1), sun = new T.DirectionalLight('#fff1d0', 2.5);
sun.position.set(5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60 }); scene.add(hemi, sun);

/* ---------- building blocks ---------- */
const mats = {}, mat = c => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, roughness: .65 }));
function add(p, geo, color, x = 0, y = 0, z = 0) { const m = new T.Mesh(geo, typeof color === 'string' ? mat(color) : color); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
let fine = 1; // the vendor is modelled finer than the customers
const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(p, new T.SphereGeometry(r, fine ? 28 : r > .3 ? 26 : 16, fine ? 20 : r > .3 ? 18 : 11), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
function rod(p, a, b, r, c) { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = add(p, new T.CapsuleGeometry(r, d.length(), fine ? 6 : 4, fine ? 16 : 10), c); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
function box(p, w, h, d, c, x, y, z, r = .05) {
  const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r, H = Math.PI / 2;
  s.absarc(a, b, r, 0, H); s.absarc(-a, b, r, H, 2 * H); s.absarc(-a, -b, r, 2 * H, 3 * H); s.absarc(a, -b, r, 3 * H, 4 * H);
  const e = Math.min(r, d / 3) * .6, g = new T.ExtrudeGeometry(s, { depth: d - 2 * e, bevelSize: e * .5, bevelThickness: e, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -d / 2 + e); return add(p, g, c, x, y, z);
}
/* Joins every part of a group into one mesh with painted corners, so a whole cart costs one draw */
const paintMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .65, side: T.DoubleSide });
function join(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), P = [], N = [], C = [];
  g.traverse(m => {
    if (!m.isMesh) return; const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(inv.clone().multiply(m.matrixWorld));
    const p = q.attributes.position.array, n = q.attributes.normal.array, c = q.attributes.color && q.attributes.color.array, k = m.material.color;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); C.push(c ? c[i] : [k.r, k.g, k.b][i % 3]); }
  });
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return q;
}
function bake(g, material = paintMat) { const q = join(g); g.clear(); const m = new T.Mesh(q, material); m.castShadow = m.receiveShadow = true; g.add(m); return g; }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function label(w, h, cw, ch) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, roughness: .8 })); m.receiveShadow = true; return { m, c, g: c.getContext('2d'), tx }; }

/* ---------- mangoes: one shape, drawn many times ---------- */
const mangoShape = (() => {
  const body = new T.SphereGeometry(.2, 18, 13), p = body.attributes.position, col = [], v = V(0, 0, 0), c = new T.Color(), gold = new T.Color('#ffc21a'), red = new T.Color('#f0502a'), green = new T.Color('#8fbf3a');
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const t = v.y / .2;
    v.x = v.x * (1 - .16 * t * t * (t < 0 ? 1.3 : .4)) + .05 * t * t * (t < 0 ? 1 : -.4); v.y *= 1.25; v.z *= .86; p.setXYZ(i, v.x, v.y, v.z);
    c.copy(gold).lerp(red, T.MathUtils.smoothstep(t * .8 - v.x * 3, .1, 1.3) * .85).lerp(green, T.MathUtils.smoothstep(t, .9, 1) * .8); col.push(c.r, c.g, c.b);
  }
  body.setAttribute('color', new T.Float32BufferAttribute(col, 3)); body.computeVertexNormals();
  const g = new T.Group(); add(g, body, '#ffffff'); add(g, new T.CylinderGeometry(.014, .02, .07, 6), '#6b4423', -.02, .27, 0);
  const leaf = new T.SphereGeometry(.13, 10, 6); leaf.scale(1, .12, .42); leaf.translate(.12, 0, 0); const plain = join(g); const l = add(g, leaf, '#3f9b3a', -.02, .28, 0); l.rotation.z = .35; return { plain, leafy: join(g) };
})();
const mangoMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38 });
const dummy = new T.Object3D();
function stamp(list, geo = mangoShape.plain) { const m = new T.InstancedMesh(geo, mangoMat, Math.max(1, list.length)); list.forEach(([x, y, z, rx, ry, rz, s], i) => { dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.castShadow = m.receiveShadow = true; return m; }
function pile(nx, nz, layers, w, d, y0) {
  const a = [[], []];
  for (let k = 0; k < layers; k++) { const cx = nx - k, cz = Math.max(1, nz - k); for (let i = 0; i < cx; i++) for (let j = 0; j < cz; j++) a[rnd() < .28 ? 1 : 0].push([(i - (cx - 1) / 2) * w / nx + (rnd() - .5) * .05, y0 + k * .23, (j - (cz - 1) / 2) * d / nz + (rnd() - .5) * .05, .9 + (rnd() - .5) * .9, (rnd() - .5) * 1.4, (rnd() - .5) * 1.6, .94 + rnd() * .14]); }
  const g = new T.Group(); g.add(stamp(a[0]), stamp(a[1], mangoShape.leafy)); return g;
}
/* The mangoes the child counts. Each one is real: a slot in this pool, with a place in the world */
const POOL = 110, pool = new T.InstancedMesh(mangoShape.plain, mangoMat, POOL), mango = Array.from({ length: POOL }, () => ({ on: false, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: .62, hop: 0 }));
pool.castShadow = pool.receiveShadow = true; pool.frustumCulled = false; scene.add(pool);
function drawPool() { mango.forEach((m, i) => { dummy.position.set(m.x, m.y + m.hop, m.z); dummy.rotation.set(m.rx, m.ry, m.rz); dummy.scale.setScalar(m.on ? m.s : 0); dummy.updateMatrix(); pool.setMatrixAt(i, dummy.matrix); }); pool.instanceMatrix.needsUpdate = true; }

/* ---------- sea and sky. The island itself is in town.js ---------- */
const sea = new T.Mesh(new T.CircleGeometry(380, 48), new T.MeshStandardMaterial({ color: '#35b4cf', roughness: .5 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.95; scene.add(sea);

/* ---------- cart ---------- */
const cart = new T.Group(); cart.position.set(-.8, 0, 0); scene.add(cart);
{
  const g = new T.Group(); box(g, 3.05, .84, 1.4, '#b5672b', 0, 1.17, 0);
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) box(g, 3.12, .19, .07, i % 2 ? '#e39a4a' : '#d68838', 0, .85 + i * .21, s * .73, .03);
  for (const s of [1, -1]) { box(g, 3.3, .16, .13, '#8f4d20', 0, 1.64, s * .76); box(g, .13, .16, 1.62, '#8f4d20', s * 1.6, 1.64, 0); rod(g, [-1.6, 1.25, s * .5], [-2.45, 1.45, s * .5], .05, '#8f4d20'); }
  rod(g, [-2.45, 1.45, -.5], [-2.45, 1.45, .5], .06, '#d23b2f');
  box(g, 1.86, .54, .08, '#8f4d20', 0, 1.2, .82); bake(g); cart.add(g);
}
const wheels = [-.95, .95].map(x => {
  const g = new T.Group(); rod(g, [0, 0, -.85], [0, 0, .85], .05, '#5f3517');
  for (const s of [1, -1]) {
    const w = new T.Group(); w.position.set(0, 0, s * .93); g.add(w); add(w, new T.TorusGeometry(.47, .085, 12, 40), '#5a3a2a'); add(w, new T.TorusGeometry(.38, .045, 8, 40), '#d23b2f');
    for (let i = 0; i < 4; i++) { const q = i * Math.PI / 4, c = Math.cos(q) * .38, n = Math.sin(q) * .38; rod(w, [-c, -n, 0], [c, n, 0], .03, '#d23b2f'); } ball(w, .11, '#ffc83d', 0, 0, s * .03, 1, 1, .8);
  }
  bake(g); g.position.set(x, .56, 0); cart.add(g); return g;
});
const posts = new T.Group(); posts.position.y = .75; for (const s of [1, -1]) for (const z of [.72, -.72]) rod(posts, [s * 1.5, 0, z], [s * 1.5, 2.45, z], .055, '#8f4d20'); bake(posts); cart.add(posts);
const canopy = new T.Group(); cart.add(canopy); const stripe = new T.MeshStandardMaterial({ color: '#ef4b3a', roughness: .65, side: T.DoubleSide });
{
  const N = 9, W = 3.7 / N, H = .98, R = 1.35, half = Math.asin(H / R), cy = 3.2 - R * Math.cos(half), parts = [new T.Group(), new T.Group()];
  for (let i = 0; i < N; i++) {
    const p = parts[i % 2], x = -1.85 + i * W, s = new T.Shape(); s.absarc(0, 0, R + .06, Math.PI / 2 - half, Math.PI / 2 + half, false); s.absarc(0, 0, R, Math.PI / 2 + half, Math.PI / 2 - half, true);
    const q = new T.ExtrudeGeometry(s, { depth: W, bevelEnabled: false, curveSegments: 24 }); q.rotateY(Math.PI / 2); add(p, q, '#ffffff', x, cy, 0);
    for (const z of [H + .01, -H - .01]) { const f = new T.Shape(); f.moveTo(-W / 2, .05); f.lineTo(-W / 2, -.14); f.absarc(0, -.14, W / 2, Math.PI, Math.PI * 2, false); f.lineTo(W / 2, .05); add(p, new T.ExtrudeGeometry(f, { depth: .04, bevelEnabled: false }), '#ffffff', x + W / 2, 3.2, z - .02); }
  }
  bake(parts[0], stripe); bake(parts[1], new T.MeshStandardMaterial({ color: '#fff6e3', roughness: .65, side: T.DoubleSide })); canopy.add(...parts);
}
const sign = label(1.72, .42, 1024, 256); sign.m.position.set(0, 1.2, .868); cart.add(sign.m);
function paintSign(word) { const g = sign.g; g.fillStyle = '#fff3d0'; g.fillRect(0, 0, 1024, 256); g.font = '190px "Lilita One","Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d23b2f'; g.fillText(word, 512, 138, 940); sign.tx.needsUpdate = true; }
const heap = pile(9, 4, 4, 2.95, 1.3, 1.72); cart.add(heap);
// selling: the mangoes stand on steps, ten to a step, so tens can be seen
const steps3 = Array.from({ length: 10 }, (_, i) => { const m = box(cart, 2.95, .1, .16, i % 2 ? '#c98a4a' : '#d99a58', 0, 1.7 + i * .145, .56 - i * .125, .03); m.visible = false; return m; });
const cartSlot = (row, i) => [-.8 - 1.28 + i * .284, 1.87 + row * .145, .56 - row * .125];

/* ---------- people ---------- */
/* a round, friendly face: big eyes, soft brows, a small nose and a real smile that follows the cheek */
function face(head, skin, hair) {
  ball(head, .46, skin, 0, 0, 0, 1, .96, .95); const dark = new T.Color(skin).multiplyScalar(.82).getStyle();
  const on = (x, y, out = 0) => { const q = Math.sqrt(Math.max(.02, 1 - (x / .46) ** 2 - (y / .4416) ** 2)); return [x, y, q * .437 + out]; }; // a point on the front of the head
  for (const s of [1, -1]) {
    ball(head, .1, skin, s * .455, -.03, 0, .6, 1, .9); ball(head, .055, dark, s * .475, -.03, .03, .5, 1, .9);
    const e = ball(head, .1, '#ffffff', ...on(s * .165, .055, -.012), .9, 1.18, .34); e.rotation.y = s * .36; const p = ball(head, .066, '#2b1810', ...on(s * .152, .045, .017), .9, 1.16, .3); p.rotation.y = s * .33; ball(head, .02, '#ffffff', ...on(s * .152 + .022, .083, .037));
    const c = ball(head, .075, '#ef8f77', ...on(s * .285, -.1, -.012), 1.1, .72, .26); c.rotation.y = s * .72;
    const b = [on(s * .085, .205, .012), on(s * .165, .235, .012), on(s * .245, .2, .012)]; rod(head, b[0], b[1], .02, hair); rod(head, b[1], b[2], .02, hair);
  }
  ball(head, .06, dark, ...on(0, -.045, .012), 1.15, .9, .8);
  const mouth = (r0, r1, n, c, out, y0) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const a = -Math.PI * (.08 + .84 * i / n); P.push(...on(Math.cos(a) * r0, y0 + Math.sin(a) * r1, out)); const x = Math.cos(a) * r0; P.push(...on(x, y0 + Math.sin(-Math.PI * .08) * r1 + (x / r0) ** 2 * .012, out)); } for (let i = 0; i < n; i++) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const N = q.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 0, 1); add(head, q, c).castShadow = false; };
  mouth(.13, .115, 18, '#7a1f22', .008, -.135); mouth(.075, .1, 12, '#ef7a7a', .011, -.142); // an open smile and a tongue
  { const P = [], I = []; for (let i = 0; i <= 10; i++) { const x = -.105 + i * .021; P.push(...on(x, -.158 + (x / .13) ** 2 * .012, .014), ...on(x, -.19 + (x / .13) ** 2 * .026, .014)); } for (let i = 0; i < 10; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(P.map((v, i) => i % 3 === 2 ? 1 : 0), 3)); q.setIndex(I); add(head, q, '#ffffff').castShadow = false; }
}
const lathe = (p, pts, c, n = 36) => add(p, new T.LatheGeometry(new T.SplineCurve(pts.map(q => new T.Vector2(...q))).getPoints(40), n), c);
function strawHat(p) {
  lathe(p, [[0, .4], [.16, .39], [.27, .33], [.33, .2], [.37, .04], [.5, 0], [.72, -.03], [.8, .02], [.8, -.02], [.72, -.075], [.5, -.05], [.36, -.03]], '#f0c25a', 48);
  add(p, new T.CylinderGeometry(.352, .385, .1, 40, 1, true), '#ef4b3a', 0, .1, 0); for (const r of [.5, .6, .7]) add(p, new T.TorusGeometry(r, .01, 5, 48), '#d29f3a', 0, r > .65 ? -.022 : .003, 0).rotation.x = Math.PI / 2;
}
const HATS = {
  straw: strawHat,
  chef: p => { add(p, new T.CylinderGeometry(.36, .37, .22, 28), '#ffffff', 0, .06, 0); for (let i = 0; i < 6; i++) ball(p, .2, '#ffffff', Math.cos(i * 1.047) * .2, .27, Math.sin(i * 1.047) * .2); ball(p, .26, '#ffffff', 0, .34, 0); },
  cap: p => { ball(p, .44, '#2a5bd0', 0, -.06, 0, 1.03, .86, 1); ball(p, .32, '#1a3d92', 0, -.04, .34, 1.1, .13, 1).rotation.x = .22; ball(p, .05, '#ffffff', 0, .32, 0); },
  cone: p => lathe(p, [[0, .42], [.12, .33], [.42, .12], [.74, -.08], [.72, -.11], [.4, .06], [.1, .27]], '#e8cf8b', 40),
  party: p => { add(p, new T.ConeGeometry(.27, .62, 28), '#8a4fd0', 0, .36, 0); for (let i = 0; i < 9; i++) ball(p, .045, ['#ffd34d', '#ffffff', '#ef4b3a'][i % 3], Math.cos(i * 2.4) * (.235 - i * .021), .12 + i * .048, Math.sin(i * 2.4) * (.235 - i * .021)); ball(p, .09, '#ffd34d', 0, .7, 0); },
  crown: p => { add(p, new T.CylinderGeometry(.36, .34, .2, 28, 1, true), '#ffc52e', 0, .14, 0); for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; add(p, new T.ConeGeometry(.1, .24, 4), '#ffc52e', Math.sin(a) * .34, .33, Math.cos(a) * .34); ball(p, .05, i % 2 ? '#ef4b3a' : '#1fa3a8', Math.sin(a) * .36, .15, Math.cos(a) * .36); } }
};
function person(o) {
  const root = new T.Group(), body = new T.Group(); root.add(body); fine = o.vendor ? 1 : 0;
  const legs = [1, -1].map(s => { const g = new T.Group(); ball(g, .19, o.shoe || '#7a4524', s * .02, -.7, .08, .9, .55, 1.4); rod(g, [s * .01, -.6, 0], [0, -.2, 0], .1, o.skin); rod(g, [s * .01, o.long ? -.55 : -.24, 0], [0, 0, 0], o.long ? .135 : .175, o.pants); bake(g); g.position.set(s * .18, .8, 0); body.add(g); return g; });
  const t = new T.Group(); ball(t, .42, o.shirt, 0, 1.18, 0, 1, 1.22, .86); if (o.skirt) lathe(t, [[.4, 1.02], [.44, .9], [.52, .55], [.48, .5]], o.skirt);
  if (o.vendor || o.apron) {
    const m = add(t, new T.SphereGeometry(.435, 28, 20, Math.PI * .2, Math.PI * .6, Math.PI * .3, Math.PI * .56), o.apron || '#ffd34d', 0, 1.18, 0); m.scale.set(1.02, 1.22, .89);
    for (const s of [1, -1]) rod(t, [s * .17, 1.46, .28], [s * .2, 1.66, .1], .025, o.apron || '#ffd34d'); box(t, .3, .16, .03, o.apron ? '#e6e0d2' : '#f2a922', 0, 1.02, .385, .05).rotation.x = .12;
  }
  rod(t, [0, 1.55, 0], [0, 1.8, .01], .15, o.skin);
  add(t, new T.TorusGeometry(.19, .07, 10, 28), o.scarf || o.shirt, 0, 1.68, .02).rotation.x = Math.PI / 2 + .1;
  if (o.vendor) { // arm holding a mango out
    rod(t, [-.34, 1.46, .02], [-.5, 1.3, .14], .125, o.shirt); rod(t, [-.5, 1.3, .14], [-.5, 1.22, .3], .08, o.skin); rod(t, [-.5, 1.22, .3], [-.42, 1.38, .66], .08, o.skin); ball(t, .12, o.skin, -.41, 1.4, .72, 1.15, .7, 1.15);
  }
  bake(t); body.add(t);
  let arms = [], fore = null, gift = null;
  if (o.vendor) {
    const arm = new T.Group(); rod(arm, [0, 0, 0], [.2, .03, .03], .125, o.shirt); rod(arm, [.16, .03, .03], [.3, .05, .05], .08, o.skin); bake(arm); arm.position.set(.34, 1.46, .02); o.arm = arm; body.add(arm);
    fore = new T.Group(); rod(fore, [0, 0, 0], [.12, .42, .06], .078, o.skin); ball(fore, .13, o.skin, .15, .56, .08, 1, 1.05, .6); for (const [x, y] of [[.06, .72], [.14, .76], [.23, .74]]) rod(fore, [.15, .6, .08], [x, y, .08], .036, o.skin); rod(fore, [.12, .54, .08], [0, .61, .1], .036, o.skin); bake(fore); fore.position.set(.3, .05, .05); arm.add(fore);
    gift = new T.Mesh(mangoShape.leafy, mangoMat); gift.castShadow = true; gift.position.set(-.41, 1.69, .75); gift.rotation.z = .15; gift.scale.setScalar(1.1); body.add(gift);
  } else arms = [1, -1].map(s => { const g = new T.Group(); rod(g, [0, 0, 0], [s * .11, -.17, .01], .125, o.shirt); rod(g, [s * .1, -.16, .01], [s * .15, -.36, .03], .082, o.skin); rod(g, [s * .15, -.36, .03], [s * .14, -.55, .1], .078, o.skin); ball(g, .105, o.skin, s * .14, -.62, .12, .85, 1.1, .9); rod(g, [s * .1, -.6, .17], [s * .07, -.64, .22], .034, o.skin); bake(g); g.position.set(s * .36, 1.48, .02); body.add(g); return g; });
  const head = new T.Group(); face(head, o.skin, o.hair);
  const cap = (r, y, z, sx, sy, sz, tilt) => { const m = add(head, new T.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI * .56), o.hair, 0, y, z); m.scale.set(sx, sy, sz); m.rotation.x = tilt; }; // rounded hairline above the brows
  if (o.do === 'bun') { cap(.475, .03, -.025, 1.02, 1, 1, -.7); ball(head, .19, o.hair, 0, .46, -.2); }
  else if (o.do === 'long') { cap(.475, .03, -.025, 1.03, 1.02, 1, -.68); ball(head, .37, o.hair, 0, -.26, -.23, 1.12, 1.15, .62); for (const s of [1, -1]) ball(head, .13, o.hair, s * .43, -.16, -.05, .7, 2.1, 1); }
  else if (o.do === 'tails') { cap(.475, .03, -.025, 1.02, 1, 1, -.68); for (const s of [1, -1]) { ball(head, .16, o.hair, s * .56, -.02, -.1, .85, 1.4, .85); ball(head, .065, '#ffd34d', s * .47, .16, -.1); } }
  else cap(.472, .02, -.03, 1.01, .97, 1, -.72);
  if (o.glasses) { for (const s of [1, -1]) { const q = add(head, new T.TorusGeometry(.135, .016, 8, 28), '#3a2a22', s * .17, .055, .425); q.rotation.y = s * .3; rod(head, [s * .3, .07, .385], [s * .45, .05, .05], .013, '#3a2a22'); } rod(head, [-.045, .07, .462], [.045, .07, .462], .014, '#3a2a22'); }
  if (o.beard) { const P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (-.05 + 1.1 * i / 14), x = Math.cos(a) * .42; P.push(V(x, -.12 - Math.sin(a) * .245, .06 + Math.sin(a) * .2)); } add(head, new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, .095, 12), o.hair); ball(head, .2, o.hair, 0, -.36, .16, 1.3, .7, .9); for (const s of [1, -1]) rod(head, [s * .02, -.105, .452], [s * .12, -.125, .418], .025, o.hair); }
  if (o.hat && !o.vendor) { const h = new T.Group(); h.position.set(0, .27, -.03); h.rotation.x = -.14; HATS[o.hat](h); head.add(h); }
  bake(head); head.position.set(0, 2.14, .03); body.add(head);
  const hatAt = new T.Group(); if (o.vendor) { hatAt.position.set(0, .27, -.03); hatAt.rotation.x = -.14; head.add(hatAt); }
  root.scale.setScalar(o.size || 1); scene.add(root);
  return { root, body, legs, arms, arm: o.arm, push: 0, fore, gift, head, hatAt, path: [], turn: 0, face: 0, hop: 0, cheer: 0, no: 0, phase: 0, seed: rnd() * 6, speed: 2.4, fast: 1, step: 0, arrive: null, tall: (o.size || 1) * (o.hat ? 3 : 2.75) };
}
const vendor = person({ vendor: true, skin: '#b9703f', shirt: '#1fa3a8', hair: '#2b1a12', pants: '#3b5b8c', scarf: '#ef4b3a' });
vendor.root.position.set(2, .05, .45); vendor.root.rotation.y = vendor.turn = -.12;
function wearHat(name) { vendor.hatAt.clear(); const g = new T.Group(); fine = 1; HATS[name](g); vendor.hatAt.add(bake(g)); }
const people = [ // same order as "who" in lang.js
  { skin: '#c98a5c', shirt: '#8d5bc4', skirt: '#a878d8', hair: '#c9ccd4', pants: '#8d5bc4', do: 'bun', glasses: true, size: .92 },
  { skin: '#e0a878', shirt: '#2f6fd0', skirt: '#24447f', hair: '#3a2118', pants: '#24447f', do: 'long', glasses: true },
  { skin: '#a8683c', shirt: '#ffffff', hair: '#1d1512', pants: '#46536b', long: true, hat: 'cap', scarf: '#ef4b3a', size: 1.04 },
  { skin: '#8f5530', shirt: '#f08a3c', hair: '#1d1512', pants: '#3f8f7b', hat: 'cone', beard: true, size: 1.02 },
  { skin: '#dba27a', shirt: '#f5f0e6', hair: '#5b3420', pants: '#8a96a8', long: true, hat: 'chef', apron: '#ffffff', scarf: '#ef4b3a' },
  { skin: '#b9774a', shirt: '#f2659e', skirt: '#ffd34d', hair: '#1d1512', pants: '#f2659e', do: 'tails', size: .76 }
].map(person);
function walk(p, pts, turn, fast = 1) { p.path = pts.map(q => q.slice()); p.turn = turn; p.fast = fast; return new Promise(r => { p.arrive = r; }); }
function movePerson(p, dt, t) {
  const r = p.root; let stride = 0;
  if (p.path.length) {
    const [x, z] = p.path[0], dx = x - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz), go = p.speed * p.fast * dt;
    if (d <= go) { r.position.x = x; r.position.z = z; p.path.shift(); if (!p.path.length && p.arrive) { const f = p.arrive; p.arrive = null; f(); } } else { r.position.x += dx / d * go; r.position.z += dz / d * go; p.face = Math.atan2(dx, dz); stride = 1; }
  } else p.face = p.turn;
  let a = p.face - r.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); r.rotation.y += a * (1 - Math.exp(-dt * 9));
  p.step = lerp(p.step || 0, stride, 1 - Math.exp(-dt * 10)); p.phase += dt * 10 * p.fast; const s = Math.sin(p.phase) * p.step;
  p.legs[0].rotation.x = s * .7; p.legs[1].rotation.x = -s * .7;
  p.hop = Math.max(0, p.hop - dt * 1.9); p.cheer = Math.max(0, p.cheer - dt); p.no = Math.max(0, p.no - dt);
  const joy = Math.min(1, p.cheer * 3);
  p.body.position.y = Math.abs(Math.cos(p.phase)) * .05 * p.step + Math.sin(p.hop * Math.PI) * .45 + (p.cheer ? Math.abs(Math.sin(t * 9)) * .22 * joy : 0);
  if (p.arms.length) p.arms.forEach((m, i) => { const k = i ? -1 : 1; m.rotation.x = lerp(-k * s * .6, -.2, joy); m.rotation.z = lerp(k * .06, k * (2.5 + Math.sin(t * 12) * .18), joy); });
  p.head.rotation.z = calm ? 0 : Math.sin(t * 1.6 + p.seed) * .05; p.head.rotation.y = p.no ? Math.sin(p.no * 14) * .4 * Math.min(1, p.no * 3) : 0;
  if (p.fore) { // pushing the cart, or waving
    const k = p.push; p.arm.rotation.x = lerp(0, .95, k); p.arm.rotation.y = lerp(0, -1.2, k); p.fore.rotation.x = lerp(0, 1.1, k); p.fore.rotation.z = calm ? 0 : lerp(-.1 + Math.sin(t * (p.cheer ? 12 : 5)) * .28, 0, k); p.gift.visible = k < .5; p.body.rotation.x = .1 * k;
  }
}

/* ---------- crates, baskets and cards ---------- */
const crateGeo = (() => { const g = new T.Group(); fine = 0; box(g, .62, .06, 1.34, '#c98a4a', 0, .05, 0, .02); for (const s of [1, -1]) { box(g, .68, .17, .06, '#e0a35c', 0, .16, s * .67, .02); box(g, .06, .17, 1.3, '#d29149', s * .31, .16, 0, .02); } for (const x of [1, -1]) for (const z of [1, -1]) box(g, .09, .24, .09, '#8f4d20', x * .31, .16, z * .67, .02); return join(g); })();
const crates = Array.from({ length: 10 }, (_, i) => { const g = new T.Group(), m = new T.Mesh(crateGeo, paintMat); m.castShadow = m.receiveShadow = true; m.userData.crate = i; g.add(m); const c = label(.5, .27, 160, 86); c.m.position.set(0, .33, .745); c.m.rotation.x = -.35; c.m.userData.crate = i; const back = box(g, .56, .33, .03, '#8f4d20', 0, .33, .722, .03); back.rotation.x = -.35; g.add(c.m); g.visible = false; scene.add(g); return { g, card: c, back, text: null, hop: 0, size: 0 }; });
function setCard(i, s) { const c = crates[i]; if (c.text === s) return; c.text = s; c.card.m.visible = c.back.visible = s !== ''; const g = c.card.g; g.fillStyle = '#fff8e6'; g.fillRect(0, 0, 160, 86); g.fillStyle = '#a82a0a'; g.font = '700 70px Andika,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 80, 48, 150); c.card.tx.needsUpdate = true; }
let crateAt = [];
function placeCrates(n) { crateAt = Array.from({ length: 10 }, (_, i) => { const k = Math.min(5, n), row = i / 5 | 0, inRow = row ? n - 5 : k; return [-.15 + (i % 5 - (inRow - 1) / 2) * .8, n > 5 ? 1.95 + row * 1.52 : 2.35]; }); crates.forEach((c, i) => { c.g.visible = i < n; c.size = 0; c.hop = 0; c.g.position.set(crateAt[i][0], .02, crateAt[i][1]); setCard(i, ''); }); }
const crateSlot = (i, j) => [crateAt[i][0] + (j < 5 ? -.145 : .145), .23, crateAt[i][1] - .5 + (j % 5) * .25];
function basket(s) { const g = new T.Group(); fine = 0; add(g, new T.CylinderGeometry(.48, .36, .42, 28), '#c98a3f', 0, .21, 0); for (let i = 0; i < 4; i++) add(g, new T.TorusGeometry(.385 + i * .035, .035, 7, 32), i % 2 ? '#e0a550' : '#b27431', 0, .06 + i * .115, 0).rotation.x = Math.PI / 2; bake(g); g.scale.setScalar(s); scene.add(g); return g; }
const bigBasket = basket(1.55), bag = basket(1.1); bigBasket.position.set(2.45, .02, 3); bag.position.set(-2.05, .02, 2.35); bigBasket.children[0].userData.basket = 1;
// where the n-th mango lies in a round heap
function heapSlot(b, i) { let k = 0, left = i, R = .4 * b.scale.x, y = b.position.y + .32 * b.scale.x; for (;;) { const r = Math.max(.02, R - k * .1), rings = []; for (let q = r; q >= 0; q -= .23) rings.unshift(q); const cnt = rings.map(q => Math.max(1, Math.floor(q * 6.283 / .25))), all = cnt.reduce((a, c) => a + c, 0); if (left < all || k > 7) { let j = 0; while (left >= cnt[j] && j < cnt.length - 1) left -= cnt[j++]; const a = left / cnt[j] * 6.283 + k; return [b.position.x + Math.cos(a) * rings[j], y + k * .17 + (k > 7 ? .1 : 0), b.position.z + Math.sin(a) * rings[j]]; } left -= all; k++; } }

/* ---------- things to buy ---------- */
const CANOPY = { red: '#ef4b3a', teal: '#1fa3a8', purple: '#8a4fd0', pink: '#f2659e' };
const decor = {};
{
  const mk = (id, f, parent = scene) => { const g = new T.Group(); fine = 0; f(g); bake(g); g.visible = false; parent.add(g); decor[id] = g; };
  mk('flags', g => { const c = ['#ffd34d', '#1fa3a8', '#f2659e', '#57b445', '#ef4b3a'], P = i => { const t = i / 14; return [-1.85 + t * 3.7, 3.98 - .5 * 4 * t * (1 - t) * .5, 1.02]; }; rod(g, [-1.85, 3.1, .98], [-1.85, 4, 1.02], .03, '#8f4d20'); rod(g, [1.85, 3.1, .98], [1.85, 4, 1.02], .03, '#8f4d20'); for (let i = 0; i < 14; i++) { rod(g, P(i), P(i + 1), .012, '#ffffff'); if (i % 2 === 0) continue; const p = P(i + .5), s = new T.Shape(); s.moveTo(-.12, 0); s.lineTo(.12, 0); s.lineTo(0, -.26); add(g, new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), c[i % 5], p[0], p[1], p[2]); } }, canopy);
  mk('lamps', g => { for (const x of [-1.7, 1.7]) { rod(g, [x, 3.05, .95], [x, 2.86, .95], .012, '#ffffff'); ball(g, .19, '#f2659e', x, 2.66, .95, 1, 1, .5); for (let i = 0; i < 5; i++) { const a = i * 1.2566, c = add(g, new T.ConeGeometry(.075, .2, 4), '#ffd34d', x + Math.sin(a) * .2, 2.66 + Math.cos(a) * .2, .95); c.rotation.z = -a; } ball(g, .08, '#ffd34d', x, 2.66, 1.05); } }, canopy);
  mk('flowers', g => { for (const x of [-1.86, 1.86]) for (const z of [-.42, .42]) { box(g, .34, .06, .34, '#8f4d20', x, 1.5, z, .02); add(g, new T.CylinderGeometry(.17, .12, .22, 16), '#d9603a', x, 1.64, z); ball(g, .19, '#3f9b3a', x, 1.84, z); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .04 + i * .026; ball(g, .06, ['#ffffff', '#f2659e', '#ffd34d'][i % 3], x + Math.cos(a) * r, 2.02 - r * .5, z + Math.sin(a) * r); } } }, cart);
  mk('parrot', g => { ball(g, .17, '#e23b2e', 0, .22, 0, 1, 1.35, 1); ball(g, .13, '#e23b2e', 0, .5, .03); ball(g, .07, '#ffffff', 0, .48, .11, 1.2, 1, .6); for (const s of [1, -1]) { ball(g, .02, '#21140d', s * .055, .52, .15); ball(g, .13, '#2a7bd0', s * .15, .22, -.02, .35, 1.3, .9); } ball(g, .05, '#ffc52e', 0, .47, .17, .7, 1, 1); rod(g, [0, .08, -.1], [0, -.18, -.3], .05, '#2a7bd0'); });
  mk('cat', g => { ball(g, .24, '#f0a050', 0, .24, 0, 1, 1.1, .9); ball(g, .2, '#f0a050', 0, .58, .06); for (const s of [1, -1]) { add(g, new T.ConeGeometry(.07, .14, 4), '#f0a050', s * .11, .78, .05); ball(g, .028, '#21140d', s * .07, .61, .235); ball(g, .07, '#fff3df', s * .1, .06, .17, 1, .7, 1.2); } ball(g, .07, '#fff3df', 0, .53, .22, 1.2, .8, .7); ball(g, .02, '#dd7a55', 0, .56, .275); rod(g, [.15, .1, -.18], [.42, .2, -.12], .045, '#f0a050'); rod(g, [.42, .2, -.12], [.46, .42, -.1], .045, '#fff3df'); });
  decor.parrot.position.set(-.2, 3.62, .25); decor.cat.position.set(-1.8, 3.5, .3); decor.cat.rotation.y = .3; canopy.add(decor.cat);
  const lg = new T.Group(), bulb = new T.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffcf55', emissiveIntensity: 1.2 }), im = new T.InstancedMesh(new T.SphereGeometry(.055, 12, 8), bulb, 28);
  for (let i = 0; i < 28; i++) { dummy.position.set(-1.8 + (i % 14) * .277, 2.86 - (i % 2) * .07, i < 14 ? 1.03 : -1.03); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } lg.add(im); lg.visible = false; canopy.add(lg); decor.lights = lg;
}

/* ---------- coins and confetti ---------- */
const BITS = 160, bitMesh = new T.InstancedMesh(new T.CylinderGeometry(.09, .09, .03, 14), new T.MeshStandardMaterial({ roughness: .35 }), BITS), bits = Array.from({ length: BITS }, () => ({ life: 0 })); let bitAt = 0;
bitMesh.frustumCulled = false; scene.add(bitMesh); const bitColor = new T.Color(); for (let i = 0; i < BITS; i++) bitMesh.setColorAt(i, bitColor.set('#ffc52e'));
function burst(x, y, z, n, party) { for (let i = 0; i < n; i++) { const k = bitAt++ % BITS, a = Math.random() * 6.28, v = party ? 1 + Math.random() * 2.4 : .5 + Math.random() * 1.1; Object.assign(bits[k], { life: party ? 2.6 : 1.3, x, y, z, vx: Math.cos(a) * v, vy: 3.4 + Math.random() * 2.6, vz: Math.sin(a) * v, r: Math.random() * 6, s: party ? .8 : 1 }); bitMesh.setColorAt(k, bitColor.set(party ? ['#ffc52e', '#ef4b3a', '#1fa3a8', '#f2659e', '#57b445'][i % 5] : '#ffc52e')); } bitMesh.instanceColor.needsUpdate = true; }
function moveBits(dt) { bits.forEach((b, i) => { if (b.life > 0) { b.life -= dt; b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06) { b.y = .06; b.vy *= -.4; b.vx *= .6; b.vz *= .6; } b.r += dt * 9; } dummy.position.set(b.x || 0, b.y || 0, b.z || 0); dummy.rotation.set(b.r || 0, (b.r || 0) * .6, 0); dummy.scale.setScalar(b.life > 0 ? b.s * Math.min(1, b.life * 3) : 0); dummy.updateMatrix(); bitMesh.setMatrixAt(i, dummy.matrix); }); bitMesh.instanceMatrix.needsUpdate = true; }

/* ---------- numbers that float up ---------- */
const floats = [];
function floatText(s, x, y, z, color = '#ffffff') { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.font = '96px "Lilita One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.lineJoin = 'round'; g.strokeStyle = '#3a2010'; g.strokeText(s, 128, 68, 236); g.fillStyle = color; g.fillText(s, 128, 68, 236); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const m = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, fog: false })); m.position.set(x, y, z); m.scale.set(1.3, .65, 1); m.renderOrder = 9; scene.add(m); floats.push({ m, life: 1.5 }); }
function moveFloats(dt) { for (let i = floats.length; i--;) { const f = floats[i]; f.life -= dt; f.m.position.y += dt * .45; f.m.material.opacity = Math.min(1, f.life * 2); if (f.life <= 0) { scene.remove(f.m); f.m.material.map.dispose(); f.m.material.dispose(); floats.splice(i, 1); } } }

/* ---------- time of day ---------- */
const SKY = [['#7fd3ea', '#fff1d0', '#ffffff', 2.5, 2.1], ['#8fd6ec', '#ffe9bf', '#ffffff', 2.5, 2.05], ['#ffb98a', '#ffb066', '#ffe2d0', 2.2, 1.7]].map(a => [new T.Color(a[0]), new T.Color(a[1]), new T.Color(a[2]), a[3], a[4]]);
let tod = 0, todAim = 0; const sunDir = V(10, 18, 14);
function light() { const k = tod < .5 ? 0 : 1, u = tod < .5 ? tod * 2 : tod * 2 - 1, a = SKY[k], b = SKY[k + 1]; scene.background.copy(a[0]).lerp(b[0], u); scene.fog.color.copy(scene.background); sun.color.copy(a[1]).lerp(b[1], u); hemi.color.copy(a[2]).lerp(b[2], u); sun.intensity = lerp(a[3], b[3], u); hemi.intensity = lerp(a[4], b[4], u); sunDir.set(lerp(5, 8, tod), lerp(9, 6, tod), 7).multiplyScalar(2); }

/* ---------- camera: frames a set of points inside the part of the screen that the panels leave free ---------- */
let free = { x: 0, y: 0, w: innerWidth, h: innerHeight }, shot = null, view = { yaw: .16, pitch: .17, d: 12, look: V(0, 1.6, 0) }, nudge = { yaw: 0, pitch: 0, zoom: 1 };
const pt = V(0, 0, 0);
function pose(v) { camera.position.set(Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch)).multiplyScalar(v.d).add(v.look); camera.lookAt(v.look); camera.updateMatrixWorld(); }
function frame(s) {
  const keep = { yaw: s.yaw, pitch: s.pitch, d: 12, look: V(0, 0, 0) }, box = new T.Box3().setFromPoints(s.pts.map(p => V(...p))); box.getCenter(keep.look);
  for (let k = 0; k < 14; k++) { // centre, then step in or out until the outermost point touches the margin
    pose(keep); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of s.pts) { pt.set(...p).project(camera); x0 = Math.min(x0, pt.x); x1 = Math.max(x1, pt.x); y0 = Math.min(y0, pt.y); y1 = Math.max(y1, pt.y); }
    const th = Math.tan(camera.fov * Math.PI / 360) * keep.d, right = V(1, 0, 0).applyQuaternion(camera.quaternion), upv = V(0, 1, 0).applyQuaternion(camera.quaternion);
    keep.look.addScaledVector(right, (x0 + x1) / 2 * th * camera.aspect).addScaledVector(upv, (y0 + y1) / 2 * th); keep.d *= clamp(Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .93, .5, 2);
  }
  return keep;
}
let aim = null;
function reframe(cut) { if (!shot) return; camera.clearViewOffset(); camera.aspect = free.w / free.h; camera.updateProjectionMatrix(); aim = frame(shot); if (cut) view = { ...aim, look: aim.look.clone() }; camera.setViewOffset(free.w, free.h, -free.x, -free.y, innerWidth, innerHeight); camera.updateProjectionMatrix(); }
function setShot(s, cut) { shot = s; nudge.yaw = nudge.pitch = 0; nudge.zoom = 1; reframe(cut); }
let liftAim = 0, lift = 0;
