#!/usr/bin/env bash
# Gera o site e copia para a pasta portfolio/ do repositório thalissakezia.github.io.
# Uso: bash scripts/publicar.sh CAMINHO_DO_CLONE_DE_thalissakezia.github.io
set -euo pipefail

DESTINO_REPO="${1:?Informe o caminho do clone de thalissakezia.github.io}"
AQUI="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -f "$DESTINO_REPO/index.html" ] || [ ! -d "$DESTINO_REPO/.git" ]; then
  echo "Isso não parece o clone de thalissakezia.github.io: $DESTINO_REPO" >&2
  exit 1
fi

cd "$AQUI"
npm ci
npm run build

# só a pasta portfolio/ é substituída; o currículo na raiz do site não é tocado
rm -rf "$DESTINO_REPO/portfolio"
cp -R dist "$DESTINO_REPO/portfolio"

echo
echo "Pronto. Agora, no clone de thalissakezia.github.io:"
echo "  git add portfolio && git commit -m 'Atualiza o portfólio' && git push"
echo "O site fica em https://thalissakezia.github.io/portfolio/ em 1 ou 2 minutos."
