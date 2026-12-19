"""Concept 3, "Make it right." A fresh design concept for Roberts Markland.
python3 build_concept3.py -> ./concept3   (GitHub Pages: /rmtest/concept3/)

Pages: home, contact, Clive Markland, Sean Roberts.
Design, templates, styles and script live in this file and src/concept3/. Bio text, results
and testimonials are the firm's own words, read from the existing site content.
"""
import html, json, re, shutil
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).parent
SRC, OUT, A = ROOT / 'concept1', ROOT / 'concept3', ROOT / 'src' / 'concept3'
if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
shutil.copytree(A / 'img', OUT / 'img')
shutil.copytree(A / 'fonts', OUT / 'fonts')
shutil.copy2(A / 'site.css', OUT / 'site.css')
shutil.copy2(A / 'site.js', OUT / 'site.js')
(OUT / 'logo.svg').write_text((SRC / 'img-logo.svg').read_text().replace('#fff', '#0f1012'))
(OUT / 'logo-light.svg').write_text((SRC / 'img-logo-stacked.svg').read_text())
shutil.copy2(SRC / 'favicon.svg', OUT / 'favicon.svg')
(OUT / '.nojekyll').write_text('')

def soup(p):
    return BeautifulSoup(Path(p).read_text(encoding='utf-8'), 'html.parser')

I = {
    'phone': '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    'text': '<path d="M4 5h16v11H8l-4 4z"/>',
    'mail': '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'menu': '<path d="M4 8h16M4 16h16"/>',
    'close': '<path d="M6 6l12 12M18 6L6 18"/>',
    'back': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'pin': '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    'check': '<path d="M5 12l5 5 9-10"/>',
}
def ic(n, w=20, sw=1.7):
    return f'<svg aria-hidden="true" viewBox="0 0 24 24" width="{w}" height="{w}" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{I[n]}</svg>'

PHONE, PHONE_T = '713-630-0900', '+17136300900'
TEXT, TEXT_T = '713-843-7021', '+17138437021'
OFFICES = [('Houston', '2555 N MacGregor Way', 'Houston, TX 77004', '713-630-0900', '+17136300900', 'Principal office'),
           ('Denver', '44 Cook St, Suite 410', 'Denver, CO 80206', '303-422-4878', '+13034224878', ''),
           ('Los Angeles', '2020 Lincoln Ave', 'Pasadena, CA 91103', '626-591-8911', '+16265918911', '')]
CASES = [('vehicle', 'Car, truck or motorcycle crash', 'Collisions with negligent drivers, trucking companies and rideshare.'),
         ('work', 'Hurt at work, a plant or offshore', 'Industrial accidents, refinery and rig explosions, Jones Act claims.'),
         ('death', 'I lost someone', 'Wrongful death claims for families after a preventable loss.'),
         ('property', 'Injured on someone’s property', 'Unsafe premises, falls and inadequate security.'),
         ('product', 'A product or drug harmed me', 'Defective products, airbags, tires and medical devices.'),
         ('medical', 'Medical negligence', 'Harm caused by careless medical care.'),
         ('insurance', 'My insurer denied or delayed', 'Bad faith claim handling, lowball offers and stalling.'),
         ('other', 'Something else happened', 'Tell us in your own words. We will listen.')]

legal = soup(SRC / 'index.html').select_one('footer .legal')
for b in legal.select('.bar'):
    b.decompose()
LEGAL = legal.decode_contents()

