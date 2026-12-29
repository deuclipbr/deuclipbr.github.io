"""Assuntos em alta no Google Trends Brasil, do mais buscado para o menos: python tendencias.py"""
import urllib.request, xml.etree.ElementTree as X
H = '{https://trends.google.com/trending/rss}'
r = X.fromstring(urllib.request.urlopen('https://trends.google.com/trending/rss?geo=BR', timeout=30).read())
L = [(int(''.join(c for c in i.findtext(H+'approx_traffic', '0') if c.isdigit()) or 0), i) for i in r.iter('item')]
assert L, 'feed do Google Trends veio vazio'
for n, i in sorted(L, key=lambda x: -x[0]):
    print(f"{n:>8}+  {i.findtext('title')}  ({i.findtext('pubDate')})")
    for k in i.findall(H+'news_item'):
        print(f"            - {k.findtext(H+'news_item_title')} | {k.findtext(H+'news_item_source')} | {k.findtext(H+'news_item_url')}")
