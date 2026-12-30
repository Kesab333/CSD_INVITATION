#!/bin/bash
# Mac / Linux: rebuilds assets/gallery/manifest.js from the files in assets/gallery
cd "$(dirname "$0")/assets/gallery" || exit 1
shopt -s nullglob nocaseglob
list=""; n=0
for f in *.{jpg,jpeg,png,gif,webp,avif,bmp,svg,mp4,webm,ogv,mov,m4v}; do
  e=${f//\\/\\\\}; e=${e//\"/\\\"}
  list+="${list:+,}\"$e\""; n=$((n+1))
done
printf 'window.GALLERY_FILES = [%s];\n' "$list" > manifest.js
echo "$n files are now in the gallery."