def head(P, title, desc, page_cls):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>{title}</title>
<meta name="description" content="{html.escape(desc)}"/>
<meta name="robots" content="noindex,nofollow"/>
<meta name="theme-color" content="#f6f5f2"/>
<link rel="icon" href="{P}favicon.svg" type="image/svg+xml"/>
<link rel="preload" href="{P}fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin/>
<link rel="stylesheet" href="{P}site.css"/>
<script>document.documentElement.className='js';window.RM={{base:"{P}"}}</script>
<script src="{P}site.js" defer></script>
</head>
<body class="{page_cls}">
<a class="skip" href="#main">Skip to content</a>'''

def header(P, current=''):
    def nav(href, label, key):
        cur = ' aria-current="page"' if key == current else ''
        return f'<a href="{href}"{cur}>{label}</a>'
    links = ''.join([
        nav(f'{P}index.html#results', 'Results', 'results'),
        nav(f'{P}index.html#how', 'How we work', 'how'),
        nav(f'{P}clive-markland/index.html', 'Clive Markland', 'clive'),
        nav(f'{P}sean-roberts/index.html', 'Sean Roberts', 'sean'),
        nav(f'{P}contact/index.html', 'Contact', 'contact'),
    ])
    return f'''<header class="hd">
  <div class="hd-in">
    <a class="hd-logo" href="{P}index.html" aria-label="Roberts Markland LLP home"><img src="{P}logo.svg" alt="Roberts Markland LLP, Trial Lawyers" width="230" height="24"/></a>
    <nav class="hd-nav" aria-label="Main">{links}</nav>
    <a class="hd-tel" href="tel:{PHONE_T}"><span class="dot" aria-hidden="true"></span>{PHONE}</a>
    <a class="btn btn-ink hd-cta" href="{P}contact/index.html">Free consultation</a>
    <button class="hd-menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu">{ic("menu", 22)}</button>
  </div>
  <div class="menu" id="menu" hidden>
    <nav aria-label="Menu">{links}</nav>
    <a class="btn btn-ink" href="{P}contact/index.html">Free consultation</a>
    <a class="menu-tel" href="tel:{PHONE_T}">Call {PHONE}</a>
  </div>
</header>'''

def close_block(P, h='Make it right. <em>Start today.</em>'):
    offs = ''.join(f'<li><strong>{o[0]}</strong><span>{o[1]}, {o[2]}</span><a href="tel:{o[4]}">{o[3]}</a></li>' for o in OFFICES)
    return f'''<section class="close" aria-labelledby="close-h">
  <div class="wrap">
    <p class="kicker">Free, confidential consultation</p>
    <h2 id="close-h">{h}</h2>
    <p class="close-sub">Reach us whichever way feels easiest. A real person answers, day or night. No attorney’s fee unless we recover for you.*</p>
    <div class="ways">
      <a class="way" href="tel:{PHONE_T}"><span class="way-i">{ic("phone", 22)}</span><span class="way-l">Call</span><span class="way-v">{PHONE}</span><span class="way-s">Answered 24/7</span></a>
      <a class="way" href="sms:{TEXT_T}"><span class="way-i">{ic("text", 22)}</span><span class="way-l">Text</span><span class="way-v">{TEXT}</span><span class="way-s">Send a photo or a few words</span></a>
      <a class="way" href="{P}contact/index.html"><span class="way-i">{ic("mail", 22)}</span><span class="way-l">Message</span><span class="way-v">Tell us what happened</span><span class="way-s">About a minute, start to finish</span></a>
    </div>
    <ul class="offices">{offs}</ul>
    <p class="fine">*Clients may still be responsible for court costs and case expenses, as explained in the written fee agreement.</p>
  </div>
</section>'''

def footer(P):
    return f'''<footer class="ft">
  <div class="wrap">
    <div class="ft-top">
      <img src="{P}logo-light.svg" alt="Roberts Markland LLP, Trial Lawyers" width="190" height="57" loading="lazy"/>
      <p class="ft-line">Make it right.</p>
      <nav aria-label="Footer"><a href="{P}clive-markland/index.html">Clive Markland</a><a href="{P}sean-roberts/index.html">Sean Roberts</a><a href="{P}contact/index.html">Contact</a><a href="{P}../concept1/privacy-policy/index.html">Privacy</a><a href="{P}../concept1/disclaimer/index.html">Disclaimer</a></nav>
    </div>
    <div class="ft-legal">{LEGAL}</div>
    <p class="ft-c">© 2026 Roberts Markland LLP. Design concept preview.</p>
  </div>
</footer>
<div class="bar" aria-label="Quick contact">
  <span class="bar-l">Talk to a lawyer now</span>
  <a href="tel:{PHONE_T}">{ic("phone", 18)}<span>Call</span></a>
  <a href="sms:{TEXT_T}">{ic("text", 18)}<span>Text</span></a>
  <a class="bar-cta" href="{P}contact/index.html">{ic("mail", 18)}<span>Message</span></a>
