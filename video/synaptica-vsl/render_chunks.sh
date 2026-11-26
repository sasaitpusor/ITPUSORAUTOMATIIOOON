#!/usr/bin/env bash
# Randare completă pe bucăți, fiecare într-un proces separat, cu reîncercări, apoi lipire fără re-encodare.
# Folosește-o în loc de `node render.mjs full`: exportul dintr-o bucată pică uneori, după câteva minute,
# cu „Failed to fetch …/proxy?src=…vsl.mp4 … disk space is low” (cache-ul OffthreadVideo), deși discul e liber.
#
#   ./render_chunks.sh [nume=overlay] [secunde_pe_bucată=30]   → out/<nume>.mp4 (fără sunet)
#   CONCURRENCY=3 BUNDLE_DIR=/dev/shm/vsl_bundle ./render_chunks.sh overlay_v3
set -euo pipefail
cd "$(dirname "$0")"
NAME=${1:-overlay}; STEP=${2:-30}
export BUNDLE_DIR=${BUNDLE_DIR:-/dev/shm/vsl_bundle} CONCURRENCY=${CONCURRENCY:-3}
FPS=30; TOTAL=$(python3 -c "import json; print(json.load(open('src/data/edl.json'))['total_frames'])")   # = TOTAL_FRAMES din src/brand.ts
END=$(python3 -c "print($TOTAL/$FPS)")
mkdir -p out; LIST=out/${NAME}_chunks.txt; : > "$LIST"
a=0; i=0
while python3 -c "import sys; sys.exit(0 if $a < $END - 1e-6 else 1)"; do
  b=$(python3 -c "print(min($a + $STEP, $END))")
  part=$(printf "%s_part%02d" "$NAME" $i); ok=0
  for attempt in 1 2 3 4; do
    rm -f "out/$part.mp4"
    if node render.mjs full "$a" "$b" "$part" > "out/$part.log" 2>&1 && [ -s "out/$part.mp4" ]; then ok=1; break; fi
    echo "$part: încercarea $attempt a eșuat ($(tr '\r' '\n' < "out/$part.log" | grep -m1 -E 'Failed to fetch|Error' | cut -c1-100))"
  done
  [ $ok = 1 ] || { echo "Renunț la $part, vezi out/$part.log"; exit 1; }
  echo "$part ok ($a–$b s)"
  echo "file '$part.mp4'" >> "$LIST"
  a=$b; i=$((i + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -c copy "out/$NAME.mp4"
n=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "out/$NAME.mp4")
echo "out/$NAME.mp4: $n cadre (așteptat $TOTAL)"
[ "$n" = "$TOTAL" ] || { echo "Număr greșit de cadre"; exit 1; }
