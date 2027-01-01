// Shared parts: theme, menu, photo viewer, gallery and enquiry form.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const rm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches, small = () => innerWidth <= 760;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, EASE = 'cubic-bezier(.2,.8,.2,1)';
const ic = (n, c = '') => `<svg class="i-${n} ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const wa = t => 'https://wa.me/919930552498?text=' + encodeURIComponent(t);
const linkWa = r => $$('a.wa', r).forEach(a => { a.href = wa("Hi ArtStag, I'd like to talk about a painting."); a.target = '_blank'; a.rel = 'noopener'; });

// A picture that fails to arrive is asked for again, up to three times
const again = im => { const n = +(im.dataset.try || 0); if (n > 2 || !im.getAttribute('src')) return; im.dataset.try = n + 1; im.removeAttribute('srcset'); setTimeout(() => im.src = im.getAttribute('src').split('?')[0] + '?r=' + (n + 1), 350 * 2 ** n); };
addEventListener('error', e => { if (e.target instanceof HTMLImageElement) again(e.target); }, true);
$$('img').forEach(im => { if (im.complete && !im.naturalWidth && im.loading != 'lazy') again(im); });

// The browser picks the smallest copy of a photo that still looks sharp
const pics = (id, sizes) => WID[id] ? `srcset="w/s/${id}.webp 520w, w/m/${id}.webp 1000w, w/${id}.webp ${WID[id]}w" sizes="${sizes}" ` : '';

// Every sticker and face crop, and the one photo it was cut from: file, name, place, project
const BV = 'barave_village_raunak_city', BP = 'Barave Village, Raunak City', CUT = {
  bee: ['city_park/3', 'Bee-eater', 'City Park, Kalyan', 'city_park', 'bee-raw'], sparrow: ['city_park/3', 'Sparrow', 'City Park, Kalyan', 'city_park'], peacock: ['city_park/3', 'Peacock', 'City Park, Kalyan', 'city_park'], toucan: ['city_park/12', 'Toucan', 'City Park, Kalyan', 'city_park'],
  panther: [BV + '/1', 'Blue panther', BP, BV], monkey: [BV + '/2', 'Chimpanzee', BP, BV], owl: [BV + '/5', 'Owl', BP, BV, 'owl-raw'], lion: [BV + '/6', 'Lion', BP, BV], flamingo: [BV + '/7', 'Flamingos', BP, BV], king: [BV + '/8', 'Kingfisher', BP, BV, 'king-raw'],
  cat: ['extra/6', 'Resting cat', 'Boundary wall mural', '', 'cat-raw'], flower: ['extra/11', 'Yellow flower', 'Boundary wall mural', ''], bulb: ['kdmc_elect_dept/5', 'Bulb', 'KDMC Electrical Department', 'kdmc_elect_dept'], queen: ['canvas/2', 'The queen', 'Canvas', 'c2'], buddha: ['canvas/7', 'Buddha', 'Canvas', 'c7', 'buddha-raw'] };
const FACE = { nath: 'canvas/1', queen: 'canvas/2', elder: 'canvas/28', girl: 'canvas/29', buddha: 'canvas/7', father: 'canvas/15', steps: 'canvas/27', boys: 'canvas/3', hair: 'priyasi_ulhasnagar/1', glam: 'priyasi_ulhasnagar/3', cat: BV + '/10', king: BV + '/8' };
const photoOf = im => { const s = (im?.getAttribute('src') || '').split('?')[0], m = s.match(/^(w|f)\/(.+)\.webp$/); return m && (m[1] == 'w' ? m[2] : FACE[m[2]]); };
const sticker = (k, cls = '', style = '') => `<button class="stk ${cls}" data-st="${k}" style="${style}" aria-label="${CUT[k][1]}, open the photo"><img loading="lazy" src="st/${CUT[k][4] || k}.webp" alt=""></button>`;
$$('[data-stk]').forEach(e => { e.outerHTML = sticker(e.dataset.stk, e.className, e.getAttribute('style') || ''); });

// One frame loop for everything tied to scroll. Positions are measured once and kept until the layout changes,
// so scrolling never makes the browser lay the page out again.
const onFrame = [], onTheme = [], spots = new Map(); let fq, SY = scrollY, VH = innerHeight, VW = innerWidth;
const box = el => { let b = spots.get(el); if (!b) { const r = el.getBoundingClientRect(); spots.set(el, b = [r.top + scrollY, r.height]); } const top = b[0] - SY; return { top, height: b[1], bottom: top + b[1] }; };
const frame = () => { fq = 0; SY = scrollY; VH = innerHeight; VW = innerWidth; onFrame.forEach(f => f(SY)); }, ask = () => fq ||= requestAnimationFrame(frame);
const moved = new ResizeObserver(() => { spots.clear(); ask(); }); [document.body, ...$$('main>*'), ...$$('.cg,.warli,footer')].forEach(e => moved.observe(e));
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
const onWidth = f => { let w = innerWidth; addEventListener('resize', () => { if (innerWidth != w) { w = innerWidth; f(); } }); };

// Light and dark: the new one opens out from the switch
const setTheme = (t, b) => {
  const run = () => { root.dataset.theme = t; $('meta[name=theme-color]').content = t == 'dark' ? '#17110f' : '#efe2c8'; $$('.tt').forEach(x => x.setAttribute('aria-pressed', t == 'dark')); onTheme.forEach(f => f(t)); ask(); };
  if (!b || rm || !document.startViewTransition) return run();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; root.classList.add('theming'); const v = document.startViewTransition(run);
  v.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => 0); v.finished.finally(() => root.classList.remove('theming'));
};
document.addEventListener('click', e => { const b = e.target.closest('.tt'); if (!b) return; const t = root.dataset.theme == 'dark' ? 'light' : 'dark'; try { localStorage[root.dataset.keep || 'theme'] = t; } catch { } setTheme(t, b); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', e => { if (root.dataset.keep) return; let s; try { s = localStorage.theme; } catch { } if (!s) setTheme(e.matches ? 'dark' : 'light'); });
const TT = '<button class="ib tt" aria-label="Dark mode" aria-pressed="false">' + ic('moon') + ic('sun') + '</button>';
$$('[data-tt]').forEach(e => e.outerHTML = TT);

// Headings rise word by word. Screen readers keep the whole sentence.
$$('[data-split]').forEach(h => {
  const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType == 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = w; o.append(i); f.append(o); }); c.replaceWith(f); } else if (!c.matches('img,svg,button')) walk(c); });
  walk(h); $$('.w>span', h).forEach((s, i) => s.style.setProperty('--n', i)); h.classList.add('rise');
});
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; if (t.matches('.rise')) t.classList.add('on'); $$(':scope > .pop, :scope > .fade', t).forEach(x => x.classList.add('on')); seen.unobserve(t); } }), { rootMargin: '0px 0px -8% 0px' });
const watch = () => { $$('.rise').forEach(x => seen.observe(x)); new Set($$('.pop,.fade').map(x => x.parentElement)).forEach(x => seen.observe(x)); };
if (fine && !rm) $$('.mag').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .24}px`; }); b.addEventListener('pointerleave', () => b.style.translate = ''); });

