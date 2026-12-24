// seifshams.com. No library: one clock (tick), one smoothed scroll, small observers.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, AR = () => root.lang === 'ar';
const PHONE = () => matchMedia('(max-width: 900px), (max-aspect-ratio: 9/10)').matches;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const outExpo = (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const mod = (a, n) => ((a % n) + n) % n;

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

// each reel links to its own post on Instagram
const IG = 'https://www.instagram.com/reel/';
const REELS = [
	{n: 48, u: 'DhQULCTs59b', t: ['عربية درفت ح٣: آخر حلقة', 'Drift build ep.3: the finale'], s: ['«ما ورا فيزيا»', '«Beyond Physics»']},
	{n: 41, u: 'DgXh5vfo4Ir', t: ['عربية درفت ح١: العفشة', 'Drift build ep.1: suspension'], s: ['«ما ورا فيزيا»', '«Beyond Physics»']},
	{n: 39, u: 'DgPsRpVoGcL', t: ['فيرنا ستيدج ١', 'Verna Stage 1'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
	{n: 42, u: 'Dgu2vTmg3yC', t: ['عربية درفت ح٢: الميكانيكا', 'Drift build ep.2: mechanics'], s: ['«ما ورا فيزيا»', '«Beyond Physics»']},
	{n: 37, u: 'DgkPuhHIZOH', t: ['ستيدج ٢: الشكمان مفتوح', 'Stage 2: straight pipe'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
	{n: 44, u: 'DhA3Hzdoaz9', t: ['2JZ في الفيرنا؟', 'A 2JZ in the Verna?'], s: ['«النعش الطاير»', '«The Flying Coffin»']},
];
const L = (p) => p[AR() ? 0 : 1];

// the Arabic text is kept before any motion touches it
for (const e of $$('[data-en]')) e.dataset.ar = e.textContent;
for (const e of $$('[data-en-html]')) e.dataset.arHtml = e.innerHTML;

// ---------- films: load near the screen, play on the screen
const io = new IntersectionObserver((es) => { for (const { target: v, isIntersecting } of es) { if (isIntersecting) { if (!v.src) v.src = (PHONE() && v.dataset.srcPhone) || v.dataset.src; if (!RM) v.play().catch(() => {}); } else v.pause(); } }, {rootMargin: '200px'});
for (const v of $$('video[data-src]')) io.observe(v);

// ---------- entrances: who comes in, and in which order
const queue = (cls, sel, from = 0) => $$(sel).forEach((e, i) => { e.classList.add(cls); e.style.setProperty('--i', i + from); });
queue('pop', '.ab-logo'); queue('rise', '.about h2 > *', 1); queue('up', '.ab-line', 4); queue('up', '.ab-facts li', 5);
queue('pop', '.emblem img'); queue('up', '.emblem small', 1);
queue('pop', '.made img'); queue('rise', '.made small, .made b', 1); queue('up', '.w-head p', 3);
queue('rise', '.ep h3 > *'); queue('up', '.ep-txt p, .ep-txt .pill', 2);
queue('rise', '.sec-head h2 > *'); queue('up', '.sec-head p', 3); queue('up', '.nb', 1);
queue('rise', '.card-f h2 > *', 2);
for (const box of $$('.icons')) $$('.ico', box).forEach((e, i) => { e.classList.add('up'); e.style.setProperty('--i', i); });
queue('up', '.card-f > .pill', 3);
const seen = new IntersectionObserver((es) => { for (const { target: e, isIntersecting } of es) if (isIntersecting) { e.classList.add('in'); $$(':scope > .rise', e).forEach((r) => r.classList.add('in')); seen.unobserve(e); if (e.matches('.nb')) count($('b', e)); } }, {rootMargin: '0px 0px -10% 0px', threshold: .01});
// a clipped line counts as "not visible" for the observer, so its parent is watched instead
$$('.pop,.up,.fsign,.f-shams,.grow').forEach((e) => seen.observe(e));
new Set($$('.rise').map((e) => e.parentElement)).forEach((e) => seen.observe(e));

// ---------- the numbers count up, in Arabic or Latin digits, and always end on the exact text
const AD = '٠١٢٣٤٥٦٧٨٩';
function count(b) {
	const full = b.textContent, m = full.match(/[٠-٩0-9]+(?:[٫.][٠-٩0-9]+)?/); if (RM || !m) return;
	const ar = /[٠-٩]/.test(m[0]), lat = m[0].replace(/[٠-٩]/g, (d) => AD.indexOf(d)).replace('٫', '.'), dec = (lat.split('.')[1] || '').length, to = +lat, t0 = performance.now(), run = b._run = {};
	(function step(now) {
		if (b._run !== run) return;
		const k = outExpo(clamp((now - t0) / 1800));
		if (k >= 1) { b.textContent = full; return; }
		let s = (to * k).toFixed(dec); if (ar) s = s.replace('.', '٫').replace(/\d/g, (d) => AD[d]);
		b.textContent = full.replace(m[0], s); requestAnimationFrame(step);
	})(t0);
}

// ---------- the long line, word by word (words only: Arabic letters stay joined)
let words = [];
function splitBig() {
	const big = $('#big'); if (RM) return;
	const walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const w of c.textContent.split(/(\s+)/)) { if (!w) continue; if (/^\s+$/.test(w)) f.append(w); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; f.append(s); } } c.replaceWith(f); } else walk(c); } };
	walk(big); words = $$('.wd', big);
}

