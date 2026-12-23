// Phone viewer for meshes published from CAD Markup (see publish.mjs for the file format).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const DEFAULT = [0.72, 0.75, 0.8];
const PALETTE = ['#5b9cff', '#f2a65a', '#6cc58c', '#e06c75', '#c678dd', '#56b6c2', '#e5c07b', '#98a2b3',
  '#ff8fb1', '#8fd3ff', '#b5e48c', '#ffd166'];

let index = [], key = null, fromList = false, open = false;

// ---------- encryption (see publish.mjs) ----------
// The derived AES key (not the password) is kept in localStorage, tagged with the salt, so a
// password change on the laptop asks for the new one.
const STORE = 'cad-viewer.key';
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Where the published files come from. On the live site, try the fast mirrors of the repo first
// (github.io itself can crawl at 20 KB/s), then the site. Locally, only the site.
const LIVE = location.hostname === '6s1p.github.io';
const RAW = 'https://raw.githubusercontent.com/6S1P/6S1P.github.io/main/cad-viewer/';
const JSD = 'https://gcore.jsdelivr.net/gh/6S1P/6S1P.github.io@main/cad-viewer/';
const STALL_MS = 8000; // give up on a source that sends nothing for this long

// Fetch a published file. mutable: key.json / index.enc (same name, new content), so bypass caches;
// models get a new name on every publish, so any cached copy is good.
async function fetchBytes(path, { mutable = false, total = 0, onProgress } = {}) {
  const urls = !LIVE ? [path] : mutable ? [`${RAW}${path}?t=${Date.now()}`, path] : [RAW + path, JSD + path, path];
  let last;
  for (const url of urls) {
    try { return await fetchOne(url, mutable ? 'no-cache' : 'force-cache', total, onProgress); }
    catch (e) { last = e; }
  }
  throw last;
}

async function fetchOne(url, cache, total, onProgress) {
  const ctl = new AbortController();
  let timer = setTimeout(() => ctl.abort(), STALL_MS);
  try {
    const r = await fetch(url, { cache, signal: ctl.signal, credentials: 'omit' });
    if (!r.ok) throw new Error(`${url.split('?')[0].split('/').pop()}: ${r.status}`);
    total = Number(r.headers.get('content-length')) || total;
    const reader = r.body.getReader(), chunks = [];
    let got = 0;
    for (;;) {
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), STALL_MS);
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      onProgress?.(got, total);
    }
    const out = new Uint8Array(got);
    let o = 0;
    for (const c of chunks) { out.set(c, o); o += c.length; }
    return out.buffer;
  } catch (e) {
    throw e.name === 'AbortError' ? new Error('the connection stalled') : e;
  } finally {
    clearTimeout(timer);
  }
}

const gunzip = (buf) => new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const mb = (n) => (n / 1e6).toFixed(1);

async function decrypt(buf) {
  const b = new Uint8Array(buf);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12));
}

async function deriveKey(password, info) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(info.salt), iterations: info.iterations }, base, 256);
  return new Uint8Array(bits);
}

// Returns the decrypted index, or null when the key is missing or wrong.
async function tryKey(raw) {
  key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  try {
    return JSON.parse(new TextDecoder().decode(await decrypt(await fetchBytes('models/index.enc', { mutable: true }))));
  } catch (e) {
    if (e.name === 'OperationError') return null; // wrong key
    throw e;
  }
}

async function unlock() {
  let info;
  try { info = JSON.parse(new TextDecoder().decode(await fetchBytes('models/key.json', { mutable: true }))); }
  catch (e) { if (/: 404$/.test(e.message)) return []; throw e; } // 404: nothing published yet
  // Opened with `node publish.mjs --open`: the password is in key.json, no asking.
  if (typeof info.password === 'string') {
    if (location.hash.startsWith('#k=')) history.replaceState(null, '', location.pathname + location.search);
    const list = await tryKey(await deriveKey(info.password, info));
    if (list) { open = true; return list; }
  }
  // A password passed in the link (#k=…, from `node publish.mjs --unlock`) is used once and removed.
  const m = location.hash.match(/^#k=(.*)$/);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search);
    const raw = await deriveKey(decodeURIComponent(m[1]), info);
    const list = await tryKey(raw);
    if (list) { localStorage.setItem(STORE, JSON.stringify({ salt: info.salt, key: b64(raw) })); return list; }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && saved.salt === info.salt) {
      const list = await tryKey(unb64(saved.key));
      if (list) return list;
    }
  } catch { /* fall through to asking */ }
  localStorage.removeItem(STORE);
  return askPassword(info, Boolean(m));
}