</div>
</body>
</html>'''

# ---------------------------------------------------------------- content from the firm's site
res = soup(SRC / 'results/index.html')
RESULTS = []
for r in res.select('.result'):
    amt = r.select_one('.amt').get_text(strip=True)
    h3 = r.find('h3')
    p = r.find('p')
    RESULTS.append((amt, h3.get_text(strip=True) if h3 else '', p.get_text(' ', strip=True) if p else ''))
RES_NOTE = 'The Texas State Bar requires a disclaimer that these results are extraordinary. Prior results do not guarantee a similar outcome; every case is different and is evaluated on its own facts. Amounts shown are gross amounts before attorney’s fees and case expenses.'
tst = soup(SRC / 'testimonials/index.html')
QUOTES = []
for q in tst.select('.quote'):
    bq = q.find('blockquote')
    cap = q.find('figcaption')
    QUOTES.append((bq.get_text(' ', strip=True).strip('“”"'), cap.get_text(' ', strip=True) if cap else ''))

def bio(slug):
    s = soup(SRC / f'our-attorneys/{slug}/index.html')
    pr = s.select_one('article.prose')
    paras, sections, cur = [], [], None
    for el in pr.find_all(recursive=False):
        if el.name == 'p' and cur is None:
            paras.append(el.get_text(' ', strip=True).replace(' – ', ', ').replace(' — ', ', '))
        elif el.name == 'h2':
            cur = [el.get_text(strip=True), []]
            sections.append(cur)
        elif cur is not None and el.name in ('ul', 'ol'):
            cur[1] += [li.get_text(' ', strip=True) for li in el.find_all('li')]
        elif cur is not None and el.name == 'p':
            cur[1].append(el.get_text(' ', strip=True))
    quote = s.select_one('.profile-head .lede').get_text(strip=True).strip('“”')
    badges = [(i.get('alt'), i.get('src')) for i in s.select('.badges img')]
    return dict(paras=paras, sections=sections, quote=quote, badges=badges,
                title=s.title.get_text(strip=True), desc=s.find('meta', attrs={'name': 'description'})['content'])

# ---------------------------------------------------------------- home
def home():
    P = ''
    strikes = [('It was your fault.', 'Let the evidence decide.'),
               ('This is our final offer.', 'Talk to a trial lawyer first.'),
               ('Leave a message after the tone.', 'A real person answers, 24/7.'),
               ('Your case has been referred out.', 'Same lawyers, first call to final dollar.')]
    srows = ''.join(f'<li class="sk"><span class="sk-old"><span>{a}</span></span><span class="sk-new">{b}</span></li>' for a, b in strikes)
    feat = RESULTS[0]
    pick = [r for r in RESULTS[1:] if r[0] in ('$60 Million', '$20 Million', '$17 Million', '$6 Million', '$4 Million')]
    seen, rest = set(), []
    for r in pick:
        if r[0] in seen and r[0] != '$4 Million':
            continue
        seen.add(r[0]); rest.append(r)
    rest = rest[:5]
    def short(a):
        return a.replace(' Million', 'M')
    rcards = ''.join(f'<li><span class="r-a">{short(a)}</span><span class="r-t">{(t + ". ") if t else ""}{d}</span></li>' for a, t, d in rest)
    cases = ''.join(f'<a class="case" href="contact/index.html?type={k}"><span class="case-n">{i+1:02d}</span><span class="case-t">{t}</span><span class="case-d">{d}</span><span class="case-go">Start {ic("arrow", 16)}</span></a>' for i, (k, t, d) in enumerate(CASES))
    qs = ''.join(f'<figure class="q{" on" if i == 0 else ""}"><blockquote>{q}</blockquote><figcaption>{c}</figcaption></figure>' for i, (q, c) in enumerate(QUOTES[:2]))
    qdots = ''.join(f'<button type="button" aria-label="Show quote {i+1}"{" aria-current=\"true\"" if i == 0 else ""}></button>' for i in range(min(2, len(QUOTES))))
    return head(P, 'Roberts Markland LLP | Make it right. Houston personal injury trial lawyers',
                'Roberts Markland LLP: personal injury and wrongful death trial lawyers in Houston, Denver and Los Angeles. Free consultation, answered 24/7.', 'pg-home') + header(P) + f'''
<main id="main">
<section class="hero" aria-labelledby="hero-h">
  <h1 id="hero-h" class="hero-word"><span class="hw hw-1">Make it</span> <span class="hw hw-2">right<i>.</i></span></h1>
  <figure class="hero-img"><img src="img/founders-cut.webp" alt="Founding partners Clive Markland and Sean Roberts" width="1600" height="1127" fetchpriority="high"/><figcaption><span>Clive Markland</span><span>Sean Roberts</span></figcaption></figure>
  <div class="hero-copy">
    <p class="kicker">Personal injury trial lawyers</p>
    <p class="hero-sub">When someone else’s choices change your life, we hold them accountable. One team stays with you from the first call to the final dollar.</p>
    <div class="hero-b">
      <a class="btn btn-red" href="contact/index.html">Start your free consultation {ic("arrow", 18)}</a>
      <a class="btn btn-line" href="tel:{PHONE_T}">{ic("phone", 17)} {PHONE}</a>
    </div>
    <a class="hero-chip" href="#results"><strong>$81M</strong><span>wrongful death verdict,<br/>McCowan v. Former U.S. Marshal</span></a>
  </div>
