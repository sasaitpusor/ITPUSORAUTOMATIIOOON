# Speech-only duration per pick (energy VAD; pauses > 0.35 s compressed to 0.2 s) + words inside each pick
import json, subprocess, numpy as np
S='/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad'
picks=json.load(open(f'{S}/reels/picks.json')); cache={}
def audio(c):
    if c not in cache:
        raw=subprocess.run(['ffmpeg','-v','error','-i',f'{S}/raw20/src/{c}.MP4','-map','0:a:0','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
        a=np.frombuffer(raw,np.float32); n=len(a)//160
        db=20*np.log10(np.sqrt((a[:n*160].reshape(n,160)**2).mean(1))+1e-9)
        cache[c]=(db, np.percentile(db,10))
    return cache[c]
def words(c,a,b):
    d=json.load(open(f'{S}/raw20/an/{c}/transcript.json'))
    return [w for s in d for w in s['words'] if w['s']>=a-0.05 and w['s']<b-0.02]
out={}
for r,v in picks.items():
    tot=0; lines=[]
    for c,a,b in v['picks']:
        db,nf=audio(c); seg=db[int(a*100):int(b*100)]
        act=seg>nf+18
        # hangover 12 frames
        k=np.convolve(act.astype(int),np.ones(13,int),'same')>0
        idx=np.where(k)[0]
        if len(idx)==0: continue
        dur=0; prev=None
        runs=[]; s0=idx[0]; p=idx[0]
        for i in idx[1:]:
            if i!=p+1: runs.append((s0,p)); s0=i
            p=i
        runs.append((s0,p))
        dur=sum((e-s+1) for s,e in runs)/100
        gaps=[(runs[i+1][0]-runs[i][1])/100 for i in range(len(runs)-1)]
        dur+=sum(min(g,0.2) for g in gaps)
        tot+=dur+0.12
        lines.append(dict(clip=c,a=a,b=b,dur=round(dur,2),text=' '.join(w['w'].strip() for w in words(c,a,b))))
    out[r]=dict(title=v['title'],speech=round(tot,1),lines=lines)
    print(f"{r} {v['title']:<38} vorbire ~{tot:5.1f} s  (+ card final 3,5 s ≈ {tot+3.5:5.1f} s)")
json.dump(out,open(f'{S}/reels/estimate.json','w'),ensure_ascii=False,indent=1)
