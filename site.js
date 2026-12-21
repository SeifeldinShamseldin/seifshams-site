// site_v10: Seif's site in the landonorris.com manner, his own way (shorter, yellow, Blender Shams).
// The hero: a WebGL liquid window. The cursor leaves a soft trail in a small mask canvas; the shader thresholds it with moving noise into
// blobs with a thin yellow rim and shows Shams (Blender render, same framing) through it. Phones: Shams peeks by himself.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const AR = () => document.documentElement.lang === 'ar';
const PHONE = () => matchMedia('(max-width: 900px), (max-aspect-ratio: 9/10)').matches;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const LINKS = {
	instagram: 'https://www.instagram.com/seif.shamss/',
	tiktok: 'https://www.tiktok.com/@seif.shamss5',
	youtube: 'https://www.youtube.com/@seif.shamss',
	linkedin: 'https://www.linkedin.com/in/seifeldin-shamseldin-954157178',
	whatsapp: 'https://wa.me/491788199827?text=' + encodeURIComponent('أهلاً سيف، جاي من موقعك وعايز نتكلم عن تعاون'),
	email: 'mailto:seif.shams6655@gmail.com?subject=' + encodeURIComponent('Collab — Seif Shams'),
};
for (const a of $$('[data-link]')) a.href = LINKS[a.dataset.link];
// social icons in the site's style (line icons, ink squares, yellow on hover)
const ICONS = {
	instagram: ['Instagram', '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/>'],
	tiktok: ['TikTok', '<path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8"/><path d="M14 3.5c.4 2.6 2.2 4.4 5 4.6"/>'],
	youtube: ['YouTube', '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.2 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/>'],
	linkedin: ['LinkedIn', '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1 1 2.1 2.6v3.5"/>'],
	email: ['Email', '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6 8.2-6"/>'],
};
for (const box of $$('[data-icons]')) box.innerHTML = Object.entries(ICONS).map(([k, [name, p]]) => `<a class="ico" href="${LINKS[k]}" ${k === 'email' ? '' : 'target="_blank" rel="noopener"'} aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg></a>`).join('');


