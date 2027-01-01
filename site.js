// The final page. Shared parts (viewer, menu, theme, enquiry form) live in core.js.
const scrollTip = rm ? 'auto' : 'smooth';
// Previous and next buttons for anything that swipes sideways
const arrows = (box, prev, next, sel, on) => {
  const items = () => $$(sel, box), mid = () => box.scrollLeft + box.clientWidth / 2, ctr = b => b.offsetLeft - box.offsetLeft + b.offsetWidth / 2;
  const at = () => { const l = items(), m = mid(); if (box.scrollLeft < 4) return 0; if (box.scrollLeft > box.scrollWidth - box.clientWidth - 4) return l.length - 1; let n = 0; l.forEach((b, i) => { if (Math.abs(ctr(b) - m) < Math.abs(ctr(l[n]) - m)) n = i; }); return n; };
  const draw = () => { const n = at(); prev.disabled = n == 0; next.disabled = n == items().length - 1; on?.(n); }, go = d => { const b = items()[clamp(at() + d, 0, items().length - 1)], snap = getComputedStyle(b).scrollSnapAlign == 'start'; box.scrollTo({ left: snap ? b.offsetLeft - box.offsetLeft - 20 : ctr(b) - box.clientWidth / 2, behavior: scrollTip }); };
  return { draw, go, at };
};

