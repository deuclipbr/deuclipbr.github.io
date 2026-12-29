# Vídeo diário do @deuclipnoticias

Todo dia, um vídeo vertical (1080x1920, 45 a 60 s) sobre o assunto mais buscado no Brasil que passe nos critérios. São dois papéis, nesta ordem:

1. **Pauteiro** (`agentes/pauteiro.md`): acha o assunto e confere os fatos. Entrega `pauta.md`.
2. **Produtor** (`agentes/produtor.md`): transforma a pauta em `video.mp4`, `capa.jpg` e `legenda.txt`.

Quem coordena revisa a pauta antes de produzir e o vídeo antes de entregar. **Ninguém publica em rede social: quem posta é a pessoa dona do perfil.**

## Comandos

```sh
sh kit/preparar.sh                      # uma vez por máquina
P=~/deuclip-venv/bin/python
$P kit/tendencias.py                    # assuntos em alta no Google Trends Brasil
# a pasta do vídeo fica fora do repositório e começa como cópia do exemplo-base-cuba
$P kit/mapa.py PASTA                    # mapa.json -> mapas, satélite e fronteiras
$P kit/narrar.py PASTA                  # roteiro.json -> voz e tempo de cada palavra
$P kit/montar.py PASTA                  # efeitos.json -> trilha e legendas; mostra o tempo das palavras
node kit/render.cjs PASTA 0 2 5 9       # folha.jpg só com esses segundos, para conferir
node kit/render.cjs PASTA               # video.mp4 e capa.jpg, cerca de 1 minuto
```

`historico.md` lista o que já foi feito, para não repetir assunto. Este repositório é público: não colocar aqui dado pessoal, senha nem e-mail.
