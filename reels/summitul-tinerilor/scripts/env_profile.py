"""Profilul în dB (pas 20 ms) pe un interval: python3 -I env_profile.py <audio.wav> a:b"""
import subprocess, sys, numpy as np
wav=sys.argv[1]; a,b=map(float,sys.argv[2].split(':'))
raw=subprocess.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(b-a),"-i",wav,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32); h=160; n=len(x)//h
db=20*np.log10(np.sqrt(np.mean(x[:n*h].reshape(n,h)**2,axis=1)+1e-12))
print(' '.join(f"{a+i*0.01:.2f}:{d:.0f}" for i,d in enumerate(db) if i%2==0))
