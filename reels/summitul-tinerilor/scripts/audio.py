"""Mixul final al unui reel: voce procesată + muzică originală (sintetizată aici) + efecte sonore, la −14 LUFS.

Folosire:
    python3 -I audio.py <spec.json> <reel_dir>      # citește prep.json, voice_raw.wav, video_muted.mp4

Lanț:
  VOCE   : adeclip → highpass=f=80 → acompressor=threshold=-22dB:ratio=3:attack=10:release=200
  MUZICĂ : compusă aici (acorduri, arpegiu, bas, ritm discret), ~20 dB sub voce când se vorbește,
           ~9 dB sub voce în pauze și pe cardul de final (ducking pe timpii cuvintelor)
  SFX    : pop / whoosh sintetizate, pe reperele din spec (aceleași ca în animații), ~20 dB sub voce
  MIX    : limitator (rezervă 0,8 dB pentru AAC) → loudnorm I=-14 TP=-1.5 LRA=11, două treceri, linear=true
  FINAL  : AAC 320k + video → final.mp4; verificare ebur128 (≈ −14 LUFS, true peak ≤ −1,5 dBTP)
"""
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
TARGET_I, TARGET_TP, AAC_RESERVE = -14.0, -1.5, 0.8


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def read_wav(p):
    with wave.open(p) as w:
        ch, n = w.getnchannels(), w.getnframes()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    return a.reshape(-1, ch)


