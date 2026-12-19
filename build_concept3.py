"""Concept 3: a new design built from scratch on the site's content.
python3 build_concept3.py -> ./concept3 (GitHub Pages: /rmtest/concept3/)

Reads the words, photos and page structure from concept1, and renders every page with
new templates, a new stylesheet (src/concept3/c3.css) and a new script (src/concept3/c3.js).
Nothing from concept1's CSS, JS or graphics is loaded.
"""
import json, os, posixpath, re, shutil
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).parent
SRC, OUT, ASSETS = ROOT / 'concept1', ROOT / 'concept3', ROOT / 'src' / 'concept3'

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
shutil.copytree(SRC / 'media', OUT / 'media')
(OUT / 'assets').mkdir()
for fn in ['c3.css', 'c3.js']:
    shutil.copy2(ASSETS / fn, OUT / 'assets' / fn)
shutil.copytree(ASSETS / 'fonts', OUT / 'assets' / 'fonts')
INK = '#1d1f22'
(OUT / 'assets' / 'logo-dark.svg').write_text((SRC / 'img-logo.svg').read_text().replace('#fff', INK))
(OUT / 'assets' / 'logo-stacked-light.svg').write_text((SRC / 'img-logo-stacked.svg').read_text())
shutil.copy2(SRC / 'favicon.svg', OUT / 'favicon.svg')
(OUT / '.nojekyll').write_text('')

def soup(p):
    return BeautifulSoup(Path(p).read_text(encoding='utf-8'), 'html.parser')

def rel_of(f):
    return '/' + str(f.relative_to(SRC)).replace(os.sep, '/')

def to_root(src_rel, href):
    """Resolve an href found in page src_rel to a root-relative path (no leading slash)."""
    if not href or re.match(r'^(https?:|tel:|sms:|mailto:|#|javascript:)', href):
        return None
    base = posixpath.dirname(src_rel)
    return posixpath.normpath(posixpath.join(base, href)).lstrip('/')

ICONS = {
    'phone': '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    'text': '<path d="M4 5h16v11H8l-4 4z"/>',
    'mail': '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    'menu': '<path d="M4 8h16M4 16h16"/>',
    'close': '<path d="M6 6l12 12M18 6L6 18"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'play': '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
}
def ic(name, w=20):
    return (f'<svg aria-hidden="true" viewBox="0 0 24 24" width="{w}" height="{w}" fill="none" stroke="currentColor" '
            f'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')

T = {
    'en': dict(consult='Free consultation', call='Call', text='Text', message='Message', search='Search', menu='Menu',
               close='Close', answered='Answered 24/7', skip='Skip to content', lang_label='Español',
               cta_h='Talk with a trial lawyer today.', cta_p='Free, confidential consultation. No attorney’s fee unless we recover for you.*',
               fee='*Clients may still be responsible for court costs and case expenses, as explained in the written fee agreement.',
               write='Send a message', review_h='Tell us what happened.',
               review_p='A member of our team reviews every message. Prefer to talk? Call 713-630-0900, answered 24/7.',
               kinds=['Vehicle crash', 'Work injury', 'Wrongful death', 'Property injury', 'Offshore or maritime', 'Product or drug', 'Insurance denial', 'Something else'],
               f_kind='What happened?', f_name='Full name', f_phone='Phone', f_email='Email', f_msg='A few words about your situation',
               f_sms='I agree to receive text messages about my inquiry. Message and data rates may apply. Reply STOP to opt out. Not required.',
               f_send='Send message', f_fine="Submitting this form does not create an attorney-client relationship. Please don't send confidential information until you have spoken with one of our attorneys.",
               search_ph='Search attorneys, practice areas and articles', firm='Firm'),
    'es': dict(consult='Consulta gratis', call='Llamar', text='Texto', message='Mensaje', search='Buscar', menu='Menú',
               close='Cerrar', answered='Atención 24/7', skip='Saltar al contenido', lang_label='English',
               cta_h='Hable hoy con un abogado litigante.', cta_p='Consulta gratuita y confidencial. Sin honorarios de abogado a menos que recuperemos para usted.*',
               fee='*Los clientes pueden ser responsables de costos judiciales y gastos del caso, según el acuerdo de honorarios por escrito.',
               write='Enviar un mensaje', review_h='Cuéntenos qué pasó.',
               review_p='Un miembro de nuestro equipo revisa cada mensaje. ¿Prefiere hablar? Llame al 713-630-0900, las 24 horas.',
               kinds=['Accidente de vehículo', 'Lesión laboral', 'Muerte por negligencia', 'Lesión en propiedad', 'Marítimo', 'Producto o medicamento', 'Seguro negado', 'Otro'],
               f_kind='¿Qué pasó?', f_name='Nombre completo', f_phone='Teléfono', f_email='Correo', f_msg='Unas palabras sobre su situación',
               f_sms='Acepto recibir mensajes de texto sobre mi consulta. Pueden aplicar tarifas. Responda STOP para cancelar. No es obligatorio.',
               f_send='Enviar mensaje', f_fine='Enviar este formulario no crea una relación abogado-cliente. No envíe información confidencial hasta hablar con uno de nuestros abogados.',
               search_ph='Buscar abogados, áreas de práctica y artículos', firm='Firma'),
}

