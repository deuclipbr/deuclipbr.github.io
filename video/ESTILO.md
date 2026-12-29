# Vídeos animados do DeuClip

Feitos com HyperFrames (HTML -> MP4). O Claude escreve e renderiza; você manda o tema.

## Como pedir
"Faz um vídeo de 15 s sobre TEMA, com a frase final X."

## Estilo (ponto de partida, edite à vontade)
- Vertical 1080x1920, 30 fps, 10 a 20 s. Primeiro quadro já com o gancho escrito.
- Cores: laranja #FF4B1F, preto #15110E, creme #FFF1DC, amarelo #FFC917. Azul #2B4BFF e verde #0E8A5F só nos clipes.
- Títulos em Archivo Black, maiúsculas, até 4 palavras por tela. Apoio em Inter 800.
- Formas chapadas, sem degradê nem sombra. Fundo troca de cor a cada ideia.
- Texto entre y 288 e 1248 e x 120 e 888, para os botões do TikTok e do Reels não cobrirem.
- Som em cima de cada corte. Assinatura no fim: DEU CLIP + @deuclipbr.

## Rodar
    npm ci
    npm run check
    npm run render   # sai em out/video.mp4

Os textos e cores ficam em `data-composition-variables`, no topo do `index.html`.
A trilha é gerada por `python3 trilha.py`.

## Notícia narrada em 3D (`noticia-cuba/`)
1. `src/narrar.py`: roteiro, gera voz (Edge TTS, pt-BR) e o tempo de cada palavra.
2. `python3 montar.py`: legendas, som e cena 3D (`src/cena.js`).
3. `node src/render.cjs ../out/eua-cuba.mp4 4`: renderiza (precisa do Playwright e do FFmpeg).

Regras para notícia: conferir em mais de uma fonte, dizer quem afirma cada coisa quando os lados divergem, e mostrar fontes e data no fim.
