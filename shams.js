// Shams (the mechanic, from shams_mechanic/threejs_test): flat toon look + a small body engine for the garage page.
// The JOBS (jobs.js) say each frame WHERE he is and WHAT his hands do (IN); this file turns that into bones:
// root + hip drop, spine lean, head, 2-bone IK arms and legs, a walk cycle with planted feet, fingers, face, props.
// Overlays on top of any job: blink, glance at the viewer, wave (when his hands are free), look at the open pin.
// 12 principles: ease in/out on every blend, anticipation (dips), arcs (ratchet circle, foot arcs), overlap (head after body), no twins.
import * as THREE from './lib/three/build/three.module.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion, D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const LIGHT = new V3(-.5, .6, .62).normalize();

export function makeShams(SH, J, {scale = 1.5} = {}) {
	const root = new THREE.Group(); root.name = 'SHAMS'; root.add(SH); SH.scale.setScalar(scale);
	// ---- toon materials
	const lin = (c) => new THREE.Color().setRGB(c[0], c[1], c[2]);
	function toonMat(src) {
		const info = J.mats[src.name]; if (!info) return src;
		if (!info.pos) return new THREE.MeshBasicMaterial({color: lin(info.c).multiplyScalar(Math.max(1, info.e || 1)), side: src.side});
		const m = new THREE.MeshToonMaterial({side: src.side});
		m.onBeforeCompile = (sh) => {
			Object.assign(sh.uniforms, {cBase: {value: lin(info.c)}, cShad: {value: lin(info.s)}, cInk: {value: lin(info.k)}, thr: {value: new THREE.Vector2(info.pos[1], info.pos[2])}, Ldir: {value: LIGHT}});
			sh.fragmentShader = 'uniform vec3 cBase, cShad, cInk, Ldir; uniform vec2 thr;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
				`{ float t = (dot(normalize(normal), Ldir) + 1.) * .5; outgoingLight = t < thr.x ? cInk : (t < thr.y ? cShad : cBase); }\n#include <opaque_fragment>`);
		};
		m.customProgramCacheKey = () => 'shamsToon'; return m;
	}
	const mouths = [];
	SH.traverse((o) => {
		if (!o.isMesh) return;
		o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false;
		o.material = Array.isArray(o.material) ? o.material.map(toonMat) : toonMat(o.material);
		if (o.morphTargetDictionary && 'open' in o.morphTargetDictionary) mouths.push(o);
	});
	const BN = {}; SH.traverse((o) => { if (o.isBone) BN[o.name] = o; });
	const bone = (n) => BN[n.replace(/\./g, '')] || BN[n] || console.warn('no bone', n);
	const REST = new Map(); for (const b of Object.values(BN)) REST.set(b, {q: b.quaternion.clone(), p: b.position.clone(), s: b.scale.clone()});
	const wpos = (b, out = new V3()) => b.getWorldPosition(out);
	const SPINE = ['DEF-spine.001', 'DEF-spine.002', 'DEF-spine.003'].map(bone), NECK = ['DEF-spine.004', 'DEF-spine.005', 'DEF-spine.006'].map(bone);
	const FING = (sd) => ({index: [1, 2, 3].map((i) => bone(`DEF-f_index.0${i}.${sd}`)), middle: [1, 2, 3].map((i) => bone(`DEF-f_middle.0${i}.${sd}`)),
		pinky: [1, 2, 3].map((i) => bone(`DEF-f_pinky.0${i}.${sd}`)), thumb: [1, 2, 3].map((i) => bone(`DEF-thumb.0${i}.${sd}`))});
	const FINGERS = {L: FING('L'), R: FING('R')};
	const _q = new Q(), _q2 = new Q(), AX = {X: new V3(1, 0, 0), Y: new V3(0, 1, 0), Z: new V3(0, 0, 1)};
	let rootQ = new Q();
	function rotChar(b, axis, ang) {
		if (!ang) return;
		const qW = new Q().setFromAxisAngle(axis.clone().applyQuaternion(rootQ), ang), bq = b.getWorldQuaternion(new Q()), pq = b.parent.getWorldQuaternion(new Q());
		b.quaternion.copy(pq.invert().multiply(qW.multiply(bq))); b.updateMatrixWorld(true);
	}
	function aimBone(b, from, cur, want) {
		const c = cur.clone().sub(from).normalize(), w = want.clone().sub(from).normalize();
		const qW = new Q().setFromUnitVectors(c, w), bq = b.getWorldQuaternion(new Q()), pq = b.parent.getWorldQuaternion(new Q());
		b.quaternion.copy(pq.invert().multiply(qW.multiply(bq))); b.updateMatrixWorld(true);
	}
	function ik(limb, target, pole) {
		const [b1, b2, b3] = limb.c, [l1, l2] = limb.len, A = wpos(b1);
		const to = target.clone().sub(A); const d = clamp(to.length(), 1e-4, (l1 + l2) * .999); const dir = to.normalize();
		const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
		let pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))); if (pp.lengthSq() < 1e-8) pp = new V3(0, -1, 0).applyQuaternion(rootQ); pp.normalize();
		const E = A.clone().addScaledVector(dir, l1 * cosA).addScaledVector(pp, l1 * sinA);
		aimBone(b1, A, wpos(b2), E); aimBone(b2, wpos(b2), wpos(b3), A.clone().addScaledVector(dir, d));
	}
	const charVec = (l, u, f) => new V3(l, u, f).applyQuaternion(rootQ);
	function curl(arr, angs, amt) { arr.forEach((b, i) => { if (amt) b.quaternion.multiply(_q.setFromAxisAngle(AX.X, angs[i] * D2R * amt)); }); }

	// ---- rest measurements (root at the origin, yaw 0)
	root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
	const LIMB = {}, FOOT_REST = {}, FOOT_Q = {}, HAND_REST = {};
	for (const sd of ['L', 'R']) {
		const arm = [bone(`DEF-upper_arm.${sd}`), bone(`DEF-forearm.${sd}`), bone(`DEF-hand.${sd}`)], leg = [bone(`DEF-thigh.${sd}`), bone(`DEF-shin.${sd}`), bone(`DEF-foot.${sd}`)];
		const L = (c) => [wpos(c[0]).distanceTo(wpos(c[1])), wpos(c[1]).distanceTo(wpos(c[2]))];
		LIMB['arm' + sd] = {c: arm, len: L(arm)}; LIMB['leg' + sd] = {c: leg, len: L(leg)};
		LIMB['arm' + sd].reach = LIMB['arm' + sd].len[0] + LIMB['arm' + sd].len[1];
		FOOT_REST[sd] = wpos(leg[2]); FOOT_Q[sd] = leg[2].getWorldQuaternion(new Q()); HAND_REST[sd] = wpos(arm[2]);
	}
	const LEG = LIMB.legL.len[0] + LIMB.legL.len[1], STEP = LEG * .4, K = scale / 1.85;

	// ---- props in the right hand: wrench, impact gun, oil bottle
	const handR = bone('DEF-hand.R');
	const mkProp = (build) => { const g = new THREE.Group(); build(g); g.traverse((o) => { o.castShadow = true; }); g.scale.setScalar(1 / scale); g.visible = false; handR.add(g); return g; };
	const steel = new THREE.MeshStandardMaterial({color: '#c3c9cf', metalness: .9, roughness: .28}), red = new THREE.MeshStandardMaterial({color: '#e2412f', roughness: .5});
	const yel = new THREE.MeshStandardMaterial({color: '#f2c230', roughness: .45}), blk = new THREE.MeshStandardMaterial({color: '#1d1a17', roughness: .6});
	const PROPS = {
		wrench: mkProp((g) => { const s = new THREE.Mesh(new THREE.BoxGeometry(.018, .2, .008), steel); s.position.y = .02; g.add(s);
			const h = new THREE.Mesh(new THREE.TorusGeometry(.024, .009, 8, 18, Math.PI * 1.5), steel); h.position.y = .13; h.rotation.z = Math.PI * .75; g.add(h);
			const gr = new THREE.Mesh(new THREE.BoxGeometry(.024, .09, .014), red); gr.position.y = -.05; g.add(gr);
			g.position.set(0, .07, .01); g.rotation.set(Math.PI / 2, 0, 0); }),
		gun: mkProp((g) => { const body = new THREE.Mesh(new THREE.BoxGeometry(.06, .07, .2), yel); body.position.set(0, .06, .05); g.add(body);
			const grip = new THREE.Mesh(new THREE.BoxGeometry(.045, .12, .05), blk); grip.position.set(0, 0, -.02); g.add(grip);
			const nose = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .08, 12), steel); nose.rotation.x = Math.PI / 2; nose.position.set(0, .06, .19); g.add(nose);
			g.position.set(0, .06, .02); }),
		oil: mkProp((g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.09, .16, .05), new THREE.MeshStandardMaterial({color: '#1f5fbf', roughness: .4})); b.position.y = .05; g.add(b);
			const lab = new THREE.Mesh(new THREE.BoxGeometry(.092, .06, .052), yel); lab.position.y = .04; g.add(lab);
			const neck = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .05, 10), blk); neck.position.y = .155; g.add(neck);
			g.position.set(0, .06, .03); }),
	};
	function propTip(name, out = new V3()) { const p = PROPS[name]; p.updateMatrixWorld(true); return out.copy(name === 'oil' ? new V3(0, .18, 0) : new V3(0, .06, .23)).applyMatrix4(p.matrixWorld); }

	// ---- what the jobs ask for (each frame)
	const IN = {
		pos: new V3(), yaw: 0, drop: 0, lean: 0, twist: 0, side: 0,
		armR: null, armL: null, poleR: null, poleL: null, curlR: .25, curlL: .25, tiltR: 0, prop: null,
		gaze: null, carry: false, mood: 0,
	};
	// ---- overlays and state
	const S = {wave0: -99, look: null, lookW: 0, glance: -99, camPt: new V3(), now: 0, waveW: 0};
	const FEET = {L: {plant: null, from: new V3(), swing: -1, cur: null}, R: {plant: null, from: new V3(), swing: -1, cur: null}};
	let phase = 0, prev = null, speed = 0, bodyYaw = null;
	const SM = {lean: 0, drop: 0, twist: 0, side: 0, tilt: 0}, BL = {R: {w: 0, last: null}, L: {w: 0, last: null}};   // eased job inputs: no pops between jobs
	const restFootWorld = (sd, pos, yaw) => { const v = FOOT_REST[sd].clone(); const y = v.y; v.y = 0; v.applyAxisAngle(AX.Y, yaw).add(pos); v.y = y; return v; };
	const restHand = (sd, sw) => HAND_REST[sd].clone().add(new V3(0, .02 * K, sw)).applyAxisAngle(AX.Y, bodyYaw).add(root.position);

	function aimAngles(p) {
		const h = wpos(NECK[2]); const d = p.clone().sub(h).applyQuaternion(rootQ.clone().invert());
		return [Math.atan2(d.x, d.z) / D2R, -Math.atan2(d.y, Math.hypot(d.x, d.z)) / D2R];
	}
	const HR = .135, RO = .0335, RI = .0195;
	function face(look, lids, eye, blink, mouth) {
		const pu = eye * (1 - .22 * Math.min(1, Math.hypot(look[0], look[1]))), mx = Math.max(0, RO - RI * pu - .001) / HR;
		for (const [sd, s] of [['L', 1], ['R', -1]]) {
			const e = bone(`eye.${sd}`), p = bone(`pupil.${sd}`), lu = bone(`lid_up.${sd}`), ll = bone(`lid_lo.${sd}`);
			e.scale.set(1, 1, 1 - .93 * blink);
			const ps = pu * Math.max(.05, 1 - blink); p.scale.set(ps, 1, ps);
			p.quaternion.copy(REST.get(p).q).multiply(_q.setFromAxisAngle(AX.Z, -look[0] * mx)).multiply(_q2.setFromAxisAngle(AX.X, -look[1] * mx));
			const sl = lids[2] * D2R * s;
			lu.quaternion.copy(REST.get(lu).q).multiply(_q.setFromAxisAngle(AX.Y, sl)).multiply(_q2.setFromAxisAngle(AX.X, lids[0] * .1 / HR));
			ll.quaternion.copy(REST.get(ll).q).multiply(_q.setFromAxisAngle(AX.Y, -sl * .3)).multiply(_q2.setFromAxisAngle(AX.X, -lids[1] * .1 / HR));
		}
		const names = ['smile', 'open', 'big', 'o', 'frown'];
		for (const o of mouths) names.forEach((n, i) => { const k = o.morphTargetDictionary[n]; if (k !== undefined) o.morphTargetInfluences[k] = clamp(mouth[i], 0, 1); });
	}

	let nextBlink = 2, blinkT = -1, nextGlance = 5;
	function update(time, dt) {
		S.now = time;
		for (const [b, r] of REST) { b.quaternion.copy(r.q); b.position.copy(r.p); b.scale.copy(r.s); }
		// ---- gait from the root's motion
		if (!prev) prev = IN.pos.clone();
		const mv = IN.pos.clone().sub(prev); mv.y = 0; const dist = mv.length(); prev.copy(IN.pos);
		speed = damp(speed, dt > 0 ? dist / dt : 0, 12, dt);
		const moving = dist > 1e-4 || speed > .15, dir = dist > 1e-5 ? mv.clone().normalize() : new V3(Math.sin(IN.yaw), 0, Math.cos(IN.yaw));
		if (bodyYaw === null) bodyYaw = IN.yaw;
		let dy = IN.yaw - bodyYaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
		bodyYaw += dy * (1 - Math.exp(-8 * dt));
		const swingK = clamp(speed / .6, 0, 1);
		phase = (phase + dist / (2 * STEP)) % 1;
		const bob = (1 - Math.cos(phase * 4 * Math.PI)) * .5 * .022 * K * swingK;
		for (const k of ['lean', 'drop', 'twist', 'side']) SM[k] = damp(SM[k], IN[k], 7, dt); SM.tilt = damp(SM.tilt, IN.tiltR, 10, dt);
		for (const sd of ['R', 'L']) { const w = IN['arm' + sd]; if (w) BL[sd].last = w.clone(); BL[sd].w = damp(BL[sd].w, w ? 1 : 0, 7, dt); }
		root.position.copy(IN.pos); root.position.y = -SM.drop - bob; root.rotation.set(0, bodyYaw, 0); root.updateMatrixWorld(true); rootQ = root.quaternion.clone();
		// ---- overlays
		const waving = time - S.wave0 < 2.8 && !IN.carry;
		S.waveW = damp(S.waveW, waving ? 1 : 0, waving ? 7 : 4, dt); const W = ease(S.waveW);
		S.lookW = damp(S.lookW, S.look ? 1 : 0, 4, dt);
		if (time > nextGlance) { S.glance = time; nextGlance = time + 6 + Math.random() * 5; }
		const gT = time - S.glance, G = gT < 1.8 ? ease(gT / .35) * (1 - ease((gT - 1.35) / .45)) : 0;
		const br = Math.sin(time * 2 * Math.PI * .28);
		// ---- spine
		const lean = SM.lean * (1 - W * .8) + swingK * 5 + br * .8;
		const twist = SM.twist + Math.sin(phase * 2 * Math.PI) * 6 * swingK;
		for (const b of SPINE) { rotChar(b, AX.X, (lean / 3) * D2R); rotChar(b, AX.Y, (twist / 3) * D2R); rotChar(b, AX.Z, ((SM.side + W * -4) / 3) * D2R); }
		// ---- head: the job's gaze, softened toward the lens (the camera is above: a level head keeps the cap off his face)
		const camA = aimAngles(S.camPt);
		let ht, hn;
		if (IN.gaze) { const g = aimAngles(IN.gaze); ht = g[0] * .3 + (camA[0] - g[0] * .3) * .5; hn = -lean * .8 + 4; }
		else if (swingK > .3) { ht = camA[0] * .35 - twist * .5; hn = -lean * .6; }
		else { ht = camA[0] * .55; hn = -lean * .8 + 2; }
		const toCam = Math.max(G, W);
		ht += (camA[0] - ht) * toCam; hn += (clamp(camA[1], -25, 20) - hn) * toCam * .9;
		if (S.look) { const la = aimAngles(S.look); ht += (clamp(la[0], -70, 70) - ht) * S.lookW * .8; hn += (clamp(la[1], -30, 30) - hn) * S.lookW * .8; }
		ht = clamp(ht, -75, 75);
		const share = [.15, .25, .6];
		NECK.forEach((b, i) => { rotChar(b, AX.Y, ht * share[i] * D2R); rotChar(b, AX.X, hn * share[i] * D2R); rotChar(b, AX.Z, (W * -6 + G * 4) * share[i] * D2R); });
		// ---- arms (no job target = hanging + walk swing, opposite to the same-side leg)
		const sw = (sd) => Math.sin(phase * 2 * Math.PI + (sd === 'L' ? Math.PI : 0)) * .13 * K * swingK;
		const R = LIMB.armR, Lm = LIMB.armL;
		const tgt = (sd) => { const h = restHand(sd, sw(sd)); return BL[sd].last ? h.lerp(BL[sd].last, ease(BL[sd].w)) : h; };
		ik(R, tgt('R'), IN.poleR || charVec(-.6, -.3, -.7).normalize());
		const wv = Math.sin((time - S.wave0) * 2 * Math.PI * 1.6);
		const tL = tgt('L');
		if (W > .001) tL.lerp(wpos(Lm.c[0]).add(charVec(.3 + wv * .09, Lm.reach * .9, .02)), W);
		ik(Lm, tL, (IN.poleL || charVec(.7, -.4, -.3)).clone().lerp(charVec(.7, -.2, -.3), W).normalize());
		if (W > .01) rotChar(Lm.c[2], AX.Z, wv * .5 * W);
		if (SM.tilt > .001) rotChar(R.c[2], AX.Z, -SM.tilt);
		// ---- fingers
		const cR = IN.prop ? .95 : IN.curlR, cL = IN.curlL * (1 - W);
		curl(FINGERS.R.index, [55, 80, 55], cR); curl(FINGERS.R.middle, [65, 90, 60], cR); curl(FINGERS.R.pinky, [70, 95, 60], cR); curl(FINGERS.R.thumb, [10, 35, 40], cR * .9);
		curl(FINGERS.L.index, [55, 80, 55], cL); curl(FINGERS.L.middle, [65, 90, 60], cL); curl(FINGERS.L.pinky, [70, 95, 60], cL); curl(FINGERS.L.thumb, [10, 35, 40], cL * .9);
		// ---- legs: planted feet; walking = one foot swings per half cycle; standing = a settle step for a foot left behind
		for (const sd of ['L', 'R']) if (!FEET[sd].plant) { FEET[sd].plant = restFootWorld(sd, IN.pos, bodyYaw); FEET[sd].cur = FEET[sd].plant.clone(); }
		for (const sd of ['L', 'R']) {
			const F = FEET[sd], O = FEET[sd === 'L' ? 'R' : 'L'], rest = restFootWorld(sd, IN.pos, bodyYaw);
			if (!F.plant) { F.plant = rest.clone(); F.cur = rest.clone(); }
			if (swingK > .05 && dist > 1e-5) {
				const u = (phase - (sd === 'L' ? 0 : .5) + 1) % 1;
				if (u < .5) {
					const f = u / .5;
					if (F.swing < 0) { F.swing = 0; F.from.copy(F.plant); }
					const land = rest.clone().addScaledVector(dir, STEP * (.5 + (1 - f)));
					F.cur = F.from.clone().lerp(land, ease(f)); F.cur.y += Math.sin(Math.PI * f) * .07 * K;
					F.last = land;
				} else { if (F.swing >= 0) { F.swing = -1; F.plant.copy(F.last || F.plant); F.plant.y = rest.y; } F.cur = F.plant.clone(); }
			} else {
				if (F.swing < 0 && O.swing < 0) {
					const dMe = F.plant.distanceTo(rest), dO = O.plant.distanceTo(restFootWorld(sd === 'L' ? 'R' : 'L', IN.pos, bodyYaw));
					if (dMe > .04 && dMe >= dO) { F.swing = 0; F.from.copy(F.plant); }
				}
				if (F.swing >= 0) {
					F.swing += dt / .22; const f = clamp(F.swing, 0, 1);
					F.cur = F.from.clone().lerp(rest, ease(f)); F.cur.y += Math.sin(Math.PI * f) * .05 * K;
					if (f >= 1) { F.swing = -1; F.plant.copy(rest); }
				} else F.cur = F.plant.clone();
			}
			const lg = LIMB['leg' + sd];
			ik(lg, F.cur.clone(), charVec((sd === 'L' ? 1 : -1) * .12, 0, 1).normalize());
			const fb = lg.c[2], pq = fb.parent.getWorldQuaternion(new Q());
			fb.quaternion.copy(pq.invert().multiply(rootQ.clone().multiply(FOOT_Q[sd]))); fb.updateMatrixWorld(true);
		}
		// ---- props
		for (const [k, p] of Object.entries(PROPS)) p.visible = IN.prop === k;
		// ---- face
		if (time > nextBlink) { blinkT = time; nextBlink = time + 2.2 + Math.random() * 3; }
		const bt = (time - blinkT) * 24, blink = bt < 0 || bt > 6 ? 0 : (bt < 2 ? bt / 2 : bt < 3 ? 1 : 1 - (bt - 3) / 3);
		const free = (1 - G) * (1 - W) * (S.look ? 1 - S.lookW : 1);
		let lx = 0, ly = 0;
		if (IN.gaze) { const g = aimAngles(IN.gaze); lx = clamp((g[0] - ht) / 40, -1, 1) * .8 * free; ly = clamp(-(g[1] - hn) / 30, -1, 1) * .8 * free; }
		const smile = .55 + .45 * Math.max(W, G, IN.mood), open = W * (.35 + .25 * Math.max(0, Math.sin(time * 9))) + IN.mood * .25;
		face([lx, ly], [.16, .1, IN.gaze ? 6 * free : 0], 1, blink, [smile, open, 0, 0, 0]);
		SH.updateMatrixWorld(true);
	}

	return {
		root, IN, update, propTip, scale,
		get yaw() { return bodyYaw ?? 0; },
		headWorld(out) { return wpos(NECK[2], out); },
		shoulderWorld(sd, out = new V3()) { return wpos(LIMB['arm' + sd].c[0], out); },
		reach: LIMB.armR.reach,
		setCamera(p) { S.camPt.copy(p); },
		wave() { S.wave0 = S.now; },
		lookAt(p) { S.look = p ? p.clone() : null; },
		_S: S, bone,
	};
}
