"""Concept 3: same content as concept1, new client-first interface.
python3 build_concept3.py -> ./concept3 (GitHub Pages: /rmtest/concept3/)

Takes every page in concept1, swaps the header, menu, footer chrome and mobile bar
for the concept3 interface, rebuilds the English home page layout, and layers
css/c3.css + js/c3.js on top of the shared content styles.
"""
import re, shutil
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).parent
SRC, OUT = ROOT / 'concept1', ROOT / 'concept3'
ASSETS = ROOT / 'src' / 'concept3'
if OUT.exists():
    shutil.rmtree(OUT)
shutil.copytree(SRC, OUT)
shutil.copy2(ASSETS / 'c3.css', OUT / 'css' / 'c3.css')
shutil.copy2(ASSETS / 'c3.js', OUT / 'js' / 'c3.js')

INK = '#14181d'
logo = (SRC / 'img-logo.svg').read_text().replace('#fff', INK)
(OUT / 'img-logo-dark.svg').write_text(logo)
slogan = (SRC / 'img-slogan.svg').read_text().replace('#ffffff', INK)
(OUT / 'img-slogan-dark.svg').write_text(slogan)

def ic(path, w=24):
    return (f'<svg aria-hidden="true" viewBox="0 0 24 24" width="{w}" height="{w}" fill="none" stroke="currentColor" '
            f'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{path}</svg>')

ICONS = {
    'car': '<path d="M3 16v-3l2-5h14l2 5v3"/><path d="M3 16h18v2H3z"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/><path d="M6 11h12"/>',
    'work': '<path d="M4 15a8 8 0 0 1 16 0"/><path d="M2 15h20v2H2z"/><path d="M10 7V4h4v3"/>',
    'heart': '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    'stairs': '<path d="M3 20h5v-4h4v-4h4V8h5"/><path d="M3 20h18"/>',
    'anchor': '<circle cx="12" cy="5" r="2"/><path d="M12 7v13"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 11h8"/>',
    'box': '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
    'shield': '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    'chat': '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/>',
    'phone': '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'text': '<path d="M4 5h16v11H8l-4 4z"/>',
    'doc': '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'close': '<path d="M6 6l12 12M18 6L6 18"/>',
}

PICKER = [
    ('car', 'Car, truck or motorcycle crash', 'houston-car-accident-lawyer/index.html'),
    ('work', 'Hurt at work, a plant or a rig', 'houston-workplace-injuries-lawyer/index.html'),
    ('heart', 'I lost a loved one', 'houston-wrongful-death-lawyer/index.html'),
    ('stairs', 'Injured on someone’s property', 'houston-premises-liability-lawyer/index.html'),
    ('anchor', 'Hurt offshore or at sea', 'houston-maritime-accident-lawyer/index.html'),
    ('box', 'A product or drug harmed me', 'houston-defective-products-lawyer/index.html'),
    ('shield', 'Insurance denied my claim', 'houston-insurance-claim-lawyer/index.html'),
    ('chat', 'Something else happened', '#review'),
]
REVIEW_KINDS = ['Vehicle crash', 'Work injury', 'Wrongful death', 'Property injury', 'Offshore or maritime',
                'Product or drug', 'Insurance denial', 'Something else']


def frag(soup, html):
    return BeautifulSoup(html, 'html.parser')


def header_html(P, lang_link, is_es):
    t = (lambda en, es: es if is_es else en)
    quick = [
        (t('Practice areas', 'Áreas de práctica'), 'practice-areas/index.html'),
        (t('Attorneys', 'Abogados'), 'our-attorneys/index.html'),
        (t('Results', 'Resultados'), 'results/index.html'),
        (t('Client stories', 'Testimonios'), 'testimonials/index.html'),
    ]
    if is_es:
        quick = [(a, 'es/' + h if (OUT / 'es' / h).exists() else h) for a, h in quick]
    ql = ''.join(f'<a href="{P}{h}">{a}</a>' for a, h in quick)
    return f'''
<header class="site-header c3-head">
  <div class="c3-head-in">
    <a class="brand" href="{P}{'es/' if is_es else ''}index.html"><img alt="Roberts Markland LLP, Trial Lawyers" height="27" src="{P}img-logo-dark.svg" width="256"/></a>
    <nav aria-label="{t('Quick links', 'Enlaces')}" class="c3-quick">{ql}</nav>
    <button class="c3-search search-btn" type="button" aria-label="{t('Search the site', 'Buscar en el sitio')}">{ic(ICONS['search'], 18)}<span>{t('Search', 'Buscar')}</span><kbd>⌘K</kbd></button>
    <div class="c3-head-right">
      {lang_link}
      <a class="c3-phone" href="tel:+17136300900"><small>{t('Answered 24/7', 'Atención 24/7')}</small>713-630-0900</a>
      <button class="btn btn-primary c3-review-btn" data-review type="button">{t('Free consultation', 'Consulta gratis')}</button>
      <div class="header-cta"><button aria-controls="nav" aria-expanded="false" class="menu-btn c3-menu" type="button">{ic(ICONS['menu'], 22)}<span>{t('Menu', 'Menú')}</span></button></div>
    </div>
  </div>
</header>'''


