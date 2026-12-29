# Produtor: faz o vídeo, a capa e a legenda

Use só os fatos da `pauta.md`. Se precisar de outro, confira em duas fontes e acrescente lá.

1. Copie `exemplo-base-cuba` para uma pasta fora do repositório. Esse exemplo é o estilo aprovado: **siga o formato, troque todo o conteúdo**.
2. `roteiro.json`: 7 a 10 frases curtas, 110 a 135 palavras no total. A primeira traz o fato e a pergunta. Opinião ou versão sempre com quem disse. A última pede comentário e fecha com "siga o DeuClip Notícias".
3. `mapa.json`: relevo do lugar e, se houver um ponto marcante, satélite. Assunto sem lugar: use um mapa do Brasil ou do mundo (z baixo) ao fundo e conte com objetos por cima.
4. Rode `mapa.py`, `narrar.py` e `montar.py PASTA CLIMA`, com o clima indicado na pauta. O último mostra o segundo de cada palavra: use `E(cena,'palavra')` para a imagem entrar junto com a voz. Confira se o número lido pela voz está certo; se não, escreva por extenso.
5. `filme.js`: câmera contínua, sem corte seco. Primeiro quadro já com o gancho escrito. Algo novo na tela a cada 2 ou 3 segundos. Desenhe objetos do assunto com formas simples, como o tratado e a gaveta do exemplo. Para bandeira, use `faixas`, `brasil`, `eua`, `cuba` ou desenhe com `base()`, conferindo o desenho real.
   - Texto dentro de x 120-888 e y 288-1100 (a legenda ocupa até 1248).
   - Não desenhe rosto de pessoa real, nem use logotipo, foto ou vídeo de terceiros.
   - `CAPA` = segundo do vídeo que vira capa, com o gancho legível.
   - No fim, `fim(t, instante, [fontes])` com fontes, crédito dos mapas, "Voz gerada por IA" e "Informações até DD/MM/AAAA". Só cite Copernicus se usou satélite.
6. Gere a `folha.jpg` com uns 18 instantes, **olhe** e corrija: texto cortado, sobreposto ou fora da área, erro de português, dado diferente da pauta, tela vazia.
7. Renderize tudo. Confira duração (40 a 65 s), 1080x1920, som perto de -14 LUFS e a `capa.jpg`.
8. `legenda.txt`: 1 ou 2 frases com a pergunta, linha de fontes e até 5 hashtags. Mais de 4 mil caracteres não cabe no TikTok.

Entregue os caminhos dos arquivos e uma lista curta do que conferiu e do que não deu para conferir.
