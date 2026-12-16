// Estilo OTTO: objetos de línea que giran con el scroll, palabra que sube, fotos que flotan, índice vivo.
document.documentElement.classList.add('js');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// frase final: cada palabra entra desde un lado (alternando izq./dcha.) y encaja con el scroll; idea de grids03.obys.agency
const words = [...document.querySelectorAll('.words')].map(h => {
  const ws = h.textContent.trim().split(/\s+/);
  h.innerHTML = ws.map((w, i) => `<span class="w" style="--d:${i % 2 ? 1 : -1}">${w}</span>`).join(' ');
  return { sec: h.closest('section'), ws: [...h.querySelectorAll('.w')] };
});
// titular OTTO: palabras que suben de izquierda a derecha al entrar en pantalla
const rise = document.querySelector('.statement .huge');
if (rise) {
  rise.classList.add('rise');
  rise.innerHTML = rise.textContent.trim().split(/\s+/).map((w, i) => `<span class="m"><span style="--i:${i}">${w}</span></span>`).join(' ');
  new IntersectionObserver(([e], o) => e.isIntersecting && (rise.classList.add('in'), o.disconnect()), { rootMargin: '0px 0px -15% 0px' }).observe(rise);
  // xifres de sota: cada una puja darrere la seva màscara, escalonades, quan entren a pantalla
  const sp = document.querySelector('.statement>.specs');
  if (sp) {
    sp.classList.add('rise');
    sp.querySelectorAll('span').forEach((el, i) => el.innerHTML = `<span class="m"><span style="--i:${3 + i * 3}">${el.innerHTML}</span></span>`);
    new IntersectionObserver(([e], o) => e.isIntersecting && (sp.classList.add('in'), o.disconnect()), { rootMargin: '0px 0px -10% 0px' }).observe(sp);
  }
  // cada palabra sabe a qué lado del centro cae, para abrirse hacia ese lado cuando pasan los puntos
}
const part = document.querySelector('.part');
let pws = [];
if (part) {
  // letra a letra: así una palabra que cae en el centro se parte por la mitad
  part.innerHTML = part.textContent.trim().split(/\s+/).map(w => `<span class="wd">${[...w].map(ch => `<span class="pw">${ch}</span>`).join('')}</span>`).join(' ');
  // lado (izq./dcha. del centro) y altura de cada palabra; offset* ignora transforms
  const measure = () => { pws = [...part.querySelectorAll('.pw')].map(el => { const cx = el.offsetLeft + el.offsetWidth / 2; el.style.setProperty('--side', cx < part.clientWidth / 2 ? -1 : 1); return { el, cy: el.offsetTop + el.offsetHeight / 2, lh: el.offsetHeight }; }); };
  measure(); addEventListener('resize', measure); document.fonts.ready.then(measure);
}

// entradas suaves
document.querySelectorAll('.huge:not(.words):not(.statement .huge),.mid,.say,.column img,.about figure,.bx p').forEach(el => el.classList.add('fade'));
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.fade').forEach(el => io.observe(el));

// título central de la cabecera = sección visible; índice marca el objeto activo
const now = document.getElementById('now'), links = [...document.querySelectorAll('.index a')];
const secs = [...document.querySelectorAll('[data-title]')];

// ---- foto-objeto: arranca a sangre y se encoge hasta una tarjeta; detrás aparece el nombre gigante ----
const objs = [...document.querySelectorAll('.obj')].map(sec => ({ sec, shot: sec.querySelector('.shot'), pin: sec.querySelector('.pin'), word: sec.querySelector('.word'), mid: sec.querySelector('.specs.mid'), sheet: sec.querySelector('.sheet') }));
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
// ---- fotos que flotan ----
const bar = document.querySelector('.bar'), hero = document.querySelector('.hero');
// xarxa: el número compta amb l'scroll (com pujar un fader) i la llista d'artistes entra com un tracklist que es carrega
const cnt = (() => { const h = document.querySelector('.network .mid .hl') || document.querySelector('.network .mid'); const m = h && h.innerHTML.match(/^(\d+)(\+?)/); if (!m) return null;
  h.innerHTML = h.innerHTML.replace(m[0], `<span class="cnt">0</span><span class="pl">${m[2]}</span>`); return { el: h.querySelector('.cnt'), pl: h.querySelector('.pl'), n: +m[1], h }; })();