// The room: paintings bent round a cylinder, seen from inside. Each is cut into strips so the curve is smooth.
(() => {
  const ROOM = [[BV, BV + '/8'], ['c1', 'canvas/1'], ['thakur_village_kandivali', 'thakur_village_kandivali/2'], ['city_park', 'city_park/5'], ['balbharti_school_kandivali', 'balbharti_school_kandivali/5'], ['c15', 'canvas/15'], ['goregaon_showroom', 'goregaon_showroom/2'], ['kdmc_sabhagruh_fab', 'kdmc_sabhagruh_fab/1'], ['priyasi_ulhasnagar', 'priyasi_ulhasnagar/1'], ['kdmc_school_work', 'kdmc_school_work/3'], ['c2', 'canvas/2'], ['baby_room_kalyan', 'baby_room_kalyan/5'], ['balbharti_school_kandivali', 'balbharti_school_kandivali/6'], ['altizza_kalyan', 'altizza_kalyan/4'], ['la_pinoz_pizza_ulhasnagar', 'la_pinoz_pizza_ulhasnagar/2']];
  const pano = $('.pano'), cyl = $('.cyl'), N = ROOM.length, K = 8, ST = 360 / N; let ang = 0, vel = 0, held = null, hit = null, moved = 0, target = null, panels = [], rest = false, live = false, hov = false, tq = 0, last = '';
  let shown = null; const turn = () => { if (ang === shown) return; shown = ang; cyl.style.transform = `translateZ(${cyl.dataset.r}px) rotateY(${-ang % 360}deg)`; panels.forEach((b, i) => { const v = Math.abs(((i * ST + ang) % 360 + 540) % 360 - 180) < 66; if (b.vis !== v) { b.vis = v; b.style.visibility = v ? 'visible' : 'hidden'; } }); };
  const room = () => {
    const sig = innerWidth + '/' + pano.clientHeight; if (sig == last) return; last = sig;
    const m = small(), R = Math.round(innerWidth * (m ? 1.25 : .5)), H = Math.round(clamp(pano.clientHeight / (m ? 1.24 : 1.5), 120, 480)), GAP = .5, sw = (ST - GAP * 2) / K, w = 2 * R * Math.tan(sw / 2 * Math.PI / 180), full = w * K;
    shown = null; const big = Math.max(full, H * 1.5) * Math.min(devicePixelRatio, 2) > 1150; cyl.dataset.r = R; pano.style.perspective = R + 'px'; cyl.innerHTML = '';
    panels = ROOM.map(([k, im], n) => { const b = document.createElement('button'), pic = new Image(); b.dataset.k = k; b.dataset.im = im; b.tabIndex = -1; b.setAttribute('aria-label', P[k].t); pic.onerror = () => again(pic); pic.onload = () => { const s = Math.max(full / pic.naturalWidth, H / pic.naturalHeight), bw = pic.naturalWidth * s, bh = pic.naturalHeight * s; b.style.setProperty('--bw', bw + 'px'); b.style.setProperty('--bh', bh + 'px'); $$('i', b).forEach((e, j) => { e.style.backgroundImage = `url(${pic.src})`; e.style.backgroundPosition = `${-(bw - full) / 2 - j * w}px ${-(bh - H) * (pic.naturalHeight > pic.naturalWidth ? .3 : .5)}px`; }); }; b.load = () => { b.load = null; pic.src = `w/${big || !WID[im] ? '' : 'm/'}${im}.webp`; }; if (rest || Math.min(n, N - n) < 4) b.load(); b.style.transform = `rotateY(${-n * ST}deg)`;
      b.innerHTML = Array.from({ length: K }, (_, j) => `<i style="width:${w + .7}px;height:${H}px;left:${-w / 2}px;top:${-H / 2}px;transform:rotateY(${-(j - (K - 1) / 2) * sw}deg) translateZ(${-R}px)"></i>`).join(''); cyl.append(b); return b; }); turn();
  };
  const spin = () => { tq = 0; if (!live) return; if (target !== null) { ang = lerp(ang, target, .12); if (Math.abs(ang - target) < .05) target = null; } else if (!held) { ang += vel; vel = lerp(vel, rm || hov || dl.open ? 0 : -.035, .05); } turn(); if (held || target !== null || Math.abs(vel) > .002 || !(rm || hov || dl.open)) tq = requestAnimationFrame(spin); }, kick = () => tq ||= requestAnimationFrame(spin);
  const by = d => { target = -(Math.round(-(target ?? ang) / ST) + d) * ST; vel = 0; if (rm) { ang = target; target = null; turn(); } kick(); };
  $('#tl').onclick = () => by(-1); $('#tr').onclick = () => by(1); $('.turn').addEventListener('pointerenter', () => hov = true); $('.turn').addEventListener('pointerleave', () => { hov = false; kick(); });
  new IntersectionObserver(([e]) => { live = e.isIntersecting; $('.hero').classList.toggle('away', !live); live && kick(); }).observe(pano); dl.addEventListener('close', () => kick());
  pano.addEventListener('pointerdown', e => { hit = e.target.closest('button') || document.elementFromPoint(e.clientX, e.clientY)?.closest('.cyl button'); held = { x: e.clientX, a: ang, lx: e.clientX }; moved = 0; target = null; vel = 0; });
  addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - held.x, q = small() ? .09 : .06; moved = Math.max(moved, Math.abs(dx)); ang = held.a + dx * q; vel = clamp((e.clientX - held.lx) * q * .6, -1.6, 1.6); held.lx = e.clientX; kick(); });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { held = null; kick(); })); pano.addEventListener('pointerenter', e => hov = e.pointerType == 'mouse'); pano.addEventListener('pointerleave', () => { hov = false; kick(); });
  pano.addEventListener('click', e => { const b = e.target.closest('button') || hit; if (b && moved < 7) view(b.dataset.k, null, b.dataset.im); });
  pano.addEventListener('keydown', e => { if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') { e.preventDefault(); by(e.key == 'ArrowRight' ? 1 : -1); } if (e.key == 'Enter' && e.target == pano) { const n = ((Math.round(-ang / ST) % N) + N) % N; view(ROOM[n][0], null, ROOM[n][1]); } });
  const all = () => { rest = true; panels.forEach(b => b.load?.()); }; document.readyState == 'complete' ? all() : addEventListener('load', all); $('.hero').addEventListener('pointerdown', all, { once: true });
  room(); onWidth(room); document.fonts.ready.then(room);
})();