function askPassword(info, badLink) {
  $('cards').textContent = '';
  $('lock').style.display = '';
  $('lockmsg').textContent = badLink ? 'That unlock link has an old or wrong password.' : '';
  return new Promise((resolve) => {
    $('lock').onsubmit = async (e) => {
      e.preventDefault();
      const pw = $('pw').value.trim();
      if (!pw) return;
      $('unlockbtn').disabled = true;
      $('lockmsg').textContent = 'Checking…';
      const raw = await deriveKey(pw, info);
      const list = await tryKey(raw).catch((err) => { $('lockmsg').textContent = err.message; return undefined; });
      $('unlockbtn').disabled = false;
      if (list === undefined) return;
      if (!list) { $('lockmsg').textContent = 'Wrong password.'; $('pw').select(); return; }
      localStorage.setItem(STORE, JSON.stringify({ salt: info.salt, key: b64(raw) }));
      $('lock').style.display = 'none';
      $('pw').value = '';
      resolve(list);
    };
    setTimeout(() => $('pw').focus(), 50);
  });
}

$('lockbtn').onclick = () => { localStorage.removeItem(STORE); location.hash = ''; location.reload(); };

// ---------- model list ----------
async function loadList() {
  try {
    index = await unlock();
  } catch (e) {
    $('cards').innerHTML = '<p class="empty"></p>';
    $('cards').firstChild.textContent = `Could not load the models (${e.message}).`;
    return;
  }
  index.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  $('lockbtn').style.display = key && index.length && !open ? '' : 'none';
  const cards = $('cards');
  cards.textContent = '';
  if (!index.length) { cards.innerHTML = '<p class="empty">No models yet. Run <code>node publish.mjs model.cad.json</code> on the laptop.</p>'; return; }
  for (const m of index) {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = '<b></b><span></span>';
    b.querySelector('b').textContent = m.name;
    const when = m.updated ? new Date(m.updated).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
    b.querySelector('span').textContent = [when, m.triangles ? `${(m.triangles / 1000).toFixed(0)}k triangles` : ''].filter(Boolean).join(' · ');
    b.onclick = () => { fromList = true; location.hash = encodeURIComponent(m.slug); };
    cards.appendChild(b);
  }
}

// ---------- 3D view ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;
renderer.setClearColor(0x16181d);
$('view').prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1e6);
camera.up.set(0, 0, 1); // CAD models are Z-up
scene.add(new THREE.HemisphereLight(0xffffff, 0x404650, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
camera.add(sun);
sun.position.set(0.5, 1, 0.8);
scene.add(camera);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.12;
controls.screenSpacePanning = true;

const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
const material = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.1, roughness: 0.6,
  side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const edgeMat = new THREE.LineBasicMaterial({ color: 0x0b0c10, transparent: true, opacity: 0.55 });

// root: the model; parts: one mesh per part when the model moves (they share the buffers of geo).
let root = null, geo = null, parts = [], edges = [], edgesOn = false, meta = null, colorMode = 'file', sectionAxis = -1, needsRender = true;
let motion = null; // {n, u, playing, dir, label}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  needsRender = true;
}
// Rotating the phone refits the view, until the user has moved it themselves.
let touched = false;
controls.addEventListener('start', () => { touched = true; });
addEventListener('resize', () => { resize(); if (!touched) fit(); });
controls.addEventListener('change', () => { needsRender = true; });
(function loop() {
  requestAnimationFrame(loop);
  if (motion?.playing) stepPlay();
  if (controls.update() || needsRender) { renderer.render(scene, camera); needsRender = false; }
})();

// Look from a fixed 3/4 direction and back off until all 8 bounding-box corners are on screen.
function fit() {
  if (!root) return;
  const box = modelBox();
  const c = box.getCenter(new THREE.Vector3());
  const back = new THREE.Vector3(1, -1.3, 0.9).normalize();
  const right = new THREE.Vector3().crossVectors(camera.up, back).normalize();
  const up = new THREE.Vector3().crossVectors(back, right);
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), th = tv * camera.aspect;
  let dist = 0;
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
    const z = p.dot(back);
    dist = Math.max(dist, z + Math.abs(p.dot(right)) / th, z + Math.abs(p.dot(up)) / tv);
  }
  dist = (dist || 1) * 1.08;
  camera.position.copy(c).addScaledVector(back, dist);
  camera.near = dist / 100; camera.far = dist * 100;
  camera.updateProjectionMatrix();
  controls.target.copy(c);
  controls.update();
  needsRender = true;
}