// views = Instagram + TikTok posts of each reel, from Buffer (2026-12-20)
const REELS = [
	{n: 34, v: ['٨٠٤ ألف', '804K'], t: ['فرامل اليد على ١٠٠', 'Handbrake at 100 km/h'], s: ['«خلي بالك»', '«Khally Balak»']},
	{n: 39, v: ['٢٤٠ ألف', '240K'], t: ['فيرنا ستيدج ١', 'Verna Stage 1'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
	{n: 37, v: ['٢١٩ ألف', '219K'], t: ['ستيدج ٢: الشكمان مفتوح', 'Stage 2: straight pipe'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
	{n: 41, v: ['١٨٦ ألف', '186K'], t: ['عربية درفت ح١: العفشة', 'Drift build ep.1: suspension'], s: ['«ما ورا فيزيا»', '«Beyond Physics»']},
	{n: 42, v: ['١٨٣ ألف', '183K'], t: ['عربية درفت ح٢: الميكانيكا', 'Drift build ep.2: mechanics'], s: ['«ما ورا فيزيا»', '«Beyond Physics»']},
	{n: 44, v: ['٩٨ ألف', '98K'], t: ['2JZ في الفيرنا؟', 'A 2JZ in the Verna?'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
];
const L = (p) => p[AR() ? 0 : 1];

const io = new IntersectionObserver((es) => { for (const e of es) { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = (PHONE() && v.dataset.srcPhone) || v.dataset.src; if (!RM && !v.closest('.rcard')) v.play().catch(() => {}); } else v.pause(); } }, {rootMargin: '200px'});
function drawReels() {
	if (!$('#reelGrid')) return;
	$('#reelGrid').innerHTML = REELS.map((r) => `<button class="rcard" type="button"><img src="img/r${r.n}.webp" alt="" loading="lazy"><video muted playsinline loop preload="none" data-src="vid/reels/reel_r${r.n}.mp4"></video><span class="meta"><span class="t">${L(r.t)}<small>${L(r.s)}</small></span><span class="v">${L(r.v)}</span></span></button>`).join('');
	for (const c of $$('.rcard')) {
		const v = $('video', c);
		const on = () => { if (!v.src) v.src = v.dataset.src; c.classList.add('play'); v.play().catch(() => {}); };
		const off = () => { c.classList.remove('play'); v.pause(); };
		c.onmouseenter = on; c.onmouseleave = off;
		c.onclick = () => { if (c.classList.contains('play')) return off(); $$('.rcard.play').forEach((x) => { x.classList.remove('play'); $('video', x).pause(); }); on(); };
	}
}
for (const v of $$('video[data-src]')) io.observe(v);
const rv = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), {threshold: .2});
$$('.reveal').forEach((e) => rv.observe(e));

$('#burger').onclick = () => { const o = document.body.classList.toggle('menu-open'); $('#menu').setAttribute('aria-hidden', !o); };
$$('#menu a[href^="#"]').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

function setLang(en) {
	const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
	for (const e of $$('[data-en]')) { if (e.dataset.ar == null) e.dataset.ar = e.textContent; e.textContent = en ? e.dataset.en : e.dataset.ar; }
	for (const e of $$('[data-en-html]')) { if (e.dataset.arHtml == null) e.dataset.arHtml = e.innerHTML; e.innerHTML = en ? e.dataset.enHtml : e.dataset.arHtml; }
	$('#lang').textContent = en ? 'عربي' : 'English';
	drawReels(); try { localStorage.lang = h.lang; } catch (e) {}
	measure();
}
$('#lang').onclick = () => setLang(AR());

// ---------- HERO: the liquid window ----------
const Hero = (() => {
	const hero = $('#hero'), cv = $('#reveal'), hint = $('#hint');
	const gl = cv.getContext('webgl', {premultipliedAlpha: false, antialias: false});
	if (!gl || RM) return {tick() {}};
	const mk = document.createElement('canvas'), mx = mk.getContext('2d');
	const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
	const FS = `precision mediump float;varying vec2 v;uniform sampler2D A,B,M;uniform vec2 R,I;uniform float T;
	float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
	float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
	void main(){
		float ra=R.x/R.y, ia=I.x/I.y; vec2 uv=v;
		if(ra>ia){float s=ia/ra; uv.y=(v.y-.25)*s+.25;} else {float s=ra/ia; uv.x=(v.x-.5)*s+.5;}
		float m=texture2D(M,v).r;
		float w=n(v*vec2(ra,1.)*7.+T*.35)*.6+n(v*vec2(ra,1.)*17.-T*.55)*.4;
		float f=m+(w-.5)*.42;
		float e=smoothstep(.40,.46,f);
		float rim=smoothstep(.34,.40,f)-e;
		vec4 a=texture2D(A,uv), b=texture2D(B,uv);
		vec3 c=mix(a.rgb,b.rgb,e);
		c=mix(c,vec3(1.,.769,0.),clamp(rim*1.4,0.,1.));
		gl_FragColor=vec4(c,1.);
	}`;
	const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
	const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
	const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
	const U = (k) => gl.getUniformLocation(pr, k);
	const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
	const tA = tex(0), tB = tex(1), tM = tex(2);
	gl.uniform1i(U('A'), 0); gl.uniform1i(U('B'), 1); gl.uniform1i(U('M'), 2);
	let ready = 0, kind = '', imgW = 1, imgH = 1;
	function load() {
		const k = PHONE() ? 'tall' : 'wide'; if (k === kind) return; kind = k; ready = 0;
		[['shams', tA, 0], ['seif', tB, 1]].forEach(([n, t, u]) => { const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); imgW = im.naturalWidth; imgH = im.naturalHeight; if (++ready === 2) hero.classList.add('gl'); }; im.src = `img/${n}_${k}.webp`; });
	}
	let W = 0, H = 0;
	function size() {
		const r = hero.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
		W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d);
		mk.width = Math.max(64, Math.round(W / 5)); mk.height = Math.max(64, Math.round(H / 5));
		gl.viewport(0, 0, cv.width, cv.height); load();
	}
	size(); addEventListener('resize', size);
	if (matchMedia('(pointer: coarse)').matches) { const sp = $('span[data-en]', hint); sp.dataset.en = "Tap the photo: who's behind Shams?"; sp.textContent = AR() ? 'دوس على الصورة… شوف مين ورا شمس' : sp.dataset.en; sp.dataset.ar = 'دوس على الصورة… شوف مين ورا شمس'; }
	// the trail
	let px = -1, py = -1, lx = -1, ly = -1, last = 0, moved = false, auto = 0; let boost = 1, boostT = 0;
	const put = (x, y) => { px = x; py = y; last = performance.now(); if (!moved) { moved = true; hint.classList.add('off'); } };
	hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); put(e.clientX - r.left, e.clientY - r.top); });
	hero.addEventListener('pointerdown', (e) => { const r = hero.getBoundingClientRect(); if (e.pointerType !== 'mouse') { boost = 2.2; boostT = performance.now(); lx = -1; } put(e.clientX - r.left, e.clientY - r.top); });
	const t0 = performance.now();
	const EYES = {wide: [791, 459], tall: [540, 517]};
	function eyes() {
		const [ix, iy] = EYES[kind] || EYES.wide, ra = W / H, ia = imgW / imgH;
		if (ra > ia) { const s = W / imgW, top = (imgH - H / s) * .25; return [ix * s, (iy - top) * s]; }
		const s = H / imgH, left = (imgW - W / s) * .5; return [(ix - left) * s, iy * s];
	}
	function blob(x, y, r) { const s = mk.width / W, g = mx.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); mx.fillStyle = g; mx.beginPath(); mx.arc(x * s, y * s, r * s, 0, 7); mx.fill(); }
	function tick(now) {
		const r = hero.getBoundingClientRect(); if (r.bottom < 0 || ready < 2) return;
		// fade the old trail
		mx.globalCompositeOperation = 'source-over'; mx.fillStyle = 'rgba(0,0,0,0.045)'; mx.fillRect(0, 0, mk.width, mk.height);
		// phones / idle: Shams peeks by himself round Seif's head
		const idle = now - last > 2600;
		if (idle) { auto += .016; const [hx, hy] = eyes(); const amp = Math.min(W, H); const ax = hx + Math.sin(auto * 1.3) * amp * .12, ay = hy + Math.sin(auto * 2.1) * amp * .06; if (lx < 0) { lx = ax; ly = ay; } px = ax; py = ay; }
		if (px >= 0) {
			if (lx < 0) { lx = px; ly = py; }
			const dx = px - lx, dy = py - ly, dist = Math.hypot(dx, dy), rad = Math.min(W, H) * (.1 + Math.min(dist, 60) / 60 * .05) * (now - boostT < 900 ? boost : 1);
			const steps = Math.max(1, Math.ceil(dist / (rad * .25)));
			for (let i = 1; i <= steps; i++) blob(lx + dx * i / steps, ly + dy * i / steps, rad);
			lx = px; ly = py;
		}
		gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mk);
		gl.uniform2f(U('R'), W, H); gl.uniform2f(U('I'), imgW, imgH); gl.uniform1f(U('T'), (now - t0) / 1000);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	}
	mx.fillStyle = '#000'; mx.fillRect(0, 0, mk.width, mk.height);
	return {tick};
})();


