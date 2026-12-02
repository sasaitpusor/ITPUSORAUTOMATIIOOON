"""Is Rebeca's mouth moving? Independent visual check of who speaks.

For each interval: decode at 12 fps (540×960), find the face (Haar), take the mouth box (lower part of the face),
and measure (1) mouth motion = mean abs difference between consecutive mouth crops, relative to the motion of the
upper face (cancels head/camera movement), and (2) its correlation with the audio loudness envelope.
Talking: high relative mouth motion that follows the audio. Dictation heard while Rebeca is silent: low motion.
usage: lips.py <clip> <t0-t1> [t0-t1 ...]   (prints one line per interval; also importable: measure(clip, t0, t1))
"""
import subprocess, sys
import cv2, numpy as np

S = '/tmp/claude-0/-home-user-ITPUSORAUTOMATIIOOON/f72d7cae-7018-51a6-a352-1ddcdc7e1b79/scratchpad/raw20'
FPS, Wd, Ht = 12, 540, 960
CASC = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def frames(clip, t0, t1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', f'{S}/src/{clip}.MP4',
                          '-vf', f'fps={FPS},scale={Wd}:{Ht},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, Ht, Wd)

def audio_env(clip, t0, t1, n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', f'{S}/src/{clip}.MP4',
                          '-map', '0:a:0', '-ac', '1', '-ar', '12000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); k = len(a) // n if n else 1
    return np.array([np.sqrt((a[i * k:(i + 1) * k] ** 2).mean() + 1e-12) for i in range(n)])

def measure(clip, t0, t1):
    F = frames(clip, t0, t1)
    boxes = []
    for f in F:
        fs = CASC.detectMultiScale(f, 1.1, 5, minSize=(60, 60))
        boxes.append(max(fs, key=lambda b: b[2] * b[3]) if len(fs) else None)
    good = [b for b in boxes if b is not None]
    if len(good) < max(3, len(F) // 3): return dict(face=len(good) / max(1, len(F)), rel=None, corr=None)
    x, y, w, h = np.median(np.array(good), 0).astype(int)                  # stable box: median over the interval
    mouth = (slice(y + int(0.66 * h), y + int(0.98 * h)), slice(x + int(0.25 * w), x + int(0.75 * w)))
    upper = (slice(y + int(0.15 * h), y + int(0.45 * h)), slice(x + int(0.2 * w), x + int(0.8 * w)))
    mm, um = [], []
    for i in range(1, len(F)):
        a0, a1 = F[i - 1][mouth].astype(np.float32), F[i][mouth].astype(np.float32)
        b0, b1 = F[i - 1][upper].astype(np.float32), F[i][upper].astype(np.float32)
        mm.append(np.abs((a1 - a1.mean()) - (a0 - a0.mean())).mean()); um.append(np.abs((b1 - b1.mean()) - (b0 - b0.mean())).mean())
    mm, um = np.array(mm), np.array(um)
    rel = float(np.median(mm) / (np.median(um) + 1e-6))
    env = audio_env(clip, t0, t1, len(F))[1:]
    corr = float(np.corrcoef(mm, env[:len(mm)])[0, 1]) if len(mm) > 4 and mm.std() > 0 and env.std() > 0 else None
    return dict(face=len(good) / len(F), rel=round(rel, 2), corr=None if corr is None else round(corr, 2))

if __name__ == '__main__':
    clip = sys.argv[1]
    for iv in sys.argv[2:]:
        t0, t1 = map(float, iv.split('-'))
        print(clip, iv, measure(clip, t0, t1), flush=True)
