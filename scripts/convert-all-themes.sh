#!/usr/bin/env bash
# Régénère tous les thèmes V2 depuis le dossier des maquettes (.dc.html).
# Usage : scripts/convert-all-themes.sh <dossier-des-maquettes>
set -euo pipefail
DIR="${1:?dossier des maquettes manquant}"
cd "$(dirname "$0")/.."
grep -vE '^\s*(#|$)' scripts/themes-v2.list | while read -r file slug; do
  node scripts/convert-dc-theme.mjs "$DIR/$file.dc.html" "$slug"
done
