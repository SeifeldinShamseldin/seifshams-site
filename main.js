// Seif Shams — The Garage. An isometric 3D room: Shams fixes the E92, round pins open Instagram, YouTube, TikTok, Facebook and Contact.
import * as THREE from './lib/three/build/three.module.js';
import {GLTFLoader} from './lib/three/examples/jsm/loaders/GLTFLoader.js';
import {DRACOLoader} from './lib/three/examples/jsm/loaders/DRACOLoader.js';
import {OrbitControls} from './lib/three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from './lib/three/examples/jsm/environments/RoomEnvironment.js';
import {buildRoom, RX, RZ} from './room.js';
import {LINKS, ICONS, PINS, TEXT, HANDLES, CHIPS, CHIP_ICONS} from './content.js';
import {makeShams} from './shams.js';
import {makeJobs} from './jobs.js';

const $ = (s) => document.querySelector(s);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================================ language
let LANG = 'ar';   // always opens in Arabic; the EN button switches for this visit only
const t = (k) => TEXT[LANG][k] ?? TEXT.ar[k] ?? k;
function applyLang() {
	document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
	$('#lang').textContent = LANG === 'ar' ? 'EN' : 'عربي';
	document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
	document.querySelectorAll('.pin').forEach((p) => { p.querySelector('.pin__label').textContent = t(p.dataset.id + '_l'); p.setAttribute('aria-label', t(p.dataset.id + '_l')); });
	buildDock(); if (OPEN) openCard(OPEN, true);
}
$('#lang').addEventListener('click', () => { LANG = LANG === 'ar' ? 'en' : 'ar'; applyLang(); buildWho(); });

// ============================================================ renderer, scene, camera
const canvas = $('#gl');
const HAS_GL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
if (!HAS_GL) { window.showFallback && window.showFallback(); throw new Error('WebGL2 is not available'); }
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
const SMALL = matchMedia('(max-width: 900px), (pointer: coarse)').matches;   // phones and tablets: lighter drawing
renderer.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const FRUST = {hw: 1, shift: 0};   // the room slides aside while the profile card is open on a wide screen
const TARGET = new THREE.Vector3(0, 1.0, 0), VIEW_DIR = new THREE.Vector3(1, .82, 1).normalize();
cam.position.copy(TARGET).addScaledVector(VIEW_DIR, 40); cam.lookAt(TARGET);
const controls = new OrbitControls(cam, canvas);
controls.target.copy(TARGET); controls.enableDamping = true; controls.dampingFactor = .07; controls.enablePan = false;
controls.rotateSpeed = .55; controls.zoomSpeed = .8; controls.minZoom = .8; controls.maxZoom = 2.6;
controls.enableZoom = false;   // the mouse wheel scrolls down to the landing
const AZ0 = Math.atan2(VIEW_DIR.x, VIEW_DIR.z);
controls.minAzimuthAngle = AZ0 - .62; controls.maxAzimuthAngle = AZ0 + .62;
controls.minPolarAngle = .62; controls.maxPolarAngle = 1.2;

const VIEW = {w: innerWidth, h: innerHeight};   // the size the picture is drawn at = the canvas's real size on screen
function fit() {
	const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, a = w / h; VIEW.w = w; VIEW.h = h;
	const need = a < .8 ? 7.0 : 4.95;                  // half-height in metres that keeps the whole room in view (phones need more)
	const PW = +new URLSearchParams(location.search).get('pw') || 4.6;   // phones: half-width in metres (smaller = closer); ?pw=: testing only
	const hh = Math.max(need, (a < .8 ? PW : 7.9) / a);
	const sx = a < .8 ? PW * .075 : 0;                // phones: the room slides a touch left, so its pins sit evenly between the edges
	cam.left = -hh * a - FRUST.shift + sx; cam.right = hh * a - FRUST.shift + sx; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix(); FRUST.hw = hh * a;
	renderer.setSize(w, h, false);
}
addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit); new ResizeObserver(fit).observe(canvas); fit();

