# affiche l'arbre (balises + style) d'un passage de src/pages/<page>/body.html
import sys,re
from html.parser import HTMLParser
page, start_pat, maxdepth = sys.argv[1], sys.argv[2], int(sys.argv[3])
maxlines = int(sys.argv[4]) if len(sys.argv)>4 else 80
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','pages',page,'body.html')).read()
i=s.index(start_pat)
VOID={'img','input','br','hr','path','circle','rect','line','stop','polyline','polygon','ellipse','use','meta','link','source'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.d=0; s.n=0; s.done=False
    def handle_starttag(s,t,a):
        if s.done: return
        a=dict(a)
        if s.d<=maxdepth and s.n<maxlines and t not in ('path','circle','rect','line','stop','span','b','svg') :
            print('  '*s.d+t+(' #'+a['id'] if 'id' in a else '')+(' .'+a['class'] if 'class' in a else '')+' '+ (a.get('style') or '')[:170] + (' list='+a['list'] if 'list' in a else '')+(' v='+a['value'] if 'value' in a and t=='sc-if' else ''))
            s.n+=1
        if t not in VOID: s.d+=1
    def handle_endtag(s,t):
        if s.done: return
        if t not in VOID: s.d-=1
        if s.d<=0: s.done=True
    def handle_data(s,d):
        if s.done: return
        if s.d<=maxdepth+1 and d.strip() and s.n<maxlines: print('  '*s.d+'«'+d.strip()[:60]+'»'); s.n+=1
P().feed(s[i:])