def nav_data(home_rel):
    s = soup(SRC / home_rel.lstrip('/'))
    tree = []
    for li in s.select('#nav > ul > li'):
        a = li.find('a', recursive=False)
        if not a:
            continue
        item = {'label': a.get_text(strip=True), 'href': to_root(home_rel, a['href']), 'sub': []}
        for sli in li.select('ul.submenu > li'):
            if 'group' in (sli.get('class') or []):
                item['sub'].append({'group': sli.get_text(strip=True)})
            else:
                sa = sli.find('a')
                if sa:
                    item['sub'].append({'label': sa.get_text(strip=True), 'href': to_root(home_rel, sa['href'])})
        tree.append(item)
    legal = s.select_one('footer .legal')
    for b in legal.select('.bar'):
        b.decompose()
    lang = s.select_one('.topbar a.lang')
    foot = s.select_one('footer.site-footer')
    socials = [(a.get('aria-label', ''), a['href'], str(a.find('svg'))) for a in foot.select('ul.social a')]
    return dict(tree=tree, legal=legal.decode_contents(), socials=socials,
                lang_href=to_root(home_rel, lang['href']) if lang else None)

G = {'en': nav_data('/index.html'), 'es': nav_data('/es/index.html')}
FOOT_BAR = [('Privacy Policy', 'privacy-policy/index.html'), ('Disclaimer', 'disclaimer/index.html'),
            ('Accessibility', 'accessibility/index.html'), ('Sitemap', 'sitemap/index.html')]
OFFICES = [('Houston', '2555 N MacGregor Way', 'Houston, TX 77004', '713-630-0900', '+17136300900', 'houston-injury/index.html'),
           ('Denver', '44 Cook St, Suite 410', 'Denver, CO 80206', '303-422-4878', '+13034224878', 'denver-injury/index.html'),
           ('Los Angeles', '2020 Lincoln Ave', 'Pasadena, CA 91103', '626-591-8911', '+16265918911', 'los-angeles-injury/index.html')]

def L(P, href):
    return P + href if href else '#'

def header(P, lang, g):
    t = T[lang]
    top = []
    for it in g['tree']:
        if it['sub']:
            cols, col = [], []
            for x in it['sub']:
                if 'group' in x:
                    if col:
                        cols.append(col)
                    col = [x]
                else:
                    col.append(x)
            if col:
                cols.append(col)
            panel = ''.join('<div class="mm-col">' + ''.join(
                (f'<p class="mm-g">{x["group"]}</p>' if 'group' in x else f'<a href="{L(P, x["href"])}">{x["label"]}</a>') for x in c) + '</div>' for c in cols)
            top.append(f'<li class="has-mm"><a href="{L(P, it["href"])}">{it["label"]}</a>'
                       f'<div class="mm"><div class="mm-in">{panel}</div></div></li>')
        else:
            top.append(f'<li><a href="{L(P, it["href"])}">{it["label"]}</a></li>')
    lang_link = f'<a class="hd-lang" href="{L(P, g["lang_href"])}">{t["lang_label"]}</a>' if g['lang_href'] else ''
    home = P + ('es/index.html' if lang == 'es' else 'index.html')
    return f'''<a class="skip" href="#main">{t["skip"]}</a>
<header class="hd">
  <div class="hd-in">
    <a class="hd-logo" href="{home}"><img src="{P}assets/logo-dark.svg" alt="Roberts Markland LLP, Trial Lawyers" width="232" height="25"/></a>
    <nav class="hd-nav" aria-label="Main"><ul>{"".join(top)}</ul></nav>
    <div class="hd-r">
      <button class="ib" type="button" data-search aria-label="{t["search"]}">{ic("search", 19)}</button>
      {lang_link}
      <a class="hd-phone" href="tel:+17136300900"><small>{t["answered"]}</small>713-630-0900</a>
      <button class="b b-dark hd-cta" type="button" data-review>{t["consult"]}</button>
      <button class="ib hd-menu" type="button" data-menu aria-expanded="false" aria-controls="menu" aria-label="{t["menu"]}">{ic("menu", 22)}</button>
    </div>
  </div>
</header>'''

