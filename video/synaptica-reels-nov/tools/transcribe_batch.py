import sys, json, subprocess, numpy as np, os
from faster_whisper import WhisperModel
S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
model = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
for name in sys.argv[1:]:
    src = f'{S}/src/{name}.MP4'; out = f'{S}/an/{name}/transcript.json'
    if os.path.exists(out): print('skip', name, flush=True); continue
    raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-map","0:a:0","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
    audio = np.frombuffer(raw, np.float32)
    segs, info = model.transcribe(audio, language="ro", word_timestamps=True, vad_filter=True, beam_size=5,
        initial_prompt="Synaptica Cluj, hartă a creierului, brainmapping, neurofeedback, unde cerebrale, Rebeca.")
    res = []
    for s in segs:
        words = [dict(w=w.word, s=round(w.start,2), e=round(w.end,2), p=round(w.probability,3)) for w in s.words]
        res.append(dict(start=round(s.start,2), end=round(s.end,2), text=s.text.strip(), words=words))
    json.dump(res, open(out,"w"), ensure_ascii=False, indent=1)
    with open(f'{S}/an/{name}/transcript.txt','w') as fh:
        for s in res: fh.write(f"[{s['start']:7.2f}-{s['end']:7.2f}] {s['text']}\n")
    print('done', name, len(res), 'segments', flush=True)
