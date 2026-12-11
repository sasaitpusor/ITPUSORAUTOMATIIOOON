"""Pauzele din anvelopa RMS (10 ms) pe intervale: python3 -I env_pauses.py <audio.wav> a:b [a:b ...]"""
import subprocess, sys, numpy as np
wav=sys.argv[1]
for sp in sys.argv[2:]:
    a,b=map(float,sp.split(':'))
    raw=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(b-a),"-i",wav,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,np.float32)
    # highpass-ish: remove DC
    h=160  # 10ms
    n=len(x)//h
    r=np.sqrt(np.mean(x[:n*h].reshape(n,h)**2,axis=1)+1e-12)
    db=20*np.log10(r)
    pk=np.percentile(db,90)
    thr=pk-18
    out=[]; i=0
    while i<n:
        if db[i]<thr:
            j=i
            while j<n and db[j]<thr: j+=1
            if j-i>=8: out.append(f"{a+i*0.01:.2f}-{a+j*0.01:.2f}({(j-i)*10}ms,min{db[i:j].min()-pk:.0f})")
            i=j
        else: i+=1
    print(f"[{a}-{b}] pk {pk:.1f}: "+"  ".join(out))
