"""Pregătește un reel din spec: tăieturi pe granița cuvintelor, video de bază, voce, cuvinte aliniate, fețe.

Folosire:
    python3 -I prep.py <spec.json> <work_dir> <out_dir>

work_dir conține, pentru fiecare clip (c1, c2): src/<clip>.mp4 (legătură), <clip>/audio48.wav, <clip>/transcript.json
out_dir primește: base.mp4 (fără sunet, 30 fps), voice_raw.wav (48 kHz mono), prep.json

Reguli:
- Tăietura de început cade înaintea atacului primului cuvânt (căutat pe anvelopa RMS de 10 ms), cu 80 ms rezervă,
  dar niciodată peste coada cuvântului anterior.
- Tăietura de final cade după ce energia ultimului cuvânt a coborât la nivelul de fond, plus 120 ms (nu tăiem silabe,
  nu lăsăm liniște totală).
- Durata fiecărui segment se rotunjește la cadre întregi (30 fps); vocea și imaginea au exact aceeași lungime.
- La îmbinări: fade de 3 cadre, suprapus centrat pe tăietură (raised cosine).
- Whisper pune începutul frazelor prea devreme: primul cuvânt după o pauză > 150 ms e mutat pe atacul real.
"""
import json
import os
import re
import subprocess
import sys
import wave

import cv2
import numpy as np

FPS = 30
SR = 48000
HOP = 0.01
XFADE = 3 / FPS


def load_wav_mono(path):
    with wave.open(path) as w:
        n, ch = w.getnframes(), w.getnchannels()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    return a.reshape(-1, ch).mean(1) if ch > 1 else a


def envelope_db(x):
    h = int(HOP * SR)
    n = len(x) // h
    r = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(r)


class Env:
    def __init__(self, x):
        self.db = envelope_db(x)

    def i(self, t):
        return int(np.clip(round(t / HOP), 0, len(self.db) - 1))

    def floor_and_thr(self, t, span=1.5):
        a, b = self.i(t - span), self.i(t + span)
        seg = self.db[a:b]
        floor, peak = np.percentile(seg, 15), np.percentile(seg, 97)
        return floor, max(floor + 8.0, peak - 32.0)

    def onset(self, t_guess, lo=-0.25, hi=0.6):
        """Primul moment după t_guess+lo în care energia trece pragul și rămâne 30 ms. Dacă fereastra începe
        în coada cuvântului anterior (deja peste prag), sărim peste ea doar dacă urmează o liniște de 60 ms."""
        _, thr = self.floor_and_thr(t_guess)
        a, b = self.i(t_guess + lo), self.i(t_guess + hi)
        if (self.db[a:a + 3] > thr).all():
            for k in range(a, min(b, a + int(0.35 / HOP))):
                if (self.db[k:k + 6] < thr).all():
                    a = k
                    break
        for k in range(a, b):
            if (self.db[k:k + 3] > thr).all():
                return k * HOP
        return t_guess

    def offset(self, t_guess, lo=-0.1, hi=0.6):
        """Momentul după care energia stă sub prag 60 ms."""
        _, thr = self.floor_and_thr(t_guess)
        a, b = self.i(t_guess + lo), self.i(t_guess + hi)
        for k in range(a, b):
            if (self.db[k:k + 6] < thr).all():
                return k * HOP
        return t_guess + 0.1

    def valley(self, t0, t1):
        a, b = self.i(t0), self.i(t1)
        if b <= a:
            return (t0 + t1) / 2
        return (a + int(np.argmin(self.db[a:b]))) * HOP


def words_of(transcript):
    out = []
    for s in transcript["segments"]:
        for w in s["words"]:
            if w["w"]:
                out.append(dict(w))
    out.sort(key=lambda w: w["s"])
    return out