def dock_html(is_es):
    t = (lambda en, es: es if is_es else en)
    return f'''
<nav class="c3-dock" aria-label="{t('Quick actions', 'Acciones')}">
  <a href="tel:+17136300900">{ic(ICONS['phone'], 22)}<span>{t('Call', 'Llamar')}</span></a>
  <a href="sms:+17138437021">{ic(ICONS['text'], 22)}<span>{t('Text', 'Texto')}</span></a>
  <button type="button" class="search-btn">{ic(ICONS['search'], 22)}<span>{t('Search', 'Buscar')}</span></button>
  <button type="button" data-dock-menu>{ic(ICONS['menu'], 22)}<span>{t('Menu', 'Menú')}</span></button>
  <button type="button" class="c3-dock-cta" data-review>{ic(ICONS['doc'], 22)}<span>{t('Contact', 'Contacto')}</span></button>
</nav>'''


def review_html(page_path, is_es):
    t = (lambda en, es: es if is_es else en)
    chips = ''.join(f'<label class="c3-chip"><input type="radio" name="case_type" value="{k}"/><span>{k}</span></label>' for k in REVIEW_KINDS)
    return f'''
<div class="c3-review" id="review" role="dialog" aria-modal="true" aria-labelledby="rv-h" hidden>
  <div class="c3-review-panel">
    <button type="button" class="c3-review-close" aria-label="{t('Close', 'Cerrar')}">{ic(ICONS['close'], 22)}</button>
    <p class="c3-kicker">{t('Free, confidential consultation', 'Consulta gratuita y confidencial')}</p>
    <h2 id="rv-h">{t('Tell us what happened.', 'Cuéntenos qué pasó.')}</h2>
    <p class="c3-muted">{t('A member of our team reviews every request. Prefer to talk? Call 713-630-0900, answered 24/7.', 'Un miembro de nuestro equipo revisa cada solicitud. ¿Prefiere hablar? Llame al 713-630-0900, las 24 horas.')}</p>
    <form action="/api/contact" class="form c3-form" data-contact method="post" novalidate>
      <input name="page" type="hidden" value="{page_path}"/>
      <div aria-hidden="true" class="hp"><label for="rv-web">Leave this empty</label><input autocomplete="off" id="rv-web" name="website" tabindex="-1"/></div>
      <fieldset class="c3-chips"><legend>{t('What happened?', '¿Qué pasó?')}</legend>{chips}</fieldset>
      <div><label for="rv-name">{t('Full name', 'Nombre completo')}</label><input autocomplete="name" id="rv-name" name="name" required/></div>
      <div class="row">
        <div><label for="rv-phone">{t('Phone', 'Teléfono')}</label><input autocomplete="tel" id="rv-phone" name="phone" type="tel"/></div>
        <div><label for="rv-email">Email</label><input autocomplete="email" id="rv-email" name="email" type="email"/></div>
      </div>
      <div><label for="rv-msg">{t('A few words about your situation', 'Unas palabras sobre su situación')}</label><textarea id="rv-msg" name="message" rows="3"></textarea></div>
      <label class="check"><input name="sms_consent" type="checkbox" value="yes"/> <span>{t('I agree to receive text messages about my inquiry. Message and data rates may apply. Reply STOP to opt out. Not required.', 'Acepto recibir mensajes de texto sobre mi consulta. Pueden aplicar tarifas. Responda STOP para cancelar. No es obligatorio.')}</span></label>
      <button class="btn btn-primary" type="submit">{t('Send message', 'Enviar mensaje')}</button>
      <p aria-live="polite" class="form-status" role="status"></p>
      <p class="c3-fine">{t("Submitting this form does not create an attorney-client relationship. Please don't send confidential information until you have spoken with one of our attorneys.", 'Enviar este formulario no crea una relación abogado-cliente. No envíe información confidencial hasta hablar con uno de nuestros abogados.')}</p>
    </form>
  </div>
</div>'''


