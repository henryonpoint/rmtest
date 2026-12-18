"""Roberts Markland LLP static site builder.
python3 build.py            -> builds ./dist
Content lives in ./content (wp.json = migrated WordPress pages/posts, pages/*.md = hand-built pages).
"""
import json, os, re, shutil, datetime, html as H
from pathlib import Path
import markdown
from jinja2 import Environment, FileSystemLoader
from bs4 import BeautifulSoup

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'
CONTENT = ROOT / 'content'
env = Environment(loader=FileSystemLoader(ROOT / 'templates'), autoescape=True, trim_blocks=True, lstrip_blocks=True)

SITE = json.load(open(CONTENT / 'site.json'))
SITE['year'] = datetime.date.today().year
SITE['version'] = datetime.datetime.now().strftime('%Y%m%d%H%M')
WP = json.load(open(CONTENT / 'wp.json'))

SKIP = {'/footer-section/', '/test-form/', '/thank-you/', '/thank-you-contact-page/', '/thank-you-error/', '/thank-you-footer/',
        '/thank-you-sidebar/', '/thank-you-for-contacting-us/', '/form-confirmation/', '/astroworld-form-confirmation/',
        '/fulton-united-form-confirmation/', '/meet-our-attorneys/', '/our-firm/'}
CUSTOM = {'/', '/our-attorneys/', '/practice-areas/', '/results/', '/testimonials/', '/newsroom/', '/blog/', '/contact-us/',
          '/videos/', '/sitemap/'}

ALL_PAGES = []   # (path, title, group) for sitemap
def out_path(path):
    if path.endswith('/'):
        return DIST / path.lstrip('/') / 'index.html'
    return DIST / (path.lstrip('/') + '.html')   # Cloudflare Pages serves /foo from foo.html

# ---------- webp swap for heavy images ----------
WEBP = {}
def build_webp_map():
    from PIL import Image
    media = ROOT / 'static' / 'media'
    for p in media.rglob('*'):
        if p.suffix.lower() in ('.png', '.jpg', '.jpeg') and p.stat().st_size > 120_000:
            w = p.with_suffix(p.suffix + '.webp')
            if not w.exists():
                try:
                    im = Image.open(p); im.load()
                    if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA')
                    im.save(w, 'WEBP', quality=78, method=4)
                except Exception:
                    continue
            if w.exists() and w.stat().st_size < p.stat().st_size:
                rel = '/media/' + str(p.relative_to(media)).replace(os.sep, '/')
                WEBP[rel] = rel + '.webp'
LINKFIX = {
    '/denver-injury/catastrophic/': '/denver-injury/catastrophic-injury-lawyer/',
    '/houston-industrial-plant-accident-lawyer/oil-rig-explosions/': '/houston-workers-compensation-lawyer/industrial-accident/oil-rig-explosions/',
    '/practice-areas/wrongful-death/': '/houston-wrongful-death-lawyer/',
    '/houston-airline-employee-injury-lawyer/': '/houston-aviation-accident-lawyer/airline-employee-injury/',
    '/practice-areas/jones-act-maritime-law/': '/houston-maritime-accident-lawyer/',
    '/Testimonial/houston-car-accident-client/': '/testimonials/',
    '/houston-medical-malpractice-lawyer/pharmaceutical/': '/houston-dangerous-drugs-lawyer/',
    '/contact': '/contact-us/',
    '/newsroom/roberts-markland-houston-riverside-office-expansion/': '/newsroom/',
}
def fix_links(html):
    def rep(m):
        u = m.group(2); base = u.split('#')[0]
        if base in LINKFIX: return m.group(1) + LINKFIX[base] + '"'
        return m.group(0)
    return re.sub(r'(href=")(/[^"]*)"', rep, html)
def webp(html):
    if not html: return html
    html = fix_links(html)
    for k, v in WEBP.items():
        if k in html: html = html.replace(k + '"', v + '"').replace(k + "'", v + "'").replace(k + ')', v + ')')
    return html
def wsrc(src): return WEBP.get(src, src)

# ---------- helpers ----------
def strip_brand(t):
    return re.sub(r'\s*[|\-–]\s*Roberts Markland( LLP)?\s*$', '', t or '').strip()