// ---------- the two running rows: one phrase repeated until it covers the screen, so the loop has no seam
const ROWS = $$('.row').map((el) => ({el, dir: +el.dataset.dir, x: 0, w: 1}));
function fillRows() {
	for (const r of ROWS) {
		const src = $('[data-en]', r.el) || r.src, unit = (AR() ? src.dataset.ar : src.dataset.en).split('·')[0].trim() + ' · ';
		r.src = src; r.el.innerHTML = ''; const mk = () => { const s = document.createElement('span'); s.style.whiteSpace = 'pre'; s.textContent = unit; r.el.append(s); return s; };
		r.w = mk().getBoundingClientRect().width || 1; for (let i = 0; i < Math.ceil(innerWidth / r.w) + 1; i++) mk();
	}
}

// ---------- language
function setLang(en) {
	root.lang = en ? 'en' : 'ar'; root.dir = en ? 'ltr' : 'rtl';
	for (const e of $$('[data-en]')) { e._run = null; e.textContent = en ? e.dataset.en : e.dataset.ar; }
	for (const e of $$('[data-en-html]')) e.innerHTML = en ? e.dataset.enHtml : e.dataset.arHtml;
	for (const e of $$('[data-en-alt]')) { e.dataset.arAlt ??= e.alt; e.alt = en ? e.dataset.enAlt : e.dataset.arAlt; }
	$('#lang').textContent = en ? 'عربي' : 'English';
	try { localStorage.lang = root.lang; } catch (e) {}
	splitBig(); fillRows(); Fan.text(); measure();
}
$('#lang').onclick = () => { const en = AR(); if (RM) return setLang(en); root.classList.add('swap'); setTimeout(() => { setLang(en); root.classList.remove('swap'); }, 170); };