// Phone dock and full-screen menu, built from the page's own links
const navA = $$('header nav a');
document.body.insertAdjacentHTML('beforeend', `<div class="dock"><a class="wa" href="#">${ic('wa')}Chat on WhatsApp</a><a class="ib" href="mailto:theartstag@gmail.com" aria-label="Email">${ic('mail')}</a><button class="ib mo" aria-label="Menu" aria-haspopup="dialog">${ic('menu')}</button></div>
<dialog class="menu" aria-label="Menu"><div class="mt"><span class="logo" role="img" aria-label="The ArtStag Designing Studio"></span>${TT}</div><nav class="ml" aria-label="Menu">${navA.map((a, i) => `<a href="${a.getAttribute('href')}" style="--n:${i}">${a.textContent}<img loading="lazy" src="st/${a.dataset.i || 'king'}.webp" alt=""></a>`).join('')}</nav><div class="mf"><div><a class="ib wa" href="#" aria-label="WhatsApp">${ic('wa')}</a><a class="ib" href="https://www.instagram.com/theartstag/" aria-label="Instagram">${ic('ig')}</a><a class="ib" href="mailto:theartstag@gmail.com" aria-label="Email">${ic('mail')}</a></div><button class="ib x" aria-label="Close menu">${ic('x')}</button></div></dialog>`);
const mn = $('.menu'), lock = v => root.style.overflow = v ? 'hidden' : ''; $('.mo').onclick = () => { mn.showModal(); lock(1); }; mn.onclick = e => { const a = e.target.closest('a[href^="#"]:not(.wa)'); if (a) { e.preventDefault(); mn.close(); $(a.getAttribute('href')).scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', a.getAttribute('href')); } if (e.target.closest('.x')) mn.close(); }; mn.addEventListener('close', () => lock(0)); addEventListener('resize', () => { if (!small() && mn.open) mn.close(); });
linkWa();

// Photo viewer. A project opens as a set; a sticker opens its one photo.
document.body.insertAdjacentHTML('beforeend', `<dialog class="viewer" aria-labelledby="dt"><div class="vt"><p><b id="dt"></b><span id="dp"></span></p><button class="ib" id="dx" aria-label="Close">${ic('x')}</button></div><div class="reel" tabindex="0" aria-label="Photos"></div><div class="vb"><button class="ib" id="pv" aria-label="Previous photo">${ic('left')}</button><span class="ct" id="dc" aria-live="polite"></span><button class="ib" id="nx" aria-label="Next photo">${ic('right')}</button><button class="vall" id="va">${ic('images')}<span></span></button></div></dialog>`);
const dl = $('.viewer'), reel = $('.reel'); let ids = [], back, src;
const idx = () => Math.round(reel.scrollLeft / (reel.clientWidth || 1)), cnt = () => { $('#dc').textContent = `${idx() + 1} of ${ids.length}`; $('#pv').disabled = idx() == 0; $('#nx').disabled = idx() >= ids.length - 1; };
const morph = (from, to, run) => { if (!document.startViewTransition || rm || !from) return run(); from.style.viewTransitionName = 'photo'; document.startViewTransition(() => { from.style.viewTransitionName = ''; run(); const t = to(); if (t) { t.style.viewTransitionName = 'photo'; setTimeout(() => t.style.viewTransitionName = '', 600); } }); };
function show(list, title, place, el, more) {
  ids = list; if (!dl.open) { back = document.activeElement; src = el && (el.tagName == 'IMG' ? el : $('img', el)); } $('#dt').textContent = title; $('#dp').textContent = place || ''; const many = ids.length > 1; ['#pv', '#nx', '#dc'].forEach(q => $(q).hidden = !many);
  const va = $('#va'); va.hidden = !more; if (more) { va.dataset.k = more; $('span', va).textContent = `See all ${P[more].i.length} photos`; }
  reel.innerHTML = ids.map((s, i) => `<img src="w/${s}.webp" alt="${title}, photo ${i + 1}" ${i > 1 ? 'loading="lazy"' : ''}>`).join('');
  const go = () => { if (dl.open) { reel.scrollLeft = 0; return cnt(); } morph(src, () => reel.firstElementChild, () => { dl.showModal(); reel.scrollLeft = 0; cnt(); lock(1); }); }, im = reel.firstElementChild; im.complete ? go() : Promise.race([im.decode().catch(() => 0), new Promise(r => setTimeout(r, 350))]).then(go);
}
const view = (k, el, first) => { const p = P[k]; if (p) show(first && p.i.includes(first) ? [first, ...p.i.filter(i => i != first)] : first ? [first] : p.i, p.t, p.p, el); };
const viewOne = (k, el) => { const [f, n, pl, pr] = CUT[k]; show([f], n, pl, el, pr && P[pr].i.length > 1 ? pr : ''); };
const shut = () => morph(idx() == 0 ? reel.firstElementChild : null, () => src?.isConnected && src.offsetWidth ? src : null, () => dl.close());
const step = d => reel.scrollTo({ left: clamp(idx() + d, 0, ids.length - 1) * reel.clientWidth, behavior: rm ? 'auto' : 'smooth' });
reel.addEventListener('scroll', cnt, { passive: true }); $('#pv').onclick = () => step(-1); $('#nx').onclick = () => step(1); $('#dx').onclick = shut; $('#va').onclick = e => view(e.currentTarget.dataset.k, null, ids[0]);
dl.addEventListener('cancel', e => { e.preventDefault(); shut(); }); dl.addEventListener('keydown', e => { if (e.key == 'ArrowRight') { e.preventDefault(); step(1); } if (e.key == 'ArrowLeft') { e.preventDefault(); step(-1); } });
dl.addEventListener('close', () => { lock(0); back?.focus({ preventScroll: true }); });
{ let y = null, x = 0; reel.addEventListener('touchstart', e => { y = e.touches.length == 1 ? e.touches[0].clientY : null; x = e.touches[0].clientX; }, { passive: true }); reel.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (y !== null && t.clientY - y > 90 && Math.abs(t.clientX - x) < 70) shut(); y = null; }); }
// The full photo starts loading as soon as someone points at it
document.addEventListener('pointerover', e => { const b = e.target.closest?.('[data-p]'), f = b && (b.dataset.f || photoOf($('img', b))); if (f && !b.warm) { b.warm = new Image(); b.warm.src = `w/${f}.webp`; } }, { passive: true });
document.addEventListener('click', e => { const s = e.target.closest('[data-st]'); if (s) return viewOne(s.dataset.st, s); const b = e.target.closest('[data-p]'); if (b) view(b.dataset.p, b, b.dataset.f || photoOf($('img', b))); });
$$('.more').forEach(b => { const n = P[b.dataset.p].i.length; b.innerHTML = ic('images') + `<span>See all ${n} photos</span>`; b.setAttribute('aria-label', `See all ${n} photos of ${P[b.dataset.p].t}`); });

