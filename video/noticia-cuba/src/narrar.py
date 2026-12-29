import sys,os,json,asyncio,subprocess
# pip install edge-tts
import edge_tts
L=["Os Estados Unidos atacaram Cuba.",
"Foi na madrugada de segunda, 28 de dezembro, no porto de Havana.",
"Trump diz que caças lançaram 32 bombas, e que o local fabricava drones de ataque.",
"Cuba nega. E afirma que uma pessoa ficou ferida.",
"No mesmo dia, Havana rompeu relações com Washington.",
"Lula chamou a ação de inaceitável.",
"Rússia e China pediram reunião de emergência na ONU.",
"E Trump avisou: ainda não terminamos.",
"O que vem agora? Siga o DeuClip Notícias."]
async def one(i,t):
    c=edge_tts.Communicate(t,"pt-BR-AntonioNeural",rate="+12%",boundary="WordBoundary",proxy=os.environ.get("HTTPS_PROXY"))
    w=[]
    with open(f"voz/{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": w.append([ch["text"],round(ch["offset"]/1e7,3),round(ch["duration"]/1e7,3)])
    return w
async def main():
    r=await asyncio.gather(*[one(i,t) for i,t in enumerate(L)])
    out=[]
    for i,w in enumerate(r):
        d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"voz/{i}.mp3"]))
        out.append(dict(text=L[i],dur=d,words=w)); print(i,round(d,2),w)
    json.dump(out,open("voz/voz.json","w"),ensure_ascii=False)
asyncio.run(main())
