"""Usage: python3 -I build_voice_series.py <ep02|ep03|ep05|ep06|ep07> <work_dir> <timing.json>
Episodes 02, 03 and 05–07 of „Drumuri de zi cu zi” (05–07 read work_dir/ep57 and have no sting: the 4.0 s end card
without a button follows the hinge line). Audio is never committed: work_dir/ep23/dl holds the ElevenLabs takes,
work_dir/ep23/el_words.json their word alignment, work_dir/ep23/final_lines.json the script, work_dir/pilot/dl the
fixed sting take. Each line is cut from the take at the quietest point around it and placed after the planned pause;
the hook is followed by the silent lid (1.2 s from Episode 02), then „Data trecută: …” on the model, as in Anexa G.
Writes work_dir/ep23/voice_<ep>.wav and the timing JSON (cues, line spans, per-line word timings, in output seconds)."""
import json, subprocess, sys, numpy as np
from numpy.lib.stride_tricks import sliding_window_view
EP, S, OUT_JSON = sys.argv[1], sys.argv[2], sys.argv[3]
SR = 48000
LID = 1.2            # silent lid after the hook (Anexa F: 1.6 s in the pilot, 1.2 s from Episode 02)
ROOM_DB = -57.0      # room-tone bed, same as the pilot
# pause before each line (s), after the previous line's voice ends; R is placed after the lid instead
GAP = {'ep02': {'L2': 0.30, 'L3': 0.35, 'L4': 0.30, 'L5': 0.30, 'L6': 0.40, 'L7': 0.30, 'L8': 0.40, 'L9': 0.40,
                'L10': 0.45, 'L11': 0.60, 'L12': 0.40, 'L13': 0.55, 'L14': 0.40},
       'ep03': {'L2': 0.30, 'L3': 0.35, 'L4': 0.30, 'L5': 0.40, 'L6': 0.30, 'L7': 0.40, 'L8': 0.35, 'L9': 0.40,
                'L10': 0.30, 'L11': 0.60, 'L12': 0.40, 'L13': 0.55, 'L14': 0.40},
       # 05–07: the pillar „Nu ține doar de voință.” keeps 0.60 s before it, the teaser 0.55 s, as in 02–03;
       # 07 L2 („Prea târziu.”) gets the comic pause of the script (~0.25 s over the usual 0.30 s)
       'ep05': {'L2': 0.35, 'L3': 0.35, 'L4': 0.40, 'L5': 0.35, 'L6': 0.40, 'L7': 0.35, 'L8': 0.60, 'L9': 0.40,
                'L10': 0.55, 'L11': 0.40},
       'ep06': {'L2': 0.35, 'L3': 0.35, 'L4': 0.30, 'L5': 0.30, 'L6': 0.40, 'L7': 0.40, 'L8': 0.30, 'L9': 0.45,
                'L10': 0.35, 'L11': 0.60, 'L12': 0.40, 'L13': 0.55, 'L14': 0.40},
       'ep07': {'L2': 0.55, 'L3': 0.35, 'L4': 0.30, 'L5': 0.35, 'L6': 0.30, 'L7': 0.40, 'L8': 0.30, 'L9': 0.60,
                'L10': 0.40, 'L11': 0.40, 'L12': 0.55, 'L13': 0.40}}[EP]
STING = EP in ('ep02', 'ep03')      # 05–07: no sting „despre noi” (Anexa G, evening form)
FIX = {'ep02': ('fix02.mp3', 'fix02', ['L1', 'L2'])}.get(EP)   # the hook pair comes from the second take (clearer „nu-l”)

def load(f):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
D = f'{S}/ep23' if STING else f'{S}/ep57'
EL = json.load(open(f'{D}/el_words.json'))
SCRIPT = json.load(open(f'{D}/final_lines.json'))[EP]
main = load(f'{D}/dl/voice{EP[2:]}.mp3')
if STING: sting = load(f'{S}/pilot/dl/voice_sting.mp3'); WS = json.load(open(f'{S}/pilot/words_sting.json'))

def split_lines(words, ids):
    out, k = {}, 0
    for lid, text in SCRIPT:
        n = len(text.split())
        if lid in ids: out[lid] = words[k:k + n]
        k += n
    return out
MAINW = split_lines(EL[EP], [l for l, _ in SCRIPT])
FIXW = {}
if FIX:
    fix = load(f'{D}/dl/{FIX[0]}'); FIXW = split_lines(EL[FIX[1]] + [['_', 99, 99]] * 200, FIX[2])
    # the fix take repeats the pair; only its first reading is used
    for lid in FIX[2]: MAINW.pop(lid, None)