def seo_title(t):
    t = (t or '').strip()
    return t if 'Roberts Markland' in t else f'{t} | Roberts Markland LLP'
def first_para_text(html, n=180):
    s = BeautifulSoup(html or '', 'html.parser').find('p')
    t = re.sub(r'\s+', ' ', s.get_text(' ')).strip() if s else ''
    return (t[:n].rsplit(' ', 1)[0] + '…') if len(t) > n else t
def demote_h1(html):
    return re.sub(r'<(/?)h1>', r'<\1h2>', html or '')
def video_html(html):
    def rep(m):
        vid = m.group(1)
        return (f'<div class="video-frame"><img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy">'
                f'<button type="button" data-video="https://www.youtube-nocookie.com/embed/{vid}" aria-label="Play video">'
                f'<span class="play"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></button></div>')
    return re.sub(r'<div class="video-frame" data-yt="([\w-]{11})"></div>', rep, html or '')
def faq_details(html):
    """Turn FAQ-style h3 questions that follow an FAQ h2 into <details> accordions."""
    s = BeautifulSoup(html, 'html.parser')
    for h2 in s.find_all('h2'):
        if not re.search(r'\b(FAQ|Frequently Asked)', h2.get_text(), re.I): continue
        el = h2.find_next_sibling()
        while el and el.name != 'h2':
            nxt = el.find_next_sibling()
            if el.name in ('h3', 'h4') and el.get_text().strip().endswith('?'):
                det = s.new_tag('details'); summ = s.new_tag('summary'); summ.string = el.get_text().strip(); det.append(summ)
                body = nxt
                while body and body.name not in ('h2', 'h3', 'h4'):
                    after = body.find_next_sibling(); det.append(body.extract()); body = after
                el.replace_with(det); nxt = body
            el = nxt
    return str(s)
def faq_schema(html):
    s = BeautifulSoup(html, 'html.parser'); qa = []
    for d in s.find_all('details'):
        q = d.summary.get_text().strip(); d.summary.extract()
        a = re.sub(r'\s+', ' ', d.get_text(' ')).strip()
        if q and a: qa.append({'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}})
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': qa} if qa else None

def crumbs_schema(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE['url'] + h} for i, (n, h) in enumerate(items)]}

ORG = {
    '@context': 'https://schema.org', '@type': 'LegalService', '@id': SITE['url'] + '/#firm', 'name': SITE['name'],
    'url': SITE['url'] + '/', 'telephone': SITE['offices'][0]['phone'], 'priceRange': 'Free consultation',
    'image': SITE['url'] + SITE['og_image'], 'logo': SITE['url'] + '/media/logo.png',
    'sameAs': [s['href'] for s in SITE['social']],
    'openingHours': 'Mo-Fr 08:30-18:30',
    'department': [{'@type': 'LegalService', 'name': f"{SITE['name']} {o['city']}", 'telephone': o['phone'],
                    'address': {'@type': 'PostalAddress', 'streetAddress': o['street'], 'addressLocality': o['locality'],
                                'addressRegion': o['region'], 'postalCode': o['zip'], 'addressCountry': 'US'}} for o in SITE['offices']],
}

def render(tpl, page, **kw):
    page.setdefault('schema', [])
    page['schema'] = [ORG] + [s for s in page['schema'] if s]
    page['title'] = H.unescape(page['title'])
    html = env.get_template(tpl).render(site=SITE, page=page, **kw)
    html = webp(html)
    dest = out_path(page['path'])
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding='utf-8')
    if not page.get('robots', '').startswith('noindex'):
        ALL_PAGES.append((page['path'], page.get('nav_title') or page.get('h1') or page['title'], page.get('group', 'Firm')))

# ---------- markdown captures ----------
NOISE_HEAD = re.compile(r'(In Their Own Words|^Insights|Have Questions|Contact Us Today|Sidebar|Submit Press Inquiry|^Categories$|Meet Our Team)', re.I)
def read_capture(name):
    p = CONTENT / 'captures' / name
    if not p.exists(): return None
    meta, body = {}, []
    for line in p.read_text(encoding='utf-8').splitlines():
        m = re.match(r'^(URL|TITLE|META|IMAGES|VIDEOS):\s*(.*)$', line)
        if m and not body: meta[m.group(1)] = m.group(2); continue
        body.append(line)
    return meta, '\n'.join(body)
