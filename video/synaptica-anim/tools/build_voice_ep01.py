"""Usage: python3 -I build_voice_ep01.py <work_dir> <timing.json>  (work_dir/pilot/dl holds the ElevenLabs takes; audio is never committed)
Lay the narration lines on the pilot timeline: cut each line from the single take at the quietest point of the
gap around it, place it after the planned pause, write the voice tracks (prudent + categorical) and the timing JSON."""
import json, subprocess, sys, numpy as np
S, OUT_JSON = sys.argv[1], sys.argv[2]
SR = 48000
def load(f):
    raw = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
main, sting = load(f'{S}/pilot/dl/voice_main.mp3'), load(f'{S}/pilot/dl/voice_sting.mp3')
# second take of the pilon + „Ni se întâmplă tuturor.” (the main take reads as „Mi se…”): words and measured cuts
fix = load(f'{S}/pilot/dl/voice_fix_ni.mp3')
FIXW = {'L11': ([["Nu",0.32,0.48],["ține",0.56,0.96],["doar",1.2,1.52],["de",1.6,1.68],["voință.",1.76,2.52]], 0.185, 2.78, -1.3),
        'L12': ([["Ni",3.22,3.4],["se",3.44,3.52],["întâmplă",3.6,4.0],["tuturor.",4.08,4.82]], 3.12, 5.0, 5.0)}   # last: gain dB to match the main take
W = json.load(open(f'{S}/pilot/words_main.json')); WS = json.load(open(f'{S}/pilot/words_sting.json'))
LINES = [  # (id, first word index, last word index) in words_main
 ('L1',0,4),('L2',5,10),('L3',11,15),('L4',16,24),('L5',25,30),('L6',31,38),('L7',39,47),('L8',48,53),
 ('L9',54,63),('L10',64,68),('L11',69,73),('L12',74,77),('L13',78,80),('L14',81,85),('ALT',86,90)]