function modelBox() {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root);
}

function colorKey(f) {
  if (colorMode === 'feature') return f.feature || '';
  if (colorMode === 'component') return f.component || '';
  return null;
}

function applyColors() {
  const idx = geo.index.array, col = geo.attributes.color.array;
  const keys = new Map(), tmp = new THREE.Color();
  for (const f of meta.faces) {
    let rgb;
    const k = colorKey(f);
    if (k === null) rgb = f.color || DEFAULT;
    else if (!k) rgb = DEFAULT;
    else {
      if (!keys.has(k)) keys.set(k, tmp.set(PALETTE[keys.size % PALETTE.length]).toArray());
      rgb = keys.get(k);
    }
    for (let i = f.start; i < f.start + f.count; i++) {
      const v = idx[i] * 3;
      col[v] = rgb[0]; col[v + 1] = rgb[1]; col[v + 2] = rgb[2];
    }
  }
  geo.attributes.color.needsUpdate = true;
  needsRender = true;
}

async function openModel(slug) {
  const entry = index.find((m) => m.slug === slug);
  $('list').style.display = 'none';
  $('view').style.display = 'block';
  $('title').textContent = entry ? entry.name : slug;
  $('pick').textContent = '';
  $('loading').style.display = 'flex';
  resize();
  clear();
  try {
    if (!entry) throw new Error('not published');
    const here = () => location.hash.slice(1) === encodeURIComponent(slug);
    const enc = await fetchBytes(`models/${entry.id}.enc`, {
      total: entry.bytes,
      onProgress: (got, total) => { if (here()) $('loading').textContent = total ? `Downloading ${mb(got)} / ${mb(total)} MB…` : `Downloading ${mb(got)} MB…`; },
    });
    if (!here()) return; // user left while loading
    $('loading').textContent = 'Opening…';
    const buf = await gunzip(await decrypt(enc));
    const metaLen = new DataView(buf).getUint32(0, true);
    const m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, metaLen)));
    if (m.format !== 2) throw new Error('old file format: republish it');
    meta = m;
    const head = Math.ceil((4 + metaLen) / 4) * 4;
    const nv = m.vertices, ni = m.indices;
    const q = new Uint16Array(buf, head, nv * 3), pos = new Float32Array(nv * 3);
    for (let i = 0; i < pos.length; i++) { const k = i % 3; pos[i] = m.qmin[k] + q[i] * m.qscale[k]; }
    const off = head + Math.ceil((nv * 6) / 4) * 4;
    const rel = m.index32 ? new Uint32Array(buf, off, ni) : new Uint16Array(buf, off, ni);
    const idx = new Uint32Array(ni);
    for (const f of m.faces) for (let i = f.start; i < f.start + f.count; i++) idx[i] = rel[i] + f.base;
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals(); // faces have their own vertices: smooth inside a face, sharp at its edges
    root = new THREE.Group();
    if (m.motion && m.parts?.some((p) => p.face_count)) buildParts(m, idx);
    else { const one = new THREE.Mesh(geo, material); one.userData.start = 0; root.add(one); parts = [one]; }
    scene.add(root);
    setupMotion(m);
    const hasComponents = m.faces.some((f) => f.component);
    colorMode = m.faces.some((f) => f.color) ? 'file' : hasComponents ? 'component' : 'feature';
    $('color').style.display = '';
    updateColorButton();
    applyColors();
    $('loading').style.display = 'none';
    setSection(-1);
    touched = false;
    fit();
  } catch (e) {
    $('loading').textContent = `Could not load this model (${e.message}). Just published? Try again in a minute.`;
  }
}

function clear() {
  if (root) {
    scene.remove(root);
    for (const p of parts) if (p.geometry !== geo) p.geometry.dispose();
    for (const e of edges) e.geometry.dispose();
    geo?.dispose();
  }
  root = geo = null; parts = []; edges = []; edgesOn = false;
  motion = null;
  $('motion').style.display = 'none';
  $('view').classList.remove('moving');
  $('edges').classList.remove('on');
  $('loading').textContent = 'Loading…';
  meta = null;
  needsRender = true;
}

function closeModel() {
  clear();
  $('view').style.display = 'none';
  $('list').style.display = '';
}