def write_wav(p, x):
    x = np.atleast_2d(x.T).T if x.ndim == 1 else x
    with wave.open(p, "wb") as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def loudness(path):
    """Măsurare loudnorm (prima trecere): I, TP, LRA, prag, offset."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af",
                        f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    js = r.stderr[r.stderr.rindex("{"): r.stderr.rindex("}") + 1]
    return {k: float(v) for k, v in json.loads(js).items() if k.startswith(("input", "target"))}


def norm(w):
    return re.sub(r'[.,!?;:"”…]+$', "", re.sub(r'^[-„"]+', "", w.lower()))


def resolve_cue(c, prep):
    total = prep["durationInFrames"] / prep["fps"]
    if "t" in c:
        t = total + c["t"] if c["t"] < 0 else c["t"]
    elif "seg" in c:
        t = prep["segments"][c["seg"]]["start_frame"] / prep["fps"]
    else:
        hits = [w for w in prep["words"] if norm(w["w"]) == norm(c["word"])]
        t = hits[c.get("n", 1) - 1]["s"]
    return t + c.get("offset", 0)


# ---------- muzică originală ----------
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(name):
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((NOTE[n[0]] + (1 if "#" in n else 0) - 9 + 12 * (o - 4)) / 12)


CHORDS = [  # vi – IV – I – V în Do major: luminos, nu dramatic
    ("A2", ["A3", "C4", "E4", "A4"]),
    ("F2", ["F3", "A3", "C4", "F4"]),
    ("C3", ["G3", "C4", "E4", "G4"]),
    ("G2", ["G3", "B3", "D4", "G4"]),
]


def env_adsr(n, a, r):
    e = np.ones(n, np.float32)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def make_music(dur, bpm=96, seed=1):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = 4 * beat
    n = int((dur + 2.5 * bar) * SR)  # loc pentru ultima măsură, tăiată apoi la durată
    L = np.zeros(n, np.float32)
    R = np.zeros(n, np.float32)
    t_bar = np.arange(int(bar * SR * 1.25)) / SR
    k = 0
    while k * bar < dur + bar:
        root, notes = CHORDS[k % 4]
        s0 = int(k * bar * SR)
        seg = len(t_bar)
        e = env_adsr(seg, 0.5, 0.8)
        for j, nm in enumerate(notes):  # pad: aditiv, armonice blânde, ușor dezacordat stânga/dreapta
            f = hz(nm)
            for side, det in ((L, -0.004), (R, 0.004)):
                w = sum(np.sin(2 * np.pi * f * (1 + det) * h * t_bar + j) / h ** 1.6 for h in range(1, 6))
                side[s0:s0 + seg] += 0.05 * e * w.astype(np.float32)
        fb = hz(root)  # bas: două doimi pe măsură
        for b2 in range(2):
            s1 = s0 + int(b2 * 2 * beat * SR)
            m = int(2 * beat * SR)
            tb = np.arange(m) / SR
            sb = (np.sin(2 * np.pi * fb * tb) + 0.25 * np.sin(4 * np.pi * fb * tb)) * env_adsr(m, 0.02, 0.3) * 0.16
            L[s1:s1 + m] += sb
            R[s1:s1 + m] += sb
        for q in range(8):  # arpegiu în optimi
            s1 = s0 + int(q * beat / 2 * SR)
            m = int(0.5 * SR)
            tp = np.arange(m) / SR
            f = hz(notes[[0, 1, 2, 3, 2, 1, 2, 3][q]]) * 2
            pl = (np.sin(2 * np.pi * f * tp) + 0.3 * np.sin(4 * np.pi * f * tp)) * np.exp(-tp / 0.16) * 0.045
            pan = 0.5 + 0.25 * np.sin(q)
            L[s1:s1 + m] += pl * (1 - pan)
            R[s1:s1 + m] += pl * pan
        for b in range(4):  # ritm discret: kick pe 1 și 3, hi-hat pe contratimp
            s1 = s0 + int(b * beat * SR)
            if b in (0, 2):
                m = int(0.3 * SR)
                tk = np.arange(m) / SR
                fk = 45 + 70 * np.exp(-tk / 0.04)
                kick = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk / 0.12) * 0.22
                L[s1:s1 + m] += kick
                R[s1:s1 + m] += kick
            s2 = s1 + int(beat / 2 * SR)
            m = int(0.06 * SR)
            hat = np.diff(rng.standard_normal(m + 1)).astype(np.float32) * np.exp(-np.arange(m) / SR / 0.015) * 0.018
            L[s2:s2 + m] += hat
            R[s2:s2 + m] += hat
        k += 1
    x = np.stack([L, R], 1)[: int(dur * SR)]
    x = sosfilt(butter(2, 5000, "low", fs=SR, output="sos"), x, axis=0)
    fade = int(1.2 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    x[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    return x.astype(np.float32)


# ---------- efecte sonore ----------
def sfx_pop():
    m = int(0.09 * SR)
    t = np.arange(m) / SR
    f = 520 + 600 * np.exp(-t / 0.02)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)).astype(np.float32)


def sfx_whoosh():
    m = int(0.42 * SR)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(m).astype(np.float32)
    out = np.zeros(m, np.float32)
    for i, fc in enumerate(np.geomspace(400, 3200, 8)):  # baleiaj al filtrului
        a, b = int(i * m / 8), int((i + 1) * m / 8)
        sos = butter(2, [fc * 0.7, fc * 1.4], "band", fs=SR, output="sos")
        out[a:b] = sosfilt(sos, noise)[a:b]
    t = np.linspace(0, 1, m)
    return (out * np.sin(np.pi * t) ** 2).astype(np.float32)


def sfx_hit():
    # impact pe hook: „bum” jos (sinus 70→42 Hz) + clic scurt de zgomot
    m = int(0.32 * SR)
    t = np.arange(m) / SR
    f = 42 + 28 * np.exp(-t / 0.04)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
    rng = np.random.default_rng(3)
    click = rng.standard_normal(m) * np.exp(-t / 0.006) * 0.5
    return (body + click).astype(np.float32)


def sfx_shine():
    # sclipire de oglindă: trei tonuri sus, decalate cu 45 ms
    m = int(0.5 * SR)
    t = np.arange(m) / SR
    out = np.zeros(m)
    for k, fq in enumerate((1568.0, 2093.0, 2637.0)):
        d = int(k * 0.045 * SR)
        tt = t[: m - d]
        out[d:] += np.sin(2 * np.pi * fq * tt) * np.exp(-tt / 0.12) * (1 - 0.2 * k)
    return out.astype(np.float32)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)


def main():
    spec_path, d = sys.argv[1:3]
    spec = json.load(open(spec_path, encoding="utf-8"))
    prep = json.load(open(os.path.join(d, "prep.json"), encoding="utf-8"))
    fps = prep["fps"]
    total = prep["durationInFrames"] / fps
    n = int(round(total * SR))
    tmp = os.path.join(d, "tmp")
    os.makedirs(tmp, exist_ok=True)

    # 1) voce
    vp = os.path.join(tmp, "voice_proc.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(d, "voice_raw.wav"), "-af",
         "adeclip,highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=10:release=200", "-ar", str(SR), vp])
    v = read_wav(vp)[:, 0]
    voice = np.zeros(n, np.float32)
    voice[: min(n, len(v))] = v[:n]
    speech_mask = np.zeros(n, bool)
    for w in prep["words"]:
        speech_mask[int(w["s"] * SR): int(w["e"] * SR)] = True
    v_db = rms_db(voice[speech_mask]) if speech_mask.any() else rms_db(voice)

    # 2) muzică + ducking: −20 dB sub voce când se vorbește, −9 dB în pauze ≥ 0,35 s și pe cardul de final
    music = make_music(total, seed=sum(map(ord, spec["id"])))
    music = np.pad(music, ((0, max(0, n - len(music))), (0, 0)))[:n]
    music *= 10 ** ((v_db - 20 - rms_db(music)) / 20)
    hop = int(0.01 * SR)
    frames = n // hop + 1
    talk = np.zeros(frames, bool)
    for w in prep["words"]:
        talk[int((w["s"] - 0.08) / 0.01): int((w["e"] + 0.35) / 0.01)] = True
    target = np.where(talk, 0.0, 11.0)  # dB peste nivelul de bază (−20 → −9)
    target[int(prep["speechFrames"] / fps / 0.01):] = 11.0
    g = np.zeros(frames)
    for i in range(1, frames):  # atac 120 ms la urcare spre voce (coborâre), revenire 350 ms
        tau = 0.12 if target[i] < g[i - 1] else 0.35
        g[i] = g[i - 1] + (target[i] - g[i - 1]) * (1 - np.exp(-0.01 / tau))
    gain = np.repeat(10 ** (g / 20), hop)[:n]
    gain = np.pad(gain, (0, max(0, n - len(gain))), mode="edge")[:n]
    music = music * gain[:, None]

    # 3) efecte sonore pe repere
    sfx = np.zeros(n, np.float32)
    lib = {"pop": (sfx_pop(), -20), "whoosh": (sfx_whoosh(), -22), "hit": (sfx_hit(), -14), "shine": (sfx_shine(), -24)}
    placed = []
    for name, c in spec.get("cues", {}).items():
        kind = c.get("sfx")
        if not kind:
            continue
        snd, rel = lib[kind]
        snd = snd * 10 ** ((v_db + rel - rms_db(snd)) / 20)
        t = resolve_cue(c, prep) - (0.12 if kind == "whoosh" else 0.0)  # whoosh-ul își atinge vârful pe reper
        a = int(max(0, t) * SR)
        b = min(n, a + len(snd))
        sfx[a:b] += snd[: b - a]
        placed.append(f"{name}:{kind}@{t:.2f}")

    mix = np.stack([voice + sfx, voice + sfx], 1) + music
    mp = os.path.join(tmp, "mix_pre.wav")
    write_wav(mp, mix * 0.5)  # rezervă înainte de limitator

    # 4) limitator, apoi loudnorm în două treceri (linear)
    m1 = loudness(mp)
    pre = -20.0 - m1["input_i"]  # aducem mixul la ~−20 LUFS, apoi loudnorm adaugă ~+6 dB liniar
    gain_db = TARGET_I - (m1["input_i"] + pre)
    ceiling = min(0.0, TARGET_TP - AAC_RESERVE - gain_db)  # după câștig: vârfuri ≤ −2,3 dBFS
    lp = os.path.join(tmp, "mix_lim.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", mp, "-af",
         f"volume={pre:.2f}dB,alimiter=limit={ceiling:.2f}dB:attack=3:release=60:level=false", "-ar", str(SR), lp])
    m2 = loudness(lp)
    fp = os.path.join(d, "audio_final.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", lp, "-af",
         f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA=11:measured_I={m2['input_i']}:measured_TP={m2['input_tp']}:"
         f"measured_LRA={m2['input_lra']}:measured_thresh={m2['input_thresh']}:offset={m2['target_offset']}:"
         f"linear=true:print_format=summary", "-ar", str(SR), fp])

    # 5) mux + verificare pe AAC-ul final
    out = os.path.join(d, "final.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(d, "video_muted.mp4"), "-i", fp, "-map", "0:v:0",
         "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", str(SR), "-shortest",
         "-movflags", "+faststart", out])
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", out, "-map", "0:a:0", "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    summ = r[r.rindex("Summary:"):]
    I = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1))
    TP = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1))
    LRA = float(re.search(r"LRA:\s+(-?[\d.]+) LU", summ).group(1))
    rep = {"voice_rms_db": round(v_db, 1), "pre_I": m1["input_i"], "limiter_ceiling_db": round(ceiling, 2),
           "final_I": I, "final_TP": TP, "final_LRA": LRA, "ok": abs(I - TARGET_I) <= 0.5 and TP <= TARGET_TP,
           "sfx": placed}
    json.dump(rep, open(os.path.join(d, "audio_report.json"), "w"), indent=1)
    print(json.dumps(rep, ensure_ascii=False))


if __name__ == "__main__":
    main()
