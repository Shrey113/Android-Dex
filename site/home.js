/* Android DEX home page: the 3D stage.
   A phone, a screen and the green robot act out the step you scrolled to. Pictures come from site/pictures.js. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width: 860px)');
const { PI, sin, cos, min, max, abs, hypot, exp, floor } = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const now = () => performance.now() / 1000;

/* ───────── page parts that need no 3D */
const bar = $('#bar'), paper = $('.paper'), steps = $$('.step'), stage = $('#stage');
const ua = navigator.userAgent, mine = /Android|iPhone|iPad/.test(ua) ? 'android' : /Mac/.test(ua) ? 'mac' : /Linux|X11/.test(ua) ? 'linux' : 'windows';
$$('.os > div').forEach(d => d.classList.toggle('mine', d.dataset.os === mine));
let step = 'hero', stepAt = now();
const vol = { music: 0.8, video: 0.3 };
for (const k of ['music', 'video']) {
  const e = $('#vol-' + k), set = () => { vol[k] = e.value / 100; e.style.setProperty('--v', `calc(16px + ${e.value / 100} * (100% - 32px))`); };
  e.addEventListener('input', set); set();
}
const demo = { note: 'message', at: now(), torch: false, rotate: false, dark: false, touched: false };
function show(name) {
  if (['message', 'call', 'copy'].includes(name)) { demo.note = name; demo.at = now(); }
  else if (name === 'tidy') windows.forEach(w => { w.moved = null; });
  else { const on = !demo[name]; demo.torch = demo.rotate = false; if (name !== 'dark') demo.dark = false; demo[name] = on; }
  $$('[data-do]').forEach(b => { if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(b.dataset.do in demo ? demo[b.dataset.do] : b.dataset.do === demo.note)); });
}
const windows = [];
$$('[data-do]').forEach(b => b.addEventListener('click', () => { demo.touched = true; show(b.dataset.do); }));
function onScroll() {
  bar.classList.toggle('solid', paper.getBoundingClientRect().top < 72);
  const y = narrow.matches ? innerHeight * 0.72 : innerHeight * 0.5;
  const s = steps.find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; })?.dataset.step;
  if (s && s !== step) { step = s; stepAt = demo.at = now(); demo.touched = false; if (s !== 'controls' && (demo.torch || demo.rotate || demo.dark)) { demo.torch = demo.rotate = demo.dark = false; show(demo.note); } robotHop(); }
}
let hopAt = -9; function robotHop() { hopAt = now(); }
addEventListener('scroll', onScroll, { passive: true });

/* ───────── 3D */
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('flat'); onScroll(); return; }
const holder = $('#scene'), canvas = renderer.domElement; holder.append(canvas);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
const sky = new THREE.HemisphereLight('#fff4ec', '#e8501c', 0.9); scene.add(sky);
const sun = new THREE.DirectionalLight('#fff1e2', 2.5); sun.position.set(-3.5, 6.5, 5); sun.target.position.set(0.6, 0.6, 0); sun.castShadow = true;
sun.shadow.mapSize.set(narrow.matches ? 1024 : 2048, narrow.matches ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -4, near: 1, far: 18 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; scene.add(sun, sun.target);

const Geometry = Object.getPrototypeOf(THREE.PlaneGeometry), Attribute = Object.getPrototypeOf(new THREE.PlaneGeometry().attributes.position.constructor);
/* A slab with round corners and a soft edge. The front face alone is returned by face(). */
function outline(w, h, r, n = 10) {
  const o = [];
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([x, y, q]) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * PI / 2; o.push([x * (w / 2 - r) + r * cos(a), y * (h / 2 - r) + r * sin(a), cos(a), sin(a)]); } });
  return o;
}
function build(pos, nor, uv, idx) { const g = new Geometry(); const A = (a, n) => new Attribute(new Float32Array(a), n); g.setAttribute('position', A(pos, 3)); g.setAttribute('normal', A(nor, 3)); g.setAttribute('uv', A(uv, 2)); g.setIndex(idx); return g; }
function slab(w, h, d, r, b = min(d / 2, 0.03)) {
  const o = outline(w, h, r), n = o.length, pos = [], nor = [], uv = [], idx = [], rings = [], m = 4;
  for (let k = 0; k <= m; k++) { const a = k / m * PI / 2; rings.push([b * (1 - sin(a)), d / 2 - b * (1 - cos(a)), sin(a), cos(a)]); }
  for (let k = m; k >= 0; k--) { const a = k / m * PI / 2; rings.push([b * (1 - sin(a)), -d / 2 + b * (1 - cos(a)), sin(a), -cos(a)]); }
  rings.forEach(([inset, z, out, nz]) => o.forEach(([x, y, nx, ny]) => { pos.push(x - nx * inset, y - ny * inset, z); nor.push(nx * out, ny * out, nz); uv.push(x / w + 0.5, y / h + 0.5); }));
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, c = k * n + (i + 1) % n; idx.push(a, a + n, c, c, a + n, c + n); }
  for (const [k, z] of [[0, 1], [rings.length - 1, -1]]) { const c = pos.length / 3; pos.push(0, 0, z * d / 2); nor.push(0, 0, z); uv.push(0.5, 0.5); for (let i = 0; i < n; i++) { const a = k * n + i, e = k * n + (i + 1) % n; z > 0 ? idx.push(c, a, e) : idx.push(c, e, a); } }
  return build(pos, nor, uv, idx);
}
function face(w, h, r) {
  const o = outline(w, h, r), pos = [0, 0, 0], nor = [0, 0, 1], uv = [0.5, 0.5], idx = [];
  o.forEach(([x, y], i) => { pos.push(x, y, 0); nor.push(0, 0, 1); uv.push(x / w + 0.5, y / h + 0.5); idx.push(0, i + 1, (i + 1) % o.length + 1); });
  return build(pos, nor, uv, idx);
}
const std = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return { c, g: c.getContext('2d'), t, w, h }; }
const lit = t => { const m = new THREE.MeshBasicMaterial({ map: t }); m.toneMapped = false; return m; };
const flat = (g, m, z) => { const o = new THREE.Mesh(g, m); o.position.z = z; return o; };

