#!/usr/bin/env bash
# ローカルサーバーを起動する(既に起動済みなら何もしない)
# usage: tools/serve.sh [port]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-${PORT:-4173}}"

if curl -s --noproxy '*' -o /dev/null "http://127.0.0.1:${PORT}/index.html"; then
  echo "server already running: http://127.0.0.1:${PORT}/"
  exit 0
fi

cd "$ROOT"
nohup python3 -m http.server "$PORT" --bind 127.0.0.1 > "/tmp/vrchat-http-${PORT}.log" 2>&1 &
for _ in $(seq 1 30); do
  if curl -s --noproxy '*' -o /dev/null "http://127.0.0.1:${PORT}/index.html"; then
    echo "server started: http://127.0.0.1:${PORT}/"
    exit 0
  fi
  sleep 0.2
done
echo "failed to start server; see /tmp/vrchat-http-${PORT}.log" >&2
exit 1