// Gallery order and filters
const F = [['', 'Everything'], ['canvas', 'Portraits and canvas'], ['public', 'Public places'], ['home', 'Homes'], ['school', 'Schools'], ['shop', 'Cafés and shops'], ['health', 'Clinics and hospitals']];
const order = ['c1', BV, 'priyasi_ulhasnagar', 'c7', 'borivali_east', 'kdmc_sabhagruh_fab', 'c15', 'goregaon_showroom', 'kdmc_elect_dept', 'balbharti_school_kandivali', 'c28', 'simpoli_borivali', 'barave_village_kdmc_kalyan'], keys = [...order, ...Object.keys(P).filter(k => !order.includes(k))];
const swap = fn => document.startViewTransition && !rm ? document.startViewTransition(fn) : fn();
// The work, filtered. Phones start with eight and a button for the rest.
function gallery(box, bar, card, more) {
  let cat = '', all = false; const draw = () => { const l = keys.filter(k => !cat || P[k].k == cat), cut = small() && !all && l.length > 8; box.innerHTML = (cut ? l.slice(0, 8) : l).map(card).join(''); more.hidden = !cut; more.textContent = `Show all ${l.length}`; };
  bar.innerHTML = F.map(([k, n]) => `<button data-k="${k}" aria-pressed="${!k}">${n}</button>`).join('');
  bar.onclick = e => { const b = e.target.closest('button'); if (!b || b.ariaPressed == 'true') return; $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x == b)); bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - 40, behavior: rm ? 'auto' : 'smooth' }); cat = b.dataset.k; all = false; swap(draw); };
  more.onclick = () => { all = true; const n = box.children.length; draw(); box.children[n]?.querySelector('button')?.focus({ preventScroll: true }); }; draw(); onWidth(draw);
}