def frames(x, a, b, f=240):
    i0, i1 = max(0, int(a * SR)), min(len(x), int(b * SR)); seg = x[i0:i1]; n = len(seg) // f
    return i0, np.sqrt((seg[:n * f].reshape(n, f) ** 2).mean(1) + 1e-12) if n else np.zeros(0)
def quietest(x, a, b):
    i0, e = frames(x, a, b)
    return a if len(e) == 0 else (i0 + int(np.argmin(e)) * 240 + 120) / SR
def speech_end(x, a, b, rel_db=-32):
    """End of voiced sound in [a, b]: last 5 ms frame within rel_db of the loudest frame of the line."""
    i0, e = frames(x, a, b)
    if len(e) == 0: return a
    idx = np.where(20 * np.log10(e / e.max()) > rel_db)[0]
    return (i0 + (idx[-1] + 1) * 240) / SR

def onset(x, a, floor, line_end, rel_db=-45):
    """Acoustic start of a word aligned at a. The alignment can start a word up to ~0.2 s late, so walk back from a
    over 5 ms frames while the sound stays within rel_db of the line's peak (never before floor)."""
    lo = max(floor, a - 0.3)
    i0, e = frames(x, lo, line_end)
    if len(e) == 0: return a
    k = min(len(e) - 1, int(round((a * SR - i0) / 240))); j = k
    while j > 0 and 20 * np.log10(e[j - 1] / e.max()) > rel_db: j -= 1
    return (i0 + j * 240) / SR if j < k else a

def bounds(x, ws, prev_end, next_start):
    """Cut points around a line whose words are ws (take seconds)."""
    a, z = ws[0][1], ws[-1][1]
    end_voice = speech_end(x, a, min(next_start, ws[-1][2] + 0.25) if next_start else ws[-1][2] + 0.25)
    s0 = quietest(x, max(prev_end, a - 0.3), a) if prev_end is not None else max(0.0, a - 0.06)
    e0 = quietest(x, end_voice, min(next_start, end_voice + 0.4)) if next_start else min(len(x) / SR, end_voice + 0.3)
    return s0, e0, end_voice

order = [l for l, _ in SCRIPT]
plan, lines, cues, t_last = [], {}, {}, None
for i, lid in enumerate(order):
    src, x, ws = ('fix', fix, FIXW[lid]) if lid in FIXW else ('main', main, MAINW[lid])
    same = [l for l in order if (l in FIXW) == (lid in FIXW)]
    j = same.index(lid)
    prev = (FIXW if lid in FIXW else MAINW)[same[j - 1]] if j > 0 else None
    nxt = (FIXW if lid in FIXW else MAINW)[same[j + 1]] if j + 1 < len(same) else None
    if lid in FIXW and nxt is None: nxt = [['_', 4.1, 4.2]]          # the fix take's second reading starts at ~4.16 s
    prev_end = speech_end(x, prev[0][1], ws[0][1]) if prev else None
    s0, e0, ev = bounds(x, ws, prev_end, nxt[0][1] if nxt else None)
    if prev:
        # QA 21 Dec: a late-aligned first word left its onset in the previous line (a cut-off „Nu” before the pillar
        # in 02, blips before „Mărgeaua” and „Dar” in 03). Cut in the quiet before the real onset and end the previous
        # line there. Only the cut points move: off, ev and so every cue and line time stay as they were.
        on = onset(x, ws[0][1], prev[-1][2], ws[-1][2])
        if on < s0 + 0.004:
            pe = speech_end(x, prev[0][1], on)
            s0 = quietest(x, max(pe, on - 0.3), on) if pe < on - 0.012 else on - 0.006
            for k in range(len(plan) - 1, -1, -1):
                if plan[k][1] == src:
                    p = plan[k]; plan[k] = (p[0], p[1], p[2], min(p[3], s0), p[4]); break
    if lid == 'L1': first = ws[0][1]
    elif lid == 'R':
        cues['W1'] = round(t_last + 0.25, 3); first = cues['W1'] + LID + 0.15
    else: first = t_last + GAP[lid]
    off = first - ws[0][1]; t_last = ev + off
    plan.append((lid, src, s0, e0, off)); lines[lid] = (round(first, 3), round(t_last, 3))

if STING:
    # sting: the pilot's fixed take, with the same 0.28 s pause after „Synaptica”
    sy_voice_end = speech_end(sting, 0.3, 1.15, rel_db=-30)
    trim = max(0.0, (1.22 - sy_voice_end) - 0.28)
    cues['S'] = round(t_last + 0.35, 3)
    sting_words = [[w, (s if k == 0 else s - trim), (e if k == 0 else e - trim)] for k, (w, s, e) in enumerate(WS)]
    sting_words[0][2] = min(sting_words[0][2], sy_voice_end + 0.05)
    cues['W2'] = round(cues['S'] + 0.4, 3); cues['CARD'] = round(cues['S'] + sting_words[-1][2] + 0.12, 3); cues['END'] = round(cues['CARD'] + 4.5, 3)
