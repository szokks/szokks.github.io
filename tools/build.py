"""Construit le site à partir de src/ :
- assets/css/app.css : styles communs (ex-« helmets » des pages) + styles fixes sortis des attributs style
- assets/pages/<page>.js : une page = gabarit (texte français), script, dictionnaire anglais
Usage : python3 tools/build.py <dossier de sortie> <préfixe vers la racine du site>
  ex. python3 tools/build.py v2 ../   (aperçu dans /v2/) ; python3 tools/build.py . ""   (site à la racine)"""
import hashlib, html, json, os, re, sys
from html.parser import HTMLParser
from pathlib import Path

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
PRE = sys.argv[2] if len(sys.argv) > 2 else ''
PAGES = [('main', 'Main.dc.html'), ('logement', 'Logement.dc.html'), ('contrats', 'Contrats.dc.html'), ('aides', 'Aides.dc.html'), ('demarches', 'Demarches.dc.html')]


def decls(style):
    """Découpe un attribut style en déclarations, sans couper dans () '' "" ni {{ }}."""
    out, cur, depth, q, i = [], '', 0, None, 0
    while i < len(style):
        ch = style[i]
        if style.startswith('{{', i):
            j = style.index('}}', i) + 2; cur += style[i:j]; i = j; continue
        if q:
            if ch == q: q = None
        elif ch in '\'"': q = ch
        elif ch == '(': depth += 1
        elif ch == ')': depth -= 1
        elif ch == ';' and depth == 0:
            if cur.strip(): out.append(cur.strip())
            cur = ''; i += 1; continue
        cur += ch; i += 1
    if cur.strip(): out.append(cur.strip())
    return out


def unesc(s): return s.replace('&quot;', '"').replace('&#39;', "'").replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')


class Tags(HTMLParser):
    """Repère la position exacte de chaque balise ouvrante qui porte un style."""
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.lines = [0]
        for ln in text.split('\n'): self.lines.append(self.lines[-1] + len(ln) + 1)
        self.found = []
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        if ' style="' in raw:
            ln, col = self.getpos(); self.found.append((self.lines[ln - 1] + col, raw))
    handle_startendtag = handle_starttag


classes = {}      # déclarations fixes -> nom de classe
uses = {}


def cls_for(static):
    key = ';'.join(static)
    if key not in classes: classes[key] = None
    uses[key] = uses.get(key, 0) + 1
    return key


def css_url(v):
    # url(assets/img/x.webp) dans app.css (assets/css/) : chemin relatif à la feuille de style
    return re.sub(r'url\((["\']?)assets/', lambda m: 'url(' + m.group(1) + '../../' + PRE + 'assets/', v)


def rewrite(body):
    """Sort les déclarations fixes des attributs style vers des classes ; garde en ligne celles qui contiennent {{ }}."""
    pieces, last, pending = [], 0, []
    for pos, raw in Tags(body).found:
        assert body[pos:pos + len(raw)] == raw, raw[:80]
        m = re.search(r'\sstyle="([^"]*)"', raw)
        ds = decls(unesc(m.group(1)))
        static = [d for d in ds if '{{' not in d]
        dyn = [d for d in ds if '{{' in d]
        new = raw[:m.start()] + raw[m.end():]
        extra = []
        if static:
            key = cls_for(static); pending.append(key); extra.append('\0%d\0' % (len(pending) - 1))
            if raw.startswith('<span') and 'height: 1em; overflow: hidden' in m.group(1): extra.append('roll')
        if dyn:
            new = new[:-1].rstrip('/') + ' style="' + '; '.join(dyn).replace('"', '&quot;') + '"' + ('/>' if raw.endswith('/>') else '>')
        if extra:
            cm = re.search(r'\sclass="([^"]*)"', new)
            if cm: new = new[:cm.start()] + ' class="' + cm.group(1) + ' ' + ' '.join(extra) + '"' + new[cm.end():]
            else:
                end = len(new) - (2 if new.endswith('/>') else 1)
                new = new[:end] + ' class="' + ' '.join(extra) + '"' + new[end:]
        pieces.append(body[last:pos]); pieces.append(new); last = pos + len(raw)
    pieces.append(body[last:])
    return ''.join(pieces), pending


def split_rules(css):
    out, depth, start = [], 0, 0
    for i, ch in enumerate(css):
        if ch == '{': depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0: out.append(css[start:i + 1].strip()); start = i + 1
    return [r for r in out if r]


# ---------- version téléphone automatique : chaque classe tirée des maquettes reçoit, sous 700 px, une variante resserrée ----------
def _px(v):
    m = re.fullmatch(r'(-?\d+(?:\.\d+)?)px', v.strip()); return float(m.group(1)) if m else None