/* drawing on the screens */
const FONT = 'Figtree, "Segoe UI", system-ui, sans-serif';
function box(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
function dot(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); }
function txt(g, s, x, y, size, color = '#fff', weight = 500, align = 'left') { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
const ICONS = {
  phone: 'M22 17v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 1.700c.1 1 .4 2 .7 2.800a2 2 0 0 1-.5 2L8 9.700a16 16 0 0 0 6 6l1.200-1.200a2 2 0 0 1 2-.5c.9.3 1.900.6 2.800.7A2 2 0 0 1 22 17z',
  chat: 'M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5zM9 12h.01M13 12h.01M17 12h.01', camera: 'M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  play: 'M7 4l13 8-13 8z', music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', folder: 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c5 6 5 14 0 20M12 2c-5 6-5 14 0 20', gear: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6', mail: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6',
  photo: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.500 7a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M21 15l-5-5L5 21', pin: 'M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2',
  game: 'M6 12h4M8 10v4M15 13h.01M18 11h.01M17.300 5H6.700a4 4 0 0 0-4 3.600C2.600 9.400 2 14.500 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.400-1.400A2 2 0 0 1 9.800 16h4.400a2 2 0 0 1 1.400.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.500-.6-6.600-.7-7.400A4 4 0 0 0 17.300 5z', note: 'M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 11h8M8 15h8',
  torch: 'M7 3h10v4l-2 3v11H9V10L7 7zM7 7h10M12 13v2', turn: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', screen: 'M4 4h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 20h8M12 16v4'
}, paths = {};
function ico(g, name, cx, cy, size, color, width = 2.2) { const p = paths[name] ||= new Path2D(ICONS[name]); g.save(); g.translate(cx - size / 2, cy - size / 2); g.scale(size / 24, size / 24); g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; if (name === 'play') { g.fillStyle = color; g.fill(p); } g.stroke(p); g.restore(); }
const APPS = [['Phone', 'phone', '#17b157'], ['Messages', 'chat', '#2664ec'], ['Camera', 'camera', '#1c1a22'], ['Videos', 'play', '#ef2f3c'], ['Music', 'music', '#ea3479'], ['Files', 'folder', '#f29a1f'], ['Browser', 'globe', '#1d8fe0'], ['Settings', 'gear', '#6c6b78'],
  ['Mail', 'mail', '#ea4a1c'], ['Photos', 'photo', '#8038e8'], ['Maps', 'pin', '#12a25f'], ['Clock', 'clock', '#1c1a22'], ['Games', 'game', '#5b2fd8'], ['Notes', 'note', '#f0892a']];
function app(g, i, cx, cy, s, label = true) { const [n, ic, c] = APPS[i]; box(g, cx - s / 2, cy - s / 2, s, s, s * 0.27, c); ico(g, ic, cx, cy, s * 0.56, '#fff'); if (label) txt(g, n, cx, cy + s * 0.76, s * 0.25, '#fff', 500, 'center'); }
const pics = {};
const load = Object.entries(DEX_PICTURES).map(([k, src]) => { const i = new Image(); i.src = src; pics[k] = i; return i.decode().catch(() => {}); });

/* ───────── the things on the stage */
const world = new THREE.Group(); scene.add(world);
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.ShadowMaterial()); floorMesh.rotation.x = -PI / 2; floorMesh.receiveShadow = true; scene.add(floorMesh);
/* pose: x y z, rx ry rz, scale. Every thing glides to the pose of the current step. */
const things = [];
function thing(parts, first) { const g = new THREE.Group(); g.add(...parts); world.add(g); const t = { g, to: first, at: [...first] }; things.push(t); return t; }
const plinth = thing([mesh(new THREE.RoundedBoxGeometry(3.9, 0.5, 1.2, 4, 0.05), std('#ec4a12', 0.65))], [1.35, 0.25, -0.35, 0, 0, 0, 1]);
const live = sheet(1280, 720), home = sheet(1600, 900), screenMat = lit(home.t);
const bezel = std('#17161a', 0.4, 0.4);
const monitor = thing([
  mesh(slab(3.3, 1.9, 0.07, 0.05, 0.015), bezel), flat(face(3.22, 1.811, 0.03), screenMat, 0.0362),
  mesh(new THREE.RoundedBoxGeometry(0.1, 0.1, 0.34, 3, 0.02), bezel, -1.05, -0.97), mesh(new THREE.RoundedBoxGeometry(0.1, 0.1, 0.34, 3, 0.02), bezel, 1.05, -0.97)
], [1.35, 1.5, -0.35, 0, -0.1, 0, 1]);
const PH = sheet(narrow.matches ? 540 : 720, narrow.matches ? 1170 : 1560), phoneMat = lit(PH.t), metal = std('#3a3a42', 0.3, 0.8), glass = std('#0c0c10', 0.15, 0.2);
const lens = new THREE.MeshBasicMaterial({ color: '#4a443c' });
const back = [mesh(new THREE.RoundedBoxGeometry(0.3, 0.34, 0.03, 3, 0.014), std('#2b2b32', 0.35, 0.6), 0.2, 0.56, -0.05)];
for (const [x, y] of [[0.27, 0.64], [0.27, 0.49]]) { const l = mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 32), glass, x, y, -0.07); l.rotation.x = PI / 2; back.push(l); }
const flash = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 12), lens); flash.position.set(0.13, 0.63, -0.066); back.push(flash);
const glowSheet = sheet(256, 256); { const r = glowSheet.g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, '#fffbe8ff'); r.addColorStop(0.12, '#fff4c8cc'); r.addColorStop(0.4, '#ffe49a40'); r.addColorStop(1, '#ffe08a00'); glowSheet.g.fillStyle = r; glowSheet.g.fillRect(0, 0, 256, 256); }
const glowMat = new THREE.MeshBasicMaterial({ map: glowSheet.t, transparent: true, depthWrite: false, opacity: 0 }); const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), glowMat); glow.position.set(0.13, 0.63, -0.12); glow.rotation.y = PI; back.push(glow);
const torch = new THREE.PointLight('#fff0c4', 0, 6, 1.6); torch.position.set(0.13, 0.63, -0.5); back.push(torch);
const phone = thing([mesh(slab(0.8, 1.7, 0.085, 0.125, 0.03), metal), flat(face(0.745, 1.614, 0.098), phoneMat, 0.0436), ...back,
  mesh(new THREE.RoundedBoxGeometry(0.016, 0.2, 0.034, 2, 0.007), metal, 0.402, 0.3), mesh(new THREE.RoundedBoxGeometry(0.016, 0.11, 0.034, 2, 0.007), metal, 0.402, 0.05)], [-1.25, 0.87, 0.35, -0.05, 0.32, 0.04, 1]);

