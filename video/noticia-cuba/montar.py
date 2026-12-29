"""Monta index.html, a mistura de som e o bundle 3D a partir de voz/voz.json."""
import json, os, re, subprocess, math, random, array, wave, html
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = json.load(open('voz/voz.json')); GAP = .3
DEST = {'atacaram','Cuba','Havana','32 bombas','drones','nega','ferida','rompeu','inaceitável','Rússia','China','ONU','terminamos','DeuClip','Notícias','28 de dezembro'}
ROT = [("ESTADOS UNIDOS x CUBA",""),("PORTO DE HAVANA","28 de dezembro de 2026"),("SEGUNDO TRUMP","Cuba nega a acusação"),("SEGUNDO CUBA","EUA dizem que havia ameaça"),("RELAÇÕES ROMPIDAS","anúncio de Havana"),("LULA","em carta à ONU"),("CONSELHO DE SEGURANÇA","29/12, 12h (Brasília)"),("DONALD TRUMP","tradução livre"),("@deuclipnoticias","")]
t = 0.0; cenas = []; caps = []
for i, L in enumerate(V):
    fim = L['words'][-1][1] + L['words'][-1][2]; dur = fim + GAP + (1.3 if i == len(V)-1 else 0)
    cenas.append(dict(ini=round(t,3), fim=round(t+dur,3), p={}))
    pos = 0; ws = []
    for w, a, d in L['words']:
        k = L['text'].index(w, pos); pos = k + len(w); m = re.match(r'[.,:?!]*', L['text'][pos:]).group()
        ws.append((w, m, t+a, t+a+d)); cenas[-1]['p'].setdefault(w.split()[-1], round(t+a,3))
    g = []
    for j, x in enumerate(ws):
        g.append(x)
        if x[1] or len(' '.join(y[0] for y in g)) > 15 or j == len(ws)-1:
            caps.append(g); g = []
    t += dur
TOT = math.ceil(t*30)/30; cenas[-1]['fim'] = TOT + 1
# som: voz + pulso grave + impacto a cada cena
SR = 44100; N = int(TOT*SR); mix = [0.0]*N; random.seed(3)
for i, c in enumerate(cenas):
    raw = array.array('h', subprocess.check_output(['ffmpeg','-v','error','-i',f'voz/{i}.mp3','-ac','1','-ar',str(SR),'-f','s16le','-']))
    s = int(c['ini']*SR); lim = int((V[i]['words'][-1][1]+V[i]['words'][-1][2]+.15)*SR)
    for k, x in enumerate(raw[:lim]):
        if s+k < N: mix[s+k] += x/32768*1.5
    for k in range(int(.9*SR)):
        if s+k < N:
            x = k/SR; mix[s+k] += .3*math.sin(2*math.pi*(42*x+5*(1-math.exp(-x*20))))*math.exp(-x*5)
            if k < .3*SR: mix[s+k] += .05*random.uniform(-1,1)*math.exp(-x*14)
for k in range(N):
    x = k/SR; env = min(1, x*2, (TOT-x)*1.2)
    mix[k] += env*(.035*math.sin(2*math.pi*55*x)+.022*math.sin(2*math.pi*82.4*x)+.016*math.sin(2*math.pi*65.4*x*2)*(.5+.5*math.sin(2*math.pi*.25*x)) + .05*math.sin(2*math.pi*110*x)*math.exp(-((x*2)%1)*12))