const eat = (() => { const c = document.querySelector('.closing'), a = c && c.previousElementSibling; return a ? { c, a } : null; })();
const roster = document.querySelector('.roster');
if (roster) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  // cada nom es desxifra lletra a lletra, com la pantalla d'un CDJ carregant la pista
  const scramble = (el, delay) => { const fin = el.textContent; el.textContent = fin.replace(/\S/g, ' ');
    setTimeout(() => { const t0 = performance.now(), dur = 700 + fin.length * 25;
      (function step(now) { const k = Math.min(1, (now - t0) / dur), fixed = Math.floor(k * fin.length);
        el.textContent = [...fin].map((c, i) => i < fixed || c === ' ' ? c : ABC[Math.random() * ABC.length | 0]).join('');
        k < 1 ? requestAnimationFrame(step) : (el.textContent = fin); })(t0); }, delay); };
  roster.classList.add('load');
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect();
    [...roster.children].forEach((li, i) => { li.style.setProperty('--i', i); li.classList.add('in'); still || scramble(li.firstElementChild, 250 + i * 220); });
  }, { rootMargin: '0px 0px -15% 0px' }).observe(roster);
}

const lists = [...document.querySelectorAll('.list')].map(sec => ({ sec, rows: [...sec.querySelectorAll('li')] }));
const cards = [...document.querySelectorAll('.card')], cardsBox = document.querySelector('.cards');
function frame() {
  const vh = innerHeight;
  // les fitxes fixes fan servir la mateixa alçada que els càlculs (100svh no coincideix amb innerHeight a Safari i navegadors in-app: tallava el títol)
  document.documentElement.style.setProperty("--vhpx", vh + "px");
  // fichas: cada una sube desde abajo con el scroll, escalonadas (en móvil van apiladas y cada una usa su propia posición)
  if (cardsBox && !still) { const stacked = cards.length > 1 && cards[1].offsetTop > cards[0].offsetTop; cards.forEach((c, i) => { const top = cardsBox.getBoundingClientRect().top + c.offsetTop - cards[0].offsetTop; c.style.setProperty('--cp', ease((vh - top) / (vh * (stacked ? .8 : .22)) - (stacked ? 0 : i)).toFixed(3)); }); }
  // cada palabra se aparta según lo cerca que pasen los puntos de su línea
  if (part && !still) { const dy = vh / 2, top = part.getBoundingClientRect().top; for (const w of pws) { const t = Math.max(0, 1 - Math.abs(top + w.cy - dy) / (w.lh * 1.4)); w.el.style.setProperty('--g', (t * t * (3 - 2 * t)).toFixed(3)); } }
  // índices: cada fila sube desde el pie de la pantalla a su sitio; la primera llega al fijarse la sección
  for (const L of lists) {
    const r = L.sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
    const step = vh * .45;
    L.rows.forEach((li, i) => { const p = still ? 1 : ease((-r.top - (i - 1) * step) / step); li.style.setProperty('--ly', `${(1 - p) * (vh - li.offsetTop)}px`); li.style.setProperty('--lo', Math.min(1, p * 3).toFixed(3)); });
  }
  for (const o of objs) {
    const r = o.sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
    const t = still ? 1 : ease(-r.top / (vh * 1.1)), w = innerWidth, cw = Math.min(w * .6, vh * .34), ch = cw * 1.33;
    const L = (p, q) => p + (q - p) * t;
    o.pin.style.setProperty('--w', `${L(w, cw)}px`);
    o.pin.style.setProperty('--h', `${L(vh, ch)}px`);
    o.pin.style.setProperty('--top', `${L(50, 40)}%`);
    o.pin.style.setProperty('--wo', t);
    // al subir la ficha, el nombre gigante se encoge y se queda encabezándola
    const st = o.sheet.getBoundingClientRect().top, u = still ? 1 : ease((vh - st) / (vh * .6)), k = Math.max(.32, 40 / parseFloat(getComputedStyle(o.word).fontSize));
    const top0 = o.pin.getBoundingClientRect().top + o.word.offsetTop;
    o.word.style.setProperty('--ws', 1 - u * (1 - k));
    o.word.style.setProperty('--wy', `${u * (st + vh * .03 - top0)}px`);
    // el pin (sticky = contexto de apilado propio) sube por encima de la ficha para que se vea el nombre; la foto se recorta donde empieza la ficha
    o.pin.style.zIndex = u > 0 ? 3 : '';
    o.mid.style.visibility = o.mid.getBoundingClientRect().bottom > st ? 'hidden' : '';
    o.shot.style.clipPath = u > 0 ? `inset(0 0 ${Math.max(0, o.shot.getBoundingClientRect().bottom - st)}px 0)` : '';
  }
  // parallax del titular i les xifres: cadascú a la seva velocitat respecte al centre de la pantalla
  if (!still) document.querySelectorAll('.statement,.intro').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) el.style.setProperty('--sy', (r.top + r.height / 2 - vh / 2).toFixed(1)); });
  // el rosa es menja la secció anterior: l'about es queda enganxat a baix, s'encongeix i s'apaga mentre el rosa li puja per sobre
  // sticky amb top = alçada de pantalla - alçada de l'about: es fixa just quan el seu peu toca el peu de la pantalla
  if (eat) eat.a.style.setProperty('--stk', `${Math.min(0, vh - eat.a.offsetHeight)}px`);
  if (eat && !still) { const k = Math.min(1, Math.max(0, (vh - eat.c.getBoundingClientRect().top) / vh)); eat.a.style.setProperty('--eat', k.toFixed(3)); eat.c.style.setProperty('--eat', k.toFixed(3)); }
  if (cnt) { const r = cnt.h.getBoundingClientRect(), k = still ? 1 : ease((vh * .95 - r.top) / (vh * .55)), v = Math.round(cnt.n * k);
    if (cnt.el.textContent != v) cnt.el.textContent = v; cnt.pl.style.opacity = k >= 1 ? 1 : 0; }
  for (const { sec, ws } of words) {
    const r = sec.getBoundingClientRect(), t = still ? 1 : -r.top / (r.height - vh) * 1.1, n = ws.length;
    if (!document.documentElement.classList.contains('v1')) {
      // v2: es desplega amb l'scroll, ja a la vista: la 1a línia mentre el bloc puja fins a fixar-se, la 2a mentre està fix
      const s = still ? 1 : (vh * .5 - r.top) / (vh * 1.1), tops = [...new Set(ws.map(w => w.offsetTop))], NL = tops.length;
      ws.forEach(w => { const L = tops.indexOf(w.offsetTop), line = ws.filter(x => x.offsetTop === w.offsetTop), j = line.indexOf(w);
        w.style.setProperty('--p', ease((s - L / NL - j / line.length * .5 / NL) / (.5 / NL))); });
      continue;
    }
    ws.forEach((w, i) => w.style.setProperty('--p', ease((t - i / n * .75) / .3)));
  }
  // la frase gigante sale de debajo de la foto de portada: empieza escondida tras ella y baja más despacio que el scroll
  const dark = [...document.querySelectorAll('.list,.cta,footer')];
  bar.classList.toggle('light', hero.getBoundingClientRect().bottom > 40 || objs.some(o => { const r = o.sec.getBoundingClientRect(); return r.top <= 40 && r.top > -vh * .35; }) || (!document.documentElement.classList.contains('v1') && dark.some(el => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; })));
  let cur = secs[0];
  for (const s of secs) if (s.getBoundingClientRect().top < vh * .5) cur = s;
  if (now.textContent !== cur.dataset.title) now.textContent = cur.dataset.title;
  links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
}
let busy = false;
addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(() => { frame(); busy = false; }); } }, { passive: true });
addEventListener('resize', frame);
frame();

