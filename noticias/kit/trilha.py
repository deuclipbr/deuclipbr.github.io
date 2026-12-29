"""Trilhas originais de orquestra, compostas em código e tocadas com o FluidR3 (licença MIT): sem direitos de terceiros.
trilha(clima, fim, total) devolve áudio estéreo; o último acorde cai no segundo `fim`. Ouvir todas: python trilha.py PASTA"""
import sys, os, subprocess, tempfile, mido, numpy as np, soundfile as sf
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
PIANO, CELESTA, GLOCK, MARIMBA, VIOLAO, BAIXO, CELLO, TREMOLO, PIZZ, HARPA, TIMPANO, CORDAS, LENTAS, CORO, TROMBONE, TROMPA, METAIS, OBOE, CLARINETE, FLAUTA, ASSOBIO, TAIKO = 0, 8, 9, 12, 24, 33, 42, 44, 45, 46, 47, 48, 49, 52, 57, 60, 61, 68, 71, 73, 78, 116
m, M = (0, 3, 7), (0, 4, 7)
# camada: (padrão, instrumento, oitava, volume 0-127, entra em, sai em) com entrada e saída como fração da música
# melodia: por compasso, (tempo, grau do acorde 0-2 ou +3 por oitava, duração)
CLIMAS = {
 'guerra': dict(uso='guerra, ataque, conflito armado', bpm=84, ac=[(38,m),(34,M),(31,m),(33,M)], cam=[('nota',CORDAS,0,62,0,1),('ostinato',CORDAS,1,50,0,1),('tambor',TAIKO,0,62,.12,1),('acorde',TROMPA,1,54,.3,1),('tambor2',TIMPANO,0,66,.45,1),('acorde',CORO,2,58,.6,1),('melodia',TROMBONE,1,58,.6,1)], mel=[[(0,0,3),(3,1,1)],[(0,2,4)],[(0,1,2),(2,0,2)],[(0,2,4)]]),
 'tensao': dict(uso='política, diplomacia, crise, justiça, segurança', bpm=76, ac=[(33,m),(29,M),(38,m),(28,M)], cam=[('nota',LENTAS,0,58,0,1),('pulso',PIANO,1,46,0,1),('acorde',TREMOLO,2,40,.2,1),('ostinato',PIZZ,2,50,.35,1),('acorde',TROMPA,1,44,.65,1),('tambor',TIMPANO,0,48,.65,1)], mel=[]),
 'misterio': dict(uso='curiosidade, mistério, "por que...?", natureza estranha', bpm=92, ac=[(40,m),(36,M),(33,m),(35,M)], cam=[('ostinato',PIZZ,1,60,0,1),('nota',LENTAS,0,46,0,1),('melodia',CELESTA,3,56,.1,1),('melodia',CLARINETE,2,46,.4,1),('acorde',LENTAS,1,44,.5,1),('arpejo',HARPA,1,44,.65,1)], mel=[[(0,0,1),(1.5,1,.5),(2,2,1.5)],[(0,1,1),(1.5,2,.5),(2,3,1.5)],[(0,2,2),(2.5,1,1)],[(0,1,3)]]),
 'tristeza': dict(uso='tragédia, acidente, desastre, luto', bpm=60, ac=[(33,m),(29,M),(36,M),(31,M)], cam=[('arpejo',PIANO,2,46,0,1),('nota',LENTAS,0,46,.1,1),('acorde',LENTAS,1,50,.25,1),('melodia',CELLO,1,62,.4,1),('acorde',CORO,2,38,.7,1)], mel=[[(0,2,3),(3,1,1)],[(0,1,4)],[(0,2,2),(2,1,2)],[(0,1,4)]]),
 'esperanca': dict(uso='ciência, saúde, espaço, conquista, boa notícia', bpm=88, ac=[(38,M),(33,M),(35,m),(31,M)], cam=[('arpejo',PIANO,2,52,0,1),('nota',LENTAS,0,48,.1,1),('acorde',CORDAS,1,48,.3,1),('ostinato',CORDAS,2,38,.45,1),('melodia',TROMPA,1,58,.6,1),('melodia',GLOCK,3,40,.6,1),('tambor2',TIMPANO,0,46,.75,1)], mel=[[(0,0,2),(2,1,2)],[(0,2,4)],[(0,1,2),(2,2,2)],[(0,3,4)]]),
 'esporte': dict(uso='futebol, olimpíada, disputa, recorde', bpm=116, ac=[(40,m),(36,M),(31,M),(38,M)], cam=[('ostinato',CORDAS,1,56,0,1),('nota',BAIXO,0,60,.1,1),('bateria',0,0,58,.2,1),('melodia',METAIS,2,54,.4,1),('acorde',TROMPA,1,50,.5,1),('tambor',TAIKO,0,52,.6,1)], mel=[[(0,0,1),(1,1,1),(2,2,2)],[(0,2,3),(3,1,1)],[(0,1,1),(1,2,1),(2,3,2)],[(0,2,4)]]),
 'economia': dict(uso='dinheiro, preços, empresas, tecnologia, consumo', bpm=104, ac=[(33,m),(28,m),(29,M),(31,M)], cam=[('ostinato',MARIMBA,2,54,0,1),('nota',BAIXO,0,56,.1,1),('pulso',PIZZ,1,48,.2,1),('chocalho',0,0,38,.25,1),('acorde',LENTAS,1,44,.45,1),('melodia',PIANO,2,48,.6,1)], mel=[[(0,2,.5),(1,1,.5),(2,2,1)],[(0,1,.5),(1,0,.5),(2,1,1)],[(0,2,.5),(1,3,.5),(2,2,1)],[(0,1,3)]]),
 'alegre': dict(uso='cultura, festa, bichos, comida, viral leve', bpm=112, ac=[(36,M),(33,m),(29,M),(31,M)], cam=[('arpejo',VIOLAO,2,58,0,1),('nota',BAIXO,0,56,.08,1),('chocalho',0,0,42,.15,1),('melodia',ASSOBIO,3,42,.3,1),('ostinato',MARIMBA,2,42,.5,1),('melodia',GLOCK,3,36,.65,1)], mel=[[(0,2,1),(1,3,1),(2,2,1.5)],[(0,1,1),(1,2,1),(2,1,1.5)],[(0,2,1),(1,3,1),(2,4,1.5)],[(0,2,3)]]),
 'historia': dict(uso='história, aniversário de fato, descoberta antiga, monarquia', bpm=72, ac=[(38,m),(36,M),(34,M),(33,M)], cam=[('arpejo',HARPA,2,56,0,1),('nota',LENTAS,0,48,0,1),('melodia',OBOE,2,56,.2,.65),('acorde',CORDAS,1,46,.35,1),('acorde',CORO,2,42,.6,1),('melodia',TROMPA,1,58,.65,1),('tambor',TIMPANO,0,44,.7,1)], mel=[[(0,0,2),(2,1,1),(3,2,1)],[(0,2,3)],[(0,1,2),(2,2,2)],[(0,1,4)]]),
}
def eventos(c, comp):  # (tempo em batidas, duração, canal, nota, força)
    E = []; canal = [x for x in range(16) if x != 9]; prog = {}
    for k, (tipo, inst, oit, vol, a, b) in enumerate(c['cam']):
        ch = 9 if tipo in ('bateria', 'chocalho') else canal[k]; prog[ch] = 48 if tipo == 'bateria' else inst
        for i in range(comp):
            p = i/comp
            if not a <= p < b: continue
            v = vol*(.72+.28*p)*min(1, .6+.4*(p-a)*comp/2) ; r, q = c['ac'][i % 4]; t = 4*i
            def n(g, extra=0): return r+q[g % 3]+12*(g//3)+12*(oit+extra)
            def poe(dt, d, nota, f=1): E.append((t+dt, d, ch, int(nota), int(max(1, min(127, v*f)))))
            if tipo == 'nota': poe(0, 3.9, n(0)); 
            elif tipo == 'acorde': [poe(0, 3.95, n(g)) for g in (0, 1, 2)]
            elif tipo == 'pulso': [poe(j, .5, n(0), 1 if j == 0 else .75) for j in range(4)]
            elif tipo == 'ostinato': [poe(j/2, .3, n((0,2,1,2,3,2,1,2)[j]), 1 if j % 4 == 0 else .78) for j in range(8)]
            elif tipo == 'arpejo': [poe(j/2, 1.2, n((0,1,2,3,4,3,2,1)[j]), 1 if j == 0 else .8) for j in range(8)]
            elif tipo == 'melodia': [poe(dt, d, n(g)) for dt, g, d in c['mel'][i % 4]]
            elif tipo == 'tambor': [poe(dt, 1, 38 if inst == TAIKO else r, f) for dt, f in ((0,1),(2.5,.6),(3,.75))]
            elif tipo == 'tambor2': [poe(dt, .8, r+(12 if r < 36 else 0), f) for dt, f in ((0,1),(3.5,.55))]
            elif tipo == 'bateria': [poe(dt, .3, x, f) for dt, x, f in ((0,36,1),(1,38,.7),(2,36,.9),(2.5,36,.6),(3,38,.8))]
            elif tipo == 'chocalho': [poe(j/2, .2, 70, 1 if j % 2 else .6) for j in range(8)]
    r, q = c['ac'][0]  # acorde final, com o tambor e as camadas que fecham a música
    for k, (tipo, inst, oit, vol, a, b) in enumerate(c['cam']):
        if b == 1 and tipo in ('nota', 'acorde', 'arpejo', 'tambor', 'tambor2'):
            for g in ((0,) if tipo not in ('acorde', 'arpejo') else (0, 1, 2)): E.append((4*comp, 6, canal[k], (38 if inst == TAIKO else r)+(q[g]+12*oit if 'tambor' not in tipo else 0), int(vol)))
    return E, prog
def trilha(clima, fim, total, sr=48000):
    if clima not in CLIMAS: sys.exit(f'clima desconhecido: {clima!r}. Opções:\n' + '\n'.join(f'  {k}: {v["uso"]}' for k, v in CLIMAS.items()))
    c = CLIMAS[clima]; comp = max(4, round(fim*c['bpm']/240)); bpm = comp*240/fim; E, prog = eventos(c, comp); L = []
    for t, d, ch, n, v in E: L += [(t, 1, 'note_on', ch, n, v), (t+d, 0, 'note_off', ch, n, 0)]
    mid = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm)))
    for i, (ch, p) in enumerate(prog.items()):
        tr.append(mido.Message('program_change', channel=ch, program=p)); tr.append(mido.Message('control_change', channel=ch, control=91, value=80))
        if ch != 9: tr.append(mido.Message('control_change', channel=ch, control=10, value=64+(-1)**i*min(34, i*8)))
    ant = 0
    for t, _, tipo, ch, n, v in sorted(L): tk = round(t*480); tr.append(mido.Message(tipo, channel=ch, note=n, velocity=v, time=tk-ant)); ant = tk
    with tempfile.TemporaryDirectory() as d:
        mid.save(d+'/m.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-R', '1', '-C', '0', '-r', str(sr), '-F', d+'/m.wav', SF2, d+'/m.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        a, _ = sf.read(d+'/m.wav')
    N = int(total*sr); a = np.vstack([a, np.zeros((max(0, N-len(a)), 2))])[:N]; a[-sr:] *= np.linspace(1, 0, sr)[:, None]
    assert abs(a).max() > .001, 'trilha saiu muda'
    # nivela aos poucos (janela de 3 s): a música já aparece no gancho e ainda cresce até o fim
    k = 3*sr; e = np.cumsum(np.concatenate([np.zeros(1), (a**2).mean(1)])); i = np.arange(N); u, v = np.clip(i-k//2, 0, N), np.clip(i+k//2, 0, N)
    e = np.sqrt((e[v]-e[u])/(v-u))+1e-5; f = int(fim*sr)-k//2; e[f:] = e[f]; a = a*(e**-.72)[:, None]; a[:sr//4] *= np.linspace(0, 1, sr//4)[:, None]
    return a/np.sqrt((a**2).mean())*.1
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k, v in CLIMAS.items(): sf.write(f'{sys.argv[1]}/{k}.wav', np.clip(trilha(k, 20, 24), -1, 1), 48000); print(k, '-', v['uso'])