def menu(P, lang, g):
    t = T[lang]
    groups = ''
    for it in g['tree']:
        subs = ''.join(f'<a href="{L(P, x["href"])}">{x["label"]}</a>' for x in it['sub'] if 'group' not in x)
        if subs:
            groups += f'<details class="mn-g"><summary><span>{it["label"]}</span>{ic("plus", 18)}</summary><div class="mn-sub"><a href="{L(P, it["href"])}">{it["label"]}</a>{subs}</div></details>'
        else:
            groups += f'<div class="mn-g"><a class="mn-solo" href="{L(P, it["href"])}">{it["label"]}</a></div>'
    phones = ''.join(f'<a href="tel:{o[4]}"><small>{o[0]}</small>{o[3]}</a>' for o in OFFICES)
    return f'''<div class="mn" id="menu" hidden>
  <div class="mn-panel" role="dialog" aria-modal="true" aria-label="{t["menu"]}">
    <div class="mn-top"><img src="{P}assets/logo-dark.svg" alt="" width="200" height="22"/><button class="ib" type="button" data-menu-close aria-label="{t["close"]}">{ic("close", 22)}</button></div>
    <nav class="mn-nav">{groups}</nav>
    <div class="mn-phones">{phones}</div>
  </div>
</div>'''

def footer(P, lang, g):
    t = T[lang]
    offs = ''.join(f'<div><a class="ft-o" href="{P}{o[5]}">{o[0]}</a><p>{o[1]}<br/>{o[2]}</p><a href="tel:{o[4]}">{o[3]}</a></div>' for o in OFFICES)
    socials = ''.join(f'<a href="{h}" aria-label="{lbl}" target="_blank" rel="noopener">{svg}</a>' for lbl, h, svg in g['socials'])
    links = ''.join(f'<a href="{L(P, x["href"])}">{x["label"]}</a>' for x in g['tree'])
    bar = ''.join(f'<a href="{P}{h}">{lbl}</a>' for lbl, h in FOOT_BAR)
    return f'''<section class="cx" aria-labelledby="cx-h">
  <div class="w cx-in">
    <div><h2 id="cx-h">{t["cta_h"]}</h2><p class="mut">{t["cta_p"]}</p></div>
    <div class="cx-b">
      <a class="cx-o" href="tel:+17136300900"><span class="cx-i">{ic("phone", 18)}</span><span><small>{t["call"]} · {t["answered"]}</small>713-630-0900</span></a>
      <a class="cx-o" href="sms:+17138437021"><span class="cx-i">{ic("text", 18)}</span><span><small>{t["text"]}</small>713-843-7021</span></a>
      <button class="cx-o" type="button" data-review><span class="cx-i">{ic("mail", 18)}</span><span><small>{t["message"]}</small>{t["write"]}</span></button>
    </div>
  </div>
  <p class="w fine">{t["fee"]}</p>
</section>
<footer class="ft">
  <div class="w">
    <div class="ft-top">
      <div class="ft-brand"><img src="{P}assets/logo-stacked-light.svg" alt="Roberts Markland LLP, Trial Lawyers" width="200" height="60" loading="lazy"/><div class="ft-soc">{socials}</div></div>
      <div class="ft-offs">{offs}</div>
      <nav class="ft-links" aria-label="{t["firm"]}">{links}</nav>
    </div>
    <div class="ft-legal">{g["legal"]}</div>
    <div class="ft-bar"><span>© 2026 Roberts Markland LLP</span><nav>{bar}</nav></div>
  </div>
</footer>'''

