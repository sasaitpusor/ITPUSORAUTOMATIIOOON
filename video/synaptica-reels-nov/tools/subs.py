"""Subtitles + animation marks from word timings on the edited voice track.

usage: subs.py <words_out_raw.json> <voice.wav> <spec.json> <out.json>
spec.json: {"fix": [[from, to], ...],            exact word replacements (after hyphen-joining)
            "accent": ["oboseală", ...],          words shown in gold (matched without punctuation, case-insensitive)
            "marks": {"name": [word, nth], ...},  named times of the nth (1-based) occurrence of a word
            "breaks": ["telefonul", ...],         force a phrase break AFTER these words (first occurrence each)
            "maxChars": 40}
Whisper starts words up to ~0.4 s early: each start is moved later to the first energy rise (never earlier).
"""
import json, re, subprocess, sys
import numpy as np

words_path, wav, spec_path, out_path = sys.argv[1:5]
W = json.load(open(words_path)); spec = json.load(open(spec_path))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
A = np.frombuffer(raw, np.float32); n = len(A) // 160
db = 20 * np.log10(np.sqrt((A[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9); nf = np.percentile(db[db > -90], 10)

# 1 · fixes that create a hyphen token ("îți" → "-ți") apply before joining; join hyphen tokens; then the other fixes
for w in W:
    for a, b in spec.get('fix', []):
        if w['w'] == a and b.startswith('-'): w['w'] = b
J = []
for w in W:
    if w['w'].startswith('-') and J: J[-1]['w'] += w['w']; J[-1]['e'] = w['e']
    else: J.append(dict(w))
for w in J:
    for a, b in spec.get('fix', []):
        if w['w'] == a: w['w'] = b
# 2 · onset correction
prev_e = 0.0
for w in J:
    lo = max(w['s'], prev_e); hi = min(w['s'] + 0.45, w['e'] - 0.05)
    i0, i1 = int(lo * 100), int(hi * 100)
    if i1 > i0 + 2:
        seg = db[i0:i1]; m = seg.min(); hit = np.where((seg > nf + 16) & (seg > m + 6))[0]
        if len(hit): w['s'] = round(max(w['s'], (i0 + hit[0]) / 100 - 0.03), 3)
    prev_e = w['e']
key = lambda t: re.sub(r'[^\wăâîșț]', '', t.lower())
acc_exact = {a for a in spec.get('accent', []) if a[-1] in '.,?!'}       # with punctuation → that exact token only
acc = {key(a) for a in spec.get('accent', []) if a[-1] not in '.,?!'}
is_acc = lambda t: t in acc_exact or key(t) in acc
# 3 · phrases: break after . ? ! , (when long enough), forced breaks, or before exceeding maxChars
mx = spec.get('maxChars', 40)
brk = {}                                                                  # "word" or "word:n" → break after the nth occurrence
for b in spec.get('breaks', []):
    wd, _, nth = b.partition(':'); brk.setdefault(key(wd), set()).add(int(nth or 1))
seen = {}
phrases, cur = [], []
for i, w in enumerate(J):
    item = dict(t=w['w'], s=w['s'], e=w['e'], a=is_acc(w['w']))
    text = ' '.join(x['t'] for x in cur + [item])
    if cur and len(text) > mx: phrases.append(cur); cur = []
    cur.append(item)
    k = key(w['w']); seen[k] = seen.get(k, 0) + 1
    forced = seen[k] in brk.get(k, ())
    length = len(' '.join(x['t'] for x in cur))
    if forced or w['w'][-1] in '.?!' or (w['w'][-1] == ',' and length >= 22):
        phrases.append(cur); cur = []
if cur: phrases.append(cur)
# 4 · marks
marks = {}
for name, (word, nth) in spec.get('marks', {}).items():
    hits = [w for w in J if key(w['w']) == key(word)]
    if len(hits) >= nth: marks[name] = round(float(hits[nth - 1]['s']), 3)
    else: print('  ! mark not found:', name, word, nth)
json.dump(dict(phrases=phrases, marks=marks), open(out_path, 'w'), ensure_ascii=False, indent=1)
for ph in phrases: print(f"{ph[0]['s']:6.2f}  " + ' '.join(('*' + x['t'] + '*') if x['a'] else x['t'] for x in ph))
print('marks:', marks)