def _tracks(v):
    out, depth, cur = [], 0, ''
    for ch in v.strip():
        if ch == '(': depth += 1
        if ch == ')': depth -= 1
        if ch == ' ' and depth == 0:
            if cur: out.append(cur); cur = ''
            continue
        cur += ch
    if cur: out.append(cur)
    return out


def mobile(prop, val):
    """Valeur pour les écrans étroits, ou None si la déclaration convient déjà."""
    v = val.replace('!important', '').strip()
    if prop == 'font-size':
        n = _px(v)
        if n is None: return None
        if n >= 64: return '42px'
        if n >= 48: return '36px'
        if n >= 36: return '30px'
        if n >= 30: return '26px'
        return None
    if prop == 'grid-template-columns':
        m = re.fullmatch(r'repeat\((\d+),\s*(.+)\)', v)
        if m:
            n = int(m.group(1))
            return '1fr' if n >= 2 and ('fr' in m.group(2) or 'minmax' in m.group(2)) else None
        t = _tracks(v)
        if len(t) >= 2 and all(('fr' in x or 'minmax' in x or (_px(x) or 0) >= 200) for x in t): return '1fr'
        return None
    if prop in ('width', 'max-width', 'flex-basis'):
        n = _px(v)
        if n is not None and n >= 360: return '100%' if prop != 'max-width' else '100%'
        return None
    if prop == 'min-width':
        n = _px(v)
        return '0' if n is not None and n >= 300 else None
    if prop == 'flex':
        parts = v.split()
        if len(parts) == 3 and (_px(parts[2]) or 0) >= 300: return parts[0] + ' ' + parts[1] + ' min(' + parts[2] + ', calc(100vw - 48px))'
        return None
    if prop == 'padding' and 'max(40px' in v:
        return re.sub(r'max\(40px, calc\(\(100vw - \d+px\) / 2\)\)', '20px', v)
    if prop in ('padding', 'margin'):
        parts = v.split()
        if not 1 <= len(parts) <= 4 or not all(_px(x) is not None or x in ('0', 'auto') for x in parts): return None
        full = {1: lambda p: p * 4, 2: lambda p: [p[0], p[1], p[0], p[1]], 3: lambda p: [p[0], p[1], p[2], p[1]], 4: lambda p: p}[len(parts)](parts)
        lim = 20 if prop == 'padding' else 16
        new = [(str(lim) + 'px' if (_px(x) or 0) > (32 if prop == 'padding' else 40) and i in (1, 3) else
                (str(round((_px(x) or 0) * 0.6)) + 'px' if (_px(x) or 0) > 64 and i in (0, 2) else x)) for i, x in enumerate(full)]
        return ' '.join(new) if new != full else None
    if prop in ('padding-left', 'padding-right'):
        n = _px(v); return '20px' if n is not None and n > 32 else None
    if prop in ('gap', 'column-gap'):
        parts = v.split()
        if all(_px(x) is not None for x in parts) and any(_px(x) > 28 for x in parts): return ' '.join('%gpx' % min(_px(x), 20) for x in parts)
        return None
    return None


def mobile_rules(classes_names):
    out = []
    for key, name in classes_names:
        decl = []
        for d in key.split(';'):
            if ':' not in d: continue
            prop, val = d.split(':', 1); prop = prop.strip().lower()
            nv = mobile(prop, val)
            if nv is not None: decl.append(prop + ':' + nv)
            if prop == 'width' and nv: decl.append('box-sizing:border-box')
        if decl: out.append('.' + name + '{' + ';'.join(decl) + '}')
    return '@media (max-width: 699px){\n' + '\n'.join(out) + '\n}' if out else ''


def versioned(path, content):
    """Une URL stable tant que le contenu du fichier ne change pas."""
    return path + '?v=' + hashlib.sha256(content).hexdigest()[:12]


