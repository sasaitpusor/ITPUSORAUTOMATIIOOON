"""Final check of an edited voice track: is every second Rebeca, and does it say the whole script?

Reference voices from the raw clips: Rebeca = close-mic takes, dictation = off-mic lines (both listed below, from 0309).
Each 1.5 s window of the edited track (hop 0.5 s) gets cos(emb, Rebeca) − cos(emb, dictation); any window ≤ 0 is flagged.
Then the track is transcribed (Whisper large-v3) so the words can be compared with the script.
usage: verify_voice.py <voice.wav> [--until SECONDS] [--no-asr]
"""
import subprocess, sys
import numpy as np, onnxruntime as ort, kaldi_native_fbank as knf
from huggingface_hub import hf_hub_download

RAW = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20/src'
REB = [('0309', 39.8, 41.9), ('0309', 118.6, 121.6), ('0309', 74.5, 78.4), ('0306', 107.3, 111.0), ('0312', 115.9, 119.1)]
DIC = [('0309', 34.0, 36.7), ('0309', 61.0, 65.5), ('0309', 115.4, 118.4), ('0312', 21.2, 26.3), ('0306', 55.4, 60.4)]
wav = sys.argv[1]; until = float(sys.argv[sys.argv.index('--until') + 1]) if '--until' in sys.argv else None
sess = ort.InferenceSession(hf_hub_download('Wespeaker/wespeaker-voxceleb-resnet34-LM', 'voxceleb_resnet34_LM.onnx'), providers=['CPUExecutionProvider'])
def load(src, a=None, b=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(a), '-t', str(b - a)] if a is not None else []) + ['-i', src, '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
def emb(x):
    o = knf.FbankOptions(); o.frame_opts.dither = 0; o.frame_opts.samp_freq = 16000; o.mel_opts.num_bins = 80
    f = knf.OnlineFbank(o); f.accept_waveform(16000, (x * 32768).tolist()); f.input_finished()
    m = np.stack([f.get_frame(i) for i in range(f.num_frames_ready)]); m -= m.mean(0)
    e = sess.run(None, {'feats': m[None].astype(np.float32)})[0][0]; return e / np.linalg.norm(e)
def centroid(lst):
    es = []
    for c, a, b in lst:
        x = load(f'{RAW}/{c}.MP4', a, b)
        for t in np.arange(0, len(x) / 16000 - 1.5, 0.5): es.append(emb(x[int(t * 16000):int((t + 1.5) * 16000)]))
    v = np.mean(es, 0); return v / np.linalg.norm(v)
cR, cX = centroid(REB), centroid(DIC)
x = load(wav); end = len(x) / 16000 if until is None else min(until, len(x) / 16000)
n = len(x) // 160; db = 20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9); nf = np.percentile(db[db > -90], 10)
bad, rows = [], []
for t in np.arange(0, end - 1.5 + 1e-6, 0.5):
    seg = x[int(t * 16000):int((t + 1.5) * 16000)]
    if (db[int(t * 100):int((t + 1.5) * 100)] > -48).mean() < 0.3: continue      # absolute gate: quiet off-mic speech counts too
    e = emb(seg); m = float(e @ cR - e @ cX); rows.append((t, m))
    if m <= 0: bad.append((round(t, 1), round(m, 3)))
ms = np.array([m for _, m in rows])
print(f'{len(rows)} voiced windows · margin min {ms.min():.3f} · median {np.median(ms):.3f} · windows not Rebeca: {len(bad)}', bad)
if '--no-asr' not in sys.argv:
    from faster_whisper import WhisperModel
    m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
    segs, _ = m.transcribe(x[:int(end * 16000)], language='ro', beam_size=5, condition_on_previous_text=False, vad_filter=False)
    print('TEXT:', ' '.join(s.text.strip() for s in segs))