</section>

<section class="story" aria-labelledby="story-h">
  <div class="wrap story-in">
    <div class="story-head">
      <p class="kicker">Before you sign anything</p>
      <h2 id="story-h">The insurance company already has a version of what happened.</h2>
      <p>Their job is to pay as little as possible. Ours is to tell your story accurately, with the full weight of a trial firm behind it.</p>
    </div>
    <ul class="sk-list">{srows}</ul>
  </div>
</section>

<section class="results" id="results" aria-labelledby="res-h">
  <div class="wrap">
    <div class="sec-head"><p class="kicker">Verdicts and settlements</p><h2 id="res-h">What making it right looks like.</h2></div>
    <div class="res-grid">
      <div class="res-feat">
        <span class="res-big" data-count="81">$81<small>M</small></span>
        <p class="res-t">{feat[1]}</p>
        <p class="res-d">{feat[2]}</p>
      </div>
      <ul class="res-list">{rcards}</ul>
    </div>
    <p class="fine">{RES_NOTE}</p>
  </div>
</section>

<section class="founders" aria-labelledby="f-h">
  <div class="wrap">
    <div class="sec-head"><p class="kicker">The founders</p><h2 id="f-h">Two trial lawyers. <em>Every case personal.</em></h2></div>
    <div class="f-grid">
      <a class="f" href="clive-markland/index.html">
        <span class="f-ph"><img src="img/clive-portrait.webp" alt="Clive Markland" loading="lazy" width="1000" height="1500"/></span>
        <span class="f-n">Clive Markland</span>
        <span class="f-q">“When something catastrophic occurs, we have the opportunity to stand up for those people.”</span>
        <span class="f-go">Read Clive’s story {ic("arrow", 16)}</span>
      </a>
      <a class="f" href="sean-roberts/index.html">
        <span class="f-ph"><img src="img/sean-portrait.webp" alt="Sean Roberts" loading="lazy" width="1000" height="1246"/></span>
        <span class="f-n">Sean Roberts</span>
        <span class="f-q">“Every single day, we get to make right something that was once very wrong.”</span>
        <span class="f-go">Read Sean’s story {ic("arrow", 16)}</span>
      </a>
    </div>
  </div>
</section>

<section class="how" id="how" aria-labelledby="how-h">
  <div class="wrap how-in">
    <figure class="how-img"><img src="img/founders-walk.webp" alt="Clive Markland and Sean Roberts in the Roberts Markland office" loading="lazy" width="1400" height="1750"/></figure>
    <div>
      <p class="kicker">How we work</p>
      <h2 id="how-h">Here’s what happens when you reach out.</h2>
      <ol class="steps">
        <li><span>01</span><div><h3>You talk to a person.</h3><p>Call, text or send a message, any hour. We listen carefully to understand what happened and what it means for your family. The consultation is free and confidential.</p></div></li>
        <li><span>02</span><div><h3>We build your case.</h3><p>We investigate, gather the evidence and deal with the insurance companies so you don’t have to. You get secure online access to your case file, and calls returned promptly.</p></div></li>
        <li><span>03</span><div><h3>We see it through.</h3><p>We never hand your case to another firm. The same lawyers stay with you through settlement, or trial and collection. No attorney’s fee unless we recover for you.*</p></div></li>
      </ol>
    </div>
  </div>
</section>

<section class="cases" aria-labelledby="c-h">
  <div class="wrap">
    <div class="sec-head"><p class="kicker">Where to begin</p><h2 id="c-h">Whatever happened, <em>start here.</em></h2></div>
    <div class="case-grid">{cases}</div>
  </div>
</section>

<section class="voice" aria-label="Client stories">
  <div class="wrap voice-in">
    <p class="kicker">In our clients’ words</p>
    <div class="q-stage">{qs}</div>
    <div class="q-dots">{qdots}</div>
    <p class="fine">Client testimonials do not constitute a guarantee, warranty, or prediction regarding the outcome of your legal matter.</p>
  </div>