def refine_segment(seg, words, env):
    inside = [w for w in words if w["s"] >= seg["from"] - 0.12 and w["s"] < seg["to"] - 0.05]
    if not inside and "cut_in" in seg and "cut_out" in seg:
        # segment fără vorbe (aplauze, reacții): tăieturi date explicit în spec
        frames = max(1, round((seg["cut_out"] - seg["cut_in"]) * FPS))
        return {**seg, "cut_out_target": seg["cut_out"], "frames": frames, "dur": frames / FPS, "first_onset": seg["cut_in"], "words": []}
    if not inside:
        raise SystemExit(f"segment fără cuvinte: {seg}")
    first, last = inside[0], inside[-1]
    k0 = words.index(first)
    k1 = words.index(last)
    prev_end = words[k0 - 1]["e"] if k0 > 0 else 0.0
    next_start = words[k1 + 1]["s"] if k1 + 1 < len(words) else last["e"] + 2.0

    on = env.onset(first["s"])
    cut_in = on - 0.08
    if cut_in < prev_end + 0.03:
        cut_in = env.valley(prev_end, on)
    off = env.offset(last["e"])
    # cea mai adâncă vale după ultimul cuvânt, oprită la primul sunet nou (respirație, silabă)
    _, thr = env.floor_and_thr(off)
    a, b = env.i(off), env.i(off + 0.25)
    stop = b
    for k in range(a + 2, b):
        if env.db[k] > thr + 6:
            stop = k
            break
    k_min = a + int(np.argmin(env.db[a:max(stop, a + 1)]))
    cut_out = max(k_min * HOP, off + 0.03)
    if "cut_in" in seg:
        cut_in = seg["cut_in"]
    if "cut_out" in seg:
        cut_out = seg["cut_out"]
    frames = max(1, round((cut_out - cut_in) * FPS))
    return {**seg, "cut_in": round(cut_in, 3), "cut_out_target": round(cut_out, 3), "frames": frames, "dur": frames / FPS,
            "first_onset": round(on, 3), "words": inside}


def extract_video(src, segs, out_mp4, tmp, tail=0):
    parts = []
    for n, s in enumerate(segs):
        nf = s["frames"] + (tail if n == len(segs) - 1 else 0)
        p = os.path.join(tmp, f"seg{n:02d}.mp4")
        vf = "fps=30,eq=contrast=1.04:saturation=1.08:gamma=1.03,format=yuv420p"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['cut_in']:.3f}", "-i", src[s["_clip"]], "-map", "0:v:0",
                        "-vf", vf, "-frames:v", str(nf), "-an", "-c:v", "libx264", "-preset", "fast",
                        "-crf", "12", "-g", "30", "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
                        "-color_trc", "bt709", "-colorspace", "bt709", p], check=True)
        parts.append(p)
    lst = os.path.join(tmp, "concat.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{os.path.abspath(p)}'\n" for p in parts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
                    "-movflags", "+faststart", out_mp4], check=True)


def assemble_voice(x, segs):
    total = sum(s["frames"] for s in segs)
    out = np.zeros(int(round(total / FPS * SR)) + 1, dtype=np.float32)
    f = int(XFADE * SR)
    half = f // 2
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, f))
    e = int(2 / FPS * SR)  # margini exterioare: 2 cadre
    edge = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, e))
    pos = 0
    for n, s in enumerate(segs):
        a = int(round(s["cut_in"] * SR))
        L = int(round(s["dur"] * SR))
        lead = half if n > 0 else 0
        tail = half if n < len(segs) - 1 else 0
        chunk = x[s["_clip"]][a - lead: a + L + tail].copy() * (10 ** (s.get("gain_db", 0) / 20))  # nivel per segment
        if n > 0:
            chunk[:f] *= ramp
        else:
            chunk[:e] *= edge
        if n < len(segs) - 1:
            chunk[-f:] *= ramp[::-1]
        else:
            chunk[-e:] *= edge[::-1]
        start = pos - lead
        out[start:start + len(chunk)] += chunk[: len(out) - start]
        pos += L
    return out[:pos]


def pauses(env, t0, t1, level, min_run):
    """Toate porțiunile cu anvelopa sub `level` care încep în [t0, t1] și durează cel puțin min_run
    secunde (o porțiune poate continua după t1): listă de (început, revenirea vocii)."""
    a, b, n = env.i(t0), env.i(t1), len(env.db)
    out, k = [], a
    while k < b:
        if env.db[k] < level:
            j = k
            while j < n - 1 and env.db[j] < level and (j - k) * HOP < 2.0:
                j += 1
            if (j - k) * HOP >= min_run:
                # revenirea vocii: primul punct după minimul pauzei care urcă peste max(minim+10, prag−10) dB
                # (o respirație în pauză rămâne sub acest nivel)
                m = k + int(np.argmin(env.db[k:j]))
                r = m
                while r < j and env.db[r] < max(env.db[m] + 10, level - 10):
                    r += 1
                out.append((k * HOP, r * HOP))
            k = j
        else:
            k += 1
    return out


