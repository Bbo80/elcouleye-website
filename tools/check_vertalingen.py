#!/usr/bin/env python3
"""Controleert of elke Nederlandse tekst op de website een vertaling (FR/EN/DE) heeft in TR.

Gebruik:  python3 tools/check_vertalingen.py
Geeft de ontbrekende of onvolledige vertalingen terug en eindigt met code 1 als er iets ontbreekt.
"""
import json, re, sys, html
from html.parser import HTMLParser

SRC = open(sys.argv[1] if len(sys.argv) > 1 else 'index.html', encoding='utf-8').read()
i = SRC.index('const TR='); j = SRC.index('};', i) + 1
TR = json.loads(SRC[i + 9:j])

# Eigennamen, adressen en merknamen die niet vertaald hoeven te worden
NAMEN = set('''Heyd · Durbuy|El Couleye|Facebook|info@elcouleye.be|El Couleye 25, 6941 Heyd (Durbuy)|Aisne|Bomal-sur-Ourthe|Barvaux-sur-Ourthe|La Marmite des Trolls|Restaurant|L'Étable|Au Romain|Brasserie|Le Lignely|Wéris|Château Fort de Logne|Chocolatier Defroidmont|Five Nations Golf Club|Ninglinspo, Aywaille|Adventure Valley, Durbuy|Parc Chlorophylle, Manhay|Parc des Topiaires, Durbuy|Plopsa Coo|Le Monde Sauvage, Aywaille|Parc à gibier, La Roche|Forestia, Theux|Natuurhuisje|Micazu|Vakantiewoningen in België|Midweek|Booking.com|Google|Bar|Carport|Nederlands|Français|English|Deutsch'''.split('|'))

teksten = []
body = SRC[SRC.index('<body>'):SRC.index('<script>', SRC.index('<body>'))]
class P(HTMLParser):
    skip = 0
    def handle_starttag(s, t, a):
        if t in ('svg', 'style', 'script'): s.skip += 1
        for k, v in a:
            if k in ('alt', 'placeholder', 'aria-label', 'title') and v: teksten.append(('HTML-attribuut', v))
    def handle_endtag(s, t):
        if t in ('svg', 'style', 'script'): s.skip -= 1
    def handle_data(s, d):
        t = d.strip()
        if s.skip == 0 and t and re.search('[a-zà-ÿ]{3}', t): teksten.append(('HTML', t))
P(convert_charrefs=True).feed(body)

script = SRC[j:]
for m in re.finditer(r"\bt\('((?:[^'\\]|\\.)*)'", script): teksten.append(('script t()', m.group(1)))
for m in re.finditer(r"\?'((?:[^'\\]|\\.)*)':'((?:[^'\\]|\\.)*)'", script):
    for g in m.groups():
        if ' ' in g: teksten.append(('script', g))  # alleen zinnen, geen technische codes
k = SRC.index('const PHOTOS='); P_ = json.loads(SRC[k + 13:SRC.index('];', k) + 1])
teksten += [('fotobijschrift', p[2]) for p in P_]
teksten += [('tarief', m.group(1)) for m in re.finditer(r"\bl:'([^']+)'", SRC)]
teksten += [('filter/optie', m.group(1)) for m in re.finditer(r"\['\w+','([^']+)'\]", SRC[SRC.index('const CATS='):SRC.index(';', SRC.index('const CATS='))])]
teksten += [('verblijf', m.group(1)) for m in re.finditer(r"label:'([^']+)'", SRC)]

fout = []
gezien = set()
for bron, t in teksten:
    t = t[16:] if t.startswith('Foto vergroten: ') else t
    if t in gezien or t in NAMEN or not re.search('[A-Za-zÀ-ÿ]', t): continue
    gezien.add(t)
    if t not in TR:
        fout.append(f'ONTBREEKT  [{bron}] {t}')
    elif len(TR[t]) != 3 or any(not x.strip() for x in TR[t]):
        fout.append(f'ONVOLLEDIG [{bron}] {t}')

if fout:
    print('\n'.join(fout)); print(f'\n{len(fout)} tekst(en) zonder volledige vertaling.'); sys.exit(1)
print(f'OK: alle {len(gezien)} teksten hebben een Franse, Engelse en Duitse vertaling.')
