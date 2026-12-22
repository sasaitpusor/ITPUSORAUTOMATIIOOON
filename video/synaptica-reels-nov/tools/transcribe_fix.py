# Re-transcribe with anti-hallucination settings: no prompt, no conditioning on previous text, silence-gated.
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
for name in sys.argv[1:]:
    src = f'{S}/src/{name}.MP4'
    raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-map","0:a:0","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
    audio = np.frombuffer(raw, np.float32)
    segs, info = model.transcribe(audio, language="ro", word_timestamps=True, beam_size=5,
        condition_on_previous_text=False, vad_filter=True,
        vad_parameters=dict(min_silence_duration_ms=400, speech_pad_ms=200),
        hallucination_silence_threshold=1.0, no_speech_threshold=0.5)
    res = []
    for s in segs:
        words = [dict(w=w.word, s=round(w.start,2), e=round(w.end,2), p=round(w.probability,3)) for w in s.words]
        res.append(dict(start=round(s.start,2), end=round(s.end,2), text=s.text.strip(), words=words))
    json.dump(res, open(f'{S}/an/{name}/transcript.json','w'), ensure_ascii=False, indent=1)
    with open(f'{S}/an/{name}/transcript.txt','w') as fh:
        for s in res: fh.write(f"[{s['start']:7.2f}-{s['end']:7.2f}] {s['text']}\n")
    print('fixed', name, len(res), 'segments', flush=True)