/* the robot */
const green = std('#1ec48b', 0.32), eyeMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f0e', roughness: 0.12, clearcoat: 1 }), white = new THREE.MeshBasicMaterial({ color: '#fff' });
const dome = mesh(new THREE.LatheGeometry([...Array(28)].map((_, i) => i < 6 ? { x: 0.4 + 0.045 * sin(i / 5 * PI / 2) - 0.02 * (1 - i / 5), y: 0.05 * (i / 5) } : { x: 0.425 * cos((i - 5) / 22 * PI / 2), y: 0.05 + 0.41 * sin((i - 5) / 22 * PI / 2) }).map(p => new THREE.Vector2(p.x, p.y)), 56), green);
const under = mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.01, 48), green, 0, 0.004), eyes = [];
const robotParts = [dome, under];
for (const s of [-1, 1]) {
  const a = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 16), green, s * 0.215, 0.475); a.rotation.z = -s * 0.5; const tip = mesh(new THREE.SphereGeometry(0.02, 16, 12), green, s * 0.263, 0.563); robotParts.push(a, tip);
  const e = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 28, 20), eyeMat); ball.scale.set(0.82, 1.08, 0.42);
  const hi = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 10), white), lo = new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 8), white); hi.position.set(-0.018, 0.034, 0.028); lo.position.set(0.02, -0.03, 0.028);
  e.add(ball, hi, lo); e.position.set(s * 0.15, 0.22, 0.352); e.rotation.set(-0.38, s * 0.4, 0); e.traverse(o => { o.castShadow = false; }); eyes.push(e); robotParts.push(e);
}
const robot = thing(robotParts, [-0.42, 0, 0.75, 0, 0.1, 0, 1]);

/* app tiles that walk from the phone to the screen */
const TILES = [5, 1, 0, 4, 3, 10, 12].map((i, k) => {
  const s = sheet(192, 192); s.g.fillStyle = APPS[i][2]; s.g.fillRect(0, 0, 192, 192); ico(s.g, APPS[i][1], 96, 96, 104, '#fff', 2.4);
  const m = std('#fff', 0.35); m.map = s.t; const body = mesh(slab(0.32, 0.32, 0.09, 0.085, 0.035), std(APPS[i][2], 0.35)), f = flat(face(0.25, 0.25, 0.055), m, 0.0455);
  const g = new THREE.Group(); g.add(body, f); g.scale.setScalar(0); world.add(g); return { g, k };
});

/* panels that float in front of the screen */
function pane(w, h, s, r = 0.03) { const m = lit(s.t), t = thing([mesh(slab(w, h, 0.03, r, 0.008), std('#1b1a20', 0.4, 0.2)), flat(face(w - 0.004, h - 0.004, r), m, 0.0156)], [-1.25, 0.9, 0.3, 0, 0.3, 0, 0]); return Object.assign(t, { s, w, h }); }
const PW = [['apps', 1.17, 1.38, 719, 848], ['translate', 0.62, 1.51, 348, 848], ['clock', 0.62, 1.51, 348, 848]];
PW.forEach(([k, w, h, cw, ch], i) => { const s = sheet(cw, ch), p = pane(w, h, s, 0.022); p.pic = k; p.i = i; p.lean = 0; windows.push(p); });
const controls = pane(1.12, 1.6, sheet(844, 1206), 0.04), card = pane(1.3, 0.62, sheet(1040, 496), 0.06), mixer = pane(1.4, 0.9, sheet(1120, 720), 0.06), chip = pane(0.62, 0.17, sheet(496, 136), 0.06);
/* sound */
const barMat = std('#fff', 0.4), bars = [...Array(24)].map((_, i) => { const first = i < 12, m = mesh(new THREE.RoundedBoxGeometry(0.085, 1, 0.085, 3, 0.03), first ? green : barMat, (first ? 0.42 : 1.8) + (i % 12) * 0.108, 0, 0.85); m.scale.y = 0.001; world.add(m); return m; });
/* keys: they stand on a wedge that leans to the viewer, so the letters can be read */
const padMat = std('#fff', 0.5), pad = new THREE.Group(); pad.position.set(0.95, 0.3, 1.2); pad.rotation.x = 0.72; pad.add(mesh(new THREE.RoundedBoxGeometry(2.0, 0.1, 0.98, 4, 0.045), padMat, 0.12, 0, -0.18)); pad.scale.setScalar(0); world.add(pad);
const keys = [['w', -0.2, -0.38], ['a', -0.6, 0.02], ['s', -0.2, 0.02], ['d', 0.2, 0.02], ['f', 0.84, 0.02]].map(([k, x, z]) => {
  const s = sheet(160, 160); s.g.fillStyle = '#fff'; s.g.fillRect(0, 0, 160, 160); const m = std('#fff', 0.4); m.map = s.t;
  const cap = mesh(new THREE.RoundedBoxGeometry(0.34, 0.2, 0.34, 4, 0.05), std('#fff', 0.4)), top = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), m); top.rotation.x = -PI / 2; top.position.y = 0.1015; const g = new THREE.Group(); g.add(cap, top); g.position.set(x, 0.14, z); pad.add(g); return { k, g, s, down: 0 };
});

