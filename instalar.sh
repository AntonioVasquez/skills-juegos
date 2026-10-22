#!/usr/bin/env bash
# Copia las skills de este repositorio a ~/.claude/skills (skills personales de Claude Code).
set -euo pipefail
origen="$(cd "$(dirname "$0")" && pwd)/skills"
destino="$HOME/.claude/skills"
mkdir -p "$destino"
for d in "$origen"/*/; do
  nombre="$(basename "$d")"
  mkdir -p "$destino/$nombre"
  cp -R "$d". "$destino/$nombre/"
  echo "Instalada: /$nombre"
done
echo "Listo. Abre una sesión nueva de Claude Code y escribe /atajos"