// Faces: framed canvases and cut shapes on one wall. Scrolling moves it sideways; phones swipe; arrows work everywhere.
(() => {
  // photo, project, height in svh, distance from the top in %, shape, shape on hover, width to height (shapes only), name
  const HANG = [['f/nath', 'c1', 56, 14, '50vw 50vw 0 0', '0', .84], ['w/canvas/15', 'c15', 60, 10], ['f/hair', 'priyasi_ulhasnagar', 50, 20, '50%', '12%', 1], ['w/canvas/28', 'c28', 54, 14], ['f/queen', 'c2', 60, 10, '0 50vw 50vw 0', '50vw 0 0 50vw', .9], ['f/girl', 'c29', 50, 20, '50% 0 50% 0', '0 50% 0 50%', 1], ['w/canvas/7', 'c7', 60, 10], ['f/glam', 'priyasi_ulhasnagar', 52, 17, '50% 50% 50% 0', '0 50% 50% 50%', 1, 'Ink and lipstick'], ['w/canvas/3', 'c3', 56, 13]];
  const hall = $('.hall'), rail = $('.rail'), track = $('.track'), pin = $('.pin'), prog = $('.prog'), name = $('.hbar p'), prev = $('#hp'), next = $('#hn');
  rail.innerHTML = HANG.map(([f, k, h, y, a, b, r, t]) => `<button class="art ${a ? '' : 'fr0'}" data-p="${k}" data-f="${f[0] == 'f' ? FACE[f.slice(2)] : f.slice(2)}" style="--h:${h};--y:${y};--r:${r || P[k].w / P[k].h};${a ? `--sh:${a};--s2:${b}` : ''}" aria-label="Open ${t || P[k].t}"><span class="cv"><img loading="lazy" decoding="async" ${f[0] == 'w' ? pics(f.slice(2), `(max-width:900px) ${(42 * P[k].w / P[k].h).toFixed(1)}svh, ${(h * P[k].w / P[k].h).toFixed(1)}svh`) : ''}src="${f}.webp" alt=""></span><span class="nm">${t || P[k].t}</span></button>`).join('');
  const arts = $$('.art', rail), nameOf = n => HANG[n][7] || P[HANG[n][1]].t, wide = () => innerWidth > 900 && !rm; let hw = 0, cur = -1, mids = [], lastX = -1;
  const say = n => { if (n != cur) { cur = n; name.textContent = nameOf(n); } prev.disabled = n == 0; next.disabled = n == arts.length - 1; };
  const sw = arrows(rail, prev, next, '.art', n => { say(n); prog.style.setProperty('--p', (n + 1) / arts.length); });
  const meas = () => { hw = track.scrollWidth - innerWidth; mids = arts.map(a => a.offsetLeft + a.offsetWidth / 2); lastX = -1; hall.style.height = wide() ? hw + innerHeight + 'px' : ''; if (!wide()) { track.style.transform = ''; if (innerWidth <= 900) sw.draw(); } ask(); }; meas(); addEventListener('resize', meas); addEventListener('load', meas); document.fonts.ready.then(meas);
  const x0 = a => clamp(a.offsetLeft + a.offsetWidth / 2 - innerWidth / 2, 0, hw), posn = () => clamp(scrollY - box(hall).top - SY, 0, hw), nearest = () => { if (posn() > hw - 4) return arts.length - 1; const c = posn() + innerWidth / 2; let n = 0; mids.forEach((m, i) => { if (Math.abs(m - c) < Math.abs(mids[n] - c)) n = i; }); return n; };
  const to = n => scrollTo({ top: scrollY + hall.getBoundingClientRect().top + x0(arts[clamp(n, 0, arts.length - 1)]), behavior: scrollTip });
  onFrame.push(() => { if (!wide()) return; const r = box(hall); if (r.top > VH || r.bottom < 0) return; const x = posn(); if (x === lastX) return; lastX = x; track.style.transform = `translate3d(${-x}px,0,0)`; prog.style.setProperty('--p', x / hw); say(nearest()); });
  const go = d => { if (innerWidth <= 900) return sw.go(d); if (rm) return pin.scrollTo({ left: x0(arts[clamp(nowR() + d, 0, arts.length - 1)]) }); to(nearest() + d); }, nowR = () => { const c = pin.scrollLeft + innerWidth / 2; let n = 0; arts.forEach((a, i) => { if (Math.abs(a.offsetLeft + a.offsetWidth / 2 - c) < Math.abs(arts[n].offsetLeft + arts[n].offsetWidth / 2 - c)) n = i; }); return n; };
  prev.onclick = () => go(-1); next.onclick = () => go(1); rail.addEventListener('scroll', () => innerWidth <= 900 && sw.draw(), { passive: true }); pin.addEventListener('scroll', () => rm && innerWidth > 900 && say(nowR()), { passive: true }); say(0);
  rail.addEventListener('focusin', e => { const a = e.target.closest('.art'); if (a && wide() && a.matches(':focus-visible')) { pin.scrollLeft = 0; scrollTo({ top: scrollY + hall.getBoundingClientRect().top + x0(a), behavior: 'instant' }); } });
})();