/* ───────── light and dark: the page's mode also changes the light on the stage */
function theme() {
  const dark = document.documentElement.dataset.theme !== 'light', f = floorMesh.material;
  f.color.set(dark ? '#000000' : '#5e2a12'); f.opacity = dark ? 0.55 : 0.26; sky.intensity = dark ? 0.55 : 1; sky.groundColor.set(dark ? '#3a1c10' : '#f0b596'); sun.intensity = dark ? 2.1 : 2.6; scene.environmentIntensity = dark ? 0.5 : 0.6;
  bezel.color.set(dark ? '#3d3b43' : '#1b1a1e'); metal.color.set(dark ? '#77767f' : '#44434b'); barMat.color.set(dark ? '#f8f1ee' : '#260b02'); padMat.color.set(dark ? '#54423a' : '#3a1a0e');
}
theme(); new MutationObserver(theme).observe(document.documentElement, { attributeFilter: ['data-theme'] });

/* ───────── steps */
const VIEW = { // what the camera looks at, how much must fit, turn and height
  hero: [0.86, 1.24, 0, 4.15, 2.7, -0.08, 0.13], windows: [0.98, 1.3, 0.2, 4.2, 2.6, 0.02, 0.1], messages: [0.88, 1.28, 0, 4.15, 2.5, -0.1, 0.1], sound: [0.9, 1.12, 0.2, 4.2, 2.6, 0.06, 0.2],
  controls: [0.15, 1.05, 0.6, 3.1, 2.2, 0.0, 0.1], game: [0.78, 1.02, 0.4, 4.3, 2.8, 0.03, 0.24], tv: [1.2, 1.42, 0, 5.2, 3.2, 0.06, 0.18]
};
const HIDE = [-0.72, 1.0, 0.36, 0, 0.3, 0, 0];
function poses(t) {
  const s = step, age = t - stepAt;
  const music = s === 'sound' && !calm ? vol.music * abs(sin(t * 5.200)) : 0;
  phone.to = { hero: [-0.72, 0.87, 0.5, -0.05, 0.26, 0.04, 1], windows: [-0.72, 0.87, 0.35, -0.05, 0.28, 0.03, 1], messages: [-0.7, 0.87, 0.55, -0.05, 0.3, 0.03, 1], sound: [-0.72, 0.87, 0.45, -0.05, 0.3, 0.03, 1],
    controls: demo.rotate ? [-0.32, 0.95, 0.95, -0.05, 0.2, PI / 2, 0.84] : [-0.75, 0.92, 0.95, -0.05, demo.torch ? PI + 0.42 : 0.26, 0.02, 1.06], game: [-0.55, 0.45, 0.75, -0.16, 0.24, PI / 2, 1], tv: [-0.75, 0.72, 1.35, -0.62, 0.24, 0.05, 1] }[s];
  if (s === 'messages' && t - demo.at < 0.7 && !calm) phone.to = [phone.to[0] + 0.02 * sin(t * 70), ...phone.to.slice(1)];
  monitor.to = s === 'tv' ? [1.5, 1.93, -0.6, 0, -0.1, 0, 1.36] : [1.35, 1.5, -0.35, 0, -0.1, 0, 1];
  plinth.to = s === 'tv' ? [1.5, 0.25, -0.6, 0, 0, 0, 1.0] : [1.35, 0.25, -0.35, 0, 0, 0, 1];
  const hop = calm ? 0 : max(0, sin(clamp((t - hopAt) / 0.5) * PI)) * 0.22;
  robot.to = { hero: [0.18, 0, 0.95, 0, 0.05, 0, 1.05], windows: [-0.1, 0, 1.15, 0, 0.3, 0, 0.8], messages: [0.18, 0, 1.0, 0, 0.12, 0, 1], sound: [-0.12, 0, 1.15, 0, 0.12, 0.16 * music, 0.95], controls: [0.02, 0, 1.55, 0, -0.35, 0, 0.62], game: [2.72, 0, 0.75, 0, -0.45, 0, 0.8], tv: [1.0, 0, 1.15, 0, 2.6, 0, 1] }[s];
  robot.to = robot.to.map((v, i) => i === 1 ? v + hop + music * 0.08 : v);
  const spots = [[0.62, 1.38, 0.3, 0, 0.05, 0, 1], [1.68, 1.36, 0.62, 0, -0.04, 0, 1], [2.42, 1.5, 0.3, 0, -0.14, 0, 1]];
  windows.forEach((w, i) => {
    if (s !== 'windows' || (age < i * 0.22 && !calm)) { w.to = HIDE; return; }
    const p = w.moved || spots[i], held = drag?.w === w; w.lean *= 0.9;
    w.to = [p[0], p[1] + (held || calm ? 0 : 0.015 * sin(t * 1.300 + i * 2)), p[2] + (held ? 0.12 : 0), 0, p[4] + clamp(w.lean * 0.6, -0.35, 0.35), 0, 1];
  });
  controls.to = s === 'controls' ? [0.95, 1.22, 0.7, 0, -0.16, 0, 1] : [1.35, 1.4, -0.25, 0, -0.1, 0, 0];
  mixer.to = s === 'sound' ? [1.75, 1.62, 0.2, 0, -0.12, 0, 1] : [1.75, 1.6, -0.25, 0, -0.1, 0, 0];
  const copyWait = demo.note === 'copy' && t - demo.at < 1.5;
  card.to = s === 'messages' && !copyWait ? [1.75, 1.72, 0.32, 0, -0.14, 0, 1] : [2.2, 1.9, -0.25, 0, -0.1, 0, 0];
  const c = clamp((t - demo.at - 0.4) / 1.1), fly = s === 'messages' && demo.note === 'copy' && c < 1;
  chip.to = fly ? [mix(-0.6, 1.5, c), mix(1.0, 1.75, c) + 0.35 * sin(c * PI), mix(0.65, 0.3, c), 0, mix(0.3, -0.1, c), 0.12 * sin(c * PI), t - demo.at > 0.3 ? 1 : 0] : [c >= 1 ? 1.5 : -0.6, c >= 1 ? 1.75 : 1.0, 0.4, 0, 0, 0, 0];
}

