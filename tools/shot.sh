#!/usr/bin/env bash
# ヘッドレスChromeでワールドを1枚撮影する
# usage: tools/shot.sh <out.png> [query] [width] [height]
#   query は "?mode=walk&pos=-13,1.65,0&look=-13,1.6,-5" のように先頭 ? 付きで渡す
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:?usage: shot.sh out.png [query] [width] [height]}"
QUERY="${2:-}"
W="${3:-1280}"
H="${4:-720}"
PORT="${PORT:-4173}"
VT="${VT:-12000}"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

mkdir -p "$(dirname "$OUT")"
UDD="$(mktemp -d /tmp/chrome-vrchat.XXXXXX)"
trap 'rm -rf "$UDD"' EXIT

"$CHROME" --headless=new --no-first-run --no-default-browser-check \
  --user-data-dir="$UDD" --hide-scrollbars --force-device-scale-factor=1 \
  --window-size="$W,$H" --virtual-time-budget="$VT" \
  --enable-unsafe-swiftshader --use-angle=swiftshader \
  --screenshot="$OUT" "http://127.0.0.1:${PORT}/index.html${QUERY}" >/dev/null 2>&1

echo "$OUT"