else:
    # 05–07: the end card without a button rises 0.45 s after the hinge line and holds 4.0 s (Anexa G)
    cues['CARD'] = round(t_last + 0.45, 3); cues['END'] = round(cues['CARD'] + 4.0, 3)
total = cues['END']

def soft_limit(seg, thr=0.5):
    w = int(0.003 * SR); g = np.minimum(1.0, thr / np.maximum(np.abs(seg), 1e-9))
    gm = sliding_window_view(np.pad(g, (w, w), constant_values=1.0), 2 * w + 1).min(1)
    k = np.hanning(2 * w + 1); k /= k.sum()
    return (seg * np.minimum(np.convolve(np.pad(gm, (w, w), mode='edge'), k, 'valid'), 1.0)).astype(np.float32)
def place(buf, x, s0, e0, off, gain_db=0.0, fade=0.008):
    seg = x[int(s0 * SR):int(e0 * SR)].copy() * (10 ** (gain_db / 20)); n = int(fade * SR)
    if gain_db > 0: seg = soft_limit(seg)
    if len(seg) > 2 * n: seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    i = int(round((s0 + off) * SR)); buf[i:i + len(seg)] += seg[:max(0, len(buf) - i)]
# the fix take's hook measures -27.1 LUFS, the first take's hook -24.9 and Episode 03's hook -23.1 (body ~-20.5):
# +4 dB puts it level with the 03 hook, still a touch softer than the body, as the [softly] reading intends
fix_gain = 4.0 if FIXW else 0.0
# per-line clip gain: 02 L12 („Așa facem cu toții.”) is a soft, quick aside, ~5 LU under the body;
# +1.5 dB brings it level with the same slot in 01 and 03 (~-17 LUFS). Placement and timing do not change.
# 05–07 (QA 22 Dec): the [softly] hooks and asides came out far under the body (~-20 LUFS per line): 05 L1 -25.6,
# L9 -28.0; 06 L1 -32.5, L2 -25.7, L12 -30.2; 07 L1 -27.9, L10 -27.5. Lifted to about -23 (hooks) and -22 (asides),
# still a touch softer than the body, as in 01–03; the soft limiter keeps the peaks.
LINE_GAIN = {'ep02': {'L12': 1.5}, 'ep05': {'L1': 2.5, 'L9': 6.0}, 'ep06': {'L1': 9.0, 'L2': 2.5, 'L12': 8.0},
             'ep07': {'L1': 5.0, 'L10': 5.5}}.get(EP, {})
buf = np.zeros(int(total * SR) + SR, np.float32)
for lid, src, s0, e0, off in plan:
    place(buf, fix if src == 'fix' else main, s0, e0, off, gain_db=(fix_gain if src == 'fix' else 0.0) + LINE_GAIN.get(lid, 0.0))
if STING:
    cut = sy_voice_end + 0.14
    place(buf, sting, 0.0, cut, cues['S'])
    place(buf, sting, cut + trim, len(sting) / SR, cues['S'] - trim)
buf = buf[:int(total * SR)]
rng = np.random.default_rng(7)
bed = np.convolve(rng.standard_normal(len(buf)).astype(np.float32), np.ones(48, np.float32) / 48, 'same')
bed *= 10 ** (ROOM_DB / 20) / np.sqrt((bed ** 2).mean()); k = int(0.5 * SR)
bed[:k] *= np.linspace(0, 1, k); bed[-k:] *= np.linspace(1, 0, k); buf = (buf + bed).astype(np.float32)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le',
                f'{D}/voice_{EP}.wav'], input=buf.tobytes(), check=True)
words = []
for lid, src, s0, e0, off in plan:
    ws = FIXW[lid] if src == 'fix' else MAINW[lid]
    words.append({'line': lid, 'w': [[w, round(s + off, 3), round(min(e, lines[lid][1] - off) + off, 3)] for w, s, e in ws]})
if STING: words.append({'line': 'STING', 'w': [[w, round(s + cues['S'], 3), round(e + cues['S'], 3)] for w, s, e in sting_words]})
json.dump({'cues': cues, 'lines': lines, 'words': words, 'fixGainDb': round(fix_gain, 2)}, open(OUT_JSON, 'w'), ensure_ascii=False, indent=1)
print('cues', cues); print('lines', lines); print('fix gain dB', round(fix_gain, 2), 'total', total)
