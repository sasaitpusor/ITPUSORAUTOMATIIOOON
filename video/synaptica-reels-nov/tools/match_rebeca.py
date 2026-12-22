"""Re-pick every script line from Rebeca's own takes.

For each line of a reel (the text of the current picks), search the Rebeca-only transcript of the same clip for the best
matching run of words (fuzzy, word level). Candidates scoring ≥ 0.72 are takes; we keep the last of the best-scoring ones
(she repeats until it is right). Lines with no Rebeca take are reported as MISSING.
usage: match_rebeca.py <picks.json> <estimate.json> <rebeca_dir> <out_picks.json> [reels...]
"""
import difflib, json, re, sys, unicodedata

picks_p, est_p, rdir, out_p = sys.argv[1:5]
reels = sys.argv[5:]
P = json.load(open(picks_p)); E = json.load(open(est_p))
def norm(t):
    t = unicodedata.normalize('NFKD', t.lower()); t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9 ]+', ' ', t.replace('-', ' ')).split()
cache = {}
def regions(c):
    if c not in cache: cache[c] = json.load(open(f'{rdir}/{c}.json'))['regions']
    return cache[c]
out = json.loads(json.dumps(P)); report = {}
for r in (reels or list(P)):
    new, rep = [], []
    for L in E[r]['lines']:
        c, tgt = L['clip'], norm(L['text'])
        if not tgt: continue
        best = []
        for reg in regions(c):
            W = [w for w in reg['words'] if norm(w['w'])]
            toks = [norm(w['w'])[0] if len(norm(w['w'])) == 1 else ' '.join(norm(w['w'])) for w in W]
            n = len(tgt)
            for i in range(len(W)):
                for j in range(max(i + 1, i + n - 3), min(len(W), i + n + 3) + 1):
                    cand = ' '.join(toks[i:j]).split()
                    sc = difflib.SequenceMatcher(None, tgt, cand).ratio()
                    if sc >= 0.72: best.append((round(sc, 2), W[i]['s'], W[j - 1]['e'], ' '.join(w['w'] for w in W[i:j])))
        if not best:
            rep.append(dict(line=L['text'], status='MISSING', old=[c, L['a'], L['b']])); continue
        top = max(b[0] for b in best)
        cands = sorted([b for b in best if b[0] >= top - 0.04], key=lambda b: b[1])
        sc, s, e, txt = cands[-1]                                         # last of the best takes
        new.append([c, round(s - 0.25, 2), round(e + 0.25, 2)])
        rep.append(dict(line=L['text'], status='OK', score=sc, take=[c, s, e], text=txt, old=[c, L['a'], L['b']], n_takes=len(cands)))
    out[r]['picks'] = new; report[r] = rep
json.dump(out, open(out_p, 'w'), ensure_ascii=False, indent=1)
for r, rep in report.items():
    print('=====', r, P[r]['title'])
    for x in rep:
        if x['status'] == 'MISSING': print(f"  !! MISSING  {x['line']}")
        else: print(f"  {x['score']:.2f} {x['take'][0]} {x['take'][1]:7.2f}-{x['take'][2]:7.2f} (old {x['old'][1]:.1f})  {x['text'][:90]}")
