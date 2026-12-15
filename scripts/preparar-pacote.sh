#!/usr/bin/env bash
# preparar-pacote.sh — último passo do build antes do deploy no Cloudflare Pages.
#
# Copia o worker/_worker.js para a raiz do dist/. É isso que ativa o modo
# avançado do Pages (a rota dinâmica /api/ao-vivo/live); o deploy atual via
# conector anexa exatamente este mesmo arquivo ao deployment. Sem esta cópia,
# o pacote publicado perde a rota /api/ao-vivo/live.
#
# Uso: rodar DEPOIS de `npm run build`, a partir da raiz do repositório.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d dist ]; then
  echo "ERRO: dist/ não existe — rode 'npm run build' antes." >&2
  exit 1
fi

if [ ! -f worker/_worker.js ]; then
  echo "ERRO: worker/_worker.js não encontrado." >&2
  exit 1
fi

cp worker/_worker.js dist/_worker.js

total=$(find dist -type f | wc -l)
echo "Pacote pronto: ${total} arquivos em dist/ (inclui _worker.js)."
