"""Genera la web estática en dist/ a partir de content/*.json.
Uso: python3 build.py   (Cloudflare Pages: build command `python3 build.py`, output `dist`)
Textos: content/{en,es,ca}.json · Datos comunes (marca, clientes, roster, email): content/site.json"""
import json, os, shutil, pathlib, html

ROOT = pathlib.Path(__file__).parent
DIST = ROOT / os.environ.get('OUT', 'dist')
BASE = os.environ.get('BASE', '').rstrip('/')  # p. ej. BASE=/arnau-web para GitHub Pages en subcarpeta
LANGS = ['en', 'es', 'ca']  # en = raíz, es y ca en subcarpetas
V = int(__import__('time').time())  # rompe la caché del navegador en cada build
site = json.loads((ROOT / 'content/site.json').read_text())
# logos: PNG monocromo color tinta, recortados (00_recursos/logos_raw -> img/logos). Altura según proporción y densidad
# para que todos pesen lo mismo a la vista: los anchos bajan, los finos/claros suben
LOGO = {'Louis Vuitton': 'louisvuitton', 'Chanel': 'chanel', 'Nike': 'nike', 'Adidas': 'adidas', 'Armani': 'armani', 'Carolina Herrera': 'carolinaherrera', 'Michael Kors': 'michaelkors', 'Mango': 'mango', 'Zara': 'zara', 'H&M': 'handm', 'Stradivarius': 'stradivarius', 'Desigual': 'desigual', 'Etnia Barcelona': 'etnia', 'W': 'w', 'Marriott': 'marriott', 'Beefeater': 'beefeater', 'Corona': 'corona', 'Honest Greens': 'honestgreens', 'The Hoxton': 'hoxton', 'Casa Bonay': 'casabonay'}
LOGOS = json.loads((ROOT / 'img/logos/logos.json').read_text())
def logo(x):
    k = LOGO.get(x)
    if k not in LOGOS: return e(x)
    w, h, cov = LOGOS[k]
    em = min(2.6, max(.75, 2.3 / (w / h) ** .5 * (.32 / cov) ** .35))
    # máscara: el logo toma el color del texto (tinta, lila al pasar el cursor)
    return f'<span class="lg" role="img" aria-label="{e(x)}" style="--m:url(/img/logos/{k}.png);height:{em:.2f}em;width:{em * w / h:.2f}em"></span>'
CLIENT_URL = {'Louis Vuitton': 'louisvuitton.com', 'Chanel': 'chanel.com', 'Nike': 'nike.com', 'Adidas': 'adidas.com', 'Armani': 'armani.com', 'Carolina Herrera': 'carolinaherrera.com', 'Michael Kors': 'michaelkors.com', 'Mango': 'mango.com', 'Zara': 'zara.com', 'H&M': 'hm.com', 'Stradivarius': 'stradivarius.com', 'Desigual': 'desigual.com', 'Etnia Barcelona': 'etniabarcelona.com', 'W': 'w-hotels.marriott.com', 'Marriott': 'marriott.com', 'Beefeater': 'beefeatergin.com', 'Corona': 'corona.com', 'Honest Greens': 'honestgreens.com', 'The Hoxton': 'thehoxton.com', 'Casa Bonay': 'casabonay.com'}
e = html.escape

# Estructura a lo OTTO (ottoobjects.com): cada servicio de Arnau es un "objeto" de colección con ficha técnica
# y un dibujo de línea que gira con el scroll (01 Set = vinilo, 02 Playlist = pila de discos, 03 Identidad = anillo de onda).
KIND = ['set', 'playlist', 'identity']  # cabeceras animadas: ecualizador, ciclo del día, anillos de marca
CARD_SKY = [('#f2f2f2', '#b3b1b0')] * 3  # tarjetas pixeladas (de la versión gris)
SHOTS = ['arnau-booth.webp', 'isa-rojas.webp', 'arnau-flash.webp']  # foto-objeto de cada servicio
COLLAGE = [  # fotos flotantes: (imagen, left %, top %, ancho vw, giro, velocidad)
    ('arnau-club.webp', 34, 18, 20, -12, .18), ('in-store.webp', 58, 22, 13, -14, .32), ('isa-rojas.webp', 70, 48, 11, -16, .45),
    ('tomas-piano.webp', 44, 62, 10, -10, .26), ('vinyl-blue.webp', 16, 52, 12, -13, .38), ('arnau-white.webp', 76, 14, 9, -18, .5),
    ('arnau-flash.webp', 24, 10, 9, -8, .6)]