def overlays(P, lang, page_path):
    t = T[lang]
    chips = ''.join(f'<label class="chip"><input type="radio" name="case_type" value="{k}"/><span>{k}</span></label>' for k in t['kinds'])
    return f'''<div class="dr" id="review" hidden>
  <div class="dr-panel" role="dialog" aria-modal="true" aria-labelledby="dr-h">
    <button class="ib dr-x" type="button" data-review-close aria-label="{t["close"]}">{ic("close", 22)}</button>
    <p class="lbl">{t["consult"]}</p>
    <h2 id="dr-h">{t["review_h"]}</h2>
    <p class="mut">{t["review_p"]}</p>
    <form class="fm" action="/api/contact" method="post" data-contact novalidate>
      <input type="hidden" name="page" value="{page_path}"/>
      <div class="hp" aria-hidden="true"><label for="dr-web">Leave this empty</label><input id="dr-web" name="website" tabindex="-1" autocomplete="off"/></div>
      <fieldset class="chips"><legend>{t["f_kind"]}</legend>{chips}</fieldset>
      <div><label for="dr-name">{t["f_name"]}</label><input id="dr-name" name="name" autocomplete="name" required/></div>
      <div class="fm-row"><div><label for="dr-phone">{t["f_phone"]}</label><input id="dr-phone" name="phone" type="tel" autocomplete="tel"/></div>
      <div><label for="dr-email">{t["f_email"]}</label><input id="dr-email" name="email" type="email" autocomplete="email"/></div></div>
      <div><label for="dr-msg">{t["f_msg"]}</label><textarea id="dr-msg" name="message" rows="3"></textarea></div>
      <label class="check"><input type="checkbox" name="sms_consent" value="yes"/><span>{t["f_sms"]}</span></label>
      <button class="b b-dark" type="submit">{t["f_send"]}</button>
      <p class="form-status" role="status" aria-live="polite"></p>
      <p class="fine">{t["f_fine"]}</p>
    </form>
  </div>
</div>
<div class="sr" id="search" hidden>
  <div class="sr-panel" role="dialog" aria-modal="true" aria-label="{t["search"]}">
    <div class="sr-bar">{ic("search", 20)}<input type="search" placeholder="{t["search_ph"]}" aria-label="{t["search"]}" autocomplete="off"/><button class="ib" type="button" data-search-close aria-label="{t["close"]}">{ic("close", 20)}</button></div>
    <ul class="sr-list"></ul>
  </div>
</div>
<div class="vb" id="video" hidden><div class="vb-in"><button class="ib vb-x" type="button" aria-label="{t["close"]}">{ic("close", 22)}</button><div class="vb-f"></div></div></div>
<nav class="dock" aria-label="Quick actions">
  <a href="tel:+17136300900">{ic("phone", 19)}<span>{t["call"]}</span></a>
  <a href="sms:+17138437021">{ic("text", 19)}<span>{t["text"]}</span></a>
  <button type="button" data-menu>{ic("menu", 19)}<span>{t["menu"]}</span></button>
  <button type="button" class="dock-cta" data-review>{ic("mail", 19)}<span>{t["message"]}</span></button>
</nav>'''

def page(head_meta, body_main, P, lang, page_path, body_cls):
    g = G[lang]
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
{head_meta}
<meta name="theme-color" content="#f4f2ee"/>
<link rel="icon" href="{P}favicon.svg" type="image/svg+xml"/>
<link rel="preload" href="{P}assets/fonts/newsreader-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin/>
<link rel="preload" href="{P}assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin/>
<link rel="stylesheet" href="{P}assets/c3.css"/>
<script>document.documentElement.classList.add('js');window.RM={{base:"{P}",lang:"{lang}"}}</script>
<script src="{P}assets/c3.js" defer></script>
</head>
<body class="{body_cls}">
{header(P, lang, g)}
{menu(P, lang, g)}
{body_main}
{footer(P, lang, g)}
{overlays(P, lang, page_path)}
</body>
</html>'''

def interior(s, P, lang):
    t = T[lang]
    m = s.find('main')
    ph = m.select_one('section.page-hero')
    hero = ''
    if ph:
        crumbs = ph.select_one('nav.crumbs')
        eyebrow = ph.select_one('.eyebrow')
        h1 = ph.find('h1')
        lede = ph.select_one('.lede')
        proof = ph.select_one('ul.proof')
        prof = ph.select_one('.profile-head')
        actions = ''
        if ph.select_one('.hero-cta') or prof:
            actions = (f'<div class="ph-b"><button class="b b-dark" type="button" data-review>{t["consult"]}</button>'
                       f'<a class="b b-line" href="tel:+17136300900">{ic("phone", 17)}<span>713-630-0900</span></a></div>')
        proof_html = ''
        if proof:
            proof['class'] = ['ph-proof']
            proof_html = str(proof)
        if prof:
            img = prof.select_one('.photo img')
            role = prof.select_one('.role')
            quote = prof.select_one('.lede')
            hero = f'''<section class="ph ph-prof"><div class="w">
  {str(crumbs) if crumbs else ''}
  <div class="ph-pgrid">
    <figure class="ph-photo">{str(img) if img else ''}</figure>
    <div class="ph-pc">
      {f'<p class="lbl">{role.get_text(strip=True)}</p>' if role else ''}
      <h1>{h1.decode_contents()}</h1>
      {f'<blockquote class="ph-q">{quote.get_text(strip=True)}</blockquote>' if quote else ''}
      {actions}
    </div>
  </div>
