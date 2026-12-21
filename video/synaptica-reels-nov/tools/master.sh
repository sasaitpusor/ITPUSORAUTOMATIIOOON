#!/usr/bin/env bash
# Voice → reel master: cleanup, linear gain to −14 LUFS, oversampled limiter (true peak ≤ −1.5 dBFS after AAC),
# padded to the overlay's exact length, muxed with the rendered overlay. Gain is re-measured on the final AAC and
# corrected once, so the result lands within ±0.2 LU of −14.
#   master.sh <overlay.mp4> <voice.wav> <out.mp4> [cut_at_seconds]
# cut_at: keep only the first N seconds of the voice (ad cut-downs share the full voice track), 30 ms fade-out.
# (loudnorm in linear mode is not used: on peaky voice it falls back to dynamic mode and lands ~1 LU low.)
set -euo pipefail
OV=$1; VOICE=$2; OUT=$3; CUT=${4:-}
DUR=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$OV")
PRE="highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=10:release=200,pan=stereo|c0=c0|c1=c0"   # dual mono at full level (-ac 2 would drop each side 3 dB)
[ -n "$CUT" ] && PRE="atrim=0:$CUT,afade=t=out:st=$(python3 -c "print($CUT-0.03)"):d=0.03,$PRE"
I0=$(ffmpeg -nostats -i "$VOICE" -af "$PRE,ebur128" -f null - 2>&1 | tail -12 | awk '/I:/{print $2}')
GAIN=$(python3 -c "print(round(-14 - ($I0), 2))")
for pass in 1 2; do
  AF="$PRE,volume=${GAIN}dB,aresample=192000,alimiter=limit=0.7499:attack=2:release=60:level=false:latency=true,aresample=48000,apad=whole_dur=$DUR"
  ffmpeg -v error -y -i "$OV" -i "$VOICE" -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -aac_pns 0 -b:a 192k -ar 48000 -t "$DUR" -movflags +faststart "$OUT"
  I=$(ffmpeg -nostats -i "$OUT" -map 0:a -af ebur128 -f null - 2>&1 | tail -12 | awk '/I:/{print $2}')
  DIFF=$(python3 -c "print(round(-14 - ($I), 2))")
  echo "pass $pass: gain ${GAIN} dB → ${I} LUFS"
  python3 -c "import sys; sys.exit(0 if abs($DIFF) <= 0.15 else 1)" && break
  GAIN=$(python3 -c "print(round($GAIN + $DIFF, 2))")
done
echo "== $(basename "$OUT")  $(du -h "$OUT" | cut -f1)"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,color_space -of compact "$OUT"
ffmpeg -nostats -i "$OUT" -map 0:a -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|Peak:"