// ============================================================ light: warm sun through the window, soft sky fill, a lamp over the car
const hemi = new THREE.HemisphereLight('#fff4e4', '#8a7a68', 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd9a8', 3.6); sun.castShadow = true;
sun.shadow.mapSize.setScalar(SMALL ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40});
// ============================================================ start loading the E92 and Shams now; the garage opens without waiting for them
const draco = new DRACOLoader().setDecoderPath('lib/three/examples/jsm/libs/draco/gltf/');
const gltf = new GLTFLoader().setDRACOLoader(draco);
const GOT = {}, SIZE = {'assets/e92.glb': 1.15e6, 'assets/shams.glb': 0.4e6};
const bar = () => { const t = Object.values(SIZE).reduce((a, b) => a + b, 0), g = Object.keys(SIZE).reduce((a, k) => a + Math.min(GOT[k] || 0, SIZE[k]), 0); const el = $('#arriveBar'); if (el) el.style.width = Math.round(6 + g / t * 92) + '%'; };
const load = (u) => new Promise((ok, no) => gltf.load(u, (r) => { GOT[u] = SIZE[u]; bar(); ok(r); }, (e) => { GOT[u] = e.loaded; bar(); }, no));
const MODELS = Promise.all([load('assets/e92.glb'), load('assets/shams.glb'), fetch('assets/shams.json').then((r) => r.json())]);
MODELS.catch(() => {});   // handled below
await Promise.race([Promise.all([document.fonts.load('400 100px Anton'), document.fonts.load('700 30px Cairo')]), new Promise((r) => setTimeout(r, 1000))]).catch(() => {});   // the neon + TV text use the web fonts
const ROOM = buildRoom(scene);
sun.position.set(-RX - 9, 7.5, ROOM.windowLight.z + 2.5); sun.target.position.set(0.5, 0, ROOM.windowLight.z + .5); scene.add(sun, sun.target);
const key = new THREE.DirectionalLight('#ffffff', 1.1); key.position.set(6, 9, 7); scene.add(key);          // from the viewer side, no shadow: keeps faces readable
const lamp = new THREE.PointLight('#ffe2b8', 14, 9, 1.6); lamp.position.set(0.6, 3.2, 0.4); lamp.castShadow = false; scene.add(lamp);   // no point-light shadow: it draws the whole room six more times every frame


const CAR_AT = new THREE.Vector3(0.15, 0, -0.5), CAR_YAW = -0.42;
let shams = null, jobs = null, CAR = null, carLocal = null, ARRIVED = -1;   // ARRIVED: the time the car and Shams dropped in
const CAM_PT = TARGET.clone().addScaledVector(VIEW_DIR, 40);
async function addModels([carG, shG, shJ]) {
	CAR = carG.scene; CAR.position.copy(CAR_AT); CAR.rotation.y = CAR_YAW;
	CAR.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m.envMapIntensity !== undefined) m.envMapIntensity = 1.2; } });
	CAR.updateMatrixWorld(true);
	carLocal = (x, y, z) => CAR.localToWorld(new THREE.Vector3(x, y, z));     // car space: +x = front, +z = the car's right side (camera side)
	const sh = makeShams(shG.scene, shJ, {scale: 1.85}); sh.setCamera(CAM_PT);
	// prepare the shaders off the main thread first, so the garage does not freeze when they appear
	const tmp = new THREE.Group(); tmp.add(CAR, sh.root); tmp.visible = true;
	try { await renderer.compileAsync(tmp, cam, scene); } catch (e) {}
	scene.add(CAR, sh.root);
	shams = sh;
	// the garage day: lift, wheel, oil, and Shams walking between the jobs (jobs.js)
	jobs = makeJobs({scene, shams, CAR, CAR_AT, CAR_YAW, carLocal, ROOM, RX, RZ, camPt: CAM_PT, startAt: new URLSearchParams(location.search).get('job')});   // ?job=tyre / ?job=oil: testing only
	ARRIVED = clock.elapsedTime; PIN_EL.shams.classList.remove('pin--wait');
	document.documentElement.classList.add('arrived');
	Object.assign(window.__garage, {shams, jobs, CAR, carLocal}); window.__garageFull = true;
}

ROOM.shams = new THREE.Vector3(); const SHAMS_WAIT = new THREE.Vector3(1.6, 2.2, 1.2);
const shamsPin = () => shams ? shams.headWorld(ROOM.shams).add(new THREE.Vector3(0, .42, 0)) : SHAMS_WAIT;

