"""Word timings on an edited voice track (Whisper large-v3, no prompt) → JSON list of {w,s,e,p}.
Merges 'brain' + 'mapping' into 'brainmapping' (the brand spelling).
usage: words.py <voice.wav> <out.json>"""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1:3]
A = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
segs, _ = m.transcribe(A, language='ro', beam_size=5, condition_on_previous_text=False, word_timestamps=True, vad_filter=False)
W = []
for s in segs:
    for w in s.words:
        t = w.word.strip()
        if W and W[-1]['w'].lower() == 'brain' and t.lower().startswith('mapping'):
            W[-1]['w'] = 'brainmapping' + t[7:]; W[-1]['e'] = round(w.end, 3); continue
        W.append(dict(w=t, s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)))
json.dump(W, open(out, 'w'), ensure_ascii=False)
print(' '.join(f"{w['w']}@{w['s']:.2f}" for w in W))
