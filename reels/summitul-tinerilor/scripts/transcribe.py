"""Transcriere cu faster-whisper large-v3 (CPU, int8), cu timpi pe cuvânt.

Folosire:
    python3 -I transcribe.py <audio_sau_video> <iesire.json> [--model DIR] [--offset SEC]

- Audio decodat cu ffmpeg într-un array numpy float32 mono 16 kHz (nu se dă calea fișierului lui Whisper).
- vad_filter, beam_size 5, word_timestamps.
- Cuvintele cu probabilitate < 0.6 sunt marcate "unsure": true.
- Scrie și un .txt lizibil, cu timpi și cuvintele nesigure între [[ ]].
"""
import argparse
import json
import subprocess
import sys
import time

import numpy as np
from faster_whisper import BatchedInferencePipeline, WhisperModel

SR = 16000
UNSURE_P = 0.6


def decode(path: str) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-i", path, "-map", "0:a:0",
           "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def fmt(t: float) -> str:
    m, s = divmod(t, 60)
    return f"{int(m)}:{s:05.2f}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--model", default="large-v3")
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--batch", type=int, default=0, help="batch_size pentru BatchedInferencePipeline (0 = fără)")
    ap.add_argument("--prompt", default=None, help="initial_prompt (implicit niciunul: în pauze Whisper îl poate repeta)")
    ap.add_argument("--start", type=float, default=0.0, help="secunda de început; timpii rămân în timpul sursei")
    ap.add_argument("--end", type=float, default=None)
    args = ap.parse_args()

    t0 = time.time()
    audio = decode(args.src)
    a, b = int(args.start * SR), (int(args.end * SR) if args.end else len(audio))
    audio, off = audio[a:b], args.start
    print(f"decodat {len(audio)/SR:.1f}s în {time.time()-t0:.0f}s", file=sys.stderr)

    model = WhisperModel(args.model, device="cpu", compute_type="int8", cpu_threads=args.threads)
    kw = dict(language="ro", beam_size=5, word_timestamps=True, vad_filter=True,
              initial_prompt=args.prompt, condition_on_previous_text=False)
    if args.batch:
        segments, info = BatchedInferencePipeline(model=model).transcribe(audio, batch_size=args.batch, **kw)
    else:
        segments, info = model.transcribe(audio, **kw)

    out = {"source": args.src, "start": off, "duration": len(audio) / SR, "language": info.language, "segments": []}
    lines = []
    for seg in segments:
        words = [{"w": w.word.strip(), "s": round(float(w.start) + off, 3), "e": round(float(w.end) + off, 3),
                  "p": round(float(w.probability), 3), "unsure": bool(w.probability < UNSURE_P)}
                 for w in (seg.words or [])]
        out["segments"].append({"s": round(float(seg.start) + off, 3), "e": round(float(seg.end) + off, 3), "text": seg.text.strip(),
                                "avg_logprob": round(float(seg.avg_logprob), 3),
                                "no_speech_prob": round(float(seg.no_speech_prob), 3), "words": words})
        txt = " ".join(f"[[{w['w']}]]" if w["unsure"] else w["w"] for w in words)
        line = f"{fmt(seg.start + off)}–{fmt(seg.end + off)}  {txt}"
        lines.append(line)
        print(line, file=sys.stderr, flush=True)
        with open(args.out + ".partial.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps(out["segments"][-1], ensure_ascii=False) + "\n")

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    with open(args.out.rsplit(".", 1)[0] + ".txt", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"gata în {time.time()-t0:.0f}s", file=sys.stderr)


if __name__ == "__main__":
    main()