def align_words(ws, env, t_min):
    """Aliniază granițele lui Whisper la pauzele reale din anvelopă (pauză = ≥90 ms la ≥18 dB sub vârful
    local; o ocluzie de consoană p/t/c e mai scurtă).
    - început de frază (Whisper vede pauză): Whisper greșește în ambele sensuri (uneori tot cuvântul cade
      în liniște), deci alegem pauza care se termină cel mai aproape de începutul dat de Whisper;
    - după virgulă/punct fără pauză la Whisper (enumerări): cea mai lungă pauză din jurul graniței.
    Cuvintele legate, fără punctuație, rămân cum le-a dat Whisper (prudență: acolo văile sunt consoane)."""
    peak_of = lambda t0, t1: np.percentile(env.db[env.i(t0):env.i(t1)], 90)
    for k, w in enumerate(ws):
        prev = ws[k - 1] if k else None
        if prev is None:
            # primul cuvânt al segmentului: tăietura e pusă chiar înaintea atacului, deci îl luăm de acolo
            w["s"] = round(max(t_min + 0.02, env.onset(t_min, lo=0.0, hi=0.6)), 3)
            w["e"] = round(max(w["e"], w["s"] + 0.12), 3)
        elif w["s"] - prev["e"] > 0.15:
            lo = max(t_min, prev["s"] + 0.10, prev["e"] - 0.10)
            hi = w["s"] + min(0.8, w["e"] - w["s"] + 0.35)
            cand = [p for p in pauses(env, lo, hi, peak_of(w["s"] - 1, w["e"] + 1) - 18, 0.09) if p[1] <= hi]
            if cand:
                p = min(cand, key=lambda p: abs(p[1] - w["s"]))
                if prev and p[0] < prev["e"]:
                    prev["e"] = round(max(prev["s"] + 0.08, p[0]), 3)
                w["s"] = round(p[1], 3)
            else:
                w["s"] = round(max(w["s"], env.onset(max(w["s"], t_min), lo=-0.05, hi=0.5)), 3)
            w["s"] = max(w["s"], t_min)
            w["e"] = round(max(w["e"], w["s"] + 0.12), 3)
        elif re.search(r"[,.;:?!…]$", prev["w"]):
            lo, hi = max(prev["s"] + 0.10, prev["e"] - 0.15), min(w["e"] - 0.06, w["s"] + 0.40)
            if hi - lo < 0.1:
                continue
            cand = [p for p in pauses(env, lo, hi, peak_of(prev["s"], w["e"]) - 18, 0.09) if p[1] <= w["e"] - 0.06]
            if cand:
                p = max(cand, key=lambda p: p[1] - p[0])
                prev["e"] = round(max(prev["s"] + 0.08, p[0]), 3)
                w["s"] = round(p[1], 3)


def map_words(segs, env):
    out, t0 = [], 0.0
    for s in segs:
        ws = [dict(w) for w in s["words"]]
        align_words(ws, env[s["_clip"]], s["cut_in"])
        for w in ws:
            out.append({"w": w["w"], "s": round(t0 + w["s"] - s["cut_in"], 3), "e": round(t0 + w["e"] - s["cut_in"], 3),
                        "p": w["p"], "unsure": w["unsure"]})
        t0 += s["dur"]
    for a, b in zip(out, out[1:]):
        b["s"] = max(b["s"], a["s"] + 0.02)
        b["e"] = max(b["e"], b["s"] + 0.04)
    return out


def detect_faces(mp4, step=1 / 5):
    fr = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    pr = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")
    W, H = 540, 960
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"fps={1/step:.3f},scale={W}:{H}",
                          "-f", "rawvideo", "-pix_fmt", "gray", "-"], check=True, capture_output=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W)
    res = []
    for n, g in enumerate(frames):
        g = cv2.equalizeHist(g)
        boxes = list(fr.detectMultiScale(g, 1.08, 5, minSize=(26, 26)))
        boxes += list(pr.detectMultiScale(g, 1.08, 5, minSize=(26, 26)))
        for (x, y, w, h) in pr.detectMultiScale(cv2.flip(g, 1), 1.08, 5, minSize=(26, 26)):
            boxes.append((W - x - w, y, w, h))
        res.append({"t": round(n * step, 3), "boxes": [[int(v * 2) for v in b] for b in boxes]})
    return res


