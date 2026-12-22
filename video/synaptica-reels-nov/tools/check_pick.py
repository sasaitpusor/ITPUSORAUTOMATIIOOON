"""Evidence for one pick [clip a b]: who speaks and what is said.
Prints: Rebeca-only transcript words inside [a,b] (from rebeca_regions.py), the full-clip transcript words, the share of
1.5 s speaker windows labelled Rebeca (margin > 0) with their median level above noise, and the mouth-motion ratio
(lips.py: ≥ ~1.0 = she is talking, ≤ ~0.9 = she is silent while someone else speaks).
usage: check_pick.py <clip> <a> <b> [--no-lips]
"""
import json, sys
sys.path.insert(0, '/home/user/ITPUSORAUTOMATIIOOON/video/synaptica-reels-nov/tools')
SC = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad'
clip, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
reb = json.load(open(f'{SC}/reels/rebeca/{clip}.json'))['regions']
full = json.load(open(f'{SC}/raw20/an/{clip}/transcript.json'))
sp = json.load(open(f'{SC}/reels/speakers.json'))['clips'][clip]
rw = [w for r in reb for w in r['words'] if a - 0.05 <= w['s'] < b]
fw = [w for s in full for w in s['words'] if a - 0.05 <= w['s'] < b]
print(f'pick {clip} {a:.2f}-{b:.2f}')
print('  REBECA words :', ' '.join(f"{w['w']}@{w['s']:.2f}" for w in rw) or '(none)')
print('  FULL   words :', ' '.join(f"{w['w']}@{w['s']:.2f}" for w in fw) or '(none)')
win = [w for w in sp if min(w['t1'], b) - max(w['t0'], a) >= 0.75]
if win:
    fr = sum(w['m'] > 0 for w in win) / len(win); lv = sorted(w['lvl'] for w in win)[len(win) // 2]
    print(f"  SPEAKER      : {fr:.0%} of {len(win)} windows Rebeca · labels {''.join('R' if w['m'] > 0 else 'x' for w in win)} · level {lv:.1f} dB (Rebeca ~38, dictation ~28)")
else:
    print('  SPEAKER      : no full window inside (pick < 1.5 s) — judge by level/lips/neighbours')
if '--no-lips' not in sys.argv:
    from lips import measure
    print('  LIPS         :', measure(clip, a, b))