def clean_md(md):
    out, skip = [], False
    for line in md.splitlines():
        h = re.match(r'^(#+)\s+(.*)', line)
        if h:
            skip = bool(NOISE_HEAD.search(h.group(2).strip()))
            if skip: continue
        if skip: continue
        if re.match(r'^\s*(\(Shared sections|Contact form|Consent text|Link:|CTA button|VIEW ALL|\(Carousel|Form\.|Video \(YouTube)', line, re.I): continue
        line = re.sub(r'\s*\((links to|link to|internal blog link)[^)]*\)', '', line)
        out.append(line)
    return '\n'.join(out).strip()
def md_html(md):
    return markdown.markdown(md, extensions=['extra', 'sane_lists'])

# ---------- navigation groups ----------
WPP = WP['pages']
def kids(prefix, depth=None):
    res = []
    for p, r in WPP.items():
        if p != prefix and p.rstrip('/').startswith(prefix.rstrip('/') + '/') and p not in SKIP:
            if depth is None or p.rstrip('/').count('/') == prefix.rstrip('/').count('/') + depth:
                res.append(r)
    return sorted(res, key=lambda r: (r['order'], r['path']))
def short(title, hub_word=''):
    t = H.unescape(title).strip()
    t = re.sub(r'^(Houston|Denver|Los Angeles)\s+', '', t)
    return t

PRACTICE_GROUPS = SITE['practice_groups']   # list of {title, location, hubs:[paths]}
HUB_OF = {}
for g in PRACTICE_GROUPS:
    for hub in g['hubs']:
        HUB_OF[hub] = g
def hub_for(path):
    best = None
    for hub in HUB_OF:
        if path == hub or path.startswith(hub.rstrip('/') + '/'):
            if not best or len(hub) > len(best): best = hub
    return best

# ---------- generic WP pages ----------
def build_wp_page(r):
    path = r['path']
    hub = hub_for(path)
    group = HUB_OF.get(hub)
    crumbs = [('Home', '/')]
    related, related_title = None, None
    if group:
        crumbs.append(('Practice Areas', '/practice-areas/'))
        if group.get('location_page') and group['location_page'] != path:
            crumbs.append((group['location'], group['location_page']))
        if hub != path:
            crumbs.append((short(WPP[hub]['title']), hub))
            # nested parents between hub and page
            parts = path.rstrip('/').split('/')
            for i in range(len(hub.rstrip('/').split('/')) + 1, len(parts)):
                mid = '/'.join(parts[:i]) + '/'
                if mid in WPP and mid != path: crumbs.append((short(WPP[mid]['title']), mid))
        sub = kids(hub)
        if sub:
            related = [{'label': short(WPP[hub]['title']) + ' overview', 'href': hub}] + [{'label': short(k['title']), 'href': k['path']} for k in sub]
            related_title = short(WPP[hub]['title'])
        else:
            others = [h for h in group['hubs'] if h in WPP]
            related = [{'label': short(WPP[h]['title']), 'href': h} for h in others]
            related_title = group['title']
    elif path in SITE['location_pages']:
        loc = SITE['location_pages'][path]
        g = next(g for g in PRACTICE_GROUPS if g.get('location_page') == path)
        related = [{'label': short(WPP[h]['title']), 'href': h} for h in g['hubs'] if h in WPP]
        related_title = f'{loc} practice areas'
        crumbs.append(('Contact Us', '/contact-us/'))
    else:
        parts = path.rstrip('/').split('/')
        for i in range(2, len(parts)):
            mid = '/'.join(parts[:i]) + '/'
            if mid in WPP: crumbs.append((H.unescape(WPP[mid]['title']), mid))
        sub = kids(path, 1)
        if sub:
            related = [{'label': H.unescape(k['title']), 'href': k['path']} for k in sub]
            related_title = 'In this section'
    h1 = H.unescape(r['title'])
    crumbs.append((short(h1) if group else h1, path))
    body = faq_details(video_html(demote_h1(r['html'])))
    over = SITE.get('page_overrides', {}).get(path, {})
    page = {
        'path': path, 'title': seo_title(over.get('title') or r['seo_title'] or h1), 'h1': over.get('h1', h1),
        'desc': over.get('desc') or r['seo_desc'] or first_para_text(r['html'], 155),
        'crumbs': crumbs, 'html': body, 'related': related, 'related_title': related_title,
        'eyebrow': over.get('eyebrow') or (group['eyebrow'] if group else ''),
        'results_note': bool(re.search(r'\$\d', r['html'])),
        'group': group['title'] if group else ('Locations' if path in SITE['location_pages'] else 'Firm'),
        'nav_title': h1,
        'schema': [crumbs_schema(crumbs), faq_schema(body)],
        'og_image': (r.get('og_image') or [None])[0],
    }
    render('page.html', page)

