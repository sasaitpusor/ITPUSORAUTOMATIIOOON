"""Who is speaking? Speaker embeddings (WeSpeaker ResNet34, ONNX) on 1.5 s windows of every raw clip.

Rebeca holds the mic, so her speech is close and loud; the person dictating the lines is off-mic. We seed Rebeca's
voice from the loudest voiced windows, then run a 2-cluster spherical k-means over all windows of all clips and
label each window `R` (Rebeca) or `X` (someone else). Output: per-clip window labels + a per-transcript-segment
summary, used to check every pick of every reel.

usage: speakers.py <out.json> [clips...]
"""
import json, subprocess, sys
import numpy as np, onnxruntime as ort, kaldi_native_fbank as knf
from huggingface_hub import hf_hub_download

S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
out_path = sys.argv[1]
clips = sys.argv[2:] or ['0300', '0301', '0302', '0303', '0304', '0306', '0307', '0309', '0310', '0311', '0312']
sess = ort.InferenceSession(hf_hub_download('Wespeaker/wespeaker-voxceleb-resnet34-LM', 'voxceleb_resnet34_LM.onnx'),
                            providers=['CPUExecutionProvider'])
WIN, HOP = 1.5, 0.5

def fbank(x):
    o = knf.FbankOptions(); o.frame_opts.dither = 0; o.frame_opts.samp_freq = 16000; o.mel_opts.num_bins = 80
    o.frame_opts.frame_length_ms = 25; o.frame_opts.frame_shift_ms = 10
    f = knf.OnlineFbank(o); f.accept_waveform(16000, (x * 32768).tolist()); f.input_finished()
    m = np.stack([f.get_frame(i) for i in range(f.num_frames_ready)])
    return m - m.mean(0, keepdims=True)                                   # CMN, as in WeSpeaker

rows = []                                                                # (clip, t0, t1, rms_db, emb)
for c in clips:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/src/{c}.MP4', '-map', '0:a:0', '-ac', '1', '-ar', '16000',
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); n = len(a) // 160
    db = 20 * np.log10(np.sqrt((a[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9); nf = np.percentile(db, 10)
    voiced = db > nf + 15
    t = 0.0; batch = []
    while t + WIN <= len(a) / 16000:
        i0, i1 = int(t * 100), int((t + WIN) * 100)
        if voiced[i0:i1].mean() >= 0.45:                                 # enough speech in the window
            seg = a[int(t * 16000):int((t + WIN) * 16000)]
            batch.append((t, float(np.percentile(db[i0:i1][voiced[i0:i1]], 75) - nf), fbank(seg)))
        t += HOP
    for k in range(0, len(batch), 32):
        chunk = batch[k:k + 32]; T = min(b[2].shape[0] for b in chunk)
        embs = sess.run(None, {'feats': np.stack([b[2][:T] for b in chunk]).astype(np.float32)})[0]
        for (t0, lvl, _), e in zip(chunk, embs):
            rows.append((c, t0, t0 + WIN, lvl, e / np.linalg.norm(e)))
    print(c, len(batch), 'windows', flush=True)

E = np.stack([r[4] for r in rows]); L = np.array([r[3] for r in rows])
seed = E[L >= np.percentile(L, 70)].mean(0); seed /= np.linalg.norm(seed)            # loud = close to the mic = Rebeca
other = E[np.argsort(E @ seed)[:max(5, len(E) // 50)]].mean(0); other /= np.linalg.norm(other)
for _ in range(20):                                                       # spherical 2-means
    lab = (E @ seed) >= (E @ other)
    seed = E[lab].mean(0); seed /= np.linalg.norm(seed)
    other = E[~lab].mean(0); other /= np.linalg.norm(other)
margin = E @ seed - E @ other
print(f'windows {len(E)} · Rebeca {int(lab.sum())} · other {int((~lab).sum())} · level R {np.median(L[lab]):.1f} dB vs X {np.median(L[~lab]):.1f} dB')
res = {}
for (c, t0, t1, lvl, _), m in zip(rows, margin):
    res.setdefault(c, []).append(dict(t0=round(t0, 2), t1=round(t1, 2), lvl=round(lvl, 1), m=round(float(m), 3)))
json.dump(dict(win=WIN, hop=HOP, clips=res), open(out_path, 'w'))