def home_main(s, P):
    """Rebuild the English home page layout from its own content."""
    m = s.find('main')
    hero = m.select_one('section.hero')
    pic = hero.select_one('.hero-photo img')
    secs = m.find_all('section', recursive=False)
    press = m.select_one('section.press')
    diff = next(x for x in secs if x.get('aria-labelledby') == 'diff-h')
    reel = m.select_one('section.reel')
    pa = next(x for x in secs if x.get('aria-labelledby') == 'pa-h')
    team = next(x for x in secs if x.get('aria-labelledby') == 'team-h')
    tst = next(x for x in secs if x.get('aria-labelledby') == 't-h')
    ins = next(x for x in secs if x.get('aria-labelledby') == 'in-h')
    ret = next(x for x in secs if x.get('aria-labelledby') == 'ret-h')

    cards = [c for c in reel.select('article.reel-card')]
    note = reel.select_one('.reel-note')
    res = ''
    for c in cards[:8]:
        amt = c.select_one('.amt').get_text(strip=True)
        kind = c.select_one('.kind').get_text(strip=True)
        p = c.find('p')
        res += f'<article class="c3-result"><span class="c3-amt">{amt}</span><span class="c3-kind">{kind}</span><p>{p.decode_contents() if p else ""}</p></article>'

    picker = ''.join(
        f'<li><a href="{(P + h) if not h.startswith("#") else h}"{" data-review" if h == "#review" else ""}>'
        f'<span class="c3-pk-n">{i+1:02d}</span><span class="c3-pk-t">{label}</span><span class="c3-pk-go">{ic(ICONS["arrow"], 18)}</span></a></li>'
        for i, (k, label, h) in enumerate(PICKER))

    # attorneys grid
    att = ''
    for a in team.select('a.attorney'):
        a['class'] = ['c3-att'] + (['lead'] if 'lead' in a.get('class', []) else [])
        a.attrs.pop('draggable', None)
        att += str(a)

    # practice areas: reuse list items as cards
    pa_items = pa.select('ul.pa-list > li')
    pa_html = ''.join(str(li) for li in pa_items)

    # testimonials block
    tq = tst.select_one('.t-stage')
    tdots = tst.select_one('.t-dots')

    # difference copy and video
    diff_copy = diff.select_one('.split > div')
    diff_media = diff.select('.split > div')[1]

    posts = ins.select_one('.grid')
    form_col = ret.select('.split > div')[1]
    ret_copy = ret.select('.split > div')[0]

    h1 = hero.select_one('h1').get_text(strip=True)
    lede = hero.select_one('.lede').get_text(strip=True)

    return f'''<main id="main" class="c3-home">
<section class="c3-hero" aria-labelledby="hero-h">
  <div class="c3-hero-card">
    <div class="c3-hero-copy">
      <div class="slogan" role="img" aria-label="Let us fight for you. (The word speak is crossed out and replaced with fight.)">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 606 191"><use class="sl-w" href="{P}img-slogan-dark.svg#sl-white"></use><use class="sl-s" href="{P}img-slogan-dark.svg#sl-scribble"></use><g class="sl-fight"><use class="sl-f" href="{P}img-slogan-dark.svg#sl-fight"></use></g></svg>
      </div>
      <h1 id="hero-h">{h1}</h1>
      <p class="c3-lede">{lede}</p>
      <div class="c3-hero-actions">
        <button class="btn btn-primary" data-review type="button">Schedule a free consultation</button>
        <a class="c3-call" href="tel:+17136300900">{ic(ICONS['phone'], 20)}<span><small>Call or text, 24/7</small>713-630-0900</span></a>
      </div>
      <ul class="c3-proof">
        <li><strong>$81M</strong><span>wrongful death verdict</span></li>
        <li><strong>125+ yrs</strong><span>combined trial experience</span></li>
        <li><strong>3 offices</strong><span>Houston, Denver, Los Angeles</span></li>
      </ul>
    </div>
    <figure class="c3-hero-photo">
      <img alt="{pic.get('alt')}" src="{P}media/DSC1589Crop-scaled-1.webp" srcset="{P}media/DSC1589Crop-800.webp 800w, {P}media/DSC1589Crop-scaled-1.webp 1600w" sizes="(max-width:900px) 100vw, 60vw" width="1600" height="1112" fetchpriority="high" decoding="async"/>
      <figcaption>Clive Markland and Sean Roberts, founding partners</figcaption>
    </figure>
  </div>
</section>

<section class="c3-picker" aria-labelledby="pk-h">
  <div class="c3-wrap">
    <div class="c3-pk-head"><p class="c3-kicker">Where to begin</p><h2 id="pk-h">Tell us <em>what happened.</em></h2><p>Choose the closest match and we’ll show you how we handle cases like yours.</p></div>
    <ul class="c3-pk-list">{picker}</ul>
  </div>
</section>

{str(press)}

<section class="c3-results" aria-labelledby="res-h">
  <div class="c3-wrap">
    <div class="c3-sec-head">
      <div><p class="c3-kicker">Verdicts &amp; settlements</p><h2 id="res-h">Results that hold wrongdoers <em>accountable.</em></h2></div>
      <a class="c3-link" href="{P}results/index.html">See all results {ic(ICONS['arrow'], 18)}</a>
    </div>
    <div class="c3-res-grid">{res}</div>
    <p class="c3-fine">{note.get_text(" ", strip=True) if note else "Prior results do not guarantee a similar outcome."}</p>
  </div>
</section>

<section class="c3-steps" aria-labelledby="st-h">
  <div class="c3-wrap">
    <div class="c3-sec-head"><div><p class="c3-kicker">How it works</p><h2 id="st-h">One team, from the first call <em>to the last.</em></h2></div></div>
    <ol class="c3-step-list">
      <li><span class="c3-num">01</span><h3>We listen first.</h3><p>Call, text or send a case review any time. We interview you carefully to understand what happened and what it means for your family. The consultation is free.</p></li>
      <li><span class="c3-num">02</span><h3>We build your case.</h3><p>We gather the evidence, deal with the insurance companies and keep you informed. You get secure online access to your case files and calls returned promptly.</p></li>
      <li><span class="c3-num">03</span><h3>We see it through.</h3><p>We never hand your case to another firm. We stay with you through settlement, or trial and collection if it comes to that. No attorney’s fee unless we recover for you.*</p></li>
    </ol>
  </div>
</section>

<section class="c3-pa" aria-labelledby="pa-h">
  <div class="c3-wrap">
    <div class="c3-sec-head">
      <div><p class="c3-kicker">Practice areas</p><h2 id="pa-h">Serious injuries deserve serious trial lawyers.</h2></div>
      <a class="c3-link" href="{P}practice-areas/index.html">All practice areas {ic(ICONS['arrow'], 18)}</a>
    </div>
    <ul class="pa-list c3-pa-list">{pa_html}</ul>
  </div>
</section>

<section class="c3-team" aria-labelledby="team-h">
  <div class="c3-wrap">
    <div class="c3-sec-head">
      <div><p class="c3-kicker">Our attorneys</p><h2 id="team-h">Former judges. A former prosecutor. Trial lawyers.</h2></div>
      <a class="c3-link" href="{P}our-attorneys/index.html">Meet the team {ic(ICONS['arrow'], 18)}</a>
    </div>
    <div class="c3-att-grid">{att}</div>
  </div>
</section>

<section class="c3-stories" aria-labelledby="t-h">
  <div class="c3-wrap c3-stories-in">
    <div>
      <p class="c3-kicker">Client stories</p>
      <h2 id="t-h">In their own words.</h2>
      <p class="c3-muted">Clients tell us what matters most: calls returned, every step explained and a team that keeps its word.</p>
      <a class="c3-link" href="{P}testimonials/index.html">Read more client stories {ic(ICONS['arrow'], 18)}</a>
    </div>
    <div class="c3-quote">
      <span aria-hidden="true" class="quote-mark">“</span>
      {str(tq) if tq else ''}
      {str(tdots) if tdots else ''}
    </div>
  </div>
</section>

<section class="c3-diff" aria-labelledby="diff-h">
  <div class="c3-wrap c3-split">
    <div>{diff_copy.decode_contents()}</div>
    <div>{diff_media.decode_contents()}</div>
  </div>
</section>

<section class="c3-insights" aria-labelledby="in-h">
  <div class="c3-wrap">
    <div class="c3-sec-head">
      <div><p class="c3-kicker">Insights</p><h2 id="in-h">Answers before you need to ask.</h2></div>
      <a class="c3-link" href="{P}blog/index.html">All articles {ic(ICONS['arrow'], 18)}</a>
    </div>
    {str(posts)}
  </div>
</section>

<section class="c3-talk" aria-labelledby="talk-h">
  <div class="c3-wrap">
    <div class="c3-talk-head">
      <p class="c3-kicker">Free, confidential consultation</p>
      <h2 id="talk-h">Talk with a lawyer <em>today.</em></h2>
      <p class="c3-muted">Reach us whichever way is easiest. A member of our team answers every day, around the clock.</p>
    </div>
    <div class="c3-talk-grid">
      <a class="c3-talk-opt" href="tel:+17136300900"><span class="c3-talk-ic">{ic(ICONS['phone'], 22)}</span><span class="c3-talk-l">Call</span><span class="c3-talk-v">713-630-0900</span><span class="c3-talk-s">Answered 24/7</span></a>
      <a class="c3-talk-opt" href="sms:+17138437021"><span class="c3-talk-ic">{ic(ICONS['text'], 22)}</span><span class="c3-talk-l">Text</span><span class="c3-talk-v">713-843-7021</span><span class="c3-talk-s">Send a photo or a few lines</span></a>
      <button class="c3-talk-opt" type="button" data-review><span class="c3-talk-ic">{ic(ICONS['doc'], 22)}</span><span class="c3-talk-l">Write to us</span><span class="c3-talk-v">Send a message</span><span class="c3-talk-s">Takes about a minute</span></button>
    </div>
    <ul class="c3-offices">
      <li><strong>Houston</strong>2555 N MacGregor Way<a href="tel:+17136300900">713-630-0900</a></li>
      <li><strong>Denver</strong>44 Cook St, Suite 410<a href="tel:+13034224878">303-422-4878</a></li>
      <li><strong>Los Angeles</strong>2020 Lincoln Ave, Pasadena<a href="tel:+16265918911">626-591-8911</a></li>
    </ul>
    <p class="c3-fine">*No attorney’s fee unless there is a recovery. Clients may still be responsible for court costs and case expenses, as explained in the written fee agreement.</p>
  </div>
</section>
</main>'''