// ---------- hero: it opens on Shams alone, then the line slides across and shows who is behind him.
// After that the line follows a click or a drag on a soft spring; left alone it breathes.
const Hero = (() => {
	const hero = $('#hero'), sp = $('#sp');
	let target = .5, p = RM ? .5 : 1, v = 0, t0 = 0, moved = false, drag = false, done = RM;
	const put = () => sp.style.setProperty('--p', (p * 100).toFixed(2) + '%'); put();
	const start = () => { if (t0) return; t0 = performance.now(); hero.classList.add('ready'); };
	Promise.race([Promise.all($$('img', sp).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]).then(() => setTimeout(start, 250));
	const setFrom = (x) => { const r = sp.getBoundingClientRect(); target = clamp((x - r.left) / r.width, .04, .96); moved = done = true; };
	sp.addEventListener('pointerdown', (e) => { start(); drag = true; try { sp.setPointerCapture(e.pointerId); } catch (_) {} setFrom(e.clientX); });
	sp.addEventListener('pointermove', (e) => { if (drag) setFrom(e.clientX); });
	const up = () => { drag = false; }; sp.addEventListener('pointerup', up); sp.addEventListener('pointercancel', up);
	function tick(now, dt, y) {
		if (y > innerHeight) return;
		if (!done) {
			if (!t0) return;
			const s = (now - t0) / 1000 - .35;
			p = 1 - ease(clamp(s / 1.7)) * .5; if (s >= 1.7) { done = true; t0 = now; }
		} else {
			if (!RM && !moved) { const s = (now - t0) / 1000; target = .5 + Math.sin(s * .9) * .035 * clamp(s / 2); }
			if (RM) p = target; else { v += ((target - p) * 150 - v * 21) * dt; p += v * dt; }
		}
		put();
		if (!RM) { sp.style.translate = `0 ${(y * .16).toFixed(1)}px`; }
	}
	return {tick};
})();

// ---------- the reels fan: five on screen, the picked one in the middle, in front and playing.
// tap a side card = it comes to the middle; tap the middle one (or the button) = the reel on Instagram; swipe = next
const Fan = (() => {
	const fan = $('#fan'), cap = $('#fcap'), n = REELS.length, half = Math.floor(n / 2), mid = 2;
	fan.innerHTML = REELS.map((r) => `<a class="fcard" href="${IG + r.u}/" target="_blank" rel="noopener" draggable="false"><video muted playsinline preload="none" poster="img/r${r.n}.webp" data-reel="vid/reels/reel_r${r.n}.mp4"></video></a>`).join('');
	const cards = $$('.fcard', fan); let cur = 0, open = RM, on = false, sx = null, swiped = false;
	const slot = (i) => mod(i - cur + half, n) - half;
	function layout(first) {
		const w = cards[0].offsetWidth, h = w * 16 / 9, sp = w * (PHONE() ? .52 : .78), dy = w * .09, pad = h * .06; let bottom = 0;
		cards.forEach((c, i) => {
			let k = slot(i); const was = c._k ?? k;
			// a card never flies across behind the others: it leaves on its own side, and comes back in from the side it belongs to
			if (Math.abs(k) > mid && was * k < 0) k = -k;
			if (Math.abs(k - was) > half) { c.style.transition = 'none'; c.classList.add('far'); c.style.transform = `translate(-50%,0) translate(${Math.sign(k) * 3 * sp}px,${3 * dy}px) rotate(${Math.sign(k) * 18}deg)`; c.offsetWidth; c.style.transition = ''; }
			c._k = k; const a = Math.abs(k), far = a > mid, x = open ? k * sp : k * w * .06, r = open ? k * 6 : k * 1.5, y = open ? a * dy : 40, s = k === 0 ? 1.1 : 1;
			c.style.top = pad + 'px'; c.style.transitionDelay = first ? a * 60 + 'ms' : '0ms';
			c.style.transform = `translate(-50%,0) translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
			c.style.zIndex = far ? 0 : 10 - a; c.style.setProperty('--dim', a * .22); c.classList.toggle('far', far); c.classList.toggle('on', k === 0); c.tabIndex = far ? -1 : 0;
			if (!far) { const A = Math.abs(k * 6) * Math.PI / 180; bottom = Math.max(bottom, pad + h / 2 + a * dy + s * (h / 2 * Math.cos(A) + w / 2 * Math.sin(A))); }
		});
		fan.style.height = Math.round(bottom) + 'px';
	}
	function play() { cards.forEach((c, i) => { const v = $('video', c); if (i === cur && on && !RM) { if (!v.src) v.src = v.dataset.reel; v.play().catch(() => {}); } else if (!v.paused) v.pause(); }); }
	function text() { const r = REELS[cur]; $('b', cap).textContent = L(r.t); $('i', cap).textContent = L(r.s); $('a', cap).href = IG + r.u + '/'; cards.forEach((c, i) => c.setAttribute('aria-label', L(REELS[i].t))); }
	function go(i) { if (mod(i, n) === cur) return; cur = mod(i, n); const v = $('video', cards[cur]); if (v.src) v.currentTime = 0; layout(); play(); const p = $('p', cap); p.classList.add('sw'); setTimeout(() => { text(); p.classList.remove('sw'); }, RM ? 0 : 160); }
	cards.forEach((c, i) => { c.addEventListener('click', (e) => { if (swiped || i !== cur) { e.preventDefault(); if (!swiped) go(i); } }); $('video', c).addEventListener('ended', () => i === cur && go(cur + 1)); });
	fan.addEventListener('pointerdown', (e) => { sx = e.clientX; swiped = false; });
	addEventListener('pointerup', (e) => { if (sx == null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 36) { swiped = true; go(cur + (d < 0 ? 1 : -1)); setTimeout(() => { swiped = false; }, 60); } });
	addEventListener('pointercancel', () => { sx = null; });
	new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !open) { open = true; layout(true); setTimeout(() => layout(), 1300); } play(); }, {threshold: .3}).observe(fan);
	layout(); text();
	return {layout, text};
})();

// ---------- one clock. Scroll scenes read a smoothed scroll, so a mouse wheel glides instead of stepping
const nav = $('#nav'), marq = $('#marquee'), mPic = $('#mPic'), sign = $('#sign'), grows = $$('.grow'), big = $('#big'), secs = $$('[data-nav]');
let box = {}, sy = scrollY, last = performance.now(), prev = scrollY, vel = 0, navKey = '';
function measure() {
	const at = (e) => { let y = 0; for (let n = e; n; n = n.offsetParent) y += n.offsetTop; return {top: y, h: e.offsetHeight}; };
	box = {marq: at(marq), big: at(big), grows: grows.map(at), secs: secs.map((e) => ({...at(e), dark: e.dataset.nav === 'dark', bg: getComputedStyle(e).backgroundColor}))};
}
function tick(now) {
	const dt = Math.min(.034, (now - last) / 1000), y = scrollY, vh = innerHeight; last = now;
	sy = RM || Math.abs(y - sy) > vh * 3 ? y : sy + (y - sy) * (1 - Math.exp(-dt * 11));
	vel += ((dt ? (sy - prev) / dt : 0) - vel) * (1 - Math.exp(-dt * 8)); prev = sy;
	Hero.tick(now, dt, sy);
	if (sy + vh > box.marq.top && sy < box.marq.top + box.marq.h) {
		const mp = clamp((sy - box.marq.top) / (box.marq.h - vh));
		for (const r of ROWS) { r.x = mod(r.x + (RM ? 0 : (34 + vel * .35) * dt), r.w); r.el.style.transform = `translate3d(${(r.dir > 0 ? -r.x : r.x - r.w).toFixed(1)}px,0,0)`; }
		mPic.style.transform = `translate(-50%, calc(-50% + ${(-ease(clamp((mp - .2) / .7)) * 14).toFixed(2)}vh)) scale(${(1 - ease(clamp((mp - .15) / .7)) * .4).toFixed(4)})`;
		if (!RM) sign.style.setProperty('--w', ease(clamp((mp - .04) / .5)).toFixed(4));
	}
	if (!RM) {
		if (sy + vh > box.big.top && sy < box.big.top + box.big.h) { const k = clamp((sy + vh * .82 - box.big.top) / (box.big.h + vh * .3)) * (words.length + 3); words.forEach((w, i) => w.style.setProperty('--o', (.14 + .86 * clamp((k - i) / 3)).toFixed(3))); }
		grows.forEach((g, i) => { const b = box.grows[i]; if (sy + vh > b.top - 200 && sy < b.top + b.h) g.style.setProperty('--g', outCubic(clamp((sy + vh - b.top) / (vh * .75))).toFixed(4)); });
	}
	const s = box.secs.find((b) => b.top <= y + 34 && b.top + b.h > y + 34) || box.secs[0], solid = y > 40, key = s.bg + s.dark + solid;
	if (key !== navKey) { navKey = key; nav.classList.toggle('dark', s.dark); nav.classList.toggle('solid', solid); nav.style.setProperty('--bg', s.bg); }
	requestAnimationFrame(tick);
}
const outCubic = (t) => 1 - Math.pow(1 - t, 3);
const relayout = () => { Fan.layout(); fillRows(); measure(); };
addEventListener('resize', relayout); addEventListener('load', relayout); document.fonts?.ready.then(relayout);
new ResizeObserver(measure).observe(document.body);
// the very bottom of the page can never reach the entrance line, so whatever is left there comes in when the page ends
new IntersectionObserver(([e]) => { if (e.isIntersecting) $$('.foot .up, .foot .rise, .foot .f-shams, .foot .fsign').forEach((x) => x.classList.add('in')); }, {threshold: .5}).observe($('.f-bot'));
let en = new URLSearchParams(location.search).get('lang') === 'en'; try { en ||= localStorage.lang === 'en'; } catch (e) {}
if (en) setLang(true); else { splitBig(); fillRows(); measure(); }
requestAnimationFrame(tick);