with wave.open('assets/som.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(array.array('h',[int(31000*math.tanh(v)) for v in mix]).tobytes())
subprocess.check_call(['node','src/empacotar.mjs'])
H = []; J = []
for i, c in enumerate(cenas):
    a, b = ROT[i]; f = min(c['fim'], TOT)
    H.append(f'<div class="rot clip" id="rot{i}" data-start="{c["ini"]}" data-duration="{f-c["ini"]:.3f}" data-track-index="2"><b id="rb{i}">{html.escape(a)}</b>' + (f'<i id="ri{i}">{html.escape(b)}</i>' if b else '') + '</div>')
    if i: J.append(f'tl.fromTo("#rot{i} > *",{{opacity:0,y:24}},{{opacity:1,y:0,duration:.3,stagger:.1,ease:"power3.out"}},{c["ini"]+(0 if i else 0)+.1:.3f});')
for n, g in enumerate(caps):
    a = g[0][2]-.04; b = min(g[-1][3]+.28, caps[n+1][0][2]-.04 if n+1 < len(caps) else TOT)
    if n == len(caps)-1: b = g[-1][3]+.6
    H.append(f'<div class="cap clip" id="c{n}" data-start="{a:.3f}" data-duration="{b-a:.3f}" data-track-index="3">' + ' '.join(f'<span id="c{n}w{k}" class="{"d" if x[0] in DEST else ""}">{html.escape(x[0]+x[1])}</span>' for k, x in enumerate(g)) + '</div>')
    for k, x in enumerate(g):
        if k: J.append(f'tl.fromTo("#c{n}w{k}",{{opacity:0}},{{opacity:1,duration:.08}},{x[2]-.04:.3f});')
fim = cenas[-1]['ini']
open('index.html','w').write(f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>DeuClip - EUA x Cuba</title>
<script src="assets/gsap.min.js"></script><script src="assets/cena.js"></script>
<style>
@font-face{{font-family:"Archivo Black";src:url("assets/fonts/archivo-black-latin-400-normal.woff2") format("woff2")}}
@font-face{{font-family:"Inter";font-weight:800;src:url("assets/fonts/inter-latin-800-normal.woff2") format("woff2")}}
*{{box-sizing:border-box;margin:0}} body{{width:1080px;height:1920px;overflow:hidden;background:#0b0807}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:"Inter";font-weight:800;color:#FFF1DC}}
#tela{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
.rot{{position:absolute;left:120px;top:296px;width:768px;text-align:center}}
.rot b{{display:inline-block;font-family:"Archivo Black";font-weight:400;font-size:42px;background:#FF4B1F;color:#15110E;padding:10px 24px;border-radius:12px}}
.rot i{{display:table;font-style:normal;font-size:32px;margin:10px auto 0;padding:4px 18px;border-radius:10px;background:#15110E}}
.cap{{position:absolute;left:110px;top:1140px;width:788px;text-align:center;font-size:50px;line-height:1.25;white-space:nowrap}}
.cap span{{display:inline-block;padding:2px 8px;border-radius:12px}} .cap .d{{background:#FFC917;color:#15110E;padding:2px 16px}}
#marca{{position:absolute;left:144px;top:395px;width:720px}} #logo{{width:720px;display:block}}
#fontes{{position:absolute;left:120px;top:1010px;width:768px;text-align:center;font-size:28px;line-height:1.4}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOT:.3f}" data-width="1080" data-height="1920">
<canvas id="tela" width="1080" height="1920"></canvas>
{chr(10).join(H)}
<div class="clip" id="marca" data-start="{fim}" data-duration="{TOT-fim:.3f}" data-track-index="6"><img id="logo" src="assets/logo-dc.png" alt=""></div>
<div class="clip" id="fontes" data-start="{fim}" data-duration="{TOT-fim:.3f}" data-track-index="4">Fontes: AP, NPR, CBC, SBT News<br>Informações até 29/12/2026</div>
<audio id="som" src="assets/som.wav" data-start="0" data-duration="{TOT:.3f}" data-track-index="5" data-volume="1"></audio>
</div>
<script>
const desenhar = Cena.iniciar(document.getElementById("tela"), {json.dumps(cenas,ensure_ascii=False)});
const tl = gsap.timeline({{paused:true}});
const rel = {{t:0}};
tl.to(rel,{{t:{TOT:.3f},duration:{TOT:.3f},ease:"none",onUpdate:()=>desenhar(rel.t)}},0);
{chr(10).join(J)}
tl.fromTo("#logo",{{scale:.2,rotation:-14}},{{scale:1,rotation:0,duration:.6,ease:"back.out(1.6)"}},{fim});
tl.to("#logo",{{scale:1.05,duration:{TOT-fim-.6:.3f},ease:"none"}},{fim+.6:.3f});
desenhar(0);
window.addEventListener("hf-seek",(e)=>desenhar(e.detail.time));
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
</script></body></html>''')
print('duracao', TOT); print([(c['ini'],c['p']) for c in cenas])