count = 0
for f in sorted(OUT.rglob('*.html')):
    if 'pagefind' in f.parts:
        continue
    raw = f.read_text(encoding='utf-8')
    s = BeautifulSoup(raw, 'html.parser')
    css = s.find('link', href=re.compile(r'css/site\.css'))
    if not css or not s.body:
        continue
    P = css['href'].split('css/site.css')[0]
    rel = '/' + str(f.relative_to(OUT)).replace('\\', '/')
    is_es = rel.startswith('/es/') or s.html.get('lang') == 'es'
    page_path = rel.replace('index.html', '')

    css.insert_after(s.new_tag('link', rel='stylesheet', href=f'{P}css/c3.css'))
    for m in s.find_all('meta', attrs={'name': 'theme-color'}):
        m['content'] = '#f6f2ec'
    sj = s.find('script', src=re.compile(r'js/site\.js'))
    if sj:
        flag = s.new_tag('script'); flag.string = 'window.RM_PREVIEW=true'
        sj.insert_before(flag)
        c3 = s.new_tag('script', src=f'{P}js/c3.js'); c3['defer'] = ''
        sj.insert_after(c3)
    s.body['class'] = (s.body.get('class') or []) + ['c3']

    top = s.select_one('div.topbar')
    lang = top.select_one('a.lang') if top else None
    lang_html = ''
    if lang:
        lang['class'] = ['lang', 'c3-lang']
        lang_html = str(lang)
    old_head = s.select_one('header.site-header')
    nav = old_head.select_one('#nav') if old_head else None
    new_head = frag(s, header_html(P, lang_html, is_es))
    if nav:
        nav['class'] = ['nav', 'c3-drawer']
        # drawer footer with phones
        extra = frag(s, f'''<div class="c3-drawer-foot"><a href="tel:+17136300900"><small>Houston</small>713-630-0900</a><a href="tel:+13034224878"><small>Denver</small>303-422-4878</a><a href="tel:+16265918911"><small>Los Angeles</small>626-591-8911</a></div>''')
        nav.append(extra)
        new_head.append(nav)
    if top:
        top.decompose()
    if old_head:
        old_head.replace_with(new_head)

    mc = s.select_one('div.mobile-call')
    if mc:
        mc.replace_with(frag(s, dock_html(is_es)))
    foot = s.select_one('footer.site-footer')
    if foot:
        foot.insert_after(frag(s, review_html(page_path, is_es)))

    # interior page heroes become light
    for ph in s.select('section.page-hero'):
        ph['class'] = [c for c in ph.get('class', []) if c != 'on-dark'] + ['c3-page-hero']
        for el in ph.select('[style*="color"]'):
            el['style'] = re.sub(r'(^|;)\s*color:[^;]+', r'\1', el['style']).strip(';')

    if rel == '/index.html':
        s.find('main').replace_with(frag(s, home_main(s, P)))
        for l in s.find_all('link', rel='preload', attrs={'as': 'image'}):
            l.decompose()

    f.write_text(str(s), encoding='utf-8')
    count += 1

print('concept3 pages', count)