</div></section>'''
        else:
            hero = f'''<section class="ph"><div class="w">
  {str(crumbs) if crumbs else ''}
  {f'<p class="lbl">{eyebrow.get_text(strip=True)}</p>' if eyebrow else ''}
  <h1>{h1.decode_contents() if h1 else ''}</h1>
  {f'<p class="ph-lede">{lede.decode_contents()}</p>' if lede else ''}
  {actions}
  {proof_html}
</div></section>'''
        ph.decompose()
    for el in m.select('.reveal'):
        el['class'] = [c for c in el['class'] if c != 'reveal']
    for el in m.select('[data-open-search], .search-btn'):
        el['data-search'] = ''
    for el in m.select('a.btn[href*="contact-us"]'):
        el['data-review'] = ''
    for el in m.select('.arrow'):
        el.decompose()
    for aside in m.select('aside.aside'):
        c = aside.select_one('.consult')
        if c:
            c.replace_with(BeautifulSoup(f'''<div class="consult">
  <p class="lbl">{t["consult"]}</p>
  <a class="tel" href="tel:+17136300900">713-630-0900</a>
  <p>{t["answered"]}. {t["text"]}: 713-843-7021</p>
  <button class="b b-dark" type="button" data-review>{t["write"]}</button>
  <p class="fine">{t["fee"]}</p>
</div>''', 'html.parser'))
    return f'<main id="main" class="int">{hero}{m.decode_contents()}</main>'

HOME_TXT = {
    'en': dict(
        kicker='Houston · Denver · Los Angeles', sl=('Let us', 'speak', 'fight', 'for you.'),
        b1='Schedule a free consultation', b2='Watch our story',
        facts=[('$81M', 'wrongful death verdict'), ('125+', 'years of combined trial experience'), ('24/7', 'phones answered, every day'), ('3', 'offices in Texas, Colorado and California')],
        res_k='Verdicts & settlements', res_h=('Results that hold', 'wrongdoers accountable.'), res_all='See all results',
        intro_h=('Houston personal injury', 'trial lawyers'),
        partners_h=('Our founding', 'partners'), team_h=('Meet the', 'trial team'),
        team_p='Former judges, a former prosecutor and trial lawyers with more than 125 years of combined experience.',
        team_b='Meet the team', stories_h=('Our clients,', 'in their own words'), stories_b='More client stories',
        rec_h=('Recognized', 'and trusted'), rec_p='Our cases and our community work have been covered by Houston’s leading news outlets.', rec_b='News & media',
        pa_h=('Areas of', 'practice'), pa_p='We represent people who have been seriously injured, and the families of those who have been lost.', pa_b='All practice areas',
        q_h=('Common', 'questions'), q_b='All articles',
        brand='Let us fight for you.', brand_p='Free consultation, answered 24/7.',
        meet='Meet', founding='Founding Partner',
        tdisc='Client testimonials do not constitute a guarantee, warranty, or prediction regarding the outcome of your legal matter.'),
    'es': dict(
        kicker='Houston · Denver · Los Ángeles', sl=('Permítanos', 'hablar', 'luchar', 'por usted.'),
        b1='Programe una consulta gratis', b2='Vea nuestra historia',
        facts=[('$81M', 'veredicto por muerte por negligencia'), ('125+', 'años de experiencia combinada'), ('24/7', 'atención telefónica todos los días'), ('3', 'oficinas en Texas, Colorado y California')],
        res_k='Veredictos y acuerdos', res_h=('Resultados que hacen', 'responsables a los culpables.'), res_all='Ver todos los resultados',
        intro_h=('Abogados litigantes de', 'lesiones personales'),
        partners_h=('Nuestros socios', 'fundadores'), team_h=('Conozca al', 'equipo'),
        team_p='Exjueces, un exfiscal y abogados litigantes con más de 125 años de experiencia combinada.',
        team_b='Conozca al equipo', stories_h=('Nuestros clientes,', 'en sus palabras'), stories_b='Más testimonios',
        rec_h=('Reconocidos', 'y confiables'), rec_p='Nuestros casos y nuestro trabajo comunitario han sido cubiertos por los principales medios de Houston.', rec_b='Noticias',
        pa_h=('Áreas de', 'práctica'), pa_p='Representamos a personas gravemente lesionadas y a las familias de quienes han perdido a un ser querido.', pa_b='Todas las áreas',
        q_h=('Preguntas', 'frecuentes'), q_b='Todos los artículos',
        brand='Permítanos luchar por usted.', brand_p='Consulta gratuita, atención 24/7.',
        meet='Conozca a', founding='Socio fundador',
        tdisc='Los testimonios de clientes no constituyen una garantía ni una predicción sobre el resultado de su asunto legal.'),
}
QUOTES = {
    'Clive': '“When something catastrophic occurs, we have the opportunity to stand up for those people. <strong>We look forward to balancing out justice.</strong>”',
    'Sean': '“What is fulfilling about our work is every single day, <strong>we get to make right something that was once very wrong.</strong>”',
}
PORTRAIT = {'Clive': 'media/clive-headshot-scaled.jpg.webp', 'Sean': 'media/sectionImg4.png.webp'}

def two(h):
    return f'<span>{h[0]}</span> <strong>{h[1]}</strong>'

def home(s, P, lang):
    x = HOME_TXT[lang]
    m = s.find('main')
    secs = {sec.get('aria-labelledby'): sec for sec in m.find_all('section', recursive=False)}
    hero = m.select_one('section.hero')
    h1 = hero.select_one('h1').get_text(strip=True)
    lede = hero.select_one('.lede').get_text(strip=True)
    sl = hero.select_one('.slogan')
    slogan_label = sl['aria-label'] if sl else x['brand']
    diff = secs.get('diff-h')
    diff_copy = [p.get_text(' ', strip=True) for p in diff.select('.split > div')[0].find_all('p')]
    diff_q = diff.select_one('h2').get_text(' ', strip=True)
    vbtn = diff.select_one('[data-video]')
    video = vbtn['data-video'] if vbtn else ''
    vlabel = vbtn.get('aria-label', '') if vbtn else ''
    reel = m.select_one('section.reel')
    cards = []
    for c in reel.select('article.reel-card'):
        p = c.find('p')
        cards.append((c.select_one('.amt').get_text(strip=True), c.select_one('.kind').get_text(strip=True), p.decode_contents() if p else ''))
    note = reel.select_one('.reel-note')
    cards.sort(key=lambda c: 0 if '81' in c[0] else 1)
    cards = cards[:8]
    res_list = ''.join(f'<li><button type="button" data-res="{i}" aria-pressed="{"true" if i == 0 else "false"}"><span class="rs-a">{a}</span><span class="rs-k">{k}</span></button></li>' for i, (a, k, d) in enumerate(cards))
    res_data = json.dumps([{'a': a, 'k': k, 'd': d} for a, k, d in cards], ensure_ascii=False)
    first = cards[0]
    team = secs.get('team-h')
    A = []
    for a in team.select('a.attorney'):
        img = a.select_one('img')
        A.append(dict(href=a['href'], name=a.find('h3').get_text(strip=True), role=a.find('span').get_text(strip=True),
                      img=img.get('src') if img else '', alt=img.get('alt', '') if img else ''))
    sean = next(a for a in A if 'Sean' in a['name'])
    clive = next(a for a in A if 'Clive' in a['name'])
    def partner(a, key):
        return f'''<article class="pt">
  <figure class="pt-ph"><img src="{P}{PORTRAIT[key]}" alt="Portrait of {a['name']}" loading="lazy"/></figure>
  <div class="pt-c">
    <p class="lbl">{x["founding"]}</p>
    <h3>{a['name']}</h3>
    <blockquote>{QUOTES[key]}</blockquote>
    <a class="ln" href="{a['href']}">{x["meet"]} {a['name'].split()[0]} {ic("arrow", 16)}</a>
  </div>