// ---------- tools ----------
const modes = ['file', 'feature', 'component'];
function updateColorButton() { $('color').textContent = `Color: ${colorMode}`; }
$('color').onclick = () => {
  const hasComponents = meta.faces.some((f) => f.component);
  do colorMode = modes[(modes.indexOf(colorMode) + 1) % modes.length];
  while (colorMode === 'component' && !hasComponents);
  updateColorButton();
  applyColors();
};
$('fit').onclick = fit;
// Opened from the list: go back in history (so the phone's back gesture stays in step).
// Opened from a link: replace the entry, so we never leave the site.
$('back').onclick = () => {
  if (fromList) { fromList = false; history.back(); return; }
  history.replaceState(null, '', location.pathname + location.search);
  route();
};
$('edges').onclick = () => {
  if (!root) return;
  if (!edges.length) {
    // Each part's edges ride on its mesh, so they move with it.
    for (const p of parts) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(p.geometry, 30), edgeMat); p.add(e); edges.push(e); }
  }
  edgesOn = !edgesOn;
  for (const e of edges) e.visible = edgesOn;
  $('edges').classList.toggle('on', edgesOn);
  needsRender = true;
};

function setSection(axis) {
  sectionAxis = axis;
  const btn = $('section');
  if (axis < 0 || !root) {
    material.clippingPlanes = edgeMat.clippingPlanes = [];
    btn.textContent = 'Section'; btn.classList.remove('on');
  } else {
    const c = modelBox().getCenter(new THREE.Vector3());
    const n = new THREE.Vector3(); n.setComponent(axis, -1);
    clip.setFromNormalAndCoplanarPoint(n, c);
    material.clippingPlanes = edgeMat.clippingPlanes = [clip];
    btn.textContent = `Section ${'XYZ'[axis]}`; btn.classList.add('on');
  }
  material.needsUpdate = edgeMat.needsUpdate = true;
  needsRender = true;
}
$('section').onclick = () => setSection(sectionAxis >= 2 ? -1 : sectionAxis + 1);

// Tap (not drag) a face to see the feature / component it belongs to.
const ray = new THREE.Raycaster();
let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = e.isPrimary ? [e.clientX, e.clientY] : null; });
let lastTap = 0;
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || !root || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const now = performance.now();
  if (now - lastTap < 300) { lastTap = 0; fit(); return; } // double-tap: fit
  lastTap = now;
  const p = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(p, camera);
  const hit = ray.intersectObjects(parts, false).find((h) => !material.clippingPlanes.length || clip.distanceToPoint(h.point) >= 0);
  if (!hit) { $('pick').textContent = ''; return; }
  const i = hit.object.userData.start + hit.faceIndex * 3;
  let lo = 0, hi = meta.faces.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (meta.faces[mid].start <= i) lo = mid; else hi = mid - 1; }
  const f = meta.faces[lo];
  const feat = f.feature ? (meta.features?.[f.feature] || f.feature) : '';
  $('pick').textContent = [hit.object.userData.name, f.component, feat].filter(Boolean).join(' · ') || 'face';
});

// ---------- motion (folding) ----------
// meta.motion holds every part's frame (origin, x, y, z: 12 numbers) at each step of a sweep of
// one parameter, as solved by the engine; meta.parts the frame each part was built at. A part at
// slider position u is moved by frame(u) * frame(built)^-1. Between two steps the motion is
// blended as a screw (a turn about an axis plus a slide along it), which is exact for a hinge.
const frameMatrix = (a) => new THREE.Matrix4().set(a[3], a[6], a[9], a[0], a[4], a[7], a[10], a[1], a[5], a[8], a[11], a[2], 0, 0, 0, 1);

function buildParts(m, idx) {
  for (const p of m.parts) {
    if (!p.face_count || !m.motion.frames[p.id]) continue;
    const first = m.faces[p.face_start], last = m.faces[p.face_start + p.face_count - 1];
    const a = first.start, b = last.start + last.count;
    if (b <= a) continue;
    const g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color']) g.setAttribute(name, geo.attributes[name]); // shared, uploaded once
    g.setIndex(new THREE.BufferAttribute(idx.subarray(a, b), 1));
    const pm = new THREE.Mesh(g, material);
    pm.matrixAutoUpdate = false;
    pm.userData = { start: a, name: p.name, built: frameMatrix(p.frame).invert(), steps: m.motion.frames[p.id].map(frameMatrix) };
    root.add(pm);
    parts.push(pm);
  }
}

