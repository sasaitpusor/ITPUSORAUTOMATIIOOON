"""Rebeca-only transcript: find where Rebeca speaks (speaker embeddings + mic level) and transcribe only those regions.

Why: lines were dictated off-mic and then repeated by Rebeca. Whisper often collapses an identical repetition into one
segment, so her takes were missing from the full transcript and the dictation got picked instead.

Per 0.1 s frame: score = speaker margin (mean of the 1.5 s windows covering it, from speakers.py) + 0.06·(level − 33 dB).
Voiced frames with score > 0 are Rebeca; they are merged into regions (gaps ≤ 0.45 s) and each region is transcribed
on its own (no prompt, no conditioning on previous text).
usage: rebeca_regions.py <speakers.json> <out_dir> [clips...]   → <out_dir>/<clip>.json  {regions:[{s,e,text,words}]}
"""
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
sp_path, out_dir = sys.argv[1:3]; os.makedirs(out_dir, exist_ok=True)
SP = json.load(open(sp_path))['clips']
clips = sys.argv[3:] or sorted(SP)
model = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
for c in clips:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/src/{c}.MP4', '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); n = len(a) // 1600                 # 0.1 s frames
    db = 20 * np.log10(np.sqrt((a[:n * 1600].reshape(n, 1600) ** 2).mean(1)) + 1e-9); nf = np.percentile(db, 10)
    lvl = db - nf
    marg = np.zeros(n); cnt = np.zeros(n)
    for w in SP[c]:
        i0, i1 = int(w['t0'] * 10), min(n, int(w['t1'] * 10)); marg[i0:i1] += w['m']; cnt[i0:i1] += 1
    marg = np.where(cnt > 0, marg / np.maximum(cnt, 1), 0)
    score = marg + 0.06 * (lvl - 33)
    voiced = lvl > 14
    isR = voiced & (score > 0)
    regs = []; i = 0
    while i < n:
        if isR[i]:
            j = i
            while j + 1 < n and (isR[j + 1] or (not voiced[j + 1] and np.any(isR[j + 2:j + 6]))): j += 1
            if (j - i + 1) >= 6: regs.append([max(0, i / 10 - 0.15), min(n / 10, (j + 1) / 10 + 0.15)])
            i = j + 1
        else: i += 1
    merged = []
    for r in regs:
        if merged and r[0] - merged[-1][1] <= 0.45: merged[-1][1] = r[1]
        else: merged.append(r)
    out = []
    for s0, e0 in merged:
        seg = a[int(s0 * 16000):int(e0 * 16000)]
        segs, _ = model.transcribe(seg, language='ro', beam_size=5, condition_on_previous_text=False, word_timestamps=True,
                                   vad_filter=False, no_speech_threshold=0.6)
        words = [dict(w=w.word.strip(), s=round(s0 + w.start, 2), e=round(s0 + w.end, 2), p=round(w.probability, 3)) for sg in segs for w in sg.words]
        text = ' '.join(w['w'] for w in words)
        out.append(dict(s=round(s0, 2), e=round(e0, 2), text=text, words=words))
    json.dump(dict(clip=c, regions=out), open(f'{out_dir}/{c}.json', 'w'), ensure_ascii=False, indent=1)
    print(f'{c}: {len(out)} Rebeca regions, {sum(r["e"] - r["s"] for r in out):.0f} s', flush=True)