def main():
    root = Path(SRC).parent
    mascot = 'assets/img/chat.svg'
    mascot_url = versioned(mascot, (root / mascot).read_bytes())
    page_urls = {}
    os.makedirs(OUT + '/assets/pages', exist_ok=True); os.makedirs(OUT + '/assets/css', exist_ok=True)
    common, seen, built = [], set(), {}
    menu = open(SRC + '/profile-menu.html').read().strip()
    nav = open(SRC + '/nav.html').read().strip()
    logo = open(SRC + '/logo.svg').read().strip()
    footer = open(SRC + '/footer.html').read().strip()
    for key, name in PAGES:
        active = nav.replace('class="todo" href="' + name + '"', 'class="now" aria-current="page" href="' + name + '"')
        d = SRC + '/pages/' + key
        helmet = open(d + '/helmet.html').read()
        css = re.sub(r'/\*.*?\*/', '', '\n'.join(re.findall(r'<style>(.*?)</style>', helmet, re.S)), flags=re.S)
        for r in split_rules(css):
            r = r.replace('span[style*="height: 1em; overflow: hidden"]', '.roll')
            if r not in seen: seen.add(r); common.append(r)
        body, pending = rewrite(re.sub(r'\s(?:hint|scroll-hint)-[\w-]+="[^"]*"', '', open(d + '/body.html').read().replace('<!-- FOOTER -->',footer).replace('<!-- NAV -->',active).replace('<!-- LOGO -->',logo).replace('<!-- PROFILE_MENU -->', menu).replace('<!-- CHOIX -->', open(SRC + '/choix.html').read())))
        built[key] = (name, body, pending, d)
    # noms de classes courts, les plus utilisées d'abord
    names = {}
    for i, k in enumerate(sorted(classes, key=lambda k: -uses[k])):
        n, s = '', i
        while True:
            n = 'abcdefghijklmnopqrstuvwxyz'[s % 26] + n; s //= 26
            if s == 0: break
        names[k] = 'k' + n
    for key, (name, body, pending, d) in built.items():
        body = re.sub(r'\0(\d+)\0', lambda m: names[pending[int(m.group(1))]], body)
        # images : chargées quand elles approchent de l'écran, décodées sans bloquer l'affichage
        body = re.sub(r'<img(?![^>]*\sloading=)', '<img loading="lazy" decoding="async"', body)
        body = body.replace(mascot, mascot_url)
        body = body.replace('="assets/', '="' + PRE + 'assets/').replace("'assets/", "'" + PRE + 'assets/').replace('="carte.html', '="' + PRE + 'carte.html')
        script = open(d + '/script.js').read().replace('"assets/', '"' + PRE + 'assets/').replace("'assets/", "'" + PRE + 'assets/').replace("'carte.html", "'" + PRE + 'carte.html')
        meta = json.load(open(d + '/meta.json'))
        en = json.load(open(d + '/en.json'))
        plain = html.unescape(body)
        en = {k: v for k, v in en.items() if k in plain}  # entrées encore utilisées par le gabarit
        page = {'name': name, 'title': meta['title'], 'props': meta.get('props', {}), 'body': body, 'en': en}
        js = '/* Cléo · page ' + name.replace('.dc.html', '') + ' (générée par tools/build.py depuis src/pages/' + key + '/) */\nwindow.__cleoDef(' + json.dumps(page, ensure_ascii=False).replace('</', '<\\/') + ', function(DCLogic) {\n' + script + '\nreturn Component;\n});\n'
        path = 'assets/pages/' + key + '.js'
        (Path(OUT) / path).write_bytes(js.encode())
        page_urls[name] = versioned(path, js.encode())
        print(key, 'body', len(body), 'js', len(js.encode()))
    gen = '\n'.join('.' + names[k] + '{' + css_url(';'.join(re.sub(r'\s*:\s*', ':', d, count=1) for d in k.split(';'))) + '}' for k in sorted(classes, key=lambda k: names[k]))
    base = open(SRC + '/css/base.css').read() if os.path.exists(SRC + '/css/base.css') else ''
    resp = open(SRC + '/css/responsive.css').read() if os.path.exists(SRC + '/css/responsive.css') else ''
    auto = mobile_rules([(k, names[k]) for k in sorted(classes, key=lambda k: names[k])])
    base = css_url(base)
    app = ('/* Cléo · feuille de style (générée par tools/build.py : src/css/base.css, styles communs des pages, '
           'classes tirées des maquettes, puis src/css/responsive.css) */\n' + base + '\n/* styles communs des pages */\n' +
           '\n'.join(css_url(r) for r in common) + '\n/* classes tirées des maquettes */\n' + gen + '\n/* sous 700 px : variantes resserrées, calculées depuis les classes ci-dessus */\n' + auto + '\n' + resp)
    open(OUT + '/assets/css/app.css', 'w').write(app)
    print('classes', len(classes), 'app.css', len(app.encode()))
    idx = open(SRC + '/index.html').read().replace('{{PRE}}', PRE)
    idx = idx.replace('{{MASCOT}}', mascot_url).replace('{{STYLES}}', versioned('assets/css/app.css', app.encode()))
    idx = idx.replace('{{HOME_SCRIPT}}', page_urls['Main.dc.html']).replace('{{PAGE_SCRIPTS}}', json.dumps(page_urls))
    idx = re.sub(r'(?:assets/(?:js|data)/[\w-]+|src/component)\.js(?=")', lambda m: versioned(m[0], (root / m[0]).read_bytes()), idx)
    idx = idx.replace('{{BUILD}}', hashlib.sha256(idx.encode()).hexdigest()[:12])
    open(OUT + '/index.html', 'w').write(idx)


main()
