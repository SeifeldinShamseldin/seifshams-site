// The garage day: a two-post lift that carries the E92, a front wheel that comes off, an oil bottle, and Shams doing the jobs in a loop.
// ENGINE (wrench) -> lift UP -> impact gun from the tool chest -> wheel OFF -> carry it to the tyre stack, swap -> wheel ON ->
// lift DOWN -> gun back -> oil bottle from the cabinet -> POUR into the engine -> bottle back -> ENGINE ...
// Shams walks on a grid path (A*) around the car, the lift posts and the furniture, never through them.
import * as THREE from './lib/three/build/three.module.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const seg = (k, a, b) => ease((k - a) / (b - a));                 // 0..1 eased inside [a, b] of a task's 0..1 time
const yawOf = (dx, dz) => Math.atan2(dx, dz);

export function makeJobs({scene, shams, CAR, CAR_AT, CAR_YAW, carLocal, ROOM, RX, RZ, camPt, startAt = null}) {
	const IN = shams.IN;
	// ======================================================== the lift (two posts, overhead beam, four arms on carriages)
	const LIFT = new THREE.Group(); LIFT.position.copy(CAR_AT); LIFT.rotation.y = CAR_YAW; scene.add(LIFT);
	const blue = new THREE.MeshStandardMaterial({color: '#2f6fd6', roughness: .45, metalness: .3}), dark = new THREE.MeshStandardMaterial({color: '#23272c', roughness: .6, metalness: .4});
	const ylw = new THREE.MeshStandardMaterial({color: '#f2c230', roughness: .5}), rub = new THREE.MeshStandardMaterial({color: '#1b1b1b', roughness: .9});
	const lbox = (w, h, d, m, p, parent = LIFT) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(...p); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
	const PX = 0.05, PZ = 1.33, TOP = 2.85;
	for (const s of [-1, 1]) {
		lbox(.24, TOP, .22, blue, [PX, TOP / 2, s * PZ]); lbox(.5, .03, .5, dark, [PX, .015, s * PZ]);
		for (let i = 0; i < 9; i++) lbox(.02, .02, .23, dark, [PX + .12, .4 + i * .26, s * PZ]);   // ratchet teeth
	}
	lbox(.2, .16, 2 * PZ + .22, blue, [PX, TOP + .08, 0]);
	const ctrl = lbox(.16, .26, .1, ylw, [PX, 1.05, PZ + .16]);                                   // control box on the post on our side
	lbox(.05, .05, .02, new THREE.MeshStandardMaterial({color: '#000', emissive: '#22dd55', emissiveIntensity: 2}), [PX + .04, 1.1, PZ + .215]);
	lbox(.05, .05, .02, new THREE.MeshStandardMaterial({color: '#000', emissive: '#ff3322', emissiveIntensity: 2}), [PX - .04, 1.1, PZ + .215]);
	const CARR = new THREE.Group(); LIFT.add(CARR);
	for (const s of [-1, 1]) {
		lbox(.32, .3, .3, ylw, [PX, .28, s * PZ], CARR);
		for (const ax of [-1, 1]) {                                                                // arm from the carriage to a pad under the sill
			const a = new V3(PX, .16, s * PZ), b = new V3(ax * .95, .16, s * .62), m = a.clone().add(b).multiplyScalar(.5);
			const arm = lbox(.09, .07, a.distanceTo(b), dark, [m.x, m.y, m.z], CARR); arm.lookAt(LIFT.localToWorld(b.clone())); arm.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0);
			const pad = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .06, 16), rub); pad.position.set(b.x, .22, b.z); pad.castShadow = true; CARR.add(pad);
		}
	}
	const lift = {h: 0, from: 0, to: 0, t: 1, dur: 2.6,
		go(h) { this.from = this.h; this.to = h; this.t = 0; this.dur = 1.2 + Math.abs(h - this.h) * 3; },
		update(dt) { if (this.t < 1) { this.t = Math.min(1, this.t + dt / this.dur); this.h = this.from + (this.to - this.from) * ease(this.t); }
			CAR.position.y = this.h; CARR.position.y = this.h; }};
	const H_UP = .52;
	const floorGun = new THREE.Group(); floorGun.visible = false; scene.add(floorGun);
	{ const b = new THREE.Mesh(new THREE.BoxGeometry(.11, .13, .36), ylw); b.position.y = .065; b.castShadow = true; floorGun.add(b);
	  const gp = new THREE.Mesh(new THREE.BoxGeometry(.08, .2, .09), dark); gp.position.set(0, .1, -.12); gp.rotation.x = .3; floorGun.add(gp); }

	// ======================================================== the front-right wheel (tyre + rim) becomes one movable group
	const spin = CAR.getObjectByName('spin_FR');
	const HUB_L = new V3(1.38, .32, .88);
	const WHEEL = new THREE.Group(); WHEEL.name = 'WHEEL_FR'; CAR.add(WHEEL); WHEEL.position.copy(HUB_L); CAR.updateMatrixWorld(true);
	if (spin) for (const n of ['Cylinder028', 'Cylinder083', 'Cylinder084', 'Object084', 'Object085', 'Object103']) { const o = spin.getObjectByName(n); if (o) WHEEL.attach(o); }
	const hubWorld = () => CAR.localToWorld(HUB_L.clone());
	const carQ = () => new Q().setFromAxisAngle(new V3(0, 1, 0), CAR_YAW);
	const FLAT = new Q().setFromAxisAngle(new V3(1, 0, 0), -Math.PI / 2);
	function wheelTo(pos, q) { if (WHEEL.parent !== scene) scene.attach(WHEEL); WHEEL.position.copy(pos); WHEEL.quaternion.copy(q); }
	function wheelHome() { CAR.attach(WHEEL); WHEEL.position.copy(HUB_L); WHEEL.quaternion.identity(); }
	const STACK_TOP = new V3(-RX + .55, .8, -1.85);

	// ======================================================== oil stream (a thin amber tube from the bottle mouth to the filler)
	const stream = new THREE.Mesh(new THREE.CylinderGeometry(.008, .012, 1, 8), new THREE.MeshStandardMaterial({color: '#e0a21b', emissive: '#7a4a00', emissiveIntensity: .6, roughness: .2, transparent: true, opacity: .9}));
	stream.visible = false; scene.add(stream);
	function streamBetween(a, b) { const m = a.clone().add(b).multiplyScalar(.5); stream.position.copy(m); stream.scale.set(1, a.distanceTo(b), 1);
		stream.quaternion.setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize()); }

	// ======================================================== walk grid (A* on 10 cm cells, body radius 0.3 m)
	const CELL = .1, R = .3, NX = Math.ceil(2 * RX / CELL), NZ = Math.ceil(2 * RZ / CELL);
	const c = Math.cos(CAR_YAW), s = Math.sin(CAR_YAW);
	const toCar = (x, z) => { const dx = x - CAR_AT.x, dz = z - CAR_AT.z; return [c * dx - s * dz, s * dx + c * dz]; };
	const circles = [[-RX + .55, -1.85, .5], [-RX + .3, -.6, .35], [-RX + .5, 3.45, .32], [-2.5, 2.55, .25], [3.05, 3.05, .25], [-.6, 3.4, .2], [4.1, -RZ + .45, .25],
		[-1.6, -RZ + .9, .15], [-2.2, -1.6, .45], [1.9, 2.1, .5]];
	for (const sg of [-1, 1]) { const p = carLocal(PX, 0, sg * PZ); circles.push([p.x, p.z, .3]); }
	const rects = [[-RX, -RX + .7, .7, 2.0], [-3.95, -1.55, -RZ, -RZ + .75], [2.3, 3.8, -RZ, -RZ + .75], [.4, 1.5, -RZ, -RZ + .55]];
	function blockedXZ(x, z, r = R) {
		if (x < -RX + r || x > RX - r || z < -RZ + r || z > RZ - r) return true;
		const [lx, lz] = toCar(x, z); if (Math.abs(lx) < 2.42 + r && Math.abs(lz) < .9 + r) return true;
		for (const [cx, cz, cr] of circles) if ((x - cx) ** 2 + (z - cz) ** 2 < (cr + r) ** 2) return true;
		for (const [x0, x1, z0, z1] of rects) if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
		return false;
	}
	const GRID = new Uint8Array(NX * NZ);
	for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) GRID[i + j * NX] = blockedXZ(-RX + (i + .5) * CELL, -RZ + (j + .5) * CELL) ? 1 : 0;
	const cellOf = (p) => [clamp(Math.floor((p.x + RX) / CELL), 0, NX - 1), clamp(Math.floor((p.z + RZ) / CELL), 0, NZ - 1)];
	const centre = (i, j) => new V3(-RX + (i + .5) * CELL, 0, -RZ + (j + .5) * CELL);
	function nearestFree([i, j]) {
		if (!GRID[i + j * NX]) return [i, j];
		for (let r = 1; r < 30; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
			const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < NX && b < NZ && !GRID[a + b * NX]) return [a, b]; }
		return [i, j];
	}
	function lineFree(a, b) { const n = Math.ceil(a.distanceTo(b) / (CELL * .5)); for (let k = 0; k <= n; k++) { const p = a.clone().lerp(b, k / n); const [i, j] = cellOf(p); if (GRID[i + j * NX]) return false; } return true; }
	function plan(from, to) {
		const [si, sj] = nearestFree(cellOf(from)), [gi, gj] = nearestFree(cellOf(to));
		const N = NX * NZ, g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), open = [[0, si + sj * NX]];
		g[si + sj * NX] = 0; const goal = gi + gj * NX;
		const h = (k) => Math.hypot((k % NX) - gi, Math.floor(k / NX) - gj);
		while (open.length) {
			let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
			const [, cur] = open.splice(bi, 1)[0]; if (cur === goal) break;
			const ci = cur % NX, cj = Math.floor(cur / NX);
			for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
				if (!di && !dj) continue; const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue;
				const k = a + b * NX; if (GRID[k] && k !== goal) continue;
				const ng = g[cur] + (di && dj ? 1.414 : 1); if (ng < g[k]) { g[k] = ng; came[k] = cur; open.push([ng + h(k), k]); }
			}
		}
		const cells = []; for (let k = goal; k !== -1; k = came[k]) cells.unshift(k);
		let pts = cells.map((k) => centre(k % NX, Math.floor(k / NX)));
		pts[0] = from.clone().setY(0); pts.push(to.clone().setY(0));
		const out = [pts[0]]; let i = 0;                                                      // string pulling: keep only the corners
		while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !lineFree(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
		return out;
	}

	// ======================================================== task runner
	const queue = []; let task = null;
	function reset() { Object.assign(IN, {armR: null, armL: null, poleR: null, poleL: null, lean: 0, drop: 0, twist: 0, side: 0, tiltR: 0, gaze: null, carry: false, mood: 0, curlR: .25, curlL: .25}); }
	const walk = (to, yaw, opt = {}) => ({
		start() { this.path = plan(IN.pos, to); this.i = 1; this.v = 0; this.done = 0; },
		update(dt) {
			reset(); IN.prop = opt.prop !== undefined ? opt.prop : IN.prop; if (opt.carry) carryFrame();
			const vmax = opt.carry ? .7 : .95, acc = 1.6;
			let rem = 0; for (let k = this.i; k < this.path.length; k++) rem += (k === this.i ? IN.pos.distanceTo(this.path[k]) : this.path[k - 1].distanceTo(this.path[k]));
			if (rem > .005) {
				this.v = Math.min(vmax, this.v + acc * dt, Math.sqrt(2 * acc * rem) + .05);
				let step = this.v * dt;
				while (step > 0 && this.i < this.path.length) {
					const p = this.path[this.i], d = IN.pos.distanceTo(p);
					const dir = p.clone().sub(IN.pos); if (d > 1e-4) IN.yaw = yawOf(dir.x, dir.z);
					if (d <= step) { IN.pos.copy(p); step -= d; this.i++; } else { IN.pos.addScaledVector(dir.normalize(), step); step = 0; }
				}
				return false;
			}
			IN.yaw = yaw; this.done += dt;
			let dy = yaw - shams.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
			return this.done > .35 && Math.abs(dy) < .08;
		}});
	const act = (dur, fn, at = {}) => ({
		start() { this.t = 0; this.fired = new Set(); },
		update(dt) { this.t += dt; const k = clamp(this.t / dur, 0, 1); reset(); fn(k, this.t);
			for (const [when, f] of Object.entries(at)) if (k >= +when && !this.fired.has(when)) { this.fired.add(when); f(); }
			return this.t >= dur; }});
	const call = (f) => ({start() { f(); }, update() { return true; }});
	const cv = (l, u, f, yaw = IN.yaw) => new V3(l, u, f).applyAxisAngle(new V3(0, 1, 0), yaw);

	// carrying the wheel: in front of his chest, rim facing him; both hands on its sides
	function carryFrame(pos = null) {
		IN.carry = true;
		const y = shams.yaw, w = pos || IN.pos.clone().add(cv(0, .72, .36, y));
		wheelTo(w, new Q().setFromAxisAngle(new V3(0, 1, 0), y + Math.PI));
		IN.armR = w.clone().add(cv(-.3, .02, -.02, y)); IN.armL = w.clone().add(cv(.3, .02, -.02, y));
		IN.poleR = cv(-1, -.6, -.2, y).normalize(); IN.poleL = cv(1, -.6, -.2, y).normalize(); IN.curlR = IN.curlL = .7; IN.lean = -4; IN.mood = .2;
	}

	// ======================================================== the places
	const camYaw = yawOf(camPt.x - CAR_AT.x, camPt.z - CAR_AT.z);
	const blendYaw = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
	const E_POS = carLocal(1.3, 0, -1.22);
	const workPt = () => carLocal(1.25, .7, -.55), fenderPt = () => carLocal(1.68, .8, -.86), fillPt = () => carLocal(1.2, .66, -.5);
	const E_YAW = blendYaw(camYaw, yawOf(workPt().x - E_POS.x, workPt().z - E_POS.z), .38);
	const LB_POS = carLocal(PX, 0, PZ + .62), LB_YAW = CAR_YAW + Math.PI, btn = () => LIFT.localToWorld(new V3(PX, 1.06, PZ + .22));
	const WH_POS = carLocal(1.38, 0, 1.74), WH_YAW = CAR_YAW + Math.PI;
	const CH_POS = new V3(-RX + 1.18, 0, 1.35), CH_YAW = -Math.PI / 2, drawerPt = () => new V3(-RX + .62, .86, 1.35);
	const ST_POS = new V3(-RX + 1.28, 0, -1.85), ST_YAW = -Math.PI / 2;
	const OIL_POS = new V3(.95, 0, -RZ + 1.12), OIL_YAW = Math.PI, bottlePt = () => new V3(.95, .98, -RZ + .32);
	IN.pos.copy(E_POS); IN.yaw = E_YAW; IN.prop = 'wrench';

	// ======================================================== the jobs
	const engine = (dur) => act(dur, (k, t) => {
		const rat = t * 2 * Math.PI * .9, dip = Math.sin(t * .7) * .5 + .5;
		IN.prop = 'wrench'; IN.lean = 13 + 4 * dip; IN.twist = -6; IN.side = 3;
		IN.armR = workPt().add(cv(Math.cos(rat) * .035, Math.sin(rat) * .03, 0)); IN.poleR = cv(-.6, -.3, -.7).normalize();
		IN.armL = fenderPt(); IN.poleL = cv(.7, -.4, -.3).normalize(); IN.curlL = .25; IN.gaze = workPt();
	});
	const press = (h) => act(1.5, (k) => {
		const poke = seg(k, .15, .4) * (1 - seg(k, .62, .9)), jab = Math.sin(clamp((k - .38) / .2, 0, 1) * Math.PI) * .04;
		const b = btn(); const rest = shams.shoulderWorld('R').add(cv(-.05, -.3, .25));
		IN.armR = rest.lerp(b.add(cv(0, 0, -jab)), poke); IN.curlR = .6; IN.lean = 4 * poke; IN.gaze = btn();
	}, {.42: () => lift.go(h)});
	const watchLift = (dur) => act(dur, () => { IN.gaze = hubWorld(); IN.mood = .2; });
	const drawerGrab = (give) => act(2.0, (k) => {
		const open = seg(k, .05, .3) * (1 - seg(k, .72, .95)); ROOM.drawer.position.x = open * .3;
		const r = seg(k, .2, .45) * (1 - seg(k, .62, .85)); const d = drawerPt().add(new V3(open * .3, 0, 0));
		IN.armR = shams.shoulderWorld('R').add(cv(-.05, -.32, .22)).lerp(d, r); IN.lean = 22 * r; IN.drop = .1 * r; IN.gaze = d; IN.curlR = .5;
		IN.armL = r > .01 ? new V3(-RX + .7, 1.06, 1.6) : null;            // left hand on the chest lid
	}, {.55: () => { IN.prop = give; }});
	const gunWheel = (dur) => act(dur, (k, t) => {
		floorGun.visible = false;
		const c = seg(k, 0, .2) * (1 - seg(k, .85, 1)), hub = hubWorld(), buzz = Math.sin(t * 90) * .006 * (k > .25 && k < .8 ? 1 : 0);
		IN.prop = 'gun'; IN.drop = .2 * c; IN.lean = 12 * c;
		IN.armR = shams.shoulderWorld('R').add(cv(-.05, -.3, .2)).lerp(hub.clone().add(cv(-.02, buzz, -.24)), c); IN.poleR = cv(-.8, -.5, -.2).normalize();
		IN.armL = hub.clone().add(cv(.2, .24, -.08)); IN.curlL = .5; IN.gaze = hub;
	});
	const ROT = (y) => new Q().setFromAxisAngle(new V3(0, 1, 0), y);
	const pullWheel = () => act(1.5, (k) => {
		const hub = hubWorld(), carryPt = IN.pos.clone().add(cv(0, .72, .36, shams.yaw)), out = seg(k, .25, 1);
		if (k < .25) { if (IN.prop === 'gun') { floorGun.position.copy(IN.pos).add(cv(.35, 0, .05)); floorGun.rotation.y = IN.yaw + .6; floorGun.visible = true; } IN.prop = null; IN.drop = .14; IN.lean = 12; IN.armR = hub.clone().add(cv(-.3, .02, -.08)); IN.armL = hub.clone().add(cv(.3, .02, -.08)); IN.curlR = IN.curlL = .7; IN.gaze = hub; }
		else { const w = hub.clone().lerp(carryPt, out); carryFrame(w); wheelTo(w, carQ().slerp(ROT(shams.yaw + Math.PI), out)); IN.drop = .14 * (1 - out); }
	});
	const mountWheel = () => act(1.5, (k) => {
		const into = seg(k, 0, .75), hub = hubWorld(), from = IN.pos.clone().add(cv(0, .72, .36, shams.yaw));
		if (k < .8) { const w = from.clone().lerp(hub, into); carryFrame(w); wheelTo(w, ROT(shams.yaw + Math.PI).slerp(carQ(), into)); }
		else { if (WHEEL.parent !== CAR) wheelHome(); IN.armR = hub.clone().add(cv(-.3, .02, -.08)); IN.armL = hub.clone().add(cv(.3, .02, -.08)); IN.curlR = IN.curlL = .7; IN.gaze = hub; }
		IN.drop = .14 * into; IN.lean = 10 * into;
	});
	const swapAtStack = () => act(3.0, (k) => {
		const down = seg(k, .05, .4) * (1 - seg(k, .6, .95)), carry = IN.pos.clone().add(cv(0, .72, .36, shams.yaw));
		const w = carry.clone().lerp(STACK_TOP, down), q = new Q().setFromAxisAngle(new V3(0, 1, 0), shams.yaw + Math.PI).slerp(FLAT, down);
		carryFrame(w); wheelTo(w, q); IN.drop = .25 * down; IN.lean = 25 * down; IN.gaze = STACK_TOP; IN.mood = .1 + .3 * seg(k, .45, .6);
		if (down > .5) { IN.armR = w.clone().add(new V3(0, .05, 0)).add(cv(-.28, 0, -.05)); IN.armL = w.clone().add(new V3(0, .05, 0)).add(cv(.28, 0, -.05)); }
	});
	const takeBottle = (give) => act(1.8, (k) => {
		const r = seg(k, .1, .4) * (1 - seg(k, .6, .9)), b = bottlePt();
		IN.armR = shams.shoulderWorld('R').add(cv(-.05, -.32, .22)).lerp(b, r); IN.lean = 18 * r; IN.gaze = b; IN.curlR = .5;
	}, {.5: () => { IN.prop = give ? 'oil' : null; ROOM.oilBottle.visible = !give; }});
	const pour = () => act(4.4, (k, t) => {
		const up = seg(k, .05, .25) * (1 - seg(k, .85, 1)), tilt = seg(k, .25, .4) * (1 - seg(k, .72, .85));
		const fp = fillPt(), above = fp.clone().add(new V3(0, .32, 0)).add(cv(-.05, 0, -.08));
		IN.prop = 'oil'; IN.armR = shams.shoulderWorld('R').add(cv(-.05, -.32, .22)).lerp(above, up); IN.tiltR = tilt * 2.0; IN.poleR = cv(-.7, -.3, -.6).normalize();
		IN.armL = fenderPt(); IN.lean = 10 * up; IN.gaze = fp; IN.mood = .3 * tilt;
		stream.visible = tilt > .75; if (stream.visible) streamBetween(shams.propTip('oil'), fp);
	}, {.99: () => { stream.visible = false; }});

	let first = true;
	function loop() {
		const L = [
			engine(9),
			walk(LB_POS, LB_YAW, {prop: null}), press(H_UP), watchLift(1.6),
			walk(CH_POS, CH_YAW), drawerGrab('gun'),
			walk(WH_POS, WH_YAW), gunWheel(2.4), pullWheel(),
			walk(ST_POS, ST_YAW, {carry: true}), swapAtStack(),
			walk(WH_POS, WH_YAW, {carry: true}), mountWheel(), gunWheel(1.8),
			walk(LB_POS, LB_YAW), press(0), watchLift(1.4),
			walk(CH_POS, CH_YAW), drawerGrab(null),
			walk(OIL_POS, OIL_YAW), takeBottle(true),
			walk(E_POS, E_YAW), pour(),
			walk(OIL_POS, OIL_YAW), takeBottle(false),
			walk(E_POS, E_YAW, {prop: null}), call(() => { IN.prop = 'wrench'; }),
			call(loop)];
		const from = first && startAt ? ({tyre: 1, oil: 19})[startAt] || 0 : 0; first = false;
		if (from) IN.prop = null;
		queue.push(...L.slice(from));
	}
	loop();
	function update(dt) {
		lift.update(dt);
		while (!task && queue.length) { task = queue.shift(); task.start(); }
		if (task && task.update(dt)) task = null;
	}
	return {update, lift, plan, WHEEL, LIFT, debug: {GRID, NX, NZ, CELL}};
}