// cabeceras pixeladas animadas (trama Bayer de dos colores). Cada una ilustra su servicio:
//   set      = ecualizador en directo (barras que bailan)
//   playlist = el día pasa: los colores van del alba a la noche y la onda se desliza
//   identity = anillos que salen de un centro: una marca que suena
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const DAY = [['#f2f2f2', '#b3b1b0']].map(p => p.map(hex));
const mix = (p, q, k) => p.map((v, i) => Math.round(v + (q[i] - v) * k));
const field = {
  // píxeles grandes y formas simples (lienzo 32x10)
  // set = vúmetro: 8 barras macizas que suben y bajan
  set: (x, y, w, h, t) => { if (x % 4 === 3) return 0; const b = x >> 2, lvl = .5 + .3 * Math.sin(t * 3.1 + b * .9) + .2 * Math.sin(t * 7.3 + b * 2.1); return (h - y) / h <= lvl ? 1 : 0; },
  // playlist = osciloscopio: una sola onda que corre
  playlist: (x, y, w, h, t) => Math.abs(y - (h - 1) / 2 - Math.sin(x / w * 6.3 - t * 3) * (h / 2 - 1.5)) < .7 ? 1 : 0,
  // identity = forma de onda en espejo que avanza
  identity: (x, y, w, h, t) => { if (x % 2) return 0; const q = (x >> 1) + Math.floor(t * 6), a = .2 + .8 * Math.abs(Math.sin(q * .7) * Math.sin(q * .23 + 1)); return Math.abs(y - (h - 1) / 2) < a * h / 2 ? 1 : 0; },
};
const skies = [...document.querySelectorAll('canvas.sky')].map(cv => ({ cv, g: cv.getContext('2d'), k: cv.dataset.kind, a: hex(cv.dataset.a), b: hex(cv.dataset.b), on: false, h: 0, hot: 0, mx: 0, my: 0 }));
skies.forEach(s => { s.cv.addEventListener('pointermove', e => { const r = s.cv.getBoundingClientRect(); s.mx = (e.clientX - r.left) / r.width * s.cv.width; s.my = (e.clientY - r.top) / r.height * s.cv.height; s.hot = 1; }); s.cv.addEventListener('pointerleave', () => s.hot = 0); });
function paint(s, t) {
  const { cv, g, k } = s, w = cv.width, h = cv.height;
  let a = s.a, b = s.b;
  if (k === 'playlist') { const f = (t * .12) % DAY.length, i = Math.floor(f), n = (i + 1) % DAY.length; a = mix(DAY[i][0], DAY[n][0], f - i); b = mix(DAY[i][1], DAY[n][1], f - i); }
  const A = `rgb(${a})`, B = `rgb(${b})`;
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
    const v = field[k](x, y, w, h, t) + s.h * Math.exp(-((x - s.mx) ** 2 + (y - s.my) ** 2) / 14);  // el cursor empuja la trama
    g.fillStyle = v > (bayer[(y % 4) * 4 + x % 4] + .5) / 16 ? B : A;
    g.fillRect(x, y, 1, 1);
  }
}
const skyIO = new IntersectionObserver(es => es.forEach(e => skies.find(s => s.cv === e.target).on = e.isIntersecting));
skies.forEach(s => { paint(s, 1); skyIO.observe(s.cv); });
if (!still) {
  let last = 0;
  (function tick(ms) {  // ~12 fps: suficiente para pixel art y barato
    if (ms - last > 80) { last = ms; skies.forEach(s => { s.h += (s.hot - s.h) * .2; s.on && paint(s, ms / 2000); }); }
    requestAnimationFrame(tick);
  })(0);
}

// enlaces a un objeto: aterrizan con la foto ya encogida a tarjeta (t=1 a 1.1vh de scroll dentro de la sección)
document.querySelectorAll('a[href^="#obj"]').forEach(a => a.addEventListener('click', e => {
  const s = document.querySelector(a.hash); if (!s) return;
  e.preventDefault(); history.replaceState(null, '', a.hash);
  scrollTo({ top: s.getBoundingClientRect().top + scrollY + innerHeight * 1.1, behavior: 'smooth' });
}));

// asterisc: alterna tipografia v2 (Arnau) ⇄ v1 (Marcellus) i ho recorda
document.querySelectorAll('.ver').forEach(b => b.addEventListener('click', () => {
  const on = document.documentElement.classList.toggle('v1');
  try { on ? localStorage.ver = 'v1' : localStorage.removeItem('ver'); } catch (e) {}
  dispatchEvent(new Event('resize'));
}));