// ============================================================ pins (HTML circles that follow 3D points) + dock + card
const pinsEl = $('#pins'), PIN_EL = {};
PINS.forEach((p, i) => {
	const b = document.createElement('button'); b.type = 'button'; b.className = 'pin' + (p.id === 'shams' ? ' pin--shams' : ''); b.dataset.id = p.id;
	b.style.setProperty('--c', p.color); b.style.setProperty('--d', (i * .35) + 's');
	b.innerHTML = ICONS[p.id] + '<span class="pin__label"></span>';
	b.addEventListener('click', () => openCard(p.id)); pinsEl.appendChild(b); PIN_EL[p.id] = b;
});
function buildDock() {
	const d = $('#dock'); d.innerHTML = '';
	for (const id of ['instagram', 'youtube', 'tiktok', 'facebook', 'linkedin', 'whatsapp', 'email']) {
		const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', PINS.find((p) => p.id === id).color);
		b.innerHTML = ICONS[id]; b.setAttribute('aria-label', t(id + '_l')); b.title = t(id + '_l'); b.addEventListener('click', () => openCard(id)); d.appendChild(b);
	}
}

let OPEN = null;
const linkBtn = (href, label, icon, color, light) => `<a class="btn${light ? ' btn--light' : ''}" href="${href}" target="_blank" rel="noopener" style="--c:${color}">${ICONS[icon] || ''}<span>${label}</span></a>`;
function openCard(id, silent) {
	OPEN = id; const card = $('#card'), p = PINS.find((x) => x.id === id);
	$('#cardBadge').style.setProperty('--c', p.color); $('#cardBadge').innerHTML = ICONS[id];
	$('#cardBadge').style.color = id === 'shams' ? 'var(--ink)' : '#fff';
	$('#cardH').textContent = t(id + '_h'); $('#cardP').textContent = t(id + '_p');
	let body = '';
	if (HANDLES[id]) body += `<span class="card__handle">${HANDLES[id]}</span>`;
	if (['instagram', 'youtube', 'tiktok', 'facebook', 'linkedin'].includes(id)) body += linkBtn(LINKS[id], t(id + '_b'), 'out', p.color);
	if (id === 'whatsapp' || id === 'email') body += linkBtn(LINKS[id], t(id + '_b'), id, p.color);
	$('#cardBody').innerHTML = body;
	card.classList.add('open'); card.setAttribute('aria-hidden', 'false');
	Object.values(PIN_EL).forEach((e) => e.classList.toggle('on', e.dataset.id === id));
	if (!silent) { focusOn(id === 'shams' ? shamsPin() : ROOM[id]); shams?.lookAt(id === 'shams' ? null : ROOM[id]); if (id === 'shams' || id === 'whatsapp' || id === 'email') shams?.wave(); hideHint(); }
}
function closeCard() {
	OPEN = null; $('#card').classList.remove('open'); $('#card').setAttribute('aria-hidden', 'true');
	Object.values(PIN_EL).forEach((e) => e.classList.remove('on')); focusOn(null); shams?.lookAt(null);
}
$('#cardX').addEventListener('click', closeCard);

const MOBILE = matchMedia('(max-width: 700px)');
$('.brand').addEventListener('click', (e) => e.preventDefault());
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });

// camera: ease the target toward what was opened, and a little zoom in
let FOCUS = null;
function focusOn(p) { FOCUS = p ? {target: TARGET.clone().lerp(p, .45), zoom: Math.min(controls.maxZoom, 1.35)} : {target: TARGET.clone(), zoom: 1}; }
function hideHint() { $('#hint').classList.add('off'); }
controls.addEventListener('start', () => { FOCUS = null; hideHint(); });
setTimeout(hideHint, 9000);

// ============================================================ the screens: the TV plays the episodes, the tall screen plays the reels
// (short muted web clips in assets/tv; each screen runs its own playlist and starts the next clip when one ends)
const EPISODES = ['ep3', 'ep2'];
const REEL_LIST = ['r44', 'r43', 'r42', 'r41', 'r39', 'r38', 'r37', 'r35'];   // the 3D reels, newest first (R44 = Verna vs M3, Stage 3)
function screenPlayer(mesh, files) {
	const v = Object.assign(document.createElement('video'), {muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous'});
	v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
	let i = 0; const next = () => { v.src = files[i]; i = (i + 1) % files.length; v.play().catch(() => {}); };
	v.addEventListener('ended', next); v.addEventListener('error', () => setTimeout(next, 500));
	const tex = new THREE.VideoTexture(v); tex.colorSpace = THREE.SRGBColorSpace;
	v.addEventListener('playing', () => { if (mesh.material.map !== tex) { mesh.material.map = tex; mesh.material.needsUpdate = true; } }, {once: true});
	next();
	addEventListener('pointerdown', () => { if (v.paused) v.play().catch(() => {}); }, {once: true});   // some phones wait for a first touch
	return v;
}
// the clips start after the car and Shams, so they don't share the connection with them
const startScreens = () => { screenPlayer(ROOM.tvScreen, EPISODES.map((x) => `assets/tv/${x}.mp4`)); screenPlayer(ROOM.reelScreen, REEL_LIST.map((x) => `assets/tv/reel_${x}.mp4`)); };
MODELS.then(startScreens, startScreens);

// tap a screen: the TV opens the YouTube card, the reels screen opens the Instagram card
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
	if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
	ndc.set(e.clientX / VIEW.w * 2 - 1, -(e.clientY / VIEW.h) * 2 + 1); ray.setFromCamera(ndc, cam);
	const hit = ray.intersectObjects([ROOM.tvScreen, ROOM.reelScreen])[0];
	if (hit) openCard(hit.object === ROOM.tvScreen ? 'youtube' : 'instagram');
});