</section>

<section class="press" aria-label="Media coverage">
  <div class="wrap press-in"><span>As covered by</span><ul><li>ABC13</li><li>KPRC 2</li><li>FOX 26 Houston</li><li>KSAT 12</li><li>Houston Public Media</li><li>Houston Business Journal</li><li>Defender Network</li></ul></div>
</section>

{close_block(P)}
</main>''' + footer(P)

# ---------------------------------------------------------------- contact
def contact():
    P = '../'
    chips = ''.join(f'<label class="opt"><input type="radio" name="case_type" value="{k}"/><span><strong>{t}</strong><small>{d}</small></span></label>' for k, t, d in CASES)
    whens = ''.join(f'<label class="opt opt-s"><input type="radio" name="when" value="{w}"/><span><strong>{w}</strong></span></label>' for w in ['In the last week', 'In the last month', 'In the last year', 'More than a year ago', 'I’m not sure'])
    offs = ''.join(f'<li><strong>{o[0]}</strong>{(" <em>" + o[5] + "</em>") if o[5] else ""}<span>{o[1]}<br/>{o[2]}</span><a href="tel:{o[4]}">{o[3]}</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query={html.escape("Roberts Markland LLP " + o[1] + " " + o[2])}" target="_blank" rel="noopener">Directions</a></li>' for o in OFFICES)
    return head(P, 'Free consultation | Roberts Markland LLP', 'Tell us what happened. Free, confidential consultation with a Roberts Markland trial lawyer. Call 713-630-0900, answered 24/7.', 'pg-contact') + header(P, 'contact') + f'''
<main id="main" class="ct">
  <div class="wrap ct-in">
    <section class="ct-main" aria-labelledby="ct-h">
      <p class="kicker">Free, confidential consultation</p>
      <h1 id="ct-h">Tell us what happened. <em>We’ll take it from here.</em></h1>
      <form class="flow" action="/api/contact" method="post" novalidate>
        <div class="flow-top"><button type="button" class="flow-back" hidden>{ic("back", 18)} Back</button><span class="flow-count">Step <b>1</b> of 4</span></div>
        <div class="flow-bar"><span></span></div>
        <fieldset class="step on" data-step="1">
          <legend>What happened?</legend>
          <div class="opts">{chips}</div>
        </fieldset>
        <fieldset class="step" data-step="2">
          <legend>When did it happen?</legend>
          <p class="step-help">Deadlines matter in injury cases. This helps us move quickly.</p>
          <div class="opts opts-s">{whens}</div>
        </fieldset>
        <fieldset class="step" data-step="3">
          <legend>In a few words, what should we know?</legend>
          <p class="step-help">Optional. Who was involved, the injuries, anything on your mind.</p>
          <textarea name="message" rows="5" aria-label="What should we know"></textarea>
          <button class="btn btn-ink step-next" type="button">Continue {ic("arrow", 18)}</button>
        </fieldset>
        <fieldset class="step" data-step="4">
          <legend>How can we reach you?</legend>
          <div class="fields">
            <label>Full name<input name="name" autocomplete="name" required/></label>
            <label>Phone<input name="phone" type="tel" autocomplete="tel" required/></label>
            <label>Email <small>optional</small><input name="email" type="email" autocomplete="email"/></label>
            <div class="pref"><span>Best way to reach you</span><label><input type="radio" name="pref" value="call" checked/> Call</label><label><input type="radio" name="pref" value="text"/> Text</label><label><input type="radio" name="pref" value="email"/> Email</label></div>
          </div>
          <label class="consent"><input type="checkbox" name="sms_consent" value="yes"/><span>I agree to receive text messages about my inquiry. Message and data rates may apply. Reply STOP to opt out. Not required.</span></label>
          <button class="btn btn-red" type="submit">Send to our team {ic("arrow", 18)}</button>
          <p class="fine">Submitting this form does not create an attorney-client relationship. Please don’t send confidential information until you have spoken with one of our attorneys.</p>
        </fieldset>
        <div class="step step-done" data-step="5" tabindex="-1">
          <span class="done-i">{ic("check", 30, 2)}</span>
          <h2>Thank you<span class="done-name"></span>.</h2>
          <p>A member of our team will reach out shortly. If it’s urgent, call <a href="tel:{PHONE_T}">{PHONE}</a>, any time.</p>
          <p class="fine">This is a design preview. Messages are not sent yet.</p>
        </div>
      </form>
    </section>
    <aside class="ct-side" aria-label="Talk now">
      <div class="now">
        <p class="kicker">Prefer to talk now?</p>
        <a class="now-big" href="tel:{PHONE_T}">{ic("phone", 22)}<span><small>Call, answered 24/7</small>{PHONE}</span></a>
        <a class="now-big" href="sms:{TEXT_T}">{ic("text", 22)}<span><small>Text us</small>{TEXT}</span></a>
      </div>
      <div class="next">
        <p class="kicker">What happens next</p>
        <ol><li>A real person reviews what you shared.</li><li>We call or text you, usually the same day.</li><li>If we can help, we explain your options in plain language. No cost, no obligation.</li></ol>
      </div>
      <ul class="ct-offices">{offs}</ul>
      <p class="fine">No attorney’s fee unless we recover for you. Clients may still be responsible for court costs and case expenses, as explained in the written fee agreement.</p>
    </aside>
  </div>