// the fanned reel cards (they spread open when they come on screen)
function drawFan() {
	$('#fan').innerHTML = REELS.concat(REELS.slice(0, 1)).map((r) => `<div class="fcard"><video muted playsinline loop preload="none" poster="img/r${r.n}.webp" data-src="vid/reels/reel_r${r.n}.mp4"></video></div>`).join('');
	// only one reel plays at a time (phones): the middle card, or the one you tap
	const cards = $$('#fan .fcard'); let cur = Math.floor(cards.length / 2);
	const play = (i) => { cards.forEach((c, k) => { const v = $('video', c); if (k === i) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); c.classList.add('on'); } else { v.pause(); c.classList.remove('on'); } }); cur = i; };
	cards.forEach((c, i) => c.addEventListener('click', () => play(i)));
	new IntersectionObserver(([e]) => { if (e.isIntersecting) play(cur); else cards.forEach((c) => $('video', c).pause()); }, {threshold: .25}).observe($('#fan'));
	fanLayout(false);
}
let fanOpen = false;
function fanLayout(open) {
	const cards = $$('#fan .fcard'), n = cards.length, mid = (n - 1) / 2, sp = PHONE() ? 11 : 15;
	cards.forEach((c, i) => {
		const k = i - mid, x = open ? k * sp : k * 2, r = open ? k * 6 : k * 1.5, y = open ? Math.abs(k) * (PHONE() ? 2.2 : 1.8) : 0;
		c.style.transform = `translate(-50%,-50%) translate(${x}vw, ${y}vw) rotate(${r}deg) scale(${k === 0 ? 1.08 : 1})`;
		c.style.zIndex = 10 - Math.abs(Math.round(k));
	});
}
new IntersectionObserver(([e]) => { if (e.isIntersecting && !fanOpen) { fanOpen = true; fanLayout(true); } }, {threshold: .35}).observe($('#fan'));
addEventListener('resize', () => fanLayout(fanOpen));

// ---------- scroll scenes ----------
const nav = $('#nav'), marq = $('#marquee'), mPic = $('#mPic'), rows = $$('.row'), sign = $('#sign');
function measure() {}
const prog = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const INK = [29, 26, 23], SAND = [189, 175, 162], PAPER = [253, 241, 226];
const t0 = performance.now();
function tick(now) {
	Hero.tick(now);
	const mp = prog(marq), drift = RM ? 0 : (now - t0) / 1000 * 28;
	rows.forEach((r) => { const d = +r.dataset.dir, w = r.firstElementChild.offsetWidth / 2 || 1; const x = (drift + mp * innerWidth * .9) % w; r.style.transform = `translateX(${d > 0 ? -x : x - w}px)`; });
	const s = 1 - ease(clamp((mp - .15) / .7)) * .4, ty = -ease(clamp((mp - .2) / .7)) * 14;
	mPic.style.transform = `translate(-50%, calc(-50% + ${ty}vh)) scale(${s})`;
	const sp = ease(clamp((mp - .05) / .5));
	sign.style.clipPath = `inset(-20% ${100 - sp * 100}% -20% 0)`;
	let dark = false;
	for (const sec of $$('[data-nav]')) { const r = sec.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { dark = sec.dataset.nav === 'dark'; break; } }
	nav.classList.toggle('dark', dark);
	requestAnimationFrame(tick);
}
addEventListener('resize', measure);
addEventListener('load', measure);
drawReels(); drawFan(); measure();
if (new URLSearchParams(location.search).get('lang') === 'en' || (() => { try { return localStorage.lang === 'en'; } catch (e) { return false; } })()) setLang(true);
requestAnimationFrame(tick);