# ---------- custom pages ----------
def build_home():
    posts = sorted(WP['posts'], key=lambda p: p['date'], reverse=True)[:3]
    for p in posts: p['date_fmt'] = fmt_date(p['date'])
    render('home.html', {'path': '/', 'title': SITE['home']['title'], 'desc': SITE['home']['desc'], 'group': 'Firm', 'preload_img': wsrc(SITE['home']['hero_img']), 'no_cta': True,
                         'h1': 'Home', 'schema': [{'@context': 'https://schema.org', '@type': 'WebSite', 'name': SITE['name'], 'url': SITE['url'] + '/'}]},
           home=SITE['home'], posts=posts, testimonials=SITE['testimonials'], attorneys=SITE['attorneys'])

def build_attorneys():
    render('attorneys.html', {'path': '/our-attorneys/', 'title': 'Personal Injury Attorneys Houston, TX | Expert Trial Lawyers | Roberts Markland',
           'desc': 'Meet the personal injury attorneys at Roberts Markland in Houston, TX. Our dedicated legal team provides aggressive representation and personalized care for victims of serious accidents.',
           'h1': 'Meet the Personal Injury Attorneys at Roberts Markland', 'group': 'Attorneys', 'nav_title': 'Our Attorneys',
           'crumbs': [('Home', '/'), ('Our Attorneys', '/our-attorneys/')],
           'schema': [crumbs_schema([('Home', '/'), ('Our Attorneys', '/our-attorneys/')])]},
           attorneys=SITE['attorneys'], testimonials=SITE['testimonials'])
    for a in SITE['attorneys']:
        cap = read_capture(a['capture'])
        meta, md = cap
        md = clean_md(md)
        # drop the duplicated name heading
        md = re.sub(r'^##\s+' + re.escape(a['name']) + r'\s*$', '', md, flags=re.M).strip()
        quote = None
        m = re.match(r'^[“"](.+?)[”"]\s*$', md.split('\n\n')[0].strip())
        if m: quote = m.group(1); md = md.split('\n\n', 1)[1] if '\n\n' in md else ''
        md = re.sub(r'^###\s+Contact\s*\nEmail:\s*(\S+)', r'### Contact\n[\1](mailto:\1)', md, flags=re.M)
        body = md_html(md)
        first_h2 = body.find('<h2'); first_h3 = body.find('<h3')
        if first_h3 != -1 and (first_h2 == -1 or first_h3 < first_h2):
            body = re.sub(r'<(/?)h3>', r'<\1h2>', re.sub(r'<(/?)h4>', r'<\1h3>', body))
        crumbs = [('Home', '/'), ('Our Attorneys', '/our-attorneys/'), (a['name'], a['path'])]
        person = {'@context': 'https://schema.org', '@type': 'Person', 'name': a['name'], 'jobTitle': a['role'],
                  'worksFor': {'@id': SITE['url'] + '/#firm'}, 'url': SITE['url'] + a['path']}
        if a.get('photo'): person['image'] = SITE['url'] + a['photo']
        render('attorney.html', {'path': a['path'], 'title': meta.get('TITLE') or seo_title(a['name']), 'desc': meta.get('META', ''),
               'h1': a['name'], 'group': 'Attorneys', 'crumbs': crumbs, 'html': body, 'quote': quote, 'og_image': a.get('photo'),
               'schema': [crumbs_schema(crumbs), person]}, a=a,
               others=[x for x in SITE['attorneys'] if x['path'] != a['path']])