/* ───────── what the screens show */
/* The leaves of the app's wallpaper, without the clock and icons that are in the same picture. */
function wallpaper(g, w, h, shade = 0) { const r = max(w / 556, h / 590), cw = w / r, ch = h / r; g.drawImage(pics.home, 1320 - cw / 2, 830 - ch, cw, ch, 0, 0, w, h); if (shade) { g.fillStyle = `rgba(6,20,34,${shade})`; g.fillRect(0, 0, w, h); } }
const time = () => { const d = new Date(); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
function phoneScreen(t) {
  const { g, w, h } = PH, k = w / 360, H = h / k; g.save(); g.scale(k, k);
  const land = step === 'game' || (step === 'controls' && demo.rotate);
  if (step === 'controls' && demo.dark) { g.fillStyle = '#050506'; g.fillRect(0, 0, 360, H); }
  else if (land) {
    g.translate(360, 0); g.rotate(PI / 2);
    if (step === 'game') g.drawImage(live.c, 0, 0, H, 360);
    else { wallpaper(g, H, 360, 0.12); txt(g, time(), 56, 96, 72, '#fff', 600); for (let i = 0; i < 12; i++) app(g, i, 90 + (i % 6) * 120, 190 + floor(i / 6) * 106, 58); }
  } else if (step === 'tv') {
    g.fillStyle = '#15181c'; g.fillRect(0, 0, 360, H); txt(g, 'Touchpad', 180, 96, 26, '#fff', 600, 'center'); txt(g, 'Living room TV', 180, 130, 18, '#a9b0b8', 400, 'center'); box(g, 20, 170, 320, H - 280, 28, '#22272d');
    const x = 20 + 320 * (0.16 + 0.68 * tv.x), y = 170 + (H - 280) * (0.18 + 0.64 * tv.y); dot(g, x, y, 44, '#1ec48b40'); dot(g, x, y, 26, '#1ec48b'); ['◁', '○', '□'].forEach((s, i) => txt(g, s, 90 + i * 90, H - 56, 26, '#d6dbe0', 400, 'center'));
  } else {
    wallpaper(g, 360, H, 0.1); txt(g, time(), 28, 28, 15, '#fff', 600); box(g, 304, 21, 28, 14, 4, '#ffffff'); txt(g, time(), 28, 118, 68, '#fff', 600);
    box(g, 24, 176, 312, 50, 25, '#0c1c2c80'); txt(g, 'Search', 52, 202, 18, '#e4edf4', 400);
    for (let i = 0; i < 12; i++) app(g, i + 2, 64 + (i % 4) * 78, 290 + floor(i / 4) * 102, 54);
    box(g, 22, H - 112, 316, 84, 28, '#ffffff33'); [0, 1, 2, 3].forEach(i => app(g, i, 64 + i * 78, H - 70, 54, false));
    if (step === 'messages') { const a = clamp((t - demo.at) * 4), y = mix(-120, 52, a); if (demo.note === 'copy') { box(g, 110, 460, 140, 50, 16, '#17181c'); txt(g, 'Copied', 180, 486, 20, '#fff', 600, 'center'); } else { box(g, 14, y, 332, 92, 24, '#17181cf2'); dot(g, 56, y + 46, 24, demo.note === 'call' ? '#17b157' : '#2664ec'); ico(g, demo.note === 'call' ? 'phone' : 'chat', 56, y + 46, 24, '#fff'); txt(g, 'Maya', 94, y + 34, 19, '#fff', 600); txt(g, demo.note === 'call' ? 'Incoming call' : 'Are we still on for lunch?', 94, y + 60, 17, '#b9bec6', 400); } }
  }
  dot(g, land ? 26 : 180, land ? 180 : 26, 8, '#000'); g.restore(); PH.t.needsUpdate = true;
}
const tv = { x: 0.5, y: 0.5, at: -9 };
function tvScreen(t) {
  const { g } = live; wallpaper(g, 1280, 720, 0.34);
  if (t - tv.at > 3) { tv.x = 0.5 + 0.42 * sin(t * 0.55); tv.y = 0.56 + 0.3 * sin(t * 0.9 + 1); }
  txt(g, time(), 90, 116, 92, '#fff', 600); box(g, 90, 190, 1100, 60, 30, '#0c1c2ca6'); txt(g, 'Search', 126, 221, 24, '#e4edf4', 400);
  const px = 40 + tv.x * 1200, py = 40 + tv.y * 640;
  for (let i = 0; i < 14; i++) { const x = 150 + (i % 7) * 163, y = 340 + floor(i / 7) * 168, on = hypot(px - x, py - y) < 78; if (on) box(g, x - 72, y - 62, 144, 156, 28, '#ffffff33'); app(g, i, x, y, on ? 88 : 80); }
  g.save(); g.translate(px, py); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 42); g.lineTo(11, 32); g.lineTo(19, 49); g.lineTo(27, 45); g.lineTo(19, 29); g.lineTo(33, 28); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore();
}
/* the little game: collect the tiles */
const game = { x: 640, y: 380, vx: 0, vy: 0, a: 0, score: 0, coin: [900, 260, 4], dash: -9, at: -9 }, held = {};
function gameScreen(t, dt) {
  const { g } = live, G = game, on = k => !!held[k]; let ax = on('d') - on('a'), ay = on('s') - on('w');
  if (t - G.at > 3.5) { const dx = G.coin[0] - G.x, dy = G.coin[1] - G.y; ax = abs(dx) > 24 ? Math.sign(dx) : 0; ay = abs(dy) > 24 ? Math.sign(dy) : 0; keys.forEach(k => { k.auto = (k.k === 'd' && ax > 0) || (k.k === 'a' && ax < 0) || (k.k === 's' && ay > 0) || (k.k === 'w' && ay < 0); }); } else keys.forEach(k => { k.auto = false; });
  const boost = t - G.dash < 0.28 ? 3 : 1, n = hypot(ax, ay) || 1; G.vx = mix(G.vx, ax / n * 330 * boost, clamp(dt * 9)); G.vy = mix(G.vy, ay / n * 330 * boost, clamp(dt * 9));
  G.x = clamp(G.x + G.vx * dt, 70, 1210); G.y = clamp(G.y + G.vy * dt, 110, 650);
  if (hypot(G.x - G.coin[0], G.y - G.coin[1]) < 74) { G.score++; G.coin = [160 + Math.random() * 960, 170 + Math.random() * 300, floor(Math.random() * 14)]; }
  g.fillStyle = '#7cc36a'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#87cc75'; for (let i = 0; i < 16; i++) for (let j = i % 2; j < 9; j += 2) g.fillRect(i * 80, j * 80, 80, 80);
  dot(g, 0, 0, 170, '#4fa7d8'); dot(g, 1280, 60, 130, '#4fa7d8'); [[330, 150], [1090, 420], [520, 610], [820, 130]].forEach(([x, y]) => { dot(g, x + 8, y + 14, 44, '#00000022'); dot(g, x, y, 44, '#2f8f4e'); dot(g, x - 12, y - 14, 26, '#3da85f'); });
  const b = calm ? 0 : 6 * sin(t * 5); g.beginPath(); g.ellipse(G.coin[0], G.coin[1] + 46, 34, 10, 0, 0, 7); g.fillStyle = '#00000026'; g.fill(); app(g, G.coin[2], G.coin[0], G.coin[1] + b, 72, false);
  g.save(); g.translate(G.x, G.y); g.beginPath(); g.ellipse(0, 36, 52, 14, 0, 0, 7); g.fillStyle = '#00000030'; g.fill(); g.rotate(clamp(G.vx / 1600, -0.25, 0.25)); g.strokeStyle = g.fillStyle = '#17a876'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -28); g.lineTo(-36, -52); g.moveTo(24, -28); g.lineTo(36, -52); g.stroke(); g.beginPath(); g.arc(0, 30, 54, PI, 0); g.roundRect(-54, 28, 108, 10, 5); g.fillStyle = '#1ec48b'; g.fill(); const lx = clamp(G.vx / 40, -8, 8); dot(g, -18 + lx, 6, 8, '#0b0f0e'); dot(g, 18 + lx, 6, 8, '#0b0f0e'); g.restore();
  box(g, 540, 26, 200, 58, 29, '#0f2b18b3'); txt(g, `Apps: ${G.score}`, 640, 57, 28, '#fff', 600, 'center');
  /* the touches: a joystick for W A S D and a tap spot for F */
  g.lineWidth = 5; g.strokeStyle = '#ffffffcc'; dot(g, 190, 540, 112, '#0f2b1866'); g.beginPath(); g.arc(190, 540, 112, 0, 7); g.stroke(); [['W', 0, -84], ['A', -84, 0], ['S', 0, 84], ['D', 84, 0]].forEach(([k, x, y]) => txt(g, k, 190 + x, 541 + y, 28, '#fff', 600, 'center')); dot(g, 190 + ax / n * 44, 540 + ay / n * 44, 42, ax || ay ? '#ff7a45' : '#ffffffd9');
  const f = on('f') || t - G.dash < 0.2; dot(g, 1100, 560, 72, f ? '#ff7a45' : '#0f2b1866'); g.beginPath(); g.arc(1100, 560, 72, 0, 7); g.stroke(); txt(g, 'F', 1100, 552, 40, '#fff', 600, 'center'); txt(g, 'Dash', 1100, 590, 22, '#fff', 500, 'center');
}
function drawControls() {
  const { g } = controls.s; g.drawImage(pics.controls, 0, 0, 844, 1206);
  const sw = (x, y, on, i) => { dot(g, x, y, 57, on ? '#fff' : '#26313a'); ico(g, i, x, y, 50, on ? '#17181c' : '#fff'); };
  sw(682, 471, demo.torch, 'torch'); sw(157, 471, demo.rotate, 'turn'); sw(157, 654, !demo.dark, 'screen'); controls.s.t.needsUpdate = true;
}
function drawCard(t) {
  const { g } = card.s, a = t - demo.at; g.fillStyle = '#1b1c21'; g.fillRect(0, 0, 1040, 496); const call = demo.note === 'call', copy = demo.note === 'copy';
  dot(g, 116, 116, 60, call ? '#17b157' : copy ? '#f0892a' : '#2664ec'); ico(g, call ? 'phone' : copy ? 'note' : 'chat', 116, 116, 60, '#fff');
  txt(g, copy ? 'Notes on your computer' : 'Maya', 212, 90, 46, '#fff', 600); txt(g, call ? 'Incoming call from your phone' : copy ? 'Pasted from your phone' : 'Are we still on for lunch?', 212, 146, 36, '#b9bec6', 400);
  if (call) { box(g, 56, 300, 448, 128, 40, '#e5383b'); box(g, 536, 300, 448, 128, 40, '#17a552'); txt(g, 'Decline', 280, 366, 42, '#fff', 600, 'center'); txt(g, 'Answer', 760, 366, 42, '#fff', 600, 'center'); }
  else { const s = copy ? '12 Lake Road, 1:30 PM' : 'Yes, see you at one', n = copy || calm ? s.length : floor(clamp((a - 1.200) / 1.600) * s.length), sent = !copy && a > 3.300; box(g, 56, 300, copy ? 928 : 700, 128, 40, '#2c2e35'); txt(g, n ? s.slice(0, n) + (!copy && !sent && t % 1 < 0.5 ? '|' : '') : 'Reply', 100, 366, 42, n ? '#fff' : '#8d939c', 400); if (!copy) { box(g, 784, 300, 200, 128, 40, sent ? '#17a552' : '#2664ec'); txt(g, sent ? 'Sent' : 'Send', 884, 366, 42, '#fff', 600, 'center'); } }
  card.s.t.needsUpdate = true;
}
function drawMixer(t) {
  const { g } = mixer.s; g.fillStyle = '#1b1c21'; g.fillRect(0, 0, 1120, 720); txt(g, 'App audio', 64, 84, 48, '#fff', 600);
  [['Music', 'music', '#ea3479', vol.music, '#1ec48b'], ['Video', 'play', '#ef2f3c', vol.video, '#fff']].forEach(([n, i, c, v, col], k) => { const y = 170 + k * 260; box(g, 64, y, 100, 100, 28, c); ico(g, i, 114, y + 50, 54, '#fff'); txt(g, n, 196, y + 50, 42, '#fff', 500); txt(g, `${Math.round(v * 100)}%`, 1056, y + 50, 40, '#b9bec6', 500, 'right'); box(g, 64, y + 130, 992, 72, 36, '#33353d'); box(g, 64, y + 130, 72 + 920 * v, 72, 36, col); });
  mixer.s.t.needsUpdate = true;
}

