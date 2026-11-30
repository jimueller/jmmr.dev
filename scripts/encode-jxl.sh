#!/usr/bin/env bash
# Encode a progressive JPEG XL next to every image Hugo processed, then check
# that every .jxl the HTML references exists.
#
# Run after `hugo`:  scripts/encode-jxl.sh [public-dir]
#
# layouts/_partials/picture.html points each <source type="image/jxl"> at the
# fallback file's URL with its extension swapped for .jxl, so this script only
# has to mirror Hugo's processed PNG/JPEG outputs (files named *_hu_*).
#   PNG  -> lossy VarDCT at distance 1 (visually lossless). Progressive lossless
#           (modular) JXL is often *larger* than the PNG, so it isn't used.
#   JPEG -> lossless JPEG recompression (bit-exact, ~20-30% smaller, no re-encode loss)
# Both are encoded with --progressive: a low-res preview arrives first, then
# detail passes refine it.
set -euo pipefail

PUBLIC="${1:-public}"
EFFORT="${JXL_EFFORT:-7}"
DISTANCE="${JXL_DISTANCE:-1}"

command -v cjxl >/dev/null || { echo "cjxl not found (brew install jpeg-xl / apt install libjxl-tools)" >&2; exit 1; }
[ -d "$PUBLIC" ] || { echo "no such directory: $PUBLIC" >&2; exit 1; }

count=0
while IFS= read -r -d '' src; do
  out="${src%.*}.jxl"
  case "$src" in
    *.[pP][nN][gG]) cjxl "$src" "$out" --distance="$DISTANCE" --effort="$EFFORT" --progressive --quiet ;;
    *)     cjxl "$src" "$out" --lossless_jpeg=1 --effort="$EFFORT" --progressive --quiet ;;
  esac
  printf '%8d -> %8d  %s\n' "$(wc -c <"$src")" "$(wc -c <"$out")" "${out#"$PUBLIC"/}"
  count=$((count + 1))
done < <(find "$PUBLIC" -type f -name '*_hu_*' \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' \) -print0)
echo "encoded $count JPEG XL file(s)"

# Every .jxl URL in the HTML must resolve to a file.
missing=0
while IFS= read -r url; do
  [ -f "$PUBLIC$url" ] || { echo "missing: $url" >&2; missing=1; }
done < <(grep -rhoE '/[^" ,]+\.jxl' --include='*.html' "$PUBLIC" | sort -u)
exit "$missing"
