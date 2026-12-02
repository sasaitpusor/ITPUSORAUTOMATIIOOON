"""Cut a reel's footage and voice from the raw clips, following an EDL from tools/edl.py.

usage: build_media.py <edl.json> <public_dir> <name> [--tail SECONDS]
  → <public_dir>/<name>.mp4         H.264 1080×1920, 30 fps, BT.709, video only (one encode per segment, then concat)
  → <public_dir>/<name>_voice.wav   48 kHz mono, segments joined with 8 ms fades, plus `tail` seconds of silence
                                     (raw level; loudness is set at the final mux)
Each segment is cut with -ss before -i (frame-accurate with re-encode) and exactly round(dur*30) frames,
so audio and video stay in sync segment by segment.
"""
import json, os, subprocess, sys, tempfile
import numpy as np

RAW = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20/src'
edl_path, pub, name = sys.argv[1:4]
tail = float(sys.argv[sys.argv.index('--tail') + 1]) if '--tail' in sys.argv else 0.0
E = json.load(open(edl_path)); FPS = E['fps']
os.makedirs(pub, exist_ok=True)
tmp = tempfile.mkdtemp(prefix=f'{name}_', dir=os.path.dirname(os.path.abspath(edl_path)))

# ── video ──
lst = []
for i, sg in enumerate(E['segments']):
    n = round((sg['src_out'] - sg['src_in']) * FPS)
    out = os.path.join(tmp, f'seg{i:02d}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{sg['src_in']:.4f}", '-i', f"{RAW}/{sg['clip']}.MP4",
                    '-map', '0:v:0', '-an', '-frames:v', str(n),
                    '-vf', f'fps={FPS},scale=1080:1920:flags=lanczos,format=yuv420p',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-g', '15',
                    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    out], check=True)
    got = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries',
                              'stream=nb_read_frames', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip())
    if got != n: print(f'  ! seg {i}: {got} frames, expected {n}')
    lst.append(f"file '{out}'")
open(os.path.join(tmp, 'list.txt'), 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'list.txt'),
                '-c', 'copy', os.path.join(pub, f'{name}.mp4')], check=True)

# ── voice ──
SR = 48000; parts = []; cache = {}
for sg in E['segments']:
    c = sg['clip']
    if c not in cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAW}/{c}.MP4', '-map', '0:a:0', '-ac', '1', '-ar', str(SR),
                              '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        cache[c] = np.frombuffer(raw, np.float32)
    n = round((sg['src_out'] - sg['src_in']) * FPS) * SR // FPS          # exactly the video's length for this segment
    a0 = round(sg['src_in'] * SR)
    x = cache[c][a0:a0 + n].copy()
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    f = int(0.008 * SR); r = np.linspace(0, 1, f, dtype=np.float32); x[:f] *= r; x[-f:] *= r[::-1]
    parts.append(x)
voice = np.concatenate(parts + [np.zeros(int(round(tail * FPS)) * SR // FPS, np.float32)])
wav = os.path.join(pub, f'{name}_voice.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', wav],
               input=voice.tobytes(), check=True)
vf = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames',
                         '-of', 'csv=p=0', os.path.join(pub, f'{name}.mp4')], capture_output=True, text=True).stdout.strip())
print(f'{name}.mp4: {vf} frames ({vf / FPS:.2f} s) · voice {len(voice) / SR:.2f} s (incl. {tail:.2f} s tail)')