DEDICATION = 3.6    # beat after L12 for the on-screen dedication card („Pentru cine a citit și el…”), no voice
ROOM_DB = -57.0     # room-tone bed (dBFS RMS, before mastering) under the whole episode: the beat is never digital silence
GAP = {'L2':0.30,'L4':0.30,'L5':0.30,'L6':0.30,'L7':0.30,'L8':0.35,'L9':0.45,'L10':0.30,'L11':0.60,'L12':0.35,'L13':0.40 + DEDICATION,'L14':0.40}
def rms(x, a, b):
    i0, i1 = int(a*SR), int(b*SR); seg = x[i0:i1]
    if len(seg) < 480: return a
    f = 240; n = len(seg)//f; e = (seg[:n*f].reshape(n,f)**2).mean(1)
    return a + (int(np.argmin(e))*f + f//2)/SR
def onset(x, a, floor, rel_db=-45):
    """Acoustic start of a word aligned at a (QA 21 Dec: „Doar” was aligned ~45 ms late, so its onset ended up as a
    blip after „aur.”). Walk back over 5 ms frames while the sound stays within rel_db of the next 1.5 s's peak."""
    lo = max(floor, a - 0.3); i0, i1 = int(lo*SR), int((a + 1.5)*SR); f = 240; seg = x[i0:i1]; n = len(seg)//f
    if n == 0: return a
    e = np.sqrt((seg[:n*f].reshape(n,f)**2).mean(1) + 1e-12); k = min(n-1, int(round((a*SR - i0)/f))); j = k
    while j > 0 and 20*np.log10(e[j-1]/e.max()) > rel_db: j -= 1
    return (i0 + j*f)/SR if j < k else a
def cut_bounds(i):
    _, a, b = LINES[i]
    ws, we = W[a][1], W[b][2]
    prev_end = W[LINES[i-1][2]][2] if i > 0 else 0.0
    nxt = W[LINES[i+1][1]][1] if i+1 < len(LINES) else len(main)/SR
    # the aligned end of the previous word can be late too („aur.” ends ~0.3 s before its aligned end), so the onset
    # search is bounded by 0.3 s and by silence, not by that end; both cuts then stay before the real onset
    if i+1 < len(LINES): nxt = onset(main, nxt, 0.0)
    if i > 0: ws = onset(main, ws, 0.0); prev_end = min(prev_end, ws - 0.25)
    s0 = rms(main, max(prev_end, ws-0.35), ws) if i > 0 else 0.0
    e0 = rms(main, min(we, nxt - 0.25), min(nxt, we+0.45)) if i+1 < len(LINES) else min(len(main)/SR, we+0.4)
    return s0, e0
out_first, plan = {}, []
t_last = None; cues = {}
for i,(lid,a,b) in enumerate(LINES):
    if lid == 'ALT': continue
    ws, we = (FIXW[lid][0][0][1], FIXW[lid][0][-1][2]) if lid in FIXW else (W[a][1], W[b][2])
    if lid == 'L1': first = ws
    elif lid == 'L3':
        cues['W1'] = round(t_last + 0.25, 3); first = cues['W1'] + 1.6
    else: first = t_last + GAP[lid]
    off = first - ws; t_last = we + off
    plan.append((lid, i, off)); out_first[lid] = (round(first,3), round(t_last,3))
# the categorical line sits where the prudent one starts
l11 = dict((p[0],p) for p in plan)['L11']; alt_i = len(LINES)-1
alt_off = (FIXW['L11'][0][0][1] + l11[2]) - W[LINES[alt_i][1]][1]
# sting: tighten the pause after "Synaptica" to 0.28 s
sy_end = rms(sting, 0.45, WS[1][1]-0.02)   # quietest point after the word, before "antrenament"
# find where the voice actually stops after "Synaptica" (energy below -45 dB relative)
def speech_end(x, a, b, thr=0.012):
    i0, i1 = int(a*SR), int(b*SR); f=240; seg=x[i0:i1]; n=len(seg)//f
    e=np.sqrt((seg[:n*f].reshape(n,f)**2).mean(1)); idx=np.where(e>thr)[0]
    return a + ((idx[-1]+1)*f)/SR if len(idx) else a
sy_voice_end = speech_end(sting, 0.3, 1.15)
ant_start = 1.22   # measured onset of „antrenament” (energy envelope)
trim = max(0.0, (ant_start - sy_voice_end) - 0.28)
cues['S'] = round(t_last + 0.35, 3)
sting_words = [[w, (s if k == 0 else s - trim), (e if k == 0 else e - trim)] for k,(w,s,e) in enumerate(WS)]
sting_words[0][2] = min(sting_words[0][2], sy_voice_end + 0.05)
sting_dur = len(sting)/SR - trim
# navy sting card (no footage limit): J-cut 0.4 s, the pause after the last word falls under the curtain
cues['W2'] = round(cues['S'] + 0.4, 3); cues['CARD'] = round(cues['S'] + sting_words[-1][2] + 0.12, 3); cues['END'] = round(cues['CARD'] + 4.5, 3)
total = cues['END']
from numpy.lib.stride_tricks import sliding_window_view
def soft_limit(seg, thr=0.5):
    # smooth gain-envelope limiter (~3 ms window) so boosted takes never exceed -6 dBFS
    w = int(0.003*SR); g = np.minimum(1.0, thr/np.maximum(np.abs(seg), 1e-9))
    gm = sliding_window_view(np.pad(g, (w, w), constant_values=1.0), 2*w+1).min(1)
    k = np.hanning(2*w+1); k /= k.sum()
    gs = np.convolve(np.pad(gm, (w, w), mode='edge'), k, 'valid')
    return (seg*np.minimum(gs, 1.0)).astype(np.float32)
def place(buf, x, s0, e0, off, fade=0.008, gain_db=0.0, fade_out=None):
    seg = x[int(s0*SR):int(e0*SR)].copy() * (10 ** (gain_db / 20)); n = int(fade*SR); m = int((fade_out or fade)*SR)
    if gain_db > 0: seg = soft_limit(seg)
    if len(seg) > n + m: seg[:n] *= np.linspace(0,1,n); seg[-m:] *= np.linspace(1,0,m)
    i = int(round((s0+off)*SR)); buf[i:i+len(seg)] += seg
for variant in ('prudent','categoric'):
    buf = np.zeros(int(total*SR)+SR, np.float32)
    for lid, i, off in plan:
        if variant == 'categoric' and lid == 'L11':
            s0, e0 = cut_bounds(alt_i); place(buf, main, s0, e0, alt_off); continue
        if lid in FIXW: place(buf, fix, FIXW[lid][1], FIXW[lid][2], off, gain_db=FIXW[lid][3], fade_out=0.15 if lid == 'L12' else None); continue
        s0, e0 = cut_bounds(i); place(buf, main, s0, e0, off)
    # sting: head (Synaptica + 0.28 s), then the rest moved earlier by `trim`
    cut = sy_voice_end + 0.14
    place(buf, sting, 0.0, cut, cues['S'])
    place(buf, sting, cut + trim, len(sting)/SR, cues['S'] - trim)
    buf = buf[:int(total*SR)]
    rng = np.random.default_rng(7)   # same bed in both variants: low-passed noise, 0.5 s fades at the ends
    bed = np.convolve(rng.standard_normal(len(buf)).astype(np.float32), np.ones(48, np.float32) / 48, 'same')
    bed *= 10 ** (ROOM_DB / 20) / np.sqrt((bed ** 2).mean()); k = int(0.5 * SR)
    bed[:k] *= np.linspace(0, 1, k); bed[-k:] *= np.linspace(1, 0, k); buf = (buf + bed).astype(np.float32)
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_f32le',
                    f'{S}/pilot/voice_{variant}.wav'], input=buf.tobytes(), check=True)
words = []
for lid, i, off in plan:
    _, a, b = LINES[i]
    src = FIXW[lid][0] if lid in FIXW else [W[k] for k in range(a,b+1)]
    words.append({'line': lid, 'w': [[w, round(s+off,3), round(e+off,3)] for w,s,e in src]})
words.append({'line': 'STING', 'w': [[w, round(s+cues['S'],3), round(e+cues['S'],3)] for w,s,e in sting_words]})
alt = [[W[k][0], round(W[k][1]+alt_off,3), round(W[k][2]+alt_off,3)] for k in range(LINES[alt_i][1], LINES[alt_i][2]+1)]
json.dump({'cues': cues, 'lines': out_first, 'words': words, 'alt': alt, 'stingTrim': round(trim,3)}, open(OUT_JSON,'w'), ensure_ascii=False, indent=1)
print('cues', cues); print('lines', out_first); print('sting trim', round(trim,3), 'sy_end', round(sy_voice_end,3), 'total', total)
