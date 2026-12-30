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
$P kit/montar.py PASTA CLIMA            # voz, trilha do clima e legendas; mostra o tempo das palavras
node kit/render.cjs PASTA 0 2 5 9       # folha.jpg só com esses segundos, para conferir
node kit/render.cjs PASTA               # video.mp4 e capa.jpg, cerca de 1 minuto
bash kit/entregar.sh PASTA NN "Título"  # tranca e envia para a branch entrega, só depois da revisão
```

## Entrega

`entregar.sh` criptografa a pasta `NN - DD-MM - Título` com `kit/chave_publica.pem` e põe em `diario/AAAA-MM-DD.tar.cms` na branch `entrega`. Só o computador da pessoa tem a chave que abre; ela nunca vem para cá. `NN` é o próximo número da coluna Nº de `historico.md`. Nunca enviar vídeo sem criptografia para o repositório.

## Trilha: cada assunto com a sua música de filme

A pauta escolhe um clima pelo **sentimento da notícia**, não pelo gancho engraçado. Na dúvida entre dois, use o mais sóbrio.

| Clima | Para |
|---|---|
| `guerra` | guerra, ataque, conflito armado |
| `tensao` | política, diplomacia, crise, justiça, segurança |
| `misterio` | curiosidade, "por que...?", natureza estranha |
| `tristeza` | tragédia, acidente, desastre, luto |
| `esperanca` | ciência, saúde, espaço, conquista, boa notícia |
| `esporte` | futebol, olimpíada, disputa, recorde |
| `economia` | dinheiro, preços, empresas, tecnologia, consumo |
| `alegre` | cultura, festa, bichos, comida, viral leve |
| `historia` | história, aniversário de fato, descoberta antiga |

Notícia com morte ou sofrimento nunca leva `alegre`, `esporte` nem `misterio`. As músicas são compostas pelo `kit/trilha.py`; não usar trilha de filme nem música de terceiros, que têm dono. Se nenhum clima servir, dá para criar outro no próprio arquivo.

`historico.md` lista o que já foi feito, para não repetir assunto. Este repositório é público: não colocar aqui dado pessoal, senha nem e-mail.