def page(c, lang):
    s = site
    mail = f'mailto:{s["email"]}' if s['email'] else '#cta'
    pre = '' if lang == 'en' else f'/{lang}'
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="/{"" if l == "en" else l + "/"}">' for l in LANGS)
    langs = ''.join(f'<a href="/{"" if l == "en" else l + "/"}" class="{"on" if l == lang else ""}">{l.upper()}</a>' for l in LANGS)
    h, st, it, co, nw, r, ab, cl, cta = (c[k] for k in ['hero', 'statement', 'intro', 'collection', 'network', 'roster', 'about', 'closing', 'cta'])
    more = lambda txt: f'<details class="more"><summary>{e(c["ui"]["more"])}</summary><p>{e(txt)}</p></details>' if txt else ''
    src = lambda p: p if p.startswith('/') else f'/img/{p}'  # Pages CMS guarda '/img/x.webp'
    items = co['items']
    entries = [('run', c['run']['nav'])] + [(f'obj{i+1}', x['name']) for i, x in enumerate(items)] + [('coll', co['label']), ('around', c['around']['nav'])]
    index = ''.join(f'<li><a href="#{h}"><span>0{i+1}</span>{e(n)}</a></li>' for i, (h, n) in enumerate(entries))
    corners = lambda xs: '<div class="specs">' + ''.join(f'<span>{e(x)}</span>' for x in xs) + '</div>'
    objects = ''.join(f'''<section id="obj{i+1}" class="obj" data-title="{e(x["name"])}"><div class="pin">
<h2 class="word">{e(x["name"])}</h2><div class="shot"><img src="/img/{SHOTS[i % 3]}" alt="{e(x["sub"])}" loading="lazy"></div>
<div class="specs mid"><span>0{i+1}</span><span>{e(x["sub"])}</span><span>{e(x["name"])}</span><span>{e(co["label"])}</span></div>
</div>
<div class="sheet">{corners(x["specs"])}<p class="say">{e(x["text"])}</p>{more(x["more"])}</div></section>''' for i, x in enumerate(items))
    cards = ''.join(f'<article class="card"><canvas class="sky" width="32" height="10" data-kind="{KIND[i % 3]}" data-a="{a}" data-b="{bb}" aria-hidden="true"></canvas><div class="cap"><span>0{i+1}</span><span>{e(x["name"])}</span></div><h3>{e(x["sub"])}</h3><p>{e(x["text"])}</p><a class="go" href="#obj{i+1}">{e(c["ui"]["more"])}</a></article>' for i, (x, (a, bb)) in enumerate(zip(items, CARD_SKY)))
    collage = ''.join(f'<img src="/img/{f}" alt="" loading="lazy" style="left:{l}%;top:{t}%;width:{w}vw;rotate:{g}deg" data-speed="{v}">' for f, l, t, w, g, v in COLLAGE)
    roster = ''.join(f'<li data-img="{src(x["img"])}"><span>{e(x["name"])}</span><span>{e(x["role"])}</span></li>' for x in s['roster'] if not x['name'].lower().startswith('pending'))
    lst = lambda k: f'<section id="{k}" class="list" style="--n:{len(c[k]["items"])}" data-title="{e(c[k]["nav"])}"><div class="lpin"><p class="label">{e(c[k]["nav"])}:</p><ol>' + ''.join(f'<li><span>{i+1:02d}</span><h3>{e(x)}</h3></li>' for i, x in enumerate(c[k]["items"])) + '</ol></div></section>'
    col = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
    return f'''<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><script>try{{if(localStorage.ver=="v1")document.documentElement.classList.add("v1")}}catch(e){{}}</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c["meta_title"])}</title><meta name="description" content="{e(c["meta_description"])}">
<meta property="og:title" content="{e(c["meta_title"])}"><meta property="og:description" content="{e(c["meta_description"])}"><meta property="og:image" content="/img/arnau-booth.webp">
{alt}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Archivo:wdth,wght@62..125,100..900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="/img/arnau-white-hero.webp"><link rel="stylesheet" href="/style.css?v={V}"></head><body>
<header class="bar"><a class="logo" href="{pre or "/"}"><i></i>{e(s["brand"])}</a><ol class="index">{index}</ol>
<span id="now"></span><nav><a href="#about">{e(c["nav"]["about"])}</a><a href="{mail}">{e(c["nav"]["contact"])}</a><span class="langs">{langs}</span><button class="ver" type="button" title="Versió anterior / previous version" aria-label="Versió anterior">*</button></nav></header>
<main>
<section class="hero" data-title=""><img src="/img/arnau-white-hero.webp" alt="{e(s["brand"])}" fetchpriority="high" decoding="sync" onload="document.fonts.ready.then(() => this.parentNode.classList.add('ok'))" onerror="this.parentNode.classList.add('ok')"><h1>{e(h["title"])}</h1><p>{e(h["text"])}</p></section>
<section class="statement" data-title="{e(s["brand"])}"><div class="stick"><h2 class="huge">{e(st["big"])}</h2>
<div class="column"><img src="/img/in-store.webp" alt="" loading="lazy"><img src="/img/vinyl-blue.webp" alt="" loading="lazy"><img src="/img/arnau-club.webp" alt="" loading="lazy"></div></div>{corners(st["specs"])}</section>
<section class="intro" data-title="{e(it["label"])}"><p class="label">{e(it["label"])}</p><h2 class="mid part">{e(it["big"])}</h2>{more(it["more"])}</section>
{lst('run')}
{objects}
<section id="coll" class="coll" data-title="{e(co["label"])}"><h2 class="mid">{e(co["label"])}</h2><div class="cards">{cards}</div></section>
{lst('around')}
<section class="network" data-title="{e(r["label"])}"><div class="collage">{collage}</div><div class="net"><p class="label"><span class="hl">{e(r["label"])}</span></p><h2 class="mid"><span class="hl">{e(nw["big"])}</span></h2><p class="say"><span class="hl">{e(r["text"])}</span></p><ul class="roster">{roster}</ul></div></section>
<section id="about" class="about" data-title="{e(s["brand"])}"><figure><img src="/img/arnau-portrait.webp" alt="{e(s["brand"])}" loading="lazy"></figure>
<div><p class="label">{e(c["about_sign"])}</p><h2 class="mid">{e(s["brand"])}</h2><p class="say">{e(ab["text"])}</p>
<div class="cols"><div><p class="label">{e(ab["projects_label"])}</p><ul>{col(s["projects"])}</ul></div><div><p class="label">{e(ab["brands_label"])}</p><ul>{col(s["brands"])}</ul></div></div></div></section>
<section class="closing" data-title="{e(c["bx"]["big"])}"><div class="pin2"><h2 class="huge words">{e(c["bx"]["pre"] + ("" if c["bx"]["pre"].endswith("'") else " ") + c["bx"]["big"])}</h2></div></section>
<section class="clients" data-title="{e(c["clients"]["label"])}"><p class="label">{e(c["clients"]["label"])} ({len(s["clients"])})</p><ul>{''.join(f'<li><a href="https://{CLIENT_URL[x]}" target="_blank" rel="noopener">{logo(x)}</a></li>' if x in CLIENT_URL else f'<li>{e(x)}</li>' for x in s["clients"])}</ul></section>
<section id="cta" class="cta" data-title="{e(c["nav"]["contact"])}"><h2 class="mid">{e(cta["big"])}</h2><a class="buy" href="{mail}"><span>{e(cta["button"])}</span></a>
<footer><span>©2026. {e(s["brand"])}. {e(c["footer"]["rights"])}</span>{f'<a href="https://instagram.com/{s["instagram"]}">Instagram</a>' if s["instagram"] else ""}</footer></section>
</main><script src="/app.js?v={V}" defer></script></body></html>'''

if __name__ == '__main__':
    shutil.rmtree(DIST, ignore_errors=True)
    DIST.mkdir()
    for f in ['style.css', 'app.js', 'img'] :
        src = ROOT / f
        if src.is_dir(): shutil.copytree(src, DIST / f)
        else: shutil.copy(src, DIST / f)
    for lang in LANGS:
        c = json.loads((ROOT / f'content/{lang}.json').read_text())
        out = DIST if lang == 'en' else DIST / lang
        out.mkdir(parents=True, exist_ok=True)
        (out / 'index.html').write_text(page(c, lang).replace('.webp"', f'.webp?v={V}"').replace('="/', f'="{BASE}/').replace('url(/', f'url({BASE}/'))  # versión: el navegador no se queda con fotos viejas
    if not site['email']:
        print('⚠ site.json sin email: los botones de contacto apuntan a la sección final')
    print('ok →', DIST)
