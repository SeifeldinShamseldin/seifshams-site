// The garage diorama, built by code (metres, Y up). Two walls (left x = -RX, back z = -RZ), a thick floor slab, cut edges like a dollhouse.
// buildRoom(scene) returns the anchor points the pins sit on.
import * as THREE from './lib/three/build/three.module.js';

export const RX = 4.6, RZ = 4.1, H = 3.3, T = 0.24, SLAB = 0.38;

const std = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: .85, metalness: 0, ...o});
const glow = (color, k = 2) => new THREE.MeshStandardMaterial({color: '#000', emissive: color, emissiveIntensity: k, roughness: 1});

function canvasTex(w, h, draw, srgb = true) {
	const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
	const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildRoom(scene) {
	const G = new THREE.Group(); G.name = 'ROOM'; scene.add(G);
	const add = (m, p, r) => { if (p) m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
	const box = (w, h, d, mat, p, r) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), p, r);
	const cyl = (rt, rb, h, mat, p, r, seg = 24) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), p, r);

	// ---------------- floor: light epoxy with a tile grid, yellow bay lines, one oil stain
	const floorTex = canvasTex(1024, 1024, (g, w, h) => {
		g.fillStyle = '#c9c3b8'; g.fillRect(0, 0, w, h);
		for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '60,50,40'},${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 6); }
		g.strokeStyle = 'rgba(80,70,60,.28)'; g.lineWidth = 2; const n = 8;
		for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); }
		const s = g.createRadialGradient(w * .62, h * .58, 4, w * .62, h * .58, 70); s.addColorStop(0, 'rgba(40,32,26,.45)'); s.addColorStop(1, 'rgba(40,32,26,0)');
		g.fillStyle = s; g.beginPath(); g.ellipse(w * .62, h * .58, 80, 52, .4, 0, 7); g.fill();
	});
	const W = 2 * RX, D = 2 * RZ;
	const slabM = std('#3a3530');
	const floor = box(W, SLAB, D, [slabM, slabM, std('#ffffff', {map: floorTex, roughness: .5, metalness: .05}), slabM, slabM, slabM], [0, -SLAB / 2, 0]);
	floor.castShadow = false;
	const yellow = std('#f2c230', {roughness: .6});
	for (const [x, z, w, d] of [[-2.0, 0, .07, 5.2], [2.7, 0, .07, 5.2], [.35, 2.62, 4.77, .07]]) box(w, .006, d, yellow, [x, .003, z]).castShadow = false;
	// hazard stripe on the floor edge in front
	const hazard = canvasTex(512, 32, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1a17'; for (let x = -h; x < w; x += 40) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h); g.lineTo(x + 20 + h, 0); g.lineTo(x + h, 0); g.fill(); } });
	hazard.wrapS = THREE.RepeatWrapping; hazard.repeat.set(4, 1);
	const hz = new THREE.Mesh(new THREE.PlaneGeometry(W, .12), new THREE.MeshStandardMaterial({map: hazard, roughness: .7}));
	hz.position.set(0, -.08, RZ + .001); G.add(hz);
	const hz2 = hz.clone(); hz2.geometry = new THREE.PlaneGeometry(D, .12); hz2.position.set(RX + .001, -.08, 0); hz2.rotation.y = Math.PI / 2; G.add(hz2);

	// ---------------- walls: warm sand upper, dark slate lower, yellow line between (like the dollhouse ref: thick cut edges)
	const wallTex = canvasTex(1024, 512, (g, w, h) => {
		g.fillStyle = '#e6d9c2'; g.fillRect(0, 0, w, h);
		for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(120,100,70,${Math.random() * .04})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
		const lo = h * .62; g.fillStyle = '#34414d'; g.fillRect(0, lo, w, h - lo);
		g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let x = 0; x < w; x += 46) { g.beginPath(); g.moveTo(x, lo); g.lineTo(x, h); g.stroke(); }  // panel seams
		g.fillStyle = '#f2c230'; g.fillRect(0, lo - 7, w, 7);
	});
	const edge = std('#2b2724', {roughness: .9}), top = std('#f4efe6');
	const wallMat = (rep) => { const t = wallTex.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(rep, 1); t.needsUpdate = true; return std('#fff', {map: t}); };
	// back wall (full)
	const back = box(W + T, H, T, [edge, edge, top, edge, wallMat(2), edge], [-T / 2, H / 2, -RZ - T / 2]);
	// left wall with a window hole: z from -2.75 to -0.95, y from 1.05 to 2.55
	const WZ0 = -2.75, WZ1 = -0.95, WY0 = 1.05, WY1 = 2.55, LX = -RX - T / 2;
	const lw = (z0, z1, y0, y1) => { const m = wallMat((z1 - z0) / D * 2); m.map.offset.x = (z0 + RZ) / D * 2; return box(T, y1 - y0, z1 - z0, [m, m, top, edge, edge, edge], [LX, (y0 + y1) / 2, (z0 + z1) / 2]); };
	lw(-RZ, WZ0, 0, H); lw(WZ1, RZ, 0, H); lw(WZ0, WZ1, 0, WY0); lw(WZ0, WZ1, WY1, H);
	// window frame, glass, sill, a city outside (a lit card)
	const frameM = std('#f4efe6', {roughness: .5});
	for (const [y, h] of [[WY0, .06], [WY1, .06]]) box(T + .06, h, WZ1 - WZ0 + .08, frameM, [LX, y, (WZ0 + WZ1) / 2]);
	for (const z of [WZ0, (WZ0 + WZ1) / 2, WZ1]) box(T + .06, WY1 - WY0, .06, frameM, [LX, (WY0 + WY1) / 2, z]);
	box(.16, .05, WZ1 - WZ0 + .2, frameM, [-RX + .06, WY0 - .02, (WZ0 + WZ1) / 2]);
	const city = canvasTex(512, 384, (g, w, h) => {
		const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#8fc3ea'); s.addColorStop(1, '#f6dcb4'); g.fillStyle = s; g.fillRect(0, 0, w, h);
		const cols = ['#c98f6a', '#e3c39d', '#9fb0bf', '#d6a77a', '#b7c4cf'];
		for (let x = -10, i = 0; x < w; x += 60 + (i * 37) % 40, i++) { const bh = 120 + (i * 71) % 170; g.fillStyle = cols[i % cols.length]; g.fillRect(x, h - bh, 58, bh);
			g.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = h - bh + 12; yy < h - 10; yy += 22) for (let xx = x + 8; xx < x + 50; xx += 14) g.fillRect(xx, yy, 7, 10); }
	});
	const out = new THREE.Mesh(new THREE.PlaneGeometry(WZ1 - WZ0 + .3, WY1 - WY0 + .3), new THREE.MeshBasicMaterial({map: city, toneMapped: false}));
	out.position.set(-RX - T - .04, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2); out.rotation.y = Math.PI / 2; G.add(out);
	// sheer curtains (cream, a bit see-through) on a black rod
	const curtM = new THREE.MeshStandardMaterial({color: '#f3ead6', roughness: 1, transparent: true, opacity: .78, side: THREE.DoubleSide});
	const curtGeo = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .035); g.computeVertexNormals(); return g; };
	for (const [z, w] of [[WZ0 - .1, .55], [WZ1 + .12, .5]]) { const c = new THREE.Mesh(curtGeo(w, WY1 - WY0 + .55), curtM); c.position.set(-RX + .1, (WY0 + WY1) / 2 - .1, z); c.rotation.y = Math.PI / 2; c.castShadow = true; G.add(c); }
	cyl(.018, .018, WZ1 - WZ0 + 1.3, std('#1d1a17', {metalness: .6, roughness: .4}), [-RX + .12, WY1 + .2, (WZ0 + WZ1) / 2], [Math.PI / 2, 0, 0], 8);

	// ---------------- string lights (warm bulbs) along the top of both walls
	const bulbM = glow('#ffd08a', 3.2), wireM = std('#1d1a17');
	const strand = (a, b, n, sag) => {
		const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI * n) ** 2 * sag; pts.push(p); }
		const curve = new THREE.CatmullRomCurve3(pts); G.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, .007, 4), wireM));
		for (let i = 0; i <= n * 4; i++) { const p = curve.getPoint(i / (n * 4)); const s = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), bulbM); s.position.copy(p).y -= .04; G.add(s); }
	};
	strand(new THREE.Vector3(-RX + .1, H - .12, -RZ + .1), new THREE.Vector3(RX - .2, H - .12, -RZ + .1), 4, .22);
	strand(new THREE.Vector3(-RX + .1, H - .12, -RZ + .1), new THREE.Vector3(-RX + .1, H - .12, RZ - .2), 4, .22);

	// ---------------- BACK WALL, left: pegboard + workbench + vise
	const peg = canvasTex(512, 300, (g, w, h) => {
		g.fillStyle = '#d9a35b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,35,10,.55)';
		for (let y = 10; y < h; y += 18) for (let x = 10; x < w; x += 18) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
	});
	box(2.3, 1.3, .04, std('#fff', {map: peg}), [-2.75, 1.85, -RZ + .03]);
	const toolM = std('#9aa3ab', {metalness: .8, roughness: .35}), redM = std('#d63a2a', {roughness: .5}), blackM = std('#1d1a17', {roughness: .6});
	for (let i = 0; i < 6; i++) box(.05, .32 + i * .04, .012, toolM, [-3.65 + i * .12, 1.95, -RZ + .07]);        // spanners, small to big
	box(.06, .3, .03, redM, [-2.85, 2.05, -RZ + .07]); box(.22, .07, .05, toolM, [-2.85, 2.22, -RZ + .07]);           // hammer
	box(.05, .26, .03, std('#f2c230'), [-2.6, 2.0, -RZ + .07]); box(.05, .26, .03, redM, [-2.48, 2.0, -RZ + .07]); box(.05, .26, .03, std('#2f6fd6'), [-2.36, 2.0, -RZ + .07]); // screwdrivers
	const coil = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 8, 28), std('#e2412f', {roughness: .6})); coil.position.set(-1.95, 1.95, -RZ + .08); G.add(coil);
	// bench
	const wood = std('#a8743f', {roughness: .7});
	box(2.4, .07, .72, wood, [-2.75, .93, -RZ + .38]);
	for (const x of [-3.88, -1.62]) for (const z of [-RZ + .08, -RZ + .68]) box(.06, .9, .06, blackM, [x, .45, z]);
	box(2.3, .04, .6, wood, [-2.75, .25, -RZ + .38]);
	box(.42, .22, .3, redM, [-3.35, 1.08, -RZ + .4]); box(.44, .05, .32, std('#a12a1f'), [-3.35, 1.21, -RZ + .4]);  // small toolbox
	box(.2, .14, .14, std('#2f6fd6', {metalness: .4}), [-2.1, 1.04, -RZ + .45]); box(.04, .04, .3, toolM, [-2.1, 1.08, -RZ + .66]); // vise
	cyl(.13, .13, .26, std('#1f5fbf', {roughness: .5}), [-1.6, .13, -RZ + .9]);  // oil can on the floor
	box(.5, .3, .35, std('#3a3a3a'), [-3.2, .42, -RZ + .4]);  // parts box under the bench

	// ---------------- BACK WALL, centre: TV playing the show + neon sign
	const tv = canvasTex(640, 360, (g, w, h) => {
		const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#1b2a3a'); s.addColorStop(1, '#0d141c'); g.fillStyle = s; g.fillRect(0, 0, w, h);
		g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 60 + 20, w, 18);
		g.fillStyle = '#ff0033'; g.beginPath(); g.roundRect(w / 2 - 70, h / 2 - 50, 140, 100, 26); g.fill();
		g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2 - 20, h / 2 - 28); g.lineTo(w / 2 - 20, h / 2 + 28); g.lineTo(w / 2 + 30, h / 2); g.fill();
		g.font = '700 34px Cairo, sans-serif'; g.textAlign = 'center'; g.fillText('الدنيا من غير', w / 2, h - 36);
	});
	box(1.86, 1.08, .08, blackM, [0.95, 1.9, -RZ + .05]);
	const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.76, .99), new THREE.MeshBasicMaterial({map: tv, toneMapped: false})); scr.position.set(0.95, 1.9, -RZ + .095); G.add(scr); scr.userData.home = tv;
	const neon = canvasTex(1024, 360, (g, w, h) => {
		g.fillStyle = '#1d1a17'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill();
		g.font = '400 150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
		const line = (txt, y, col, glowCol, size) => { g.font = `400 ${size}px Anton, Impact, sans-serif`; g.shadowColor = glowCol; for (const b of [40, 18, 0]) { g.shadowBlur = b; g.fillStyle = col; g.fillText(txt, w / 2, y); } };
		line('SEIF SHAMS', 150, '#fff3d6', '#ffb02e', 150); line('GARAGE', 290, '#7fe8ff', '#19c6ff', 84);
	});
	const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .5), new THREE.MeshBasicMaterial({map: neon, toneMapped: false}));
	sign.position.set(-0.78, 2.25, -RZ + .03); G.add(sign);
	box(1.46, .54, .03, std('#2b2724'), [-0.78, 2.25, -RZ + .012]);
	// oil cabinet under the TV: three bottles on top, the middle one is the one Shams takes
	box(1.1, .8, .5, std('#34414d', {roughness: .6}), [0.95, .4, -RZ + .28]);
	box(1.12, .03, .52, std('#2b2724'), [0.95, .815, -RZ + .28]);
	for (const x of [.62, 1.28]) box(.02, .5, .02, std('#c9ced3', {metalness: .9, roughness: .25}), [x, .5, -RZ + .54]);
	const bottleM = std('#1f5fbf', {roughness: .4}), labM = std('#f2c230', {roughness: .5});
	const mkBottle = (x) => { const g = new THREE.Group(); g.position.set(x, .83, -RZ + .3); g.scale.setScalar(.62);
		const b = new THREE.Mesh(new THREE.BoxGeometry(.17, .3, .09), bottleM); b.position.y = .15; b.castShadow = true; g.add(b);
		const l = new THREE.Mesh(new THREE.BoxGeometry(.172, .1, .092), labM); l.position.y = .13; g.add(l);
		const n = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, .09, 10), blackM); n.position.y = .34; g.add(n); G.add(g); return g; };
	mkBottle(.62); const oilBottle = mkBottle(.95); mkBottle(1.28);
	// fluorescent tube light on the wall
	box(1.3, .06, .08, glow('#fff6e6', 2.2), [2.75, 2.95, -RZ + .06]);
	box(1.3, .06, .08, glow('#fff6e6', 2.2), [-RX + .06, 2.95, 1.3], [0, Math.PI / 2, 0]);

	// ---------------- BACK WALL, right: desk + laptop (contact) + shelves with oil cans + plant
	box(1.5, .05, .7, wood, [3.05, .78, -RZ + .4]);
	for (const x of [2.35, 3.75]) for (const z of [-RZ + .1, -RZ + .7]) box(.05, .78, .05, blackM, [x, .39, z]);
	// laptop
	const lap = new THREE.Group(); lap.position.set(3.0, .805, -RZ + .42); G.add(lap);
	const lapM = std('#bfc5cc', {metalness: .7, roughness: .3});
	const lb = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .3), lapM); lb.castShadow = true; lap.add(lb);
	const lid = new THREE.Group(); lid.position.set(0, .01, -.15); lid.rotation.x = -.32; lap.add(lid);
	const lt = new THREE.Mesh(new THREE.BoxGeometry(.42, .28, .012), lapM); lt.position.y = .14; lt.castShadow = true; lid.add(lt);
	const ls = new THREE.Mesh(new THREE.PlaneGeometry(.38, .24), new THREE.MeshBasicMaterial({map: canvasTex(256, 160, (g, w, h) => {
		g.fillStyle = '#fffdf9'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1a17'; g.fillRect(0, 0, w, 22); g.fillStyle = '#f4c430'; g.fillRect(16, 40, 120, 14);
		g.fillStyle = '#c8c0b4'; for (let i = 0; i < 4; i++) g.fillRect(16, 66 + i * 18, 200 - i * 30, 8); g.fillStyle = '#2f6fd6'; g.beginPath(); g.roundRect(16, 132, 90, 18, 6); g.fill();
	}), toneMapped: false})); ls.position.set(0, .14, .007); lid.add(ls);
	cyl(.045, .04, .1, std('#f4efe6'), [3.48, .85, -RZ + .5]);  // mug
	// desk lamp
	cyl(.08, .09, .03, blackM, [2.55, .815, -RZ + .3]); cyl(.012, .012, .45, blackM, [2.55, 1.04, -RZ + .3]);
	cyl(.05, .11, .12, std('#f4c430'), [2.65, 1.24, -RZ + .38], [.5, 0, -.6]);
	// shelves
	for (const y of [1.55, 2.2]) { box(1.6, .04, .3, std('#f4efe6'), [3.1, y, -RZ + .17]); }
	const canCols = ['#e2412f', '#2f6fd6', '#f2c230', '#1d1a17', '#3c9b5b', '#e2412f'];
	for (let i = 0; i < 6; i++) { cyl(.06, .06, .2, std(canCols[i], {roughness: .45, metalness: .3}), [2.45 + i * .24, 1.67, -RZ + .17]); }
	for (let i = 0; i < 4; i++) box(.18, .26, .2, std(['#d6a77a', '#bfa58a', '#c98f6a', '#a8743f'][i]), [2.5 + i * .3, 2.35, -RZ + .17]);
	// plant on the floor (the cozy bit from the reference)
	cyl(.2, .15, .36, std('#c66b3d'), [4.1, .18, -RZ + .45]);
	const leafM = std('#3d8a4a', {roughness: .7});
	for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .08 + (i % 4) * .05; const l = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), leafM); l.scale.set(1, .45, .7);
		l.position.set(4.1 + Math.cos(a) * r, .45 + i * .07, -RZ + .45 + Math.sin(a) * r); l.rotation.set(Math.cos(a) * .6, a, Math.sin(a) * .6); l.castShadow = true; G.add(l); }

	// ---------------- LEFT WALL: cork board with photos (facebook), red tool chest, tyre stack under the window, clock
	// the tall reels screen (9:16, like a giant phone) where the cork board was
	const RW = .98, RH = RW * 16 / 9, RY = 2.12;
	box(.07, RH + .1, RW + .1, std('#111317', {roughness: .35, metalness: .3}), [-RX + .04, RY, 1.35]);
	const reelPoster = canvasTex(360, 640, (g, w, h) => { const s2 = g.createLinearGradient(0, 0, 0, h); s2.addColorStop(0, '#1b2a3a'); s2.addColorStop(1, '#0d141c'); g.fillStyle = s2; g.fillRect(0, 0, w, h);
		g.fillStyle = '#e1306c'; g.beginPath(); g.roundRect(w / 2 - 50, h / 2 - 50, 100, 100, 28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 22, 0, 7); g.stroke(); });
	const reelScr = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), new THREE.MeshBasicMaterial({map: reelPoster, toneMapped: false}));
	reelScr.position.set(-RX + .08, RY, 1.35); reelScr.rotation.y = Math.PI / 2; G.add(reelScr);
	box(.02, .04, .2, std('#2b2d33'), [-RX + .085, RY + RH / 2 - .03, 1.35]);   // the little camera notch
	// tool chest on wheels
	const chest = new THREE.Group(); chest.position.set(-RX + .38, 0, 1.35); G.add(chest);
	const chM = std('#d63a2a', {roughness: .35, metalness: .25}), hM = std('#c9ced3', {metalness: .9, roughness: .25});
	const cb = (w, h, d, m, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(...p); b.castShadow = b.receiveShadow = true; chest.add(b); };
	cb(.6, .95, 1.2, chM, [0, .55, 0]); cb(.62, .04, 1.22, blackM, [0, 1.04, 0]);
	for (let i = 0; i < 5; i++) { cb(.02, .012, .7, hM, [.31, .22 + i * .17, 0]); cb(.005, .005, 1.16, blackM, [.302, .3 + i * .17, 0]); }
	for (const z of [-.5, .5]) cb(.08, .08, .08, blackM, [.15, .04, z]);
	const drawer = new THREE.Group(); chest.add(drawer); drawer.position.set(0, .9, 0);
	const dr = (w, h, d, m, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(...p); b.castShadow = b.receiveShadow = true; drawer.add(b); };
	dr(.56, .015, 1.08, blackM, [0, -.06, 0]); dr(.03, .13, 1.12, chM, [.295, 0, 0]); dr(.02, .015, .7, hM, [.315, .01, 0]);
	for (const z of [-.3, -.05, .2]) dr(.16, .03, .05, toolM, [.08, -.035, z]);
	// tyres under the window
	const tyreM = std('#1b1b1b', {roughness: .9}), rimM = std('#b9bec4', {metalness: .8, roughness: .3});
	for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.3, .12, 12, 28), tyreM); t.rotation.x = Math.PI / 2; t.scale.z = 1.4; t.position.set(-RX + .55, .13 + i * .25, -1.85); t.castShadow = t.receiveShadow = true; G.add(t); }
	const lean = new THREE.Mesh(new THREE.TorusGeometry(.3, .12, 12, 28), tyreM); lean.position.set(-RX + .3, .42, -.6); lean.rotation.set(0, Math.PI / 2, .15); lean.scale.z = 1.4; lean.castShadow = true; G.add(lean);
	cyl(.2, .2, .06, rimM, [-RX + .3, .42, -.6], [0, 0, Math.PI / 2 - .15]);
	// clock
	cyl(.2, .2, .04, std('#f4efe6'), [-RX + .03, 2.55, 3.1], [0, 0, Math.PI / 2]);
	box(.01, .14, .02, blackM, [-RX + .06, 2.6, 3.1]); box(.01, .02, .11, blackM, [-RX + .06, 2.55, 3.13]);

	// ---------------- FLOOR, front left: camera on a tripod (tiktok) · FLOOR, front right: ring light + phone (instagram)
	const tri = (x, z, hgt) => { for (let i = 0; i < 3; i++) { const a = i * 2.094; const leg = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, hgt * 1.04, 6), blackM);
		leg.position.set(x + Math.cos(a) * .18, hgt / 2, z + Math.sin(a) * .18); leg.lookAt(x, hgt, z); leg.rotateX(Math.PI / 2); leg.castShadow = true; G.add(leg); } };
	tri(-2.5, 2.55, 1.15); box(.3, .2, .16, blackM, [-2.5, 1.25, 2.55], [0, -.7, 0]);
	cyl(.06, .06, .12, std('#333', {metalness: .5}), [-2.38, 1.25, 2.45], [Math.PI / 2, 0, .7]);
	box(.03, .05, .05, glow('#ff2d2d', 3), [-2.6, 1.37, 2.62]);
	const IGX = 3.05, IGZ = 3.05; tri(IGX, IGZ, 1.35); cyl(.015, .015, .5, blackM, [IGX, 1.55, IGZ]);
	const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .03, 10, 40), glow('#fff8ee', 3)); ring.position.set(IGX, 1.85, IGZ); ring.rotation.y = -1.0; G.add(ring);
	box(.08, .16, .01, blackM, [IGX, 1.85, IGZ], [0, -1.0, 0]);
	// other garage things: oil drum, cone, creeper, trolley jack, rag
	cyl(.3, .3, .9, std('#2f6fd6', {roughness: .4, metalness: .3}), [-RX + .5, .45, 3.45]);
	for (const y of [.25, .65]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.3, .015, 6, 30), std('#1f4f9f')); r.rotation.x = Math.PI / 2; r.position.set(-RX + .5, y, 3.45); G.add(r); }
	const cone = new THREE.Mesh(new THREE.ConeGeometry(.16, .5, 20), std('#ff6a1a', {roughness: .5})); cone.position.set(-0.6, .27, 3.4); cone.castShadow = true; G.add(cone);
	box(.36, .04, .36, std('#ff6a1a'), [-0.6, .02, 3.4]); const band = new THREE.Mesh(new THREE.CylinderGeometry(.09, .115, .1, 20), std('#ffffff')); band.position.set(-0.6, .3, 3.4); G.add(band);
	box(.5, .06, 1.1, std('#d63a2a', {roughness: .5}), [1.9, .1, 2.1], [0, .35, 0]);  // creeper
	for (const [dx, dz] of [[-.2, -.45], [.2, -.45], [-.2, .45], [.2, .45]]) cyl(.04, .04, .05, blackM, [1.9 + dx * .94 + dz * .34, .04, 2.1 + dz * .94 - dx * .34], [Math.PI / 2, 0, 0], 10);
	box(.3, .14, .8, std('#d63a2a', {roughness: .4}), [-2.2, .1, -1.6], [0, -.4, 0]); box(.04, .04, .9, toolM, [-2.05, .3, -1.25], [.35, -.4, 0]);  // trolley jack
	return {
		youtube: new THREE.Vector3(0.95, 2.46, -RZ + .1),
		instagram: new THREE.Vector3(IGX, 2.17, IGZ),
		tiktok: new THREE.Vector3(-2.5, 1.38, 2.55),
		facebook: new THREE.Vector3(-RX + .1, 3.12, 1.35),
		whatsapp: new THREE.Vector3(3.0, 1.1, -RZ + .38),
		email: new THREE.Vector3(2.95, 2.5, -RZ + .17),
		linkedin: new THREE.Vector3(-2.75, 2.52, -RZ + .06),
		windowLight: {z: (WZ0 + WZ1) / 2, y: (WY0 + WY1) / 2}, tvScreen: scr, reelScreen: reelScr,
		drawer, oilBottle,
	};
}
