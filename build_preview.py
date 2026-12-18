"""Package dist/ as a single-page preview with hash navigation, for review links.
python3 build_preview.py -> ./preview
"""
import json, re, shutil, os
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).parent
DIST, OUT = ROOT / 'dist', ROOT / 'preview'
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()

def page_path(f):
    rel = '/' + str(f.relative_to(DIST)).replace(os.sep, '/')
    if rel.endswith('/index.html'): return rel[:-len('index.html')]
    if rel.endswith('.html'): return rel[:-5]
    return rel
def slug(path):
    if path == '/': return 'home'
    return re.sub(r'[^a-z0-9-]', '-', path.strip('/').lower().replace('/', '--')) or 'home'

pages, used = {}, set()
def relink(html):
    def rep(m):
        attr, url = m.group(1), m.group(2)
        if url.startswith('//'): return m.group(0)
        base, _, frag = url.partition('#')
        if re.match(r'^/(media|fonts|css|js|img-|favicon)', base):
            used.add(base.lstrip('/')); return f'{attr}="{base.lstrip("/")}' + (('#' + frag) if frag else '') + '"'
        if attr == 'href':
            return f'href="#{slug(base or "/")}"'
        return m.group(0)
    return re.sub(r'(href|src)="(/[^"]*)"', rep, html)

for f in sorted(DIST.rglob('*.html')):
    p = page_path(f)
    if p == '/404': continue
    s = BeautifulSoup(f.read_text(encoding='utf-8'), 'html.parser')
    main = s.find('main')
    cta = s.find('section', class_='cta-band')
    html = main.decode_contents() + (str(cta) if cta else '')
    html = html.replace('https://i.ytimg.com/vi/', 'data:,')
    pages[slug(p)] = {'t': s.title.get_text(), 'home': p == '/', 'p': p, 'progress': bool(s.find(class_='progress')), 'h': relink(html)}

# Shell from the home page
home = BeautifulSoup((DIST / 'index.html').read_text(encoding='utf-8'), 'html.parser')
for sc in home.find_all('script'):
    if sc.get('type') in ('application/ld+json', 'speculationrules') or (sc.string and 'gtag' in sc.string): sc.decompose()
main = home.find('main'); main.clear(); main['id'] = 'main'
cta = home.find('section', class_='cta-band')
if cta: cta.decompose()
for l in home.find_all('link', rel='preload'): l.decompose()
for m in home.find_all('meta'):
    if m.get('property') or m.get('name') in ('robots', 'description'): m.decompose()
canon = home.find('link', rel='canonical')
if canon: canon.decompose()
banner = home.new_tag('div'); banner['class'] = 'pv-bar'
banner.string = 'Design preview of the new robertsmarkland.com. Phone, video and form actions are switched off in this preview.'
home.body.insert(0, banner)
sj = [t for t in home.find_all('script') if 'site.js' in (t.get('src') or '')][0]
flag = home.new_tag('script'); flag.string = 'window.RM_PREVIEW=true'
rt = home.new_tag('script', src='js/router.js'); rt['defer'] = ''
sj.insert_before(flag); sj.insert_before(rt)
shell = str(home)
shell = relink(shell)
shell = shell.replace('<head>', '<head>\n<meta name="claude:search" content="Design preview of a rebuilt law firm website with home, attorneys, practice areas, results, blog and contact pages. Dark cinematic header, animated hand-lettered slogan, scrolling results reel and smooth page navigation.">', 1)
(OUT / 'index.html').write_text(shell, encoding='utf-8')

# Page content in chunks
order = sorted(pages)
chunks, index = {}, {}
for k in order:
    p = pages[k]['p']
    seg = p.strip('/').split('/')[0] or 'home'
    key = 'core'
    if seg.startswith('denver'): key = 'denver'
    elif seg.startswith('los-angeles'): key = 'la'
    elif seg.startswith('houston-'): key = 'h-' + ('a' if seg < 'houston-m' else 'b')
    elif seg in ('blog', 'category') or len(p.strip('/').split('/')) and not any(p.startswith(x) for x in ('/our-attorneys', '/meet-our-attorneys', '/practice-areas', '/results', '/testimonials', '/newsroom', '/contact-us', '/community', '/eaton', '/fulton', '/mccowan', '/uber', '/astroworld', '/privacy', '/disclaimer', '/accessibility', '/sitemap', '/videos', '/job-posting', '/home-page')) and p != '/': key = 'blog'
    chunks.setdefault(key, {})[k] = pages[k]; index[k] = key
(OUT / 'pages').mkdir()
for key, d in chunks.items():
    (OUT / 'pages' / f'{key}.json').write_text(json.dumps(d, separators=(',', ':')), encoding='utf-8')
(OUT / 'pages' / 'index.json').write_text(json.dumps(index, separators=(',', ':')))

# Copy referenced assets (plus everything the shell, css and js need)
for need in ['css/site.css', 'js/site.js', 'js/hero3d.js', 'js/vendor/gsap.min.js', 'js/vendor/ScrollTrigger.min.js', 'js/vendor/SplitText.min.js', 'js/vendor/lenis.min.js', 'img-slogan.svg', 'img-logo.svg', 'img-logo-stacked.svg', 'favicon.svg'] + [f'fonts/{x}' for x in os.listdir(DIST / 'fonts')]:
    used.add(need)
for u in sorted(used):
    src = DIST / u
    if src.is_file():
        dst = OUT / u; dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(src, dst)
css = (OUT / 'css/site.css').read_text().replace('url(/fonts/', 'url(../fonts/')
css += '\n.pv-bar{position:relative;z-index:72;background:#c8321c;color:#fff;font:600 12px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:7px 12px}\n.is-home .site-header{top:66px}.is-home .site-header.scrolled{top:0}\n'
(OUT / 'css/site.css').write_text(css)
(OUT / 'js/router.js').write_text((ROOT / 'src' / 'router.js').read_text())
files = [p for p in OUT.rglob('*') if p.is_file()]
print('preview files', len(files), 'MB', round(sum(p.stat().st_size for p in files) / 1e6, 1), 'pages', len(pages), 'chunks', {k: len(v) for k, v in chunks.items()})
