import sys,os,json,asyncio,subprocess
# pip install edge-tts
import edge_tts
L=["A ONU discutiu o ataque dos Estados Unidos a Cuba. E terminou sem votação.",
"A reunião foi nesta terça, a pedido de Rússia e China.",
"Os Estados Unidos defenderam o ataque. O embaixador disse que Trump cumpriu seu dever.",
"Cuba chamou a ação de inaceitável, e cobrou firmeza do Conselho.",
"Rússia e China condenaram a ofensiva.",
"O Brasil, como convidado, chamou a justificativa americana de ficção.",
"Por que é difícil sair uma punição? Porque os Estados Unidos têm poder de veto.",
"Cuba ainda pode ir à Assembleia Geral. Lá não existe veto, mas a decisão não obriga ninguém.",
"E agora, o que você acha? Siga o DeuClip Notícias."]
async def one(i,t):
    c=edge_tts.Communicate(t,"pt-BR-AntonioNeural",rate="+12%",boundary="WordBoundary",proxy=os.environ.get("HTTPS_PROXY"))
    w=[]
    with open(f"voz/{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": w.append([ch["text"],round(ch["offset"]/1e7,3),round(ch["duration"]/1e7,3)])
    return w
async def main():
    r=[]
    for i,t in enumerate(L):
        for n in range(3):
            try: r.append(await one(i,t)); break
            except Exception as e:
                if n==2: raise
                await asyncio.sleep(4)
    out=[]
    for i,w in enumerate(r):
        d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"voz/{i}.mp3"]))
        out.append(dict(text=L[i],dur=d,words=w)); print(i,round(d,2),w)
    json.dump(out,open("voz/voz.json","w"),ensure_ascii=False)
asyncio.run(main())