def build_practice_index():
    groups = []
    for g in PRACTICE_GROUPS:
        items = []
        for hub in g['hubs']:
            if hub not in WPP: continue
            r = WPP[hub]
            items.append({'href': hub, 'label': short(r['title']), 'blurb': first_para_text(r['html'], 150), 'count': len(kids(hub))})
        groups.append({**g, 'items': items})
    crumbs = [('Home', '/'), ('Practice Areas', '/practice-areas/')]
    render('practice_index.html', {'path': '/practice-areas/', 'title': 'Houston Personal Injury Practice Areas | Roberts Markland LLP',
           'desc': 'Explore Houston based personal injury, auto accident, wrongful death, workplace injury & more. Get experienced legal support from Roberts Markland LLP.',
           'h1': 'Our Personal Injury Practice Areas', 'group': 'Practice Areas', 'nav_title': 'Practice Areas', 'crumbs': crumbs,
           'schema': [crumbs_schema(crumbs)]}, groups=groups, intro=SITE['practice_intro'], featured=SITE['practice_featured'])

def build_results():
    crumbs = [('Home', '/'), ('Results', '/results/')]
    render('results.html', {'path': '/results/', 'title': 'Our Results | Major Verdicts & Settlements | Roberts Markland',
           'desc': 'See Roberts Markland LLP’s verdicts & settlements, including multi-million-dollar recoveries for clients in personal injury, civil rights, & wrongful death cases.',
           'h1': 'Results', 'group': 'Firm', 'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]},
           results=SITE['results'], media=SITE['results_media'])

def build_testimonials():
    crumbs = [('Home', '/'), ('Testimonials', '/testimonials/')]
    render('testimonials.html', {'path': '/testimonials/', 'title': 'Roberts Markland Reviews | Houston Personal Injury Testimonials',
           'desc': 'See why clients trust Roberts Markland for personal injury cases. Read real testimonials highlighting results, communication, and client care in Houston, TX.',
           'h1': 'Client Testimonials & Reviews', 'group': 'Firm', 'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]},
           testimonials=SITE['testimonials'], videos=SITE['testimonial_videos'])
    crumbs = [('Home', '/'), ('Videos', '/videos/')]
    render('testimonials.html', {'path': '/videos/', 'title': 'Videos | Roberts Markland LLP', 'desc': 'Videos from Roberts Markland LLP: the Roberts Markland difference and client testimonials.',
           'h1': 'Videos', 'group': 'Firm', 'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]},
           testimonials=[], videos=[{'id': SITE['home']['video'], 'title': 'The Roberts Markland Difference'}] + SITE['testimonial_videos'])

def norm(t): return re.sub(r'[^a-z0-9]+', ' ', H.unescape(t).lower()).strip()
def build_newsroom():
    posts_by = {norm(p['title']): p for p in WP['posts']}
    items = []
    for n in SITE['press_releases']:
        hit = posts_by.get(norm(n['title']))
        if not hit:
            words = set(norm(n['title']).split())
            best = max(WP['posts'], key=lambda p: len(words & set(norm(p['title']).split())))
            if len(words & set(norm(best['title']).split())) >= max(4, len(words) * .6): hit = best
        items.append({**n, 'href': hit['path'] if hit else None})
    crumbs = [('Home', '/'), ('News & Media', '/newsroom/')]
    render('newsroom.html', {'path': '/newsroom/', 'title': 'Roberts Markland Newsroom | Legal News & Case Updates',
           'desc': 'Stay updated with the latest news, case results, and legal insights from Roberts Markland. Explore firm updates and personal injury law resources.',
           'h1': 'Roberts Markland Newsroom', 'group': 'Firm', 'nav_title': 'News & Media', 'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]},
           releases=items, media=SITE['media_coverage'])

def fmt_date(d): return datetime.datetime.fromisoformat(d[:19]).strftime('%B %-d, %Y')
def build_blog():
    posts = sorted(WP['posts'], key=lambda p: p['date'], reverse=True)
    for p in posts:
        p['date_fmt'] = fmt_date(p['date'])
        p['summary'] = p['seo_desc'] or p['excerpt'] or first_para_text(p['html'], 200)
    per = 12
    pages = [posts[i:i + per] for i in range(0, len(posts), per)]
    cats = {}
    for p in posts:
        for c in p['cats']:
            if c['slug'] in ('uncategorized', 'blog'): continue
            cats.setdefault(c['slug'], {'name': c['name'], 'path': c['link'], 'posts': []})['posts'].append(p)
    catlist = sorted(cats.values(), key=lambda c: -len(c['posts']))
    for i, chunk in enumerate(pages):
        path = '/blog/' if i == 0 else f'/blog/page/{i + 1}/'
        crumbs = [('Home', '/'), ('Insights', '/blog/')] + ([(f'Page {i + 1}', path)] if i else [])
        render('blog_index.html', {'path': path, 'title': 'Insights: Personal Injury Law Blog | Roberts Markland LLP' + (f' | Page {i + 1}' if i else ''),
               'desc': 'Insights from the Houston personal injury trial lawyers at Roberts Markland LLP: insurance tactics, settlements, workplace and maritime injuries, accidents and your rights.',
               'h1': 'Insights', 'group': 'Insights', 'nav_title': 'Insights' + (f' page {i + 1}' if i else ''), 'crumbs': crumbs,
               'schema': [crumbs_schema(crumbs)]},
               posts=chunk, page_no=i + 1, page_count=len(pages), cats=catlist, current_cat=None)
    for c in catlist:
        crumbs = [('Home', '/'), ('Insights', '/blog/'), (c['name'], c['path'])]
        render('blog_index.html', {'path': c['path'], 'title': f"{c['name']} Articles | Roberts Markland LLP",
               'desc': f"Articles on {c['name'].lower()} from the trial lawyers at Roberts Markland LLP.", 'h1': c['name'], 'group': 'Insights',
               'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]}, posts=c['posts'], page_no=1, page_count=1, cats=catlist, current_cat=c['path'])
    for p in posts:
        related = [q for q in posts if q is not p and set(c['slug'] for c in q['cats']) & set(c['slug'] for c in p['cats']) - {'uncategorized', 'blog'}][:3]
        if len(related) < 3: related += [q for q in posts if q is not p and q not in related][:3 - len(related)]
        crumbs = [('Home', '/'), ('Insights', '/blog/'), (H.unescape(p['title']), p['path'])]
        body = faq_details(video_html(demote_h1(p['html'])))
        art = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': H.unescape(p['title'])[:110],
               'datePublished': p['date'], 'dateModified': p['modified'], 'publisher': {'@id': SITE['url'] + '/#firm'},
               'mainEntityOfPage': SITE['url'] + p['path'], 'author': {'@type': 'Organization', 'name': SITE['name']}}
        if p.get('image'): art['image'] = SITE['url'] + wsrc(p['image'])
        render('post.html', {'path': p['path'], 'title': seo_title(p['seo_title'] or p['title']), 'desc': p['summary'][:160],
               'h1': H.unescape(p['title']), 'group': 'Insights', 'crumbs': crumbs, 'html': body, 'og_image': p.get('image'), 'progress': True,
               'schema': [crumbs_schema(crumbs), art, faq_schema(body)]}, post=p, related=related)

def build_contact():
    crumbs = [('Home', '/'), ('Contact Us', '/contact-us/')]
    render('contact.html', {'path': '/contact-us/', 'title': 'Contact Us | Free Consultation | Roberts Markland LLP',
           'desc': 'Contact Roberts Markland LLP for a free, confidential consultation. Offices in Houston, Denver and Los Angeles. Phones answered 24/7.',
           'h1': 'Contact Us', 'group': 'Firm', 'crumbs': crumbs, 'no_cta': True, 'schema': [crumbs_schema(crumbs)]})

def build_static_page(path, tpl_md, title, desc, h1, group='Legal'):
    crumbs = [('Home', '/'), (h1, path)]
    render('page.html', {'path': path, 'title': title, 'desc': desc, 'h1': h1, 'group': group, 'crumbs': crumbs,
           'html': md_html((CONTENT / 'pages' / tpl_md).read_text(encoding='utf-8')), 'schema': [crumbs_schema(crumbs)]})

def build_404():
    page = {'path': '/404.html', 'title': 'Page not found | Roberts Markland LLP', 'desc': 'Page not found.', 'h1': 'We could not find that page',
            'robots': 'noindex', 'crumbs': [('Home', '/'), ('Page not found', '/404.html')],
            'html': '<p>The page you were looking for may have moved. Try one of these:</p><ul><li><a href="/">Home</a></li><li><a href="/practice-areas/">Practice areas</a></li><li><a href="/our-attorneys/">Our attorneys</a></li><li><a href="/blog/">Insights</a></li><li><a href="/contact-us/">Contact us</a></li></ul>'}
    page['schema'] = [ORG]
    html = webp(env.get_template('page.html').render(site=SITE, page=page))
    (DIST / '404.html').write_text(html, encoding='utf-8')

def build_sitemaps():
    order = ['Firm', 'Attorneys', 'Practice Areas'] + [g['title'] for g in PRACTICE_GROUPS] + ['Locations', 'Featured Cases', 'Insights', 'Legal']
    groups = {}
    for path, title, group in ALL_PAGES:
        groups.setdefault(group, []).append((path, H.unescape(title)))
    ordered = [(g, sorted(groups[g], key=lambda x: x[0])) for g in order if g in groups] + [(g, v) for g, v in groups.items() if g not in order]
    crumbs = [('Home', '/'), ('Sitemap', '/sitemap/')]
    page = {'path': '/sitemap/', 'title': 'Sitemap | Roberts Markland LLP', 'desc': 'Every page on the Roberts Markland LLP website.',
            'h1': 'Sitemap', 'group': 'Legal', 'crumbs': crumbs, 'schema': [crumbs_schema(crumbs)]}
    render('sitemap.html', page, groups=ordered)
    today = datetime.date.today().isoformat()
    urls = ''.join(f'<url><loc>{SITE["url"]}{p}</loc><lastmod>{today}</lastmod></url>' for p, _, _ in ALL_PAGES)
    (DIST / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
    (DIST / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {SITE["url"]}/sitemap.xml\n')

def write_redirects():
    lines = ['# Old WordPress URLs to new locations']
    for p in sorted(SKIP):
        dest = '/our-attorneys/' if ('attorneys' in p or p == '/our-firm/') else ('/contact-us/' if ('thank' in p or 'form' in p) else '/')
        lines.append(f'{p} {dest} 301')
    lines += ['/our-results/ /results/ 301', '/our-results /results/ 301', '/media_coverage/* /newsroom/ 301',
              '/category/blog/ /blog/ 301', '/category/uncategorized/ /blog/ 301', '/home/ / 301',
              '/wp-content/uploads/* /media/:splat 301', '/feed/ /blog/ 301', '/wp-admin /  301', '/wp-login.php / 301']
    for k, v in LINKFIX.items():
        lines.append(f'{k} {v} 301')
    have = {p for p, _, _ in ALL_PAGES}
    for p in WP['posts']:
        alt = '/' + p['slug'] + '/'
        if alt != p['path'] and alt not in have and alt not in WPP:
            lines.append(f"{alt} {p['path']} 301")
    lines.append('/Testimonial/* /testimonials/ 301')
    lines += ['/blog/page/12/ /blog/ 301', '/blog/page/13/ /blog/ 301']
    (DIST / '_redirects').write_text('\n'.join(lines) + '\n')
    (DIST / '_headers').write_text((ROOT / 'static' / '_headers').read_text())

def main():
    if DIST.exists(): shutil.rmtree(DIST)
    build_webp_map()
    shutil.copytree(ROOT / 'static', DIST, ignore=shutil.ignore_patterns('_headers'))
    build_home(); build_attorneys(); build_practice_index(); build_results(); build_testimonials(); build_newsroom()
    build_blog(); build_contact()
    for path, r in WPP.items():
        if path in SKIP or path in CUSTOM: continue
        build_wp_page(r)
    build_static_page('/accessibility/', 'accessibility.md', 'Accessibility Statement | Roberts Markland LLP',
                      'Roberts Markland LLP is committed to making this website accessible to everyone.', 'Accessibility Statement')
    build_404(); build_sitemaps(); write_redirects()
    n = sum(1 for _ in DIST.rglob('*.html'))
    print('built', n, 'html files')

if __name__ == '__main__':
    main()