/* ───────── pointer: drag windows, press keys, use the switches */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mouse = { x: 0, y: 0 }; let drag = null, keyDown = null;
function aim(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(ndc, cam); }
const onPlane = z => { const { origin: o, direction: d } = ray.ray, k = (z - o.z) / d.z; return [o.x + d.x * k, o.y + d.y * k]; };
function pick() {
  const list = step === 'windows' ? windows.map(w => [w.g, w]) : step === 'game' ? keys.map(k => [k.g, k]) : step === 'controls' ? [[controls.g, controls]] : []; list.push([robot.g, robot]);
  let best = null; for (const [g, o] of list) { const h = ray.intersectObject(g, true)[0]; if (h && (!best || h.distance < best.h.distance)) best = { o, h }; } return best;
}
canvas.addEventListener('pointerdown', e => {
  aim(e); const p = pick(); if (!p) return;
  if (p.o === robot) return robotHop();
  if (step === 'windows') { const [x, y] = onPlane(p.o.at[2]); drag = { w: p.o, dx: p.o.at[0] - x, dy: p.o.at[1] - y, z: p.o.at[2] }; const zs = windows.map(w => (w.moved || w.to)[2]); drag.z = min(max(...zs) + 0.06, 0.9); canvas.setPointerCapture(e.pointerId); }
  else if (step === 'game') { keyDown = p.o; press(p.o.k, true); canvas.setPointerCapture(e.pointerId); }
  else if (step === 'controls' && p.h.uv) { const x = p.h.uv.x, y = 1 - p.h.uv.y, near = (a, b) => hypot((x - a) * 0.7, y - b) < 0.07, d = near(0.81, 0.39) ? 'torch' : near(0.186, 0.39) ? 'rotate' : near(0.186, 0.542) ? 'dark' : ''; if (d) { demo.touched = true; show(d); } }
});
addEventListener('pointermove', e => {
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
  if (step === 'tv' && e.pointerType === 'mouse' && e.clientX > room.x - room.w / 2) { const r = canvas.getBoundingClientRect(); tv.x = clamp((e.clientX - r.left - room.x + room.w * 0.25) / (room.w * 0.72)); tv.y = clamp((e.clientY - r.top) / r.height * 1.2 - 0.1); tv.at = now(); }
  if (drag) { aim(e); const [x, y] = onPlane(drag.z), w = drag.w, nx = clamp(x + drag.dx, -1.4, 3.2), ny = clamp(y + drag.dy, 0.75, 2.4); w.lean += clamp((nx - (w.moved || w.at)[0]) * 3, -0.3, 0.3); w.moved = [nx, ny, drag.z, 0, 0, 0, 1]; }
  else if (e.target === canvas && e.pointerType === 'mouse') { aim(e); canvas.style.cursor = pick() ? (step === 'windows' ? 'grab' : 'pointer') : ''; }
}, { passive: true });
const drop = () => { drag = null; if (keyDown) { press(keyDown.k, false); keyDown = null; } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
/* On touch screens the page scrolls, except when a finger starts on something that can be moved or pressed. */
canvas.addEventListener('touchstart', e => { if (step !== 'windows' && step !== 'game') return; aim(e.touches[0]); const p = pick(); if (p && p.o !== robot) e.preventDefault(); }, { passive: false });
function press(k, on) { held[k] = on; if (on) { game.at = now(); if (k === 'f') game.dash = now(); } }
const typing = e => e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName);
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (step === 'game' && !typing(e) && 'wasdf'.includes(k) && k.length === 1) { if (!e.repeat) press(k, true); game.at = now(); } });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (held[k]) { held[k] = false; game.at = now(); } }); addEventListener('blur', () => { for (const k in held) held[k] = false; });