// What we make: each starts as its own shape and opens into a framed picture
{ const SV = [['Wall painting', BV, BV + '/10', '50%', 'Painted straight onto a wall, a ceiling or any surface that stays.'], ['Portraits', 'c28', 'canvas/28', '50vw 50vw 0 0', 'Parents, children and grandparents, painted to be kept.'], ['Canvas', 'c7', 'canvas/7', '0 50vw 50vw 0', 'Original paintings, framed and ready to hang.', '50% 36%'], ['Traditional tribal', 'kdmc_sabhagruh_fab', 'kdmc_sabhagruh_fab/6', '50% 0 50% 0', 'Warli dancers and drummers, drawn for the KDMC Sabhagruh.'], ['Abstract', 'goregaon_showroom', 'goregaon_showroom/2', '100% 0 0 0', 'Shape, line and colour for rooms that need a pulse.']];
  const slim = () => innerWidth <= 900, box = $('.forms');
  box.innerHTML = SV.map(([t, k, i, s, d, o], n) => `<button class="fm" aria-expanded="${!n}" data-k="${k}" data-i="${i}" style="--sh:${s}"><span class="pic"><img loading="lazy" decoding="async" ${pics(i, '(max-width:900px) 80vw, 900px')}src="w/${i}.webp" alt="" style="object-position:${o || '50% 50%'}"></span><h3>${t}</h3><p>${d}</p></button>`).join('');
  const fs = $$('.fm', box), open = f => fs.forEach(x => x.setAttribute('aria-expanded', x == f));
  fs.forEach(f => { let t, was = 0; f.onclick = () => slim() || (f.ariaExpanded == 'true' && performance.now() - was > 700) ? view(f.dataset.k, f, f.dataset.i) : open(f); if (fine) { f.onpointerenter = () => t = setTimeout(() => { if (!slim() && f.ariaExpanded != 'true') { was = performance.now(); open(f); } }, 130); f.onpointerleave = () => clearTimeout(t); } });
  const [p, n] = $$('.sw .ib'), sw = arrows(box, p, n, '.fm'); p.onclick = () => sw.go(-1); n.onclick = () => sw.go(1); box.addEventListener('scroll', sw.draw, { passive: true }); sw.draw(); addEventListener('resize', sw.draw); }

// City Park: a window opens until you are standing outside
{ const o = $('.outs'), w = $('.owin'), im = $('img', w), cap = $('.ocap'), ot = $('.ot'), e3 = t => t * t * (3 - 2 * t); let key, H = 0; new ResizeObserver(() => { H = w.clientHeight; key = ''; ask(); }).observe(w); onFrame.push(() => { const r = box(o); if (!H || r.top > VH || r.bottom < 0) return; const t = rm ? 1 : e3(clamp(-r.top / (r.height - VH) / .78, 0, 1)), W = VW, k = t + '/' + W; if (k === key) return; key = k; const m = small(), ww = m ? W * .64 : Math.min(W * .3, 460), wh = m ? H * .46 : H * .7, l = m ? (W - ww) / 2 : W * .6, tp = m ? H * .4 : H * .15; w.style.clipPath = `inset(${lerp(tp, 0, t)}px ${lerp(W - l - ww, 0, t)}px ${lerp(H - tp - wh, 0, t)}px ${lerp(l, 0, t)}px round ${lerp(ww / 2, 0, t)}px ${lerp(ww / 2, 0, t)}px 0 0)`; im.style.scale = lerp(m ? 1.1 : 1.16, 1, t); im.style.translate = `${lerp(m ? 0 : W * .09, 0, t)}px 0`; ot.style.opacity = clamp(1 - t * 3.5, 0, 1); ot.style.visibility = t > .29 ? 'hidden' : ''; o.dataset.t = t; cap.classList.toggle('on', t > .985); }); }
if (!rm) { const sp = $('.spots'), ns = $('.notch svg'), wl = $('.warli'), near = e => { const r = box(e); return r.top < VH + 200 && r.bottom > -200; }; onFrame.push(y => { if (near(sp)) ns.style.setProperty('--r', y * .1 + 'deg'); if (near(wl)) wl.style.setProperty('--wx', -y * .16 + 'px'); }); }

