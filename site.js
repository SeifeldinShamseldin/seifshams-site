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




function setLang(en) {
	const h = document.documentElement; h.lang = en ? 'en' : 'ar'; h.dir = en ? 'ltr' : 'rtl';
	for (const e of $$('[data-en]')) { if (e.dataset.ar == null) e.dataset.ar = e.textContent; e.textContent = en ? e.dataset.en : e.dataset.ar; }
	for (const e of $$('[data-en-html]')) { if (e.dataset.arHtml == null) e.dataset.arHtml = e.innerHTML; e.innerHTML = en ? e.dataset.enHtml : e.dataset.arHtml; }
	$('#lang').textContent = en ? 'عربي' : 'English';
	drawReels(); try { localStorage.lang = h.lang; } catch (e) {}
	measure();
}
$('#lang').onclick = () => setLang(AR());

// ---------- HERO (Seif 12-21): the split. Shams | Seif with a yellow line between them; the line follows the mouse (eased),
// phones drag it; left alone it sways a little so people see it moves.
const Hero = (() => {
	const hero = $('#hero'), sp = $('#sp'), hint = $('#hint') || document.createElement('p');
	let target = .5, p = .5, last = 0, moved = false, drag = false;
	// click / tap to jump the line there, press and drag to slide it (Seif 12-21: «to move, click is better»)
	const setFrom = (x) => { const r = sp.getBoundingClientRect(); target = clamp((x - r.left) / r.width, .04, .96); last = performance.now(); if (!moved) { moved = true; hint.classList.add('off'); } };
	sp.addEventListener('pointerdown', (e) => { drag = true; try { sp.setPointerCapture(e.pointerId); } catch (_) {} setFrom(e.clientX); });
	sp.addEventListener('pointermove', (e) => { if (drag) setFrom(e.clientX); });
	const up = () => { drag = false; }; sp.addEventListener('pointerup', up); sp.addEventListener('pointercancel', up);
	const t0 = performance.now();
	function tick(now) {
		if (hero.getBoundingClientRect().bottom < 0) return;
		if (!RM && !moved) target = .5 + Math.sin((now - t0) / 1600) * .04;
		p += (target - p) * (RM ? 1 : .12);
		sp.style.setProperty('--p', (p * 100).toFixed(2) + '%');
	}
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
	// site_v26: laid out from the cards' OWN size (not the screen width), and the box is exactly as tall as the fan
	// (Seif: «spacing here is bad» — the box was taller than the cards on wide screens)
	const fan = $('#fan'), cards = $$('#fan .fcard'), n = cards.length, mid = (n - 1) / 2;
	const w = cards[0].offsetWidth, h = w * 16 / 9, sp = w * (PHONE() ? .5 : .72), dy = w * .08, pad = h * .04;
	let bottom = 0;
	cards.forEach((c, i) => {
		const k = i - mid, x = open ? k * sp : k * w * .08, r = open ? k * 6 : k * 1.5, y = open ? Math.abs(k) * dy : 0, s = k === 0 ? 1.08 : 1;
		c.style.top = pad + 'px';
		c.style.transform = `translate(-50%,0) translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
		c.style.zIndex = 10 - Math.abs(Math.round(k));
		const a = Math.abs(r) * Math.PI / 180;   // the tilted card's real lowest point
		bottom = Math.max(bottom, pad + h / 2 + y + s * (h / 2 * Math.cos(a) + w / 2 * Math.sin(a)));
	});
	fan.style.height = Math.round(bottom) + 'px';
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