</article>'''
    others = ''.join(f'''<a class="tm" href="{a['href']}"><span class="tm-ph"><img src="{a['img']}" alt="{a['alt']}" loading="lazy"/></span><span class="tm-n">{a['name']}</span><span class="tm-r">{a['role'].split('·')[-1].strip()}</span></a>''' for a in A if a not in (sean, clive))
    tst = secs.get('t-h')
    stories = ''
    for fig in tst.select('.t-slide')[:3]:
        q = fig.find('blockquote').get_text(' ', strip=True)
        cite = fig.find('cite').get_text(strip=True) if fig.find('cite') else ''
        stories += f'<figure class="st"><span class="st-stars" aria-label="5 out of 5 stars">★★★★★</span><blockquote>{q}</blockquote><figcaption>{cite}</figcaption></figure>'
    press = m.select_one('section.press')
    logos, seen = '', set()
    for img in press.select('img'):
        alt = img.get('alt', '')
        if alt and alt not in seen:
            seen.add(alt)
            tone = LOGO_TONE.get(img['src'].split('/')[-1], 'dk')
            logos += f'<li><img class="lg-{tone}" src="{img["src"]}" alt="{alt}" loading="lazy"/></li>'
    pa = secs.get('pa-h')
    pas = ''
    for i, li in enumerate(pa.select('ul.pa-list > li')):
        a = li.find('a')
        pas += (f'<a class="pa" href="{a["href"]}"><span class="pa-n">{i+1:02d}</span><span class="pa-t">{a.select_one(".name").get_text(strip=True)}</span>'
                f'<span class="pa-d">{a.select_one(".desc").get_text(strip=True)}</span><span class="pa-go">{ic("arrow", 16)}</span></a>')
    blog_rel = '/es/blog/index.html' if lang == 'es' and (SRC / 'es/blog/index.html').exists() else '/blog/index.html'
    home_rel = '/es/index.html' if lang == 'es' else '/index.html'
    qs = ''
    for title, root in QUESTIONS[lang][:8]:
        href = posixpath.relpath(root, posixpath.dirname(home_rel.lstrip('/')) or '.')
        qs += f'<li><a href="{href}"><span>{title}</span>{ic("arrow", 16)}</a></li>'
    facts = ''.join(f'<div><strong>{a}</strong><span>{b}</span></div>' for a, b in x['facts'])
    lp = 'es/' if lang == 'es' else ''
    return f'''<main id="main" class="home">
