"""Refine take picks into a frame-accurate EDL.
For each pick [clip, a, b]: find voiced regions (RMS > noise floor + 16 dB, 10 ms hop), drop internal pauses
longer than MAXGAP (keeping GAPKEEP of silence), pad the outer edges. Output: segments with source in/out and
output start, plus every transcript word mapped to output time (for subtitles).
usage: edl.py <picks.json> <reel> <out.json> [--fps 30]"""
import json, math, sys, subprocess, numpy as np
S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
picks_path, reel, out_path = sys.argv[1:4]
FPS = 30; PAD_IN, PAD_OUT, MAXGAP, GAPKEEP = 0.10, 0.16, 0.42, 0.16
cfg = json.load(open(picks_path))[reel]
cache = {}
def rms(clip):
    if clip not in cache:
        raw = subprocess.run(['ffmpeg','-v','error','-i',f'{S}/src/{clip}.MP4','-map','0:a:0','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
        a = np.frombuffer(raw, np.float32); n = len(a)//160
        db = 20*np.log10(np.sqrt((a[:n*160].reshape(n,160)**2).mean(1))+1e-9)
        cache[clip] = (db, np.percentile(db, 10))
    return cache[clip]
words_cache = {}
def words(clip):
    if clip not in words_cache:
        d = json.load(open(f'{S}/an/{clip}/transcript.json'))
        words_cache[clip] = [w for s in d for w in s['words']]
    return words_cache[clip]
snap = lambda t: round(t*FPS)/FPS
segs = []; t_out = 0.0
for pk in cfg['picks']:
    clip, a, b = pk[:3]; opts = pk[3] if len(pk) > 3 else {}
    db, nf = rms(clip); thr = nf + opts.get('thr', 16)
    act = db[int(a*100):int(b*100)] > thr
    act = np.convolve(act.astype(int), np.ones(7,int), 'same') > 0          # 30 ms smoothing
    idx = np.where(act)[0]
    if not len(idx): continue
    runs = []; s0 = p = idx[0]
    for i in idx[1:]:
        if i - p > 1: runs.append([s0, p]); s0 = i
        p = i
    runs.append([s0, p])
    merged = [runs[0]]
    for r in runs[1:]:
        if (r[0] - merged[-1][1])/100 <= (opts.get('maxgap', MAXGAP)): merged[-1][1] = r[1]
        else: merged.append(r)
    # a short run at the very start/end of a pick, set apart by a gap, is the tail/head of a neighbouring take
    if len(merged) > 1 and (merged[0][1] - merged[0][0]) < 35 and merged[1][0] - merged[0][1] > 15: merged.pop(0)
    if len(merged) > 1 and (merged[-1][1] - merged[-1][0]) < 30 and merged[-1][0] - merged[-2][1] > 20: merged.pop()
    soft = db[int(a*100):int(b*100)] > nf + 5                              # fricatives (s, ș, ț, f) sit ~5–12 dB above noise
    for k, (r0, r1) in enumerate(merged):
        lo = 0 if k == 0 else merged[k-1][1] + 1
        hi = len(soft) - 1 if k == len(merged) - 1 else merged[k+1][0] - 1
        e0 = r0
        while e0 - 1 >= max(lo, r0 - 30) and soft[max(lo, e0 - 7):e0].any():  # extend back ≤ 300 ms through a soft onset,
            e0 -= 1                                                          # bridging dips ≤ 60 ms (s + closure + vowel)
        while e0 < r0 and not soft[e0]: e0 += 1
        e1 = r1
        while e1 + 1 <= min(hi, r1 + 30) and soft[e1 + 1]: e1 += 1          # extend forward ≤ 300 ms through soft tail
        r0, r1 = e0, e1
        sin = a + r0/100 - (PAD_IN if k == 0 else GAPKEEP/2)
        sout = a + r1/100 + (PAD_OUT if k == len(merged)-1 else GAPKEEP/2)
        sin = max(a, sin); sout = min(b, sout)                                # never outside the pick: the dictation can sit
        if k == 0 and 'in' in opts: sin = opts['in']                          # 0.05 s away (forced in/out are frame-exact)
        if k == len(merged) - 1 and 'out' in opts: sout = opts['out']
        sin, sout = math.ceil(sin * FPS - 1e-6) / FPS, math.floor(sout * FPS + 1e-6) / FPS   # snap inwards
        if sout - sin < 0.2: continue
        segs.append(dict(clip=clip, src_in=round(sin,4), src_out=round(sout,4), out_in=round(t_out,4)))
        t_out = snap(t_out + (sout - sin))
# resolve overlaps between consecutive segments of the same clip (soft extensions can cross), then re-time
for i in range(1, len(segs)):
    p_, c_ = segs[i-1], segs[i]
    if p_['clip'] == c_['clip'] and c_['src_in'] < p_['src_out'] and c_['src_in'] > p_['src_in']:
        mid = snap((c_['src_in'] + p_['src_out']) / 2)
        p_['src_out'] = mid; c_['src_in'] = mid
segs = [sg for sg in segs if sg['src_out'] - sg['src_in'] >= 0.2]
t_out = 0.0
for sg in segs:
    sg['out_in'] = round(t_out, 4); t_out = snap(t_out + sg['src_out'] - sg['src_in'])
total = t_out
sub = []
for sg in segs:
    for w in words(sg['clip']):
        mid = (w['s'] + w['e'])/2
        if sg['src_in'] - 0.02 <= w['s'] < sg['src_out'] - 0.04 or (sg['src_in'] <= mid < sg['src_out']):
            s = max(w['s'], sg['src_in']); e = min(w['e'], sg['src_out'])
            sub.append(dict(w=w['w'].strip(), s=round(sg['out_in'] + s - sg['src_in'], 3), e=round(sg['out_in'] + e - sg['src_in'], 3), p=w['p']))
# dedupe words that fall in two adjacent segments
clean = []
for w in sub:
    if clean and w['w'] == clean[-1]['w'] and abs(w['s'] - clean[-1]['s']) < 0.25: continue
    clean.append(w)
json.dump(dict(reel=reel, fps=FPS, total=round(total,3), segments=segs, words=clean), open(out_path,'w'), ensure_ascii=False, indent=1)
print(f'{reel}: {len(segs)} segments, {total:.2f} s')
for sg in segs: print(f"  out {sg['out_in']:6.2f}  {sg['clip']} {sg['src_in']:7.3f}-{sg['src_out']:7.3f} ({sg['src_out']-sg['src_in']:.2f}s)")