// Enquiry builder: two choices and a note become one WhatsApp or email message
function brief() {
  const br = $('#brief'), O = { what: ['A mural', 'A portrait', 'A canvas', 'Traditional art', 'An abstract', 'Something else'], where: ['my home', 'a café or shop', 'a school', 'an office', 'a clinic', 'a public place'] };
  Object.entries(O).forEach(([n, l]) => $(`[data-n=${n}]`).innerHTML = l.map((t, i) => `<label><input type="radio" name="${n}" value="${t}" ${i ? '' : 'checked'}><span>${t[0].toUpperCase() + t.slice(1)}</span></label>`).join(''));
  const sync = () => { const d = new FormData(br), a = d.get('what').toLowerCase(), n = (d.get('note') || '').trim(), t = `Hi ArtStag, I'd like ${a} for ${d.get('where')}.${n ? ' ' + n : ''}`; $('#bw').href = wa(t); $('#bm').href = `mailto:theartstag@gmail.com?subject=${encodeURIComponent('Enquiry: ' + a + ' for ' + d.get('where'))}&body=${encodeURIComponent(t)}`; }; br.addEventListener('input', sync); br.onsubmit = e => e.preventDefault(); sync();
}
// Current link, WhatsApp button and dock follow the page
function begin() {
  const secs = navA.map(a => $(a.getAttribute('href'))), fl = $('.float'), dk = $('.dock'), he = $('#home'), ct = $('#contact');
  let was; onFrame.push(() => { let k = -1; secs.forEach((s, i) => { if (s && box(s).top < VH * .45) k = i; }); if (k != was) { was = k; navA.forEach((a, i) => i == k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); } fl.classList.toggle('on', box(he).bottom < 80 && box(ct).top > VH * .7); });
  new IntersectionObserver(([e]) => dk.classList.toggle('off', e.isIntersecting)).observe($('#brief'));
  brief(); setTheme(root.dataset.theme); requestAnimationFrame(() => { watch(); ask(); root.classList.add('ready'); });
}
