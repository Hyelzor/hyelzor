#!/usr/bin/env bash
# HYELZOR 2.0 — asset pipeline
# Derives every image/video in assets/ from the original HYELZOR 1.0 export.
# Usage: SOURCE_DIR=/path/to/extracted ./tools/build-assets.sh
set -euo pipefail

SRC="${SOURCE_DIR:?set SOURCE_DIR to the folder holding a02.png, a03.webp, a06.webp, a08.webp, a09.webp, a16.webm}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/assets"
IMG="$OUT/img"
VID="$OUT/video"
mkdir -p "$IMG" "$VID"

UPSCALE=(-filter Lanczos -define filter:lobes=3)
SHARPEN=(-unsharp 0x0.70+0.60+0.02)

# --- hero / city -------------------------------------------------------------
convert "$SRC/a03.webp" -resize 1280x720^ -gravity center -extent 1280x720 -quality 80 "$IMG/hero-city-1280.webp"
convert "$SRC/a03.webp" -resize 1920x1080^ -gravity center -extent 1920x1080 -quality 82 "$IMG/hero-city-1920.webp"
convert "$SRC/a03.webp" "${UPSCALE[@]}" -resize 2560x1440^ -gravity center -extent 2560x1440 "${SHARPEN[@]}" -quality 78 "$IMG/hero-city-2560.webp"
convert "$SRC/a03.webp" "${UPSCALE[@]}" -resize 3840x2160^ -gravity center -extent 3840x2160 "${SHARPEN[@]}" -quality 76 "$IMG/hero-city-3840.webp"

# AVIF for the hero (smaller than WebP, used as the first <source>)
for width in 1280 1920 2560 3840; do
  ffmpeg -v quiet -y -i "$IMG/hero-city-$width.webp" -c:v libsvtav1 -still-picture 1 -crf 33 -preset 8 -pix_fmt yuv420p "$IMG/hero-city-$width.avif"
done

# --- selected work (3:2) -----------------------------------------------------
work() { # name source
  convert "$SRC/$2" -resize 1600x1067^ -gravity center -extent 1600x1067 -quality 84 "$IMG/work-$1-1600.webp"
  convert "$SRC/$2" -resize 1200x800^  -gravity center -extent 1200x800  -quality 82 "$IMG/work-$1-1200.webp"
  convert "$SRC/$2" -resize 800x534^   -gravity center -extent 800x534   -quality 80 "$IMG/work-$1-800.webp"
}
work skyway a08.webp
work tunnel a09.webp
work nightfall a06.webp

# --- laboratory (square) -----------------------------------------------------
lab() { convert "$SRC/$2" -resize 1600x1600^ -gravity "${3:-center}" -extent 1600x1600 -quality 80 "$IMG/lab-$1.webp"; }
lab nebula a08.webp center
lab signal a09.webp center
lab drift a06.webp center
lab skyline a03.webp center
convert "$IMG/pilot-poster.webp" "${UPSCALE[@]}" -resize 1400x1400 "${SHARPEN[@]}" -quality 78 "$IMG/lab-pilot.webp"

# --- identity panel (4:5) ----------------------------------------------------
convert "$SRC/a06.webp" -resize 1000x1250^ -gravity center -extent 1000x1250 -quality 82 "$IMG/identity-1000.webp"
convert "$SRC/a06.webp" -resize 600x750^  -gravity center -extent 600x750  -quality 80 "$IMG/identity-600.webp"

# --- logo lockup (2x / 3x) ---------------------------------------------------
convert "$SRC/a02.png" "${UPSCALE[@]}" -resize 200% "${SHARPEN[@]}" -quality 88 -define webp:alpha-quality=100 "$IMG/logo-2x.webp"
cp "$SRC/a01.png" "$IMG/favicon.png"

# --- astronaut video ---------------------------------------------------------
ffmpeg -v error -y -ss 1.2 -i "$SRC/a16.webm" -frames:v 1 -vf scale=720:720 -quality 82 "$IMG/pilot-poster.webp"
ffmpeg -v error -y -i "$SRC/a16.webm" -an -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -pix_fmt yuv420p "$VID/pilot-720.webm"
ffmpeg -v error -y -i "$SRC/a16.webm" -an -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart "$VID/pilot-720.mp4"

echo '--- built ---'
du -sh "$IMG" "$VID"
find "$IMG" "$VID" -type f | sort | while read -r f; do printf '%8s  %s\n' "$(du -h "$f" | cut -f1)" "${f#"$OUT"/}"; done