<section class="hx">
  <div class="w hx-in">
    <div class="hx-c">
      <p class="lbl">{x["kicker"]}</p>
      <p class="hx-slogan" role="img" aria-label="{slogan_label}"><span>{x["sl"][0]}</span> <s>{x["sl"][1]}</s> <em>{x["sl"][2]}</em> <span>{x["sl"][3]}</span></p>
      <h1>{h1}</h1>
      <p class="hx-lede">{lede}</p>
      <div class="hx-b">
        <button class="b b-dark" type="button" data-review>{x["b1"]}</button>
        <button class="b b-line" type="button" data-video="{video}" aria-label="{vlabel}">{ic("play", 13)}<span>{x["b2"]}</span></button>
      </div>
    </div>
    <figure class="hx-ph"><img src="{P}media/dsc1610.webp" alt="Founding partners Sean Roberts and Clive Markland in the firm’s Houston office" width="1600" height="2000" fetchpriority="high"/></figure>
  </div>
  <div class="w hx-facts">{facts}</div>
</section>

<section class="rs" aria-labelledby="rs-h">
  <div class="w">
    <div class="sh"><div><p class="lbl">{x["res_k"]}</p><h2 id="rs-h">{two(x["res_h"])}</h2></div><a class="ln" href="{P}{lp}results/index.html">{x["res_all"]} {ic("arrow", 16)}</a></div>
    <div class="rs-grid">
      <div class="rs-feat" aria-live="polite"><span class="rs-fk">{first[1]}</span><span class="rs-fa">{first[0]}</span><p class="rs-fd">{first[2]}</p></div>
      <ul class="rs-list">{res_list}</ul>
    </div>
    <p class="fine">{note.get_text(" ", strip=True) if note else ""}</p>
  </div>
  <script type="application/json" id="rs-data">{res_data}</script>
</section>

<section class="in" aria-labelledby="in-h2">
  <div class="w in-grid">
    <figure class="in-art"><img src="{P}media/img-0092.webp" alt="Painting of a Roberts Markland trial in the courtroom" loading="lazy" width="1600" height="1375"/></figure>
    <div class="in-c">
      <h2 id="in-h2">{two(x["intro_h"])}</h2>
      <p class="in-q">{diff_q}</p>
      {''.join(f'<p>{p}</p>' for p in diff_copy[:2])}
      <button class="ln" type="button" data-video="{video}" aria-label="{vlabel}">{ic("play", 13)} {x["b2"]}</button>
    </div>
  </div>
</section>

<section class="pts" aria-labelledby="pt-h">
  <div class="w">
    <h2 id="pt-h" class="c">{two(x["partners_h"])}</h2>
    <div class="pt-grid">{partner(clive, 'Clive')}{partner(sean, 'Sean')}</div>
  </div>
</section>

<section class="tms" aria-labelledby="tm-h">
  <div class="w">
    <div class="sh"><div><h2 id="tm-h">{two(x["team_h"])}</h2><p class="mut">{x["team_p"]}</p></div><a class="ln" href="{P}our-attorneys/index.html">{x["team_b"]} {ic("arrow", 16)}</a></div>
    <div class="tm-row">{others}</div>
  </div>
</section>

<section class="sts" aria-labelledby="st-h">
  <div class="w">
    <div class="sh"><h2 id="st-h">{two(x["stories_h"])}</h2><a class="ln" href="{P}testimonials/index.html">{x["stories_b"]} {ic("arrow", 16)}</a></div>
    <div class="st-grid">{stories}</div>
    <p class="fine">{x["tdisc"]}</p>
  </div>
</section>

