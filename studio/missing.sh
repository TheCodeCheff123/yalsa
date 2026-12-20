#!/bin/sh
# Renders whatever is not in public/art yet, one process per picture so a stuck GPU costs one picture only.
cd "$(dirname "$0")/.." || exit 1
for n in $(grep -oE '^  "[a-z0-9-]+"' studio/shots.mjs | tr -d ' "'); do
  [ -f "public/art/$n.webp" ] && continue
  node studio/render.mjs --spp="${SPP:-20}" "$n" & p=$!
  ( sleep 420; kill $p 2>/dev/null ) & w=$!
  wait $p; pkill -P $w; kill $w 2>/dev/null
done