def speaker_focus(faces, seg, side):
    t0, t1 = seg["start_frame"] / FPS, (seg["start_frame"] + seg["frames"]) / FPS
    pts = []
    for f in faces:
        if not (t0 <= f["t"] < t1):
            continue
        cand = [b for b in f["boxes"] if 300 < b[1] + b[3] / 2 < 1250 and b[2] >= 90]
        if side == "left":
            cand = [b for b in cand if b[0] + b[2] / 2 < 540]
        elif side == "right":
            cand = [b for b in cand if b[0] + b[2] / 2 >= 540]
        if cand:
            b = max(cand, key=lambda b: b[2])
            pts.append((b[0] + b[2] / 2, b[1] + b[3] / 2, b[2]))
    if not pts:
        return None
    a = np.array(pts)
    return {"x": float(np.median(a[:, 0])), "y": float(np.median(a[:, 1])), "size": float(np.median(a[:, 2])),
            "n": len(pts)}


def main():
    spec_path, work, out = sys.argv[1:4]
    keep_video = "--keep-video" in sys.argv[4:]  # refă doar cuvintele și vocea, păstrează base.mp4 și fețele
    spec = json.load(open(spec_path, encoding="utf-8"))
    os.makedirs(out, exist_ok=True)
    tmp = os.path.join(out, "tmp")
    os.makedirs(tmp, exist_ok=True)
    # Un segment poate veni din alt clip decât cel al reel-ului („clip” în segment, de la R14).
    clips = {}
    for c in {spec["clip"]} | {s.get("clip", spec["clip"]) for s in spec["segments"]}:
        xc = load_wav_mono(os.path.join(work, c, "audio48.wav"))
        clips[c] = {"src": os.path.join(work, "src", f"{c}.mp4"), "x": xc, "env": Env(xc),
                    "words": words_of(json.load(open(os.path.join(work, c, "transcript.json"), encoding="utf-8")))}
        # cuvinte pe care transcrierea inițială le-a omis, luate din ascultările separate (probe_words.py)
        extra = [dict(w, p=w.get("p", 0.9), unsure=False) for w in spec.get("extra_words", {}).get(c, [])]
        clips[c]["words"] = sorted(clips[c]["words"] + extra, key=lambda w: w["s"])
    segs = []
    for s in spec["segments"]:
        c = clips[s.get("clip", spec["clip"])]
        segs.append(refine_segment(s, c["words"], c["env"]) | {"_clip": s.get("clip", spec["clip"])})
    tail = int(spec.get("tail_frames", 0))
    old = json.load(open(os.path.join(out, "prep.json"), encoding="utf-8")) if keep_video else None
    if old and [s["cut_in"] for s in old["segments"]] != [s["cut_in"] for s in segs]:
        raise SystemExit("--keep-video: tăieturile s-au schimbat, trebuie refăcut și video-ul")
    if not keep_video:
        extract_video({c: v["src"] for c, v in clips.items()}, segs, os.path.join(out, "base.mp4"), tmp, tail)
    voice = assemble_voice({c: v["x"] for c, v in clips.items()}, segs)
    with wave.open(os.path.join(out, "voice_raw.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(voice, -1, 1) * 32767).astype(np.int16).tobytes())
    mapped = map_words(segs, {c: v["env"] for c, v in clips.items()})
    faces = old["faces"] if keep_video else detect_faces(os.path.join(out, "base.mp4"))

    t, seg_out = 0, []
    for s in segs:
        seg_out.append({k: s[k] for k in s if k not in ("words", "_clip")} | {"clip": s["_clip"], "start_frame": t})
        t += s["frames"]
    for s in seg_out:
        s["focus"] = speaker_focus(faces, s, s.get("side", "auto"))
    prep = {"id": spec["id"], "fps": FPS, "speechFrames": t, "tailFrames": tail, "durationInFrames": t + tail, "segments": seg_out, "words": mapped, "faces": faces}
    json.dump(prep, open(os.path.join(out, "prep.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{spec['id']}: {t} cadre ({t / FPS:.2f} s), {len(mapped)} cuvinte, {len(segs)} segmente")
    for s in seg_out:
        print(f"  {s['from']:.2f}->{s['cut_in']:.3f}  +{s['dur']:.3f}s  ({s['frames']} cadre)  focus={s['focus']}")


if __name__ == "__main__":
    main()
