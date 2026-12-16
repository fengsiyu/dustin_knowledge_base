#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-8000}"

if [[ -n "${HUGO_BIN:-}" ]]; then
  HUGO="$HUGO_BIN"
elif command -v hugo >/dev/null 2>&1; then
  HUGO="$(command -v hugo)"
elif [[ -x /tmp/hugo-bin/hugo ]]; then
  HUGO=/tmp/hugo-bin/hugo
else
  echo "未找到 Hugo。请先安装 Hugo（https://gohugo.io/installation/），或通过 HUGO_BIN 指定可执行文件路径。" >&2
  exit 1
fi

exec "$HUGO" server --buildDrafts --bind 127.0.0.1 --port "$PORT" --baseURL "http://localhost:${PORT}/"
