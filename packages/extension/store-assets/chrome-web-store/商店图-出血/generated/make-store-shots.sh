#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
STORE_ROOT="$ROOT/商店图-出血"
CONTENT_ROOT="$ROOT/内容截图-不出血"
OUT="$STORE_ROOT/generated"
COPY_FILE="${COPY_FILE:-$STORE_ROOT/copy-en.tsv}"
FONT_CJK="/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_LATIN="/System/Library/Fonts/SFNS.ttf"

mkdir -p "$OUT/tmp"

check_copy() {
  if [[ ! -f "$COPY_FILE" ]]; then
    echo "Missing copy config: $COPY_FILE" >&2
    exit 1
  fi
}

copy_field() {
  local key="$1"
  local field="$2"
  local value
  value="$(awk -F'|' -v key="$key" -v field="$field" '
    $0 !~ /^#/ && $1 == key { print $field; found = 1; exit }
    END { if (!found) exit 1 }
  ' "$COPY_FILE")" || {
    echo "Missing copy for key '$key' in $COPY_FILE" >&2
    exit 1
  }
  printf '%s' "$value"
}

copy_title() {
  copy_field "$1" 2
}

copy_subtitle() {
  copy_field "$1" 3
}

make_bg() {
  local out="$1"
  magick -size 1280x800 xc:"#f7f9fc" \
    -fill "#ff5a3c" -draw "polygon 0,0 360,0 0,270" \
    -fill "#ffb23f" -draw "polygon 250,0 820,0 650,92 390,78" \
    -fill "#83d84f" -draw "polygon 1020,0 1280,0 1280,360 1160,250" \
    -fill "#37c7db" -draw "polygon 1120,120 1280,270 1280,800 1180,800" \
    -fill "#8f63e8" -draw "polygon 0,610 430,720 830,800 0,800" \
    -fill "#ffffffcc" -draw "rectangle 0,0 1280,800" \
    -fill "#ffffff66" -draw "rectangle 44,118 1236,800" \
    "$out"
}

round_image() {
  local src="$1"
  local w="$2"
  local h="$3"
  local radius="$4"
  local out="$5"
  magick "$src" -resize "${w}x${h}!" \
    \( -size "${w}x${h}" xc:none -fill white -draw "roundrectangle 0,0 $((w-1)),$((h-1)) ${radius},${radius}" \) \
    -alpha set -compose DstIn -composite "$out"
}

add_copy() {
  local img="$1"
  local title="$2"
  local subtitle="$3"
  magick "$img" \
    -font "$FONT_CJK" -pointsize 32 -weight 700 -fill "#0f172a" -annotate +72+47 "$title" \
    -font "$FONT_CJK" -pointsize 17 -weight 400 -fill "#5f6f86" -annotate +72+81 "$subtitle" \
    -font "$FONT_LATIN" -pointsize 21 -weight 700 -fill "#1372fd" -annotate +1080+55 "HubTab" \
    "$img"
}

compose_card() {
  local src="$1"
  local title="$2"
  local subtitle="$3"
  local out="$4"
  local bg="$OUT/tmp/bg.png"
  local shot="$OUT/tmp/shot.png"
  local shadow="$OUT/tmp/shadow.png"

  make_bg "$bg"
  round_image "$src" 1160 725 18 "$shot"
  magick "$shot" -background "#18213a33" -shadow 22x14+0+14 "$shadow"
  magick "$bg" "$shadow" -gravity northwest -geometry +60+96 -composite \
    "$shot" -gravity northwest -geometry +60+96 -composite -depth 8 "$out"
  add_copy "$out" "$title" "$subtitle"
}

make_restore() {
  local src="$STORE_ROOT/浏览器截图带头部.png"
  local crop="$OUT/tmp/restore-crop.png"
  local shot="$OUT/tmp/restore-shot.png"
  local shadow="$OUT/tmp/restore-shadow.png"
  local bg="$OUT/tmp/restore-bg.png"
  local out="$OUT/store-restore.png"

  # Keep the macOS Chrome tab strip and page content, remove the address bar.
  magick "$src" \
    \( -clone 0 -crop 2800x78+0+0 \) \
    \( -clone 0 -crop 2800x1622+0+178 \) \
    -delete 0 -append "$crop"

  make_bg "$bg"
  round_image "$crop" 1160 704 20 "$shot"
  magick "$shot" -background "#18213a33" -shadow 22x14+0+14 "$shadow"
  magick "$bg" "$shadow" -gravity northwest -geometry +60+96 -composite \
    "$shot" -gravity northwest -geometry +60+96 -composite -depth 8 "$out"
  add_copy "$out" "$(copy_title restore)" "$(copy_subtitle restore)"
}

check_copy

compose_card "$CONTENT_ROOT/dashboard.png" "$(copy_title dashboard)" "$(copy_subtitle dashboard)" "$OUT/store-dashboard.png"
compose_card "$CONTENT_ROOT/group.png" "$(copy_title group)" "$(copy_subtitle group)" "$OUT/store-group.png"
compose_card "$CONTENT_ROOT/search.png" "$(copy_title search)" "$(copy_subtitle search)" "$OUT/store-search.png"
compose_card "$CONTENT_ROOT/share.png" "$(copy_title share)" "$(copy_subtitle share)" "$OUT/store-share.png"
compose_card "$CONTENT_ROOT/import.png" "$(copy_title import)" "$(copy_subtitle import)" "$OUT/store-import.png"
make_restore

rm -rf "$OUT/tmp"