<section class="rc" aria-labelledby="rc-h">
  <div class="w rc-in">
    <div><h2 id="rc-h">{two(x["rec_h"])}</h2><p class="mut">{x["rec_p"]}</p><a class="ln" href="{P}newsroom/index.html">{x["rec_b"]} {ic("arrow", 16)}</a></div>
    <ul class="rc-logos">{logos}</ul>
  </div>
</section>

<section class="pas" aria-labelledby="pa-h2">
  <div class="w">
    <div class="sh"><div><h2 id="pa-h2">{two(x["pa_h"])}</h2><p class="mut">{x["pa_p"]}</p></div><a class="ln" href="{P}practice-areas/index.html">{x["pa_b"]} {ic("arrow", 16)}</a></div>
    <div class="pa-grid">{pas}</div>
  </div>
</section>

<section class="qs" aria-labelledby="q-h">
  <div class="w qs-in">
    <div><h2 id="q-h">{two(x["q_h"])}</h2><a class="ln" href="{P}blog/index.html">{x["q_b"]} {ic("arrow", 16)}</a></div>
    <ul class="q-list">{qs}</ul>
  </div>
</section>

<section class="bd" aria-label="{x["brand"]}">
  <img src="{P}media/roberts-markland-houston-office.webp" alt="" loading="lazy" width="1600" height="900"/>
  <div class="w bd-in"><p class="bd-t">{x["brand"]}</p><p>{x["brand_p"]}</p></div>
</section>
</main>'''

# questions people ask, taken from article titles
QUESTIONS = {'en': [], 'es': []}
PREFER = ['average-car-accident', 'how-much', 'statute', 'do-i-really-need', 'tax-free', 'how-long', 'what-is', 'bad-faith', 'oil-rig']
for f in sorted(SRC.rglob('*.html')):
    if 'pagefind' in f.parts or 'category' in f.parts:
        continue
    r = rel_of(f)
    sp = soup(f)
    mh = sp.find('main')
    h = mh.find('h1') if mh else None
    if h and h.get_text(strip=True).endswith('?') and sp.select_one('article.prose'):
        lg = 'es' if sp.html.get('lang', 'en').startswith('es') else 'en'
        QUESTIONS[lg].append((h.get_text(' ', strip=True), r.lstrip('/')))
for lg in QUESTIONS:
    QUESTIONS[lg].sort(key=lambda q: min([i for i, k in enumerate(PREFER) if k in q[1]] or [99]))

# press logo tone: light logos get a dark silhouette on the light background
from PIL import Image
LOGO_TONE = {}
for pth in (SRC / 'media' / 'press').glob('*'):
    try:
        im = Image.open(pth).convert('RGBA'); im.thumbnail((120, 120))
        px = [(r, g, b) for r, g, b, a in im.getdata() if a > 128]
        lum = sum(0.3 * r + 0.59 * g + 0.11 * b for r, g, b in px) / max(1, len(px))
        LOGO_TONE[pth.name] = 'lt' if lum > 170 else 'dk'
    except Exception:
        pass

search_idx = {'en': [], 'es': []}
count = 0
for f in sorted(SRC.rglob('*.html')):
    if 'pagefind' in f.parts:
        continue
    s = soup(f)
    if not s.find('main'):
        continue
    rel = rel_of(f)
    lang = 'es' if s.html.get('lang', 'en').startswith('es') else 'en'
    P = '../' * (rel.count('/') - 1)
    page_path = rel.replace('index.html', '')
    keep = []
    for tag in s.head.find_all(['title', 'meta', 'link', 'script']):
        if tag.name == 'meta' and (tag.get('charset') or tag.get('name') in ('viewport', 'theme-color')):
            continue
        if tag.name == 'link' and (not tag.get('rel') or tag['rel'][0] not in ('canonical', 'alternate')):
            continue
        if tag.name == 'script' and tag.get('type') != 'application/ld+json':
            continue
        keep.append(str(tag))
    title = s.title.get_text(strip=True) if s.title else ''
    desc = s.find('meta', attrs={'name': 'description'})
    h1 = s.find('main').find('h1')
    search_idx[lang].append({'t': (h1.get_text(' ', strip=True) if h1 else title), 'u': rel.lstrip('/').replace('index.html', ''),
                             'd': (desc['content'] if desc else '')[:160]})
    if rel in ('/index.html', '/es/index.html'):
        body, cls = home(s, P, lang), 'pg-home'
    else:
        body, cls = interior(s, P, lang), 'pg-int'
    out = OUT / rel.lstrip('/')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page('\n'.join(keep), body, P, lang, page_path, cls), encoding='utf-8')
    count += 1

for lang, items in search_idx.items():
    (OUT / 'assets' / f'search-{lang}.json').write_text(json.dumps(items, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('concept3 pages', count)
