# per clip: probe, 12-frame contact sheet with timestamps, loudness
set -u
S=/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20
for f in "$@"; do
  src=$S/src/$f.MP4; out=$S/an/$f; mkdir -p $out
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  ffprobe -v error -show_entries format=duration,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt,color_transfer,channels,sample_rate -of json "$src" > $out/probe.json
  i=0; args=""
  for k in 1 2 3 4 5 6 7 8 9 10 11 12; do
    t=$(python3 -c "print(round($dur*($k-0.5)/12,2))")
    ffmpeg -v error -y -threads 2 -ss $t -i "$src" -map 0:v:0 -frames:v 1 -vf "scale=270:480,drawtext=text='$t s':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6" $out/f$(printf %02d $k).png
  done
  ffmpeg -v error -y -i $out/f%02d.png -vf "tile=6x2" -frames:v 1 $out/sheet.jpg && rm -f $out/f??.png
  ffmpeg -nostats -i "$src" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|LRA:|Peak:" | tr -s ' ' > $out/loud.txt
  echo "$f dur=$dur $(tr '\n' ' ' < $out/loud.txt)"
done
