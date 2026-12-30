"""voz/voz.json + efeitos.json -> dados.js (cenas, palavras, legendas) + som.wav. Uso: python montar.py PASTA CLIMA
CLIMA é a trilha (guerra, tensao, misterio, tristeza, esperanca, esporte, economia, alegre, historia): ver trilha.py.
efeitos.json: lista de [tipo, cena, "palavra", ajuste em segundos, volume]; tipos: pop, sopro, papel, grave. Palavra "" = início da cena."""
import sys, os, json, re, subprocess, numpy as np, soundfile as sf
from trilha import trilha
CLIMA = sys.argv[2] if len(sys.argv) > 2 else ''
os.chdir(sys.argv[1]); V = json.load(open('voz/voz.json')); SR = 48000; t = 0; C = []; caps = []
NAO_FECHA = {'o','a','os','as','um','uma','de','da','do','das','dos','em','na','no','nas','nos','se','e','que','por','com','estados','reino'}
for i, L in enumerate(V):
    pos = 0; ws = []; p = {}
    for w, a, d in L['words']:
        k = L['text'].index(w, pos); pos = k+len(w); m = re.match(r'[.,:;?!"”)]*', L['text'][pos:]).group()
        ws.append([w+m, t+a, t+a+d, bool(m)]); p.setdefault(w.split()[-1], round(a, 3))
    fim = ws[-1][2] + .4 + (2.4 if i == len(V)-1 else 0)
    C.append(dict(ini=round(t, 3), fim=round(fim, 3), p=p)); g = []
    for j, x in enumerate(ws):
        g.append(x)
        if x[3] or j == len(ws)-1 or (len(' '.join(y[0] for y in g)) > 13 and x[0].lower() not in NAO_FECHA): caps.append(g); g = []
    t = fim
TOT = round(t*24)/24; C[-1]['fim'] = TOT
K = [dict(a=round(g[0][1]-.05, 3), b=round(min(g[-1][2]+.5, caps[n+1][0][1]-.05 if n+1 < len(caps) else TOT), 3), w=[[x[0], round(x[1]-.05, 3)] for x in g]) for n, g in enumerate(caps)]
open('dados.js', 'w').write(f'window.DUR={TOT};window.CENAS={json.dumps(C, ensure_ascii=False)};window.CAPS={json.dumps(K, ensure_ascii=False)};')
N = int(TOT*SR); voz = np.zeros(N); fx = np.zeros(N); R = np.random.default_rng(3); tt = np.arange(N)/SR; T = lambda d: np.arange(int(d*SR))/SR
def add(b, x, at, g):
    s = max(0, int(at*SR)); e = min(N, s+len(x)); b[s:e] += x[:e-s]*g
for i, c in enumerate(C):
    add(voz, np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'voz/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-']), np.float32).astype(float), c['ini'], 1)
SOM = dict(pop=lambda x=T(.12): np.sin(2*np.pi*(420*x+900*x*x))*np.exp(-x*35),
    sopro=lambda x=T(2.4): np.convolve(R.standard_normal(len(x)), np.ones(24)/24, 'same')*np.sin(np.pi*x/2.4)**2,
    papel=lambda x=T(.22): np.diff(R.standard_normal(len(x)), prepend=0)*np.exp(-x*16),
    grave=lambda x=T(.7): np.sin(2*np.pi*(45*x+5*(1-np.exp(-x*20))))*np.exp(-x*6))
for tipo, i, w, aj, vol in json.load(open('efeitos.json')): add(fx, SOM[tipo](), C[i]['ini']+(C[i]['p'][w] if w else 0)+aj, vol)
# mistura: a música abaixa enquanto alguém fala, volta nas pausas, e perde um pouco da faixa da voz (1-4 kHz)
m = trilha(CLIMA, TOT-3.6, TOT); F = np.fft.rfft(m, axis=0); h = np.fft.rfftfreq(N, 1/SR); F *= (1-.4*np.exp(-(np.log2(np.maximum(h, 1)/2000)/1)**2))[:, None]; m = np.fft.irfft(F, N, axis=0)
def media(x, k):  # np.convolve(x, k, 'same') por FFT: com janela de 24 mil amostras, a versão direta leva minutos
    n = 2**int(np.ceil(np.log2(len(x)+len(k)))); a = (len(k)-1)//2; return np.fft.irfft(np.fft.rfft(x, n)*np.fft.rfft(k, n), n)[a:a+len(x)]
fala = media((media(np.abs(voz), np.ones(2400)/2400) > .01).astype(float), np.hanning(24000)/np.hanning(24000).sum())
voz *= .1/np.sqrt((voz[np.abs(voz) > .01]**2).mean()); mus = m*(10**(-9/20)*(1-fala)+10**(-17/20)*fala)[:, None]
x = voz[:, None]+mus+fx[:, None]*.4; sf.write('som.wav', x/np.abs(x).max()*.95, SR)
print('duração', TOT); [print(i, c['ini'], c['p']) for i, c in enumerate(C)]