// ============================================================ below the garage: fade to black + who am I
function buildWho() {
	$('#whoChips').innerHTML = CHIPS[LANG].map((c) => `<li>${CHIP_ICONS[c.i]}<span>${c.t}</span></li>`).join('');
}
const PHONE = matchMedia('(max-width: 700px)');
if (PHONE.matches) { controls.enabled = false; canvas.style.touchAction = 'pan-y'; }   // on phones a swipe scrolls the page
let FADE = 0;
function onScroll() {
	FADE = Math.min(1, Math.max(0, scrollY / (innerHeight * .75)));
	$('#fade').style.opacity = FADE; $('#pins').style.opacity = 1 - FADE; $('#pins').style.pointerEvents = FADE > .4 ? 'none' : '';
	document.body.classList.toggle('dark', FADE > .5); $('.cue').style.opacity = Math.max(0, 1 - FADE * 3);
	if (FADE > .3) { hideHint(); if (OPEN) closeCard(); }
	if (!PHONE.matches) controls.enabled = FADE < .05;
}
addEventListener('scroll', onScroll, {passive: true});

// ============================================================ loop
const clock = new THREE.Clock(), v = new THREE.Vector3();
const SPEED = +new URLSearchParams(location.search).get('speed') || 1;   // testing only: ?speed=4 plays the garage day faster
let simT = 0;
function frame() {
	const dt = Math.min(clock.getDelta(), .05), time = clock.elapsedTime;
	if (FOCUS) {
		const k = 1 - Math.pow(.03, dt);                                 // ease, framerate independent
		controls.target.lerp(FOCUS.target, k); cam.zoom += (FOCUS.zoom - cam.zoom) * k; cam.updateProjectionMatrix();
		if (controls.target.distanceTo(FOCUS.target) < .002 && Math.abs(cam.zoom - FOCUS.zoom) < .002) FOCUS = null;
	}
	controls.update();
	const sdt = dt * SPEED;
	if (shams) {
		simT += sdt; jobs.update(sdt); shams.update(simT, sdt);
		// arrival: the car drops onto the lift, Shams hops in just after
		const a = time - ARRIVED, drop = (t) => t >= 1 ? 0 : 1 - (1 - Math.pow(1 - Math.max(0, t), 3)) * (1 + Math.sin(Math.max(0, t) * Math.PI) * .12);
		if (a < 1.2 && !REDUCED) { CAR.position.y += 1.6 * drop(a / .6); shams.root.position.y += 1.2 * drop((a - .25) / .55); }
	}
	if (FADE < .999) renderer.render(scene, cam);   // fully black: no need to draw the garage
	// pins follow their 3D points
	const W = VIEW.w, H = VIEW.h;
	for (const p of PINS) {
		const at = p.id === 'shams' ? shamsPin() : ROOM[p.id]; v.copy(at).project(cam);
		const bob = REDUCED ? 0 : Math.sin(time * 2 + at.x) * 4;
		const px = Math.min(W - 26, Math.max(26, (v.x * .5 + .5) * W));   // a pin never leaves the screen
		PIN_EL[p.id].style.translate = `${px}px ${(-v.y * .5 + .5) * H + bob}px`;
	}
	requestAnimationFrame(frame);
}
PIN_EL.shams.classList.add('pin--wait');
applyLang(); buildWho(); onScroll();
requestAnimationFrame(frame);
window.__garageReady = true;
scrollTo(0, 0); document.documentElement.classList.remove('loading');   // scrolling stays locked until the garage is ready
setTimeout(() => $('#load').classList.add('done'), 150);
window.__garage = {scene, cam, controls, shams, jobs, CAR, carLocal, THREE};
MODELS.then(addModels).catch((e) => { console.warn('the car or Shams did not load', e); document.documentElement.classList.add('arrive-fail'); });
