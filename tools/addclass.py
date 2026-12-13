"""Ajoute une classe sémantique à une balise de src/pages/<page>/body.html, repérée par un extrait unique de la balise.
Usage en module : addclass(page, extrait, classe, n=1) ; n = nombre d'occurrences attendues."""
import os, re
def addclass(page, snippet, cls, n=1):
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'pages', page, 'body.html')
    s = open(p).read()
    idx = [m.start() for m in re.finditer(re.escape(snippet), s)]
    assert len(idx) == n, (page, snippet[:50], len(idx))
    for i in reversed(idx):
        a = s.rfind('<', 0, i + 1); b = s.index('>', i)
        tag = s[a:b + 1]
        assert '\n' not in tag[:5]
        cm = re.search(r'\sclass="([^"]*)"', tag)
        if cm:
            if cls in cm.group(1).split(): continue
            new = tag[:cm.start()] + ' class="' + cm.group(1) + ' ' + cls + '"' + tag[cm.end():]
        else:
            m = re.match(r'<[\w-]+', tag); new = tag[:m.end()] + ' class="' + cls + '"' + tag[m.end():]
        s = s[:a] + new + s[b + 1:]
    open(p, 'w').write(s)
