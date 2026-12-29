"""roteiro.json (lista de frases) -> voz/N.mp3 + voz/voz.json com o tempo de cada palavra. Uso: python narrar.py PASTA"""
import sys, os, json, asyncio, subprocess, edge_tts
os.chdir(sys.argv[1]); os.makedirs('voz', exist_ok=True); L = json.load(open('roteiro.json'))
async def uma(i, t):
    c = edge_tts.Communicate(t, 'pt-BR-AntonioNeural', rate='+4%', boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')); w = []
    with open(f'voz/{i}.mp3', 'wb') as f:
        async for x in c.stream():
            if x['type'] == 'audio': f.write(x['data'])
            elif x['type'] == 'WordBoundary': w.append([x['text'], round(x['offset']/1e7, 3), round(x['duration']/1e7, 3)])
    return w
async def main():
    out = []
    for i, t in enumerate(L):  # uma por vez: em paralelo o serviço derruba a conexão
        for k in range(4):
            try: w = await uma(i, t); break
            except Exception:
                if k == 3: raise
                await asyncio.sleep(3)
        out.append(dict(text=t, words=w)); print(i, w[-1][1]+w[-1][2], t)
    json.dump(out, open('voz/voz.json', 'w'), ensure_ascii=False)
asyncio.run(main())
