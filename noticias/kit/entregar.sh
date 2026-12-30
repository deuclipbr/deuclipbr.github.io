#!/bin/bash
# Tranca o vídeo com a chave pública e envia para a branch "entrega"; só o PC da pessoa consegue abrir.
# Uso: entregar.sh PASTA NN "Título" [DD-MM]   (DD-MM = dia de postar, hoje se faltar; PASTA tem video.mp4, capa.jpg e legenda.txt; NN = número da sequência em historico.md)
# shortcut: os arquivos se acumulam na branch (até uns 45 MB por dia); limpar quando ela passar de 1 GB
set -euo pipefail
PASTA=$(realpath "$1"); NN=$2; TITULO=$(tr -d '\\/:*?"<>|' <<<"$3" | sed 's/[. ]*$//'); KIT=$(dirname "$(realpath "$0")")
[[ $NN =~ ^[0-9]{2,}$ && -n $TITULO && ${4:-01-01} =~ ^[0-9]{2}-[0-9]{2}$ ]] || { echo "uso: entregar.sh PASTA NN \"Título\"" >&2; exit 1; }
for f in video.mp4 capa.jpg legenda.txt; do [ -s "$PASTA/$f" ] || { echo "falta $f em $PASTA" >&2; exit 1; }; done
export TZ=America/Sao_Paulo; DIA=$(date +%F); D="$NN - ${4:-$(date +%d-%m)} - $TITULO"; ORIGEM=${ORIGEM:-$(git -C "$KIT" remote get-url origin)}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/p/$D"; cp "$PASTA"/{video.mp4,capa.jpg,legenda.txt} "$T/p/$D/"; tar -cf "$T/dia.tar" -C "$T/p" "$D"
openssl cms -encrypt -binary -aes-256-cbc -outform DER -in "$T/dia.tar" -out "$T/dia.cms" "${CHAVE:-$KIT/chave_publica.pem}"
[ "$(stat -c %s "$T/dia.cms")" -lt 95000000 ] || { echo "arquivo passa do limite de 95 MB do GitHub" >&2; exit 1; }
git clone -q --depth 1 --filter=blob:none --no-checkout -b entrega "$ORIGEM" "$T/r"; cd "$T/r"; git read-tree HEAD
NOME=diario/$DIA.tar.cms; n=2; while [ -n "$(git ls-files "$NOME")" ]; do NOME=diario/$DIA-$n.tar.cms; n=$((n+1)); done
git update-index --add --cacheinfo "100644,$(git hash-object -w "$T/dia.cms"),$NOME"
C=$(git commit-tree "$(git write-tree)" -p HEAD -m "Entrega $DIA"); git push -q origin "$C:refs/heads/entrega"
[ "$(git ls-remote origin refs/heads/entrega | cut -f1)" = "$C" ] || { echo "o GitHub não confirmou o envio" >&2; exit 1; }
echo "enviado: $NOME ($(stat -c %s "$T/dia.cms") bytes), pasta \"$D\", sha256 $(sha256sum "$T/dia.cms" | cut -d' ' -f1)"
