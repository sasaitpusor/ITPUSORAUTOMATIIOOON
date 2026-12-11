"""Re-transcrie fragmente scurte (cu marjă) ca să verifice unde încep/se termină cuvintele la o tăietură.

Utilizare: python3 -I probe_words.py <audio48.wav> <model_dir> <start:dur> [<start:dur> ...]
Afișează cuvintele cu timpi absoluți (secunde în clipul sursă) și probabilitatea fiecăruia.
"""
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel


def load(path, start, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(dur), "-i", path, "-ac", "1",
                          "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def main():
    wav, model_dir, *spans = sys.argv[1:]
    model = WhisperModel(model_dir, device="cpu", compute_type="int8", cpu_threads=4)
    for sp in spans:
        start, dur = map(float, sp.split(":"))
        segs, _ = model.transcribe(load(wav, start, dur), language="ro", beam_size=5, word_timestamps=True,
                                   vad_filter=False, condition_on_previous_text=False)
        words = [w for s in segs for w in s.words]
        print(f"[{start:.2f} +{dur:.1f}] " + " ".join(f"{w.word.strip()}@{start + w.start:.2f}-{start + w.end:.2f}"
                                                     f"({w.probability:.2f})" for w in words))


if __name__ == "__main__":
    main()