// All the work, with filters that stay at the top. Choosing one brings you back to the start of the list.
{ const bar = $('.filters'), list = $('.salon'), work = $('.work'); bar.addEventListener('click', e => { if (e.target.closest('button') && bar.classList.contains('stuck')) scrollTo({ top: scrollY + list.getBoundingClientRect().top - bar.offsetHeight - 18, behavior: 'instant' }); }, true);
  gallery(list, bar, (k, i) => `<div class="fr f${i * 5 % 4}"><button data-p="${k}"><img loading="lazy" decoding="async" ${pics(P[k].i[0], '(max-width:760px) 45vw, (max-width:1300px) 24vw, 18vw')}src="w/${P[k].i[0]}.webp" width="${P[k].w}" height="${P[k].h}" alt=""><span>${P[k].t}</span></button></div>`, $('.all'));
  let bh = 0; new ResizeObserver(() => { bh = bar.offsetHeight + parseFloat(getComputedStyle(bar).marginBottom); ask(); }).observe(bar); onFrame.push(() => bar.classList.toggle('stuck', box(list).top - bh <= 0 && box(work).bottom > 0)); }

// Try it on a real wall: tap to add, drag to place, drop on the tray to take off
(() => {
  const W = { 'cat-raw': ['cat', 30], 'king-raw': ['king', 19], 'bee-raw': ['bee', 20], owl: ['owl', 22], panther: ['panther', 22], lion: ['lion', 12], flamingo: ['flamingo', 18], toucan: ['toucan', 10], peacock: ['peacock', 14], flower: ['flower', 13], monkey: ['monkey', 11] }, wall = $('.wl'), tray = $('.picks'); let z = 1, c = 0;
  const idea = () => { const n = [...new Set($$('button', wall).map(b => CUT[b.dataset.k][1].toLowerCase()))]; $('#widea').href = wa(n.length ? `Hi ArtStag, I tried some paintings on your website wall and liked: ${n.join(', ')}. Could you paint something like this for me?` : "Hi ArtStag, I'd like to talk about painting a wall."); };
  const mv = (b, l, t) => { b.style.left = clamp(l, -b.offsetWidth / 3, wall.clientWidth - b.offsetWidth * .66) + 'px'; b.style.top = clamp(t, -b.offsetHeight / 4, wall.clientHeight - b.offsetHeight * .6) + 'px'; }, off = b => { const end = () => { b.remove(); idea(); }; rm ? end() : b.animate([{}, { translate: '0 60px', scale: .2, opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = end; };
  const put = (f, x, y) => { const [k, w] = W[f], b = document.createElement('button'); b.dataset.k = k; b.setAttribute('aria-label', `${CUT[k][1]}. Arrow keys move it, Delete takes it off.`); b.innerHTML = `<img src="st/${f}.webp" alt="" draggable="false">`; b.style.cssText = `width:${w * (small() ? 1.9 : 1)}%;left:${x}%;top:${y}%;z-index:${++z}`; wall.append(b); if (!rm) b.animate([{ scale: 1.5, opacity: 0, rotate: '-9deg' }, { scale: .94, opacity: 1, rotate: '2deg', offset: .6 }, { scale: 1, rotate: '0deg' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
    let s; const over = e => e.clientY > tray.getBoundingClientRect().top; b.onpointerdown = e => { s = [e.clientX - b.offsetLeft, e.clientY - b.offsetTop, 0]; b.setPointerCapture(e.pointerId); b.style.zIndex = ++z; b.classList.add('held'); }; b.onpointermove = e => { if (!s) return; s[2] = 1; mv(b, e.clientX - s[0], e.clientY - s[1]); b.classList.toggle('off', over(e)); }; b.onpointerup = e => { const m = s && s[2]; s = null; b.classList.remove('held', 'off'); if (m && over(e)) off(b); }; b.onpointercancel = () => { s = null; b.classList.remove('held', 'off'); };
    b.onkeydown = e => { const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (d) { e.preventDefault(); mv(b, b.offsetLeft + d[0], b.offsetTop + d[1]); } if (e.key == 'Delete' || e.key == 'Backspace') { e.preventDefault(); off(b); } }; idea(); };
  tray.innerHTML = Object.keys(W).map(f => `<button data-f="${f}" aria-label="Add ${CUT[W[f][0]][1]} to the wall"><img loading="lazy" src="st/${f}.webp" alt=""></button>`).join('');
  tray.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); put(b.dataset.f, (small() ? 8 : 26) + c * 13 % 40, (small() ? 20 : 26) + c * 7 % 22); c++; });
  $('#wclear').onclick = () => { const l = $$('button', wall); if (rm) { wall.innerHTML = ''; return idea(); } l.forEach((x, i) => x.animate([{}, { translate: '0 90vh', rotate: (i % 2 ? 40 : -40) + 'deg' }], { duration: 620, delay: i * 50, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = () => { x.remove(); idea(); }); };
  small() ? put('cat-raw', 30, 45) : (put('cat-raw', 48, 49), put('king-raw', 20, 36));
  // The first ones always start clear of the heading, however short the screen
  $$('img', wall).forEach(i => { const b = i.parentElement, up = () => { b.style.top = Math.min(b.offsetTop, $('.wtx').offsetTop - b.offsetHeight - 14) + 'px'; }; i.complete && i.naturalWidth ? up() : i.addEventListener('load', up, { once: true }); }); onWidth(() => $$('button', wall).forEach(b => mv(b, b.offsetLeft, b.offsetTop)));
})();

// Where you are on the page
(() => {
  // name, picture, the shape it is cut in, and where to look in the picture
  const L = [['home', 'Top', `w/s/${BV}/8.webp`, '50%', '60% 40%'], ['studio', 'Who we paint for', 'w/s/la_pinoz_pizza_ulhasnagar/2.webp', '50% 50% 0 0'], ['hall', 'Faces', 'w/s/canvas/1.webp', '50% 50% 0 0', '50% 22%'], ['made', 'What we make', `w/s/${BV}/10.webp`, '50% 0', '50% 40%'], ['outside', 'City Park', 'w/s/city_park/5.webp', '0 0 50% 50%', '60% 45%'], ['spots', 'More places', 'w/s/balbharti_school_kandivali/6.webp', '50%'], ['work', 'All the work', 'w/s/canvas/7.webp', '0', '50% 40%'], ['try', 'Try it on a wall', 'bg/room2.webp', '0 50%', '20% 0'], ['about', 'About me', 'kruti.jpg', '50% 50% 0 0', '50% 20%'], ['faq', 'Before you ask', 'st/sparrow.webp', '50% 50% 50% 0', '', 'cut'], ['contact', 'Contact', 'st/cat-raw.webp', '50% 0 0 0', '', 'cut cl']], nav = $('.way');
  nav.innerHTML = L.map(([h, t]) => `<a href="#${h}" aria-label="${t}"><i></i></a>`).join('') + '<div class="wp" aria-hidden="true"><div class="wt"><div class="wc"></div><div class="wn"></div></div></div>';
  const as = $$('a', nav), ss = L.map(([h]) => $('#' + h)), secs = $$('main>section'), form = $('#brief'), fl = $('.float'), hl = $('#hall');
  // Each dot takes its colour from whatever is behind it
  const tone = (s, y) => { const dark = root.dataset.theme == 'dark'; switch (s?.id) { case 'hall': return '#fff'; case 'outside': return s.dataset.t > .97 ? '#fff' : ''; case 'contact': { const f = box(form); return f.top < y && f.bottom > y ? '' : '#fff'; } case 'try': return dark ? '' : '#33101c'; case 'about': return 'var(--dkt)'; case 'clients': return dark ? '' : '#22191a'; default: return ''; } };
  const hero = $('.hero'), tones = []; let dots = [], mid = [], here = -1; const spread = () => { dots = as.map(a => { const r = a.getBoundingClientRect(); return r.top + r.height / 2; }); mid = as.map(a => a.offsetTop + a.offsetHeight / 2); ask(); }; spread(); addEventListener('resize', spread);
  onFrame.push(() => {
    const m = VH / 2, q = box(hl), y = VH - 70; fl.classList.toggle('lt', q.top < y && q.bottom > y); if (VW < 1000) return; let n = 0;
    ss.forEach((s, i) => { if (box(s).top <= m) n = i; });
    as.forEach((a, i) => { const c = dots[i], t = tone(secs.findLast(s => box(s).top <= c), c); if (t !== tones[i]) { tones[i] = t; t ? a.style.setProperty('--on', t) : a.style.removeProperty('--on'); } });
    if (n != here) { here = n; as.forEach((a, i) => i == n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    nav.classList.toggle('on', box(hero).bottom < VH * .6);
  });
  // The painting glides to the bead you are on, changes shape, and the next picture is drawn over the last from the side you came from
  const wp = $('.wp', nav), wt = $('.wt', nav), wc = $('.wc', nav), wn = $('.wn', nav); let at = -1;
  const swell = y => as.forEach((a, i) => a.style.setProperty('--m', y == null ? 0 : Math.max(0, 1 - Math.abs(y - mid[i]) / 78) ** 1.5));
  const show = n => {
    if (n == at) return; const [, t, src, sh, pos, cls] = L[n], first = at < 0, d = n > at ? 1 : -1, im = new Image(), old = wn.offsetWidth; at = n;
    if (first) { wp.style.transition = wc.style.transition = 'none'; wc.replaceChildren(); }
    wp.style.setProperty('--y', as[n].offsetTop + as[n].offsetHeight / 2 + 'px'); wc.style.setProperty('--sh', sh);
    if (first) { wp.offsetTop; wp.style.transition = wc.style.transition = ''; }
    im.alt = ''; im.className = cls || ''; im.style.objectPosition = pos; im.src = src; wc.append(im); wn.innerHTML = `<span>${t}</span>`; wp.classList.add('in');
    if (rm || first) { wc.replaceChildren(im); return; }
    const o = { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' };
    im.animate([{ clipPath: d > 0 ? 'inset(100% 0 0)' : 'inset(0 0 100%)', scale: 1.25 }, { clipPath: 'inset(0)', scale: 1 }], o).finished.then(() => { if (wc.lastChild == im) wc.replaceChildren(im); }).catch(() => 0);
    wn.firstChild.animate([{ translate: `0 ${d * 130}%` }, { translate: '0 0' }], o); wn.animate([{ width: old + 'px' }, { width: wn.offsetWidth + 'px' }], o);
    wt.animate([{ rotate: '0deg' }, { rotate: d * -5 + 'deg', offset: .3 }, { rotate: d * 2 + 'deg', offset: .65 }, { rotate: '0deg' }], { duration: 700, easing: 'ease-out' });
  }, hide = () => { at = -1; wp.classList.remove('in'); swell(null); };
  nav.addEventListener('pointerenter', () => L.forEach(l => new Image().src = l[2]), { once: true });
  nav.addEventListener('pointermove', e => { const y = e.clientY - nav.getBoundingClientRect().top; if (!rm) swell(y); show(clamp(Math.floor(y / as[0].offsetHeight), 0, as.length - 1)); });
  nav.addEventListener('pointerleave', hide); nav.addEventListener('focusout', hide);
  nav.addEventListener('focusin', e => { const n = as.indexOf(e.target); if (n >= 0 && e.target.matches(':focus-visible')) { show(n); if (!rm) swell(e.target.offsetTop + e.target.offsetHeight / 2); } });
})();

// The logo: signs itself, ripples, and draws itself again when pressed
(() => {
  const head = $('.brand .lg'), src = head.outerHTML;
  [[head, $('.brand')], ...$$('.sign,footer .fl').map((l, i) => { const b = $('.logo', l); b.innerHTML = src.replaceAll('lg-', `lg${i}-`); return [$('.lg', b), l]; })].forEach(([s, link]) => {
    const C = [187.49, 186.06], lt = $$('.lt', s), ink = $('.ink', s), gh = $('.gh', s); let pos, busy = 0, drawing = 0;
    const place = () => pos ||= lt.map(l => { const b = l.getBBox(), m = l.parentNode.transform.baseVal[0].matrix, x = b.x + b.width / 2 + m.e, y = b.y + b.height / 2 + m.f, d = Math.hypot(x - C[0], y - C[1]); l.style.setProperty('--x', (x - C[0]) / d); l.style.setProperty('--y', (y - C[1]) / d); return [x, y, (Math.atan2(y - C[1], x - C[0]) / Math.PI * 180 + 540) % 360]; });
    const pen = (delay, t) => ink.animate([{ transform: 'translateX(-330px)' }, { transform: 'none' }], { duration: t, delay, easing: 'cubic-bezier(.5,.1,.3,1)', fill: 'backwards' });
    const arrive = () => {
      place(); s.classList.add('on'); if (rm) return; busy = drawing = performance.now() + 2100;
      $$('.dr', s).forEach((p, i) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 150 + i * 350, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }));
      lt.forEach((l, i) => l.animate([{ opacity: 0, scale: .2, rotate: '-50deg' }, { opacity: 1, scale: 1, rotate: '0deg' }], { duration: 620, delay: 450 + pos[i][2] * 3, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' })); pen(700, 1300);
    };
    const resign = () => {
      if (rm || performance.now() < busy) return; busy = performance.now() + 1100; place();
      gh.animate([{ opacity: .25 }, { opacity: .25, offset: .8 }, { opacity: 0 }], 950); pen(0, 900);
      lt.forEach((l, i) => l.animate([{ scale: 1 }, { scale: 1.5, offset: .4 }, { scale: 1 }], { duration: 520, delay: pos[i][2] * 1.5, easing: 'ease-in-out' }));
    };
    link.addEventListener('pointerenter', e => e.pointerType == 'mouse' && resign()); link.addEventListener('focus', () => link.matches(':focus-visible') && resign());
    link.addEventListener('pointermove', e => { if (rm || e.pointerType != 'mouse') return; place(); const r = s.getBoundingClientRect(), k = 254.62 / r.width, x = 61.84 + (e.clientX - r.left) * k, y = 88.17 + (e.clientY - r.top) * k; lt.forEach((l, i) => l.style.setProperty('--u', Math.max(0, 1 - Math.hypot(x - pos[i][0], y - pos[i][1]) / 52).toFixed(3))); });
    link.addEventListener('pointerleave', () => lt.forEach(l => l.style.setProperty('--u', 0)));
    link.addEventListener('click', () => { if (rm || performance.now() < drawing) return; s.getAnimations({ subtree: true }).forEach(a => a.cancel()); arrive(); });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); arrive(); } }, { threshold: .5 }).observe(s);
  });
})();
$('.dock .wa').lastChild.textContent = 'Chat with us';
$$('.soc [aria-label]').forEach(e => { const t = { Instagram: 'Follow us on Instagram', Email: 'Mail us', WhatsApp: 'Reach us on WhatsApp' }[e.ariaLabel]; if (t) e.dataset.tip = t; });
onTheme.push(t => $$('.soc .tt').forEach(b => b.dataset.tip = t == 'dark' ? 'Switch to light' : 'Switch to dark'));
onTheme.push(t => $('meta[name=theme-color]').content = t == 'dark' ? '#0b0b0c' : '#efe2c8');
// Painted backgrounds further down wait until the first screen is done, or until you get near them
{ const far = $$('.far'), now = () => far.forEach(e => e.classList.remove('far')), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('far'); io.unobserve(e.target); } }), { rootMargin: '900px 0px' }); far.forEach(e => io.observe(e));
  const idle = () => (window.requestIdleCallback || setTimeout)(now, { timeout: 2500 }); document.readyState == 'complete' ? idle() : addEventListener('load', idle); }
begin();
