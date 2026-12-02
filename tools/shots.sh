#!/usr/bin/env bash
# 主要スポットをまとめて撮影する(目視確認用)
# usage: tools/shots.sh [outdir]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUTDIR="${1:-$ROOT/shots}"
PORT="${PORT:-4173}"
export PORT

"$ROOT/tools/serve.sh" "$PORT"

shot() {
  local name="$1"; shift
  "$ROOT/tools/shot.sh" "$OUTDIR/$name.png" "$@"
}

# 全体(オービット)
shot overview "?mode=orbit&pos=52,40,60&look=0,14,0"
# 街路からカフェを見る
shot street "?mode=walk&pos=0,1.65,7&look=-13,3,0"
# カフェ入口
shot cafe-entry "?mode=walk&pos=-13,1.65,6.5&look=-13,1.6,0"
# カフェ店内(カウンター方向)
shot cafe-inside "?mode=walk&pos=-13,1.65,3.5&look=-13,1.5,-4"
# カジノ(3F)
shot casino "?mode=walk&pos=-13,8.65,4&look=-13,8.4,-4"
# コンビニ店内
shot convenience "?mode=walk&pos=13,1.65,5&look=13,1.5,-5"
# 屋上(ビルB)
shot rooftop "?mode=walk&pos=13,30.6,5&look=13,30.6,-5"

echo "done: $OUTDIR"
