"""mapa.json -> mapa/*.jpg|webp + mapa.js. Uso: python mapa.py PASTA
{"relevo": [{"nome":"longe","z":7,"lon":[-95,-62],"lat":[8,36]}],   relevo colorido (z7 = países, z10 = região)
 "sat": {"lon":[-75.36,-74.94],"lat":[19.82,20.28],"meses":[[2026,12],[2026,2]],"mar_abaixo":1500},   satélite Sentinel-2, opcional
 "paises": {"cuba":"Cuba"}}   nome em inglês do Natural Earth"""
import sys, os, io, json, re, tarfile, urllib.request as U, numpy as np, concurrent.futures as cf
from PIL import Image
os.chdir(sys.argv[1]); J = json.load(open('mapa.json')); os.makedirs('mapa', exist_ok=True); M = 20037508.34
mx = lambda lon: (lon+180)/360
my = lambda lat: .5-np.log(np.tan(np.pi/4+np.radians(lat)/2))/2/np.pi
def pega(u):
    for k in range(3):
        try: return U.urlopen(u, timeout=25).read()
        except Exception as e: err = e
    raise err
def relevo(nome, z, lon, lat):
    n = 2**z; x0, x1 = int(mx(lon[0])*n), int(mx(lon[1])*n); y0, y1 = int(my(lat[1])*n), int(my(lat[0])*n); c = x1-x0+1
    assert c*(y1-y0+1) <= 220, f'{nome}: área grande demais para z={z}, use z menor'
    with cf.ThreadPoolExecutor(8) as ex: T = list(ex.map(lambda p: np.array(Image.open(io.BytesIO(pega(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{p[0]%n}/{p[1]}.png'))).convert('RGB')).astype(float), [(x, y) for y in range(y0, y1+1) for x in range(x0, x1+1)]))
    a = np.vstack([np.hstack(T[i*c:(i+1)*c]) for i in range(y1-y0+1)]); h = a[..., 0]*256+a[..., 1]+a[..., 2]/256-32768
    gy, gx = np.gradient(h, 40075016/n/256); e = 5 if z < 9 else 2.2
    s = np.clip((1-e*gx*.7-e*gy*.7)/np.sqrt(1+(e*gx)**2+(e*gy)**2), .35, 1.5)[..., None]
    k = np.clip(h/1500, 0, 1)[..., None]; terra = np.array([222,199,150])*(1-k)+np.array([176,132,84])*k
    d = np.clip(-h/4500, 0, 1)[..., None]**.5; mar = np.array([72,150,160])*(1-d)+np.array([16,52,74])*d
    Image.fromarray(np.clip(np.where(h[..., None] > 0, terra*s, mar*(.75+.25*s)), 0, 255).astype('uint8')).save(f'mapa/{nome}.jpg', quality=88)
    return [x0/n, y0/n, (x1+1)/n, (y1+1)/n]
def sat(lon, lat, meses, mar_abaixo=0):
    # shortcut: usa uma única quadrícula de ~110 km; para área maior, juntar quadrículas
    import mgrs, rasterio; from rasterio.vrt import WarpedVRT; from rasterio.windows import from_bounds; from rasterio.enums import Resampling
    q = mgrs.MGRS().toMGRS(sum(lat)/2, sum(lon)/2, MGRSPrecision=0); z, b, s = re.match(r'(\d+)(\w)(\w\w)', q).groups()
    B = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'; P = [f'sentinel-s2-l2a-cogs/{int(z)}/{b}/{s}/{a}/{m}/' for a, m in meses]
    ids = [p+i for p in P for i in sorted(set(re.findall(r'S2[A-D]_\w+?_L2A', pega(f'{B}?list-type=2&delimiter=/&prefix={p}').decode())))]
    def nota(i):
        try: p = json.loads(pega(f'{B}{i}/{i.split("/")[-1]}.json'))['properties']; return p['eo:cloud_cover']+p.get('s2:nodata_pixel_percentage', 0), i
        except Exception: return 999, i
    with cf.ThreadPoolExecutor(8) as ex: op = sorted(ex.map(nota, ids))[:4]
    X = lambda v: (mx(v)*2-1)*M; Y = lambda v: (1-my(v)*2)*M; bb = (X(lon[0]), Y(lat[0]), X(lon[1]), Y(lat[1])); w = 3400; h = int(w*(bb[3]-bb[1])/(bb[2]-bb[0]))
    def le(i, w, h):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(f'{B}{i}/TCI.tif') as d, WarpedVRT(d, crs='EPSG:3857', resampling=Resampling.bilinear) as v:
            return v.read(window=from_bounds(*bb, v.transform), out_shape=(3, h, w), boundless=False).transpose(1, 2, 0).astype(float)
    # a nota de nuvens é da quadrícula inteira: mede de novo só no recorte (branco = nuvem, preto = sem dado)
    with cf.ThreadPoolExecutor(4) as ex: rec = list(ex.map(lambda o: (lambda a: ((a.min(2) > 215).mean()+(a.sum(2) == 0).mean(), o[1]))(le(o[1], 340, h//10)), op))
    ruim, i = min(rec); print('satélite:', i.split('/')[-1], 'nuvem/vazio no recorte: %.1f%%' % (ruim*100)); a = le(i, w, h); vazio = a.sum(2) == 0
    if mar_abaixo:  # só há mar abaixo do recorte: completa com a cor média dele
        c = a[-200:].mean(axis=(0, 1)); k = np.linspace(0, 1, 250)[:, None, None]; a[-250:] = a[-250:]*(1-k)+c*k; a = np.vstack([a, np.broadcast_to(c, (mar_abaixo, w, 3))]); vazio = np.vstack([vazio, np.zeros((mar_abaixo, w), bool)])
    H = len(a); e = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1])/350, 0, 1); al = np.minimum(e(H)[:, None], e(w)[None])*255*~vazio
    Image.fromarray(np.dstack([np.clip(255*(a/255*1.35)**.85, 0, 255), al]).astype('uint8')).save('mapa/sat.webp', quality=88)
    y0 = my(lat[1]); return [mx(lon[0]), float(y0), mx(lon[1]), float(y0+(mx(lon[1])-mx(lon[0]))*H/w)]
def paises(nomes):
    t = tarfile.open(fileobj=io.BytesIO(pega('https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz'))); d = json.load(t.extractfile('package/countries-10m.json'))
    s, o = d['transform']['scale'], d['transform']['translate']; G = {g['properties']['name']: g for g in d['objects']['countries']['geometries']}
    def arco(i): p = np.cumsum(d['arcs'][i if i >= 0 else ~i], axis=0)*s+o; return p if i >= 0 else p[::-1]
    r = {}
    for k, n in nomes.items():
        assert n in G, f'país não encontrado: {n}. Parecidos: {[x for x in G if n[:4].lower() in x.lower()]}'
        g = G[n]; r[k] = [[[round(mx(x), 7), round(float(my(min(max(y, -85), 85))), 7)] for x, y in np.vstack([arco(i) for i in p[0]])] for p in ([g['arcs']] if g['type'] == 'Polygon' else g['arcs'])]
    return r
geo = {r['nome']: relevo(**r) for r in J['relevo']}
if J.get('sat'): geo['sat'] = sat(**J['sat'])
open('mapa.js', 'w').write(f'window.GEO={json.dumps(geo)};window.POL={json.dumps(paises(J["paises"]))};'); print(geo)