// The part of D (a rigid motion) that is a fraction f of it, as a screw.
const _q = new THREE.Quaternion(), _t = new THREE.Vector3(), _s = new THREE.Vector3();
function screw(D, f, out) {
  D.decompose(_t, _q, _s);
  if (_q.w < 0) _q.set(-_q.x, -_q.y, -_q.z, -_q.w);
  const half = Math.acos(Math.min(1, _q.w)), angle = 2 * half;
  if (angle < 1e-7) return out.makeTranslation(_t.x * f, _t.y * f, _t.z * f);
  const axis = new THREE.Vector3(_q.x, _q.y, _q.z).divideScalar(Math.sin(half));
  const along = axis.dot(_t), perp = _t.clone().addScaledVector(axis, -along);
  // The point on the axis: (I - R) p = perp, p perpendicular to the axis.
  const p = perp.clone().add(new THREE.Vector3().crossVectors(axis, perp).multiplyScalar(1 / Math.tan(half))).multiplyScalar(0.5);
  out.makeRotationAxis(axis, angle * f);
  const rp = p.clone().applyMatrix4(out);
  return out.setPosition(p.x - rp.x + axis.x * along * f, p.y - rp.y + axis.y * along * f, p.z - rp.z + axis.z * along * f);
}

const _D = new THREE.Matrix4(), _M = new THREE.Matrix4();
function setPose(u) {
  motion.u = u = Math.min(motion.n, Math.max(0, u));
  const s = Math.min(motion.n - 1, Math.floor(u)), f = u - s;
  for (const pm of parts) {
    const { steps, built } = pm.userData;
    if (!steps) continue;
    const A = steps[s], B = steps[s + 1] || A;
    if (f < 1e-9) _M.copy(A);
    else _M.multiplyMatrices(screw(_D.copy(B).multiply(_M.copy(A).invert()), f, new THREE.Matrix4()), A);
    pm.matrix.multiplyMatrices(_M, built);
    pm.matrixWorldNeedsUpdate = true;
  }
  const values = meta.motion.values, v = values[s] + (values[s + 1 === values.length ? s : s + 1] - values[s]) * f;
  $('motionval').textContent = `${motion.label} ${v.toFixed(1)}${/angle|fold|hinge|rot/i.test(meta.motion.parameter) ? '°' : ''}`;
  $('slider').value = u;
  needsRender = true;
}

function setupMotion(m) {
  if (!m.motion || parts.length < 2 || !parts[0].userData.steps) return;
  const values = m.motion.values, n = values.length - 1;
  if (n < 1) return;
  // Start where the model was saved (its parameter's value).
  let u = 0;
  const cur = m.motion.current;
  if (typeof cur === 'number') {
    u = Math.abs(cur - values[0]) <= Math.abs(cur - values[n]) ? 0 : n; // past an end (or a rounding off it): that end
    for (let s = 0; s < n; s++) {
      const lo = Math.min(values[s], values[s + 1]), hi = Math.max(values[s], values[s + 1]);
      if (cur >= lo && cur <= hi) { u = s + (values[s + 1] === values[s] ? 0 : (cur - values[s]) / (values[s + 1] - values[s])); break; }
    }
  }
  const label = m.motion.parameter.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  motion = { n, u, playing: false, dir: u > n / 2 ? -1 : 1, label, last: 0 };
  const sl = $('slider');
  sl.min = 0; sl.max = n; sl.step = 'any';
  $('motion').style.display = '';
  $('view').classList.add('moving');
  $('play').textContent = '▶';
  setPose(u);
}

$('slider').oninput = (e) => { if (!motion) return; motion.playing = false; $('play').textContent = '▶'; setPose(Number(e.target.value)); };
$('play').onclick = () => {
  if (!motion) return;
  motion.playing = !motion.playing;
  motion.last = 0;
  if (motion.playing && (motion.u <= 0 || motion.u >= motion.n)) motion.dir = motion.u <= 0 ? 1 : -1;
  $('play').textContent = motion.playing ? '❚❚' : '▶';
};
// Play: one end to the other in 2.5 s, then back.
function stepPlay() {
  const now = performance.now(), dt = motion.last ? Math.min(0.1, (now - motion.last) / 1000) : 0;
  motion.last = now;
  let u = motion.u + motion.dir * dt * motion.n / 2.5;
  if (u >= motion.n || u <= 0) { motion.dir *= -1; u = Math.min(motion.n, Math.max(0, u)); }
  setPose(u);
}

// ---------- routing ----------
function route() {
  if (location.hash.startsWith('#k=')) { location.reload(); return; } // a new unlock link
  const slug = decodeURIComponent(location.hash.slice(1));
  if (slug && key && index.length) openModel(slug); else { fromList = false; closeModel(); }
}
addEventListener('hashchange', route);
await loadList();
route();