/* ───────── camera and frames */
let W = 1, H = 1; const room = { w: 1, x: 0 }; const view = [...VIEW.hero];
function size() { W = holder.clientWidth; H = holder.clientHeight; renderer.setPixelRatio(min(devicePixelRatio, narrow.matches ? 2 : 1.75)); renderer.setSize(W, H, false); canvas.style.width = canvas.style.height = '100%'; cam.aspect = W / H;
  /* the part of the page that belongs to the scene, see --pad and --scene in home.css */
  const pad = max(40, (W - 1400) / 2), small = narrow.matches; room.w = small ? W * 0.84 : (W - pad * 2) * 0.52; room.x = small ? W / 2 : W - pad - room.w / 2; onScroll(); }
new ResizeObserver(size).observe(holder);
function camera(k, t) {
  VIEW[step].forEach((v, i) => { view[i] = mix(view[i], v, k); });
  const [x, y, z, w, h, yaw, pitch] = view, small = narrow.matches, tan = Math.tan(cam.fov * PI / 360), free = room.w / W, top = small ? 0.7 : 0.84;
  const d = max(w / free / (2 * tan * cam.aspect), h / top / (2 * tan)), a = yaw + (small || calm ? 0 : mouse.x * 0.05), b = pitch + (small || calm ? 0 : mouse.y * 0.025);
  cam.position.set(x + d * sin(a) * cos(b), y + d * sin(b), z + d * cos(a) * cos(b)); cam.lookAt(x, y, z);
  cam.setViewOffset(W, H, W / 2 - room.x, small ? -H * 0.03 : -H * 0.02, W, H); cam.updateProjectionMatrix();
}
let last = now(), visible = true, ready = false, drawnHome = false, phoneKey = '', seen = '';
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
const auto = { messages: ['message', 'call', 'copy'], controls: ['torch', 'torch', 'rotate', 'rotate', 'dark', 'dark'] };
let autoAt = 0, autoN = 0;
function frame() {
  requestAnimationFrame(frame); if (!visible || !ready || document.hidden) { last = now(); return; }
  const t = now(), dt = min(t - last, 0.05); last = t; const k = calm ? 1 : 1 - exp(-dt * 5.500);
  if (seen !== step) { seen = step; autoAt = t + (step === 'messages' ? 5.5 : 1.6); autoN = step === 'messages' ? 1 : 0; }
  if (auto[step] && !demo.touched && !calm && t > autoAt) { const l = auto[step]; show(l[autoN++ % l.length]); autoAt = t + (step === 'messages' ? 5 : autoN % 2 ? 2.6 : 1.1); }
  poses(t);
  for (const o of things) { const fast = drag?.w === o ? 1 - exp(-dt * 24) : o === robot || o === chip ? 1 - exp(-dt * 14) : k; o.to.forEach((v, i) => { o.at[i] = mix(o.at[i], v, calm ? 1 : fast); }); const a = o.at; o.g.position.set(a[0], a[1], a[2]); o.g.rotation.set(a[3], a[4], a[5]); o.g.scale.setScalar(max(a[6], 0.0001)); o.g.visible = a[6] > 0.01; }
  /* robot: looks at the pointer and blinks */
  const blink = !calm && t % 4.300 < 0.13 ? 0.12 : 1; eyes.forEach((e, i) => { e.scale.y = mix(e.scale.y, blink, 0.6); e.position.x = (i ? 1 : -1) * 0.15 + (narrow.matches ? 0.012 * sin(t * 0.8) : mouse.x * 0.018); e.position.y = 0.22 - (narrow.matches ? 0 : mouse.y * 0.014); });
  if (step !== 'tv' && !narrow.matches) robot.g.rotation.y += mouse.x * 0.22;
  TILES.forEach(({ g, k: i }) => {
    const u = calm ? 0.2 + i * 0.1 : (t * 0.075 + i / TILES.length) % 1, on = step === 'hero' ? 1 : 0, e = u * u * (3 - 2 * u), s = on * min(1, u * 9) * clamp((1 - u) * 9);
    g.position.set(mix(-0.7, 0.55 + (i * 1.700 % 2), e), mix(1.0, 1.15 + (i * 0.37 % 0.7), e) + 0.75 * sin(e * PI), mix(0.5, -0.26, e) + 0.45 * sin(e * PI)); g.rotation.set(0.15 * sin(t + i), mix(0.5, -0.1, e) + 0.3 * sin(t * 0.7 + i * 2), 0.18 * sin(t * 0.9 + i)); g.scale.setScalar(max(0.0001, mix(g.scale.x, s, calm ? 1 : 0.2))); g.visible = g.scale.x > 0.01;
  });
  bars.forEach((b, i) => { const v = i < 12 ? vol.music : vol.video, beat = calm ? 0.6 : 0.35 + 0.65 * abs(sin(t * (i < 12 ? 3.100 : 4.300) + i * 0.9) * cos(t * 1.700 + i * 1.300)), h = step === 'sound' ? 0.05 + v * 0.62 * beat : 0; b.scale.y = max(0.001, mix(b.scale.y, h, calm ? 1 : 0.22)); b.position.y = b.scale.y / 2; b.visible = b.scale.y > 0.004; });
  keys.forEach(q => { q.down = mix(q.down, held[q.k] || q.auto ? 1 : 0, 0.4); q.g.position.y = 0.14 - q.down * 0.06; });
  pad.scale.setScalar(max(0.0001, mix(pad.scale.x, step === 'game' ? 1 : 0, calm ? 1 : 0.14))); pad.visible = pad.scale.x > 0.01;
  const light = step === 'controls' && demo.torch ? 1 : 0; glowMat.opacity = mix(glowMat.opacity, light, calm ? 1 : 0.12); torch.intensity = glowMat.opacity * 5; lens.color.set(light ? '#fffbe8' : '#4a443c');
  if (step === 'game') gameScreen(t, dt); else if (step === 'tv') tvScreen(t);
  const moving = step === 'game' || step === 'tv'; if (moving) live.t.needsUpdate = true; if (screenMat.map !== (moving ? live.t : home.t)) screenMat.map = moving ? live.t : home.t;
  const pk = [step, demo.rotate, demo.dark, demo.note, time(), step === 'messages' && t - demo.at < 0.6 ? t : ''].join(); if (moving || pk !== phoneKey) { phoneKey = pk; phoneScreen(t); }
  if (step === 'messages') drawCard(t); if (step === 'sound') drawMixer(t); if (step === 'controls') drawControls();
  camera(calm ? 1 : 1 - exp(-dt * 3.500), t); renderer.render(scene, cam);
}
Promise.all([...load, document.fonts?.load(`600 20px Figtree`).catch(() => {})]).then(() => {
  home.g.drawImage(pics.home, 0, 0, 1600, 900); home.t.needsUpdate = true; windows.forEach(w => { w.s.g.drawImage(pics[w.pic], 0, 0, w.s.w, w.s.h); w.s.t.needsUpdate = true; });
  keys.forEach(({ k, s }) => { txt(s.g, k.toUpperCase(), 80, 86, 96, '#260b02', 600, 'center'); s.t.needsUpdate = true; });
  { const { g } = chip.s; g.fillStyle = '#fff'; g.fillRect(0, 0, 496, 136); txt(g, '12 Lake Road, 1:30 PM', 248, 72, 42, '#260b02', 600, 'center'); chip.s.t.needsUpdate = true; } drawControls();
  ready = true; size();
});
requestAnimationFrame(frame);
})();
