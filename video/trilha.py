"""Gera assets/trilha.wav: batida simples + sons sincronizados com os cortes."""
import math, random, struct, wave, os
SR, DUR = 44100, 12
random.seed(7); b = [0.0] * (SR * DUR)
def add(t, dur, f):
    s = int(t * SR)
    for i in range(int(dur * SR)):
        if s + i < len(b): b[s + i] += f(i / SR)
def kick(t): add(t, .28, lambda x: .55 * math.sin(2*math.pi*(48*x + 9*(1-math.exp(-x*28)))) * math.exp(-x*13))
def hat(t): add(t, .05, lambda x: .07 * random.uniform(-1, 1) * math.exp(-x*90))
def snip(t):
    for d in (0, .055): add(t + d, .08, lambda x: .3 * random.uniform(-1, 1) * math.exp(-x*70) + .12*math.sin(2*math.pi*3100*x)*math.exp(-x*60))
def bass(t, f): add(t, .42, lambda x: .16 * math.tanh(2.5*math.sin(2*math.pi*f*x)) * math.exp(-x*5) * min(1, x*200))
def pop(t, f): add(t, .3, lambda x: .2 * math.sin(2*math.pi*f*x) * math.exp(-x*14))
for n in range(23):
    t = n * .5
    kick(t); hat(t + .25); bass(t + .25, (55, 55, 65.4, 49)[n // 4 % 4])
for t in (4.0, 4.5): snip(t)
for t, f in ((6.5, 440), (6.65, 554), (6.8, 659), (9.5, 880)): pop(t, f)
fade = lambda i: min(1, (len(b) - i) / (SR * .5))
with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets/trilha.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(32000 * math.tanh(v * fade(i)))) for i, v in enumerate(b)))