</main>''' + footer(P)

# ---------------------------------------------------------------- bios
def bio_page(slug, name, first, img_main, img_alt, other):
    P = '../'
    b = bio(slug)
    lead, rest = b['paras'][0], b['paras'][1:]
    secs = ''.join(f'<div class="cred"><h3>{h}</h3><ul>{"".join(f"<li>{html.escape(x)}</li>" for x in items)}</ul></div>' for h, items in b['sections'] if h.lower() != 'contact' and items)
    email = next((items[0] for h, items in b['sections'] if h.lower() == 'contact' and items), '')
    badges = ''.join(f'<li><img src="{src.replace("../../", "../../concept1/")}" alt="{html.escape(alt)}" loading="lazy"/></li>' for alt, src in b['badges'])
    o_slug, o_name, o_img = other
    return head(P, b['title'], b['desc'], 'pg-bio') + header(P, first.lower()) + f'''
<main id="main" class="bio">
  <section class="bio-hero" aria-labelledby="bio-h">
    <div class="wrap bio-hero-in">
      <div class="bio-id">
        <p class="kicker">Founding Partner, Roberts Markland LLP</p>
        <h1 id="bio-h">{name}</h1>
        <blockquote class="bio-q">“{b["quote"]}”</blockquote>
        <div class="hero-b">
          <a class="btn btn-red" href="../contact/index.html">Talk with {first}’s team {ic("arrow", 18)}</a>
          <a class="btn btn-line" href="tel:{PHONE_T}">{ic("phone", 17)} {PHONE}</a>
        </div>
      </div>
      <figure class="bio-ph"><img src="../img/{img_main}" alt="{img_alt}" width="1000" height="1300" fetchpriority="high"/></figure>
    </div>
  </section>
  <section class="bio-body">
    <div class="wrap bio-body-in">
      <div class="bio-text">
        <p class="bio-lead">{lead}</p>
        {"".join(f"<p>{p}</p>" for p in rest)}
        {f'<p class="bio-mail">Email <a href="mailto:{email}">{email}</a></p>' if email else ''}
      </div>
      <aside class="creds">{secs}</aside>
    </div>
  </section>
  {f'<section class="badges" aria-label="Recognition"><div class="wrap"><ul>{badges}</ul></div></section>' if badges else ''}
  <section class="other">
    <a class="wrap other-in" href="../{o_slug}/index.html">
      <span class="other-ph"><img src="../img/{o_img}" alt="" loading="lazy"/></span>
      <span><span class="kicker">The other founder</span><span class="other-n">{o_name} {ic("arrow", 26, 1.4)}</span></span>
    </a>
  </section>
  {close_block(P, f'Talk with {first}’s team. <em>Start today.</em>')}
</main>''' + footer(P)

pages = {
    'index.html': home(),
    'contact/index.html': contact(),
    'clive-markland/index.html': bio_page('clive-markland', 'Clive Markland', 'Clive', 'clive-standing.webp', 'Clive Markland', ('sean-roberts', 'Sean Roberts', 'sean-portrait.webp')),
    'sean-roberts/index.html': bio_page('sean-roberts', 'Sean Roberts', 'Sean', 'sean-seated.webp', 'Sean Roberts in the Roberts Markland office', ('clive-markland', 'Clive Markland', 'clive-portrait.webp')),
}
for p, h in pages.items():
    out = OUT / p
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(h, encoding='utf-8')
print('concept3 pages', len(pages))
