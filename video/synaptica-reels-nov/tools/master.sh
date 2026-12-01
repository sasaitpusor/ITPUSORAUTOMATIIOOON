#!/usr/bin/env bash
# Voice → reel master: cleanup + two-pass loudnorm (−14 LUFS), oversampled limiter so the true peak stays
# under −1.5 dBFS after AAC, padded to the overlay's exact length, muxed with the rendered overlay.
#   master.sh <overlay.mp4> <voice.wav> <out.mp4> [cut_at_seconds]
# cut_at: keep only the first N seconds of the voice (ad cut-downs share the full voice track), 30 ms fade-out.
set -euo pipefail
OV=$1; VOICE=$2; OUT=$3; CUT=${4:-}
DUR=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$OV")
PRE="highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=10:release=200"
[ -n "$CUT" ] && PRE="atrim=0:$CUT,afade=t=out:st=$(python3 -c "print($CUT-0.03)"):d=0.03,$PRE"
J=$(ffmpeg -hide_banner -nostats -i "$VOICE" -af "$PRE,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { python3 -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<< "$J"; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
AF="$PRE,$LN,aresample=192000,alimiter=limit=0.7943:attack=2:release=60:level=false:latency=true,aresample=48000,apad=whole_dur=$DUR"
ffmpeg -v error -y -i "$OV" -i "$VOICE" -map 0:v -map 1:a -c:v copy -af "$AF" -ac 2 -c:a aac -b:a 192k -ar 48000 -t "$DUR" -movflags +faststart "$OUT"
echo "== $(basename "$OUT")  $(du -h "$OUT" | cut -f1)"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,color_space -of compact "$OUT"
ffmpeg -nostats -i "$OUT" -map 0:a -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|Peak:"
