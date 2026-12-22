# Group consecutive near-duplicate segments into "lines" with their takes; print each take with mean word prob.
import json, sys, difflib, re, unicodedata
S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20/an'
def norm(t):
    t = unicodedata.normalize('NFKD', t.lower()); t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9 ]+', ' ', t).split()
def sim(a, b):
    A, B = norm(a), norm(b)
    if not A or not B: return 0
    r = difflib.SequenceMatcher(None, A, B).ratio()
    short, long_ = (A, B) if len(A) <= len(B) else (B, A)
    if len(short) >= 2 and ' '.join(short) in ' '.join(long_): r = max(r, 0.8)
    return r
for clip in sys.argv[1:]:
    segs = json.load(open(f'{S}/{clip}/transcript.json'))
    lines = []
    for s in segs:
        mp = sum(w['p'] for w in s['words']) / max(1, len(s['words']))
        take = dict(s=s['start'], e=s['end'], t=s['text'], p=round(mp, 2))
        if lines and max(sim(take['t'], x['t']) for x in lines[-1]) >= 0.55: lines[-1].append(take)
        else: lines.append([take])
    print(f'===== {clip}: {len(lines)} lines')
    for i, L in enumerate(lines, 1):
        for j, k in enumerate(L):
            print(f"  L{i:02d}{'abcdefghij'[j]} [{k['s']:7.2f}-{k['e']:7.2f}] p={k['p']:.2f}  {k['t']}")
