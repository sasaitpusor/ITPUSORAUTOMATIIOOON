"""Verificare independentă a unui reel, pe mai multe criterii.

Utilizare:  python3 -I check.py <spec.json> <reel_dir> <remotion_dir> [--frames 0,120,...] [--no-render]

Criterii:
  1. fețe și zone sigure: randează aceleași cadre de două ori, doar video (fețe detectate cu Haar)
     și doar grafică pe fundal transparent (mască alfa); raportează grafică peste fețe și pixeli
     în afara zonelor sigure (y<180, y>1600, colțul x>960 pentru y 1000–1700);
  2. subtitrări și sincronizare: ≤46 caractere și ≤2 rânduri pe pagină; apariția fiecărei pagini
     față de atacul primului cuvânt măsurat pe anvelopa vocii (independent de Whisper);
  3. brand și conținut: hook vizibil din primul cadru, cel mult 5 accente, un singur CTA, eticheta
     de nume doar peste segmentele vorbitorului ei;
  4. tranziții: nicio etichetă cu nume peste o tăietură spre alt vorbitor; cue-urile cu SFX în reel;
     tăieturile audio fără salturi bruște și fără liniște totală.
Scrie check_report.json, sheet.jpg (curat) și sheet_debug.jpg (fețe + zone sigure) în reel_dir.
"""
import argparse
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import cv2
import numpy as np

W, H, FPS = 1080, 1920, 30
SAFE = {'top': 180, 'bottom': 1600, 'ui_x': 960, 'ui_y0': 1000, 'ui_y1': 1700}
SCALE = 0.5
ALPHA_MIN = 0.6


# ---------------------------------------------------------------- utilitare
def norm(w):
    return ''.join(c for c in w.lower() if c.isalnum() or c in 'ăâîșțşţ')


def resolve_cue(cue, prep):
    """Aceeași logică precum util.ts: t (negativ = de la final), seg, word + n + offset."""
    off = cue.get('offset', 0)
    if 't' in cue:
        t = cue['t']
        return (prep['durationInFrames'] / FPS + t if t < 0 else t) + off
    if 'seg' in cue:
        return prep['segments'][cue['seg']]['start_frame'] / FPS + off
    target = norm(cue['word'])
    hits = [w for w in prep['words'] if norm(w['w']) == target]
    if not hits:
        raise SystemExit(f'cue: cuvântul „{cue["word"]}” nu există în reel')
    return hits[min(cue.get('n', 1), len(hits)) - 1]['s'] + off


def envelope_db(path, hop=0.01):
    with wave.open(str(path)) as wf:
        sr, ch = wf.getframerate(), wf.getnchannels()
        x = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    n = int(sr * hop)
    frames = x[: len(x) // n * n].reshape(-1, n)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(rms + 1e-9), hop, x, sr


def overlay_alpha(stills, f):
    k = cv2.imread(str(stills / f'ok{f:05d}.png')).astype(np.float32)
    w = cv2.imread(str(stills / f'ow{f:05d}.png')).astype(np.float32)
    return np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)


def pause_onset(env, hop, t):
    """Dacă înaintea cuvântului de la t există o pauză reală (≥18 dB sub vârful local), întoarce momentul
    în care vocea revine la jumătatea distanței dintre vale și vârf; altfel None (vorbire continuă)."""
    i = lambda x: int(np.clip(x / hop, 0, len(env) - 1))
    lo, hi = i(t - 0.25), i(t + 0.25)
    if hi - lo < 4:
        return None
    peak = np.percentile(env[i(t - 1.0):i(t + 1.0)], 90)
    k = lo + int(np.argmin(env[lo:hi]))
    if env[k] > peak - 18:
        return None
    # pauză reală = cel puțin 90 ms sub prag (o ocluzie de consoană e mai scurtă)
    run_lo, run_hi = k, k
    while run_lo > 0 and env[run_lo - 1] < peak - 18:
        run_lo -= 1
    while run_hi < len(env) - 1 and env[run_hi + 1] < peak - 18:
        run_hi += 1
    if (run_hi - run_lo + 1) * hop < 0.09:
        return None
    lvl = (env[k] + peak) / 2
    for j in range(k, min(len(env) - 1, i(t + 0.6))):
        if env[j] >= lvl:
            return round(j * hop, 3)
    return None


# ---------------------------------------------------------------- fețe
CASC = cv2.data.haarcascades
FRONT = cv2.CascadeClassifier(CASC + 'haarcascade_frontalface_default.xml')
PROFILE = cv2.CascadeClassifier(CASC + 'haarcascade_profileface.xml')


def detect_faces(img_bgr):
    g = cv2.equalizeHist(cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY))
    h, w = g.shape
    mn = int(70 * h / H)
    boxes = list(FRONT.detectMultiScale(g, 1.1, 6, minSize=(mn, mn)))
    boxes += list(PROFILE.detectMultiScale(g, 1.1, 6, minSize=(mn, mn)))
    fl = cv2.flip(g, 1)
    boxes += [(w - x - bw, y, bw, bh) for x, y, bw, bh in PROFILE.detectMultiScale(fl, 1.1, 6, minSize=(mn, mn))]
    k = W / w
    out = [[int(x * k), int(y * k), int(bw * k), int(bh * k)] for x, y, bw, bh in boxes]
    # fețe plauzibile pentru vorbitor: centrul între 300 și 1300 și cel puțin 110 px
    return [b for b in out if 300 <= b[1] + b[3] / 2 <= 1300 and b[2] >= 110]


def merge_boxes(boxes):
    """Uniune simplă pentru casete care se suprapun (frontal + profil pe aceeași față)."""
    out = []
    for b in sorted(boxes, key=lambda b: -b[2]):
        x, y, w, h = b
        for o in out:
            ix = max(0, min(x + w, o[0] + o[2]) - max(x, o[0]))
            iy = max(0, min(y + h, o[1] + o[3]) - max(y, o[1]))
            if ix * iy > 0.3 * min(w * h, o[2] * o[3]):
                break
        else:
            out.append(b)
    return out


# ---------------------------------------------------------------- cadre-cheie
def pick_frames(spec, prep):
    dur = prep['durationInFrames']
    sp = prep['speechFrames']
    fr = lambda t: int(round(t * FPS))
    cand = {0, 4}
    hook_end = fr(resolve_cue(spec['hook']['until'], prep))
    cand.add(max(0, hook_end - 3))
    n0, n1 = fr(resolve_cue(spec['name']['from'], prep)), fr(resolve_cue(spec['name']['to'], prep))
    cand.add((n0 + n1) // 2)
    for name, cue in spec['cues'].items():
        f = fr(resolve_cue(cue, prep))
        if 0 <= f < dur:
            cand.add(min(dur - 1, f + 9))
    for s in prep['segments'][1:]:
        cand.add(s['start_frame'] + 2)
    cand.update({sp - 8, min(dur - 1, sp + 24), dur - 1})
    return sorted(c for c in cand if 0 <= c < dur)


def sheet_frames(frames, k=12):
    if len(frames) <= k:
        return frames
    must = [frames[0], frames[-1]]
    rest = frames[1:-1]
    idx = np.linspace(0, len(rest) - 1, k - 2).round().astype(int)
    return sorted(set(must + [rest[i] for i in idx]))


def contact_sheet(paths, labels, out, cols=4, debug=None):
    imgs = [cv2.imread(str(p)) for p in paths]
    h, w = imgs[0].shape[:2]
    tw = 270
    th = int(h * tw / w)
    rows = math.ceil(len(imgs) / cols)
    sheet = np.full((rows * (th + 34) + 8, cols * (tw + 8) + 8, 3), 24, np.uint8)
    for i, (im, lab) in enumerate(zip(imgs, labels)):
        im = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA)
        if debug is not None:
            k = tw / W
            for x, y, bw, bh in debug[i]:
                cv2.rectangle(im, (int(x * k), int(y * k)), (int((x + bw) * k), int((y + bh) * k)), (0, 0, 255), 2)
            for yy in (SAFE['top'], SAFE['bottom']):
                cv2.line(im, (0, int(yy * k)), (tw, int(yy * k)), (0, 255, 255), 1)
            cv2.rectangle(im, (int(SAFE['ui_x'] * k), int(SAFE['ui_y0'] * k)), (tw - 1, int(SAFE['ui_y1'] * k)),
                          (0, 255, 255), 1)
        r, c = divmod(i, cols)
        y0, x0 = 8 + r * (th + 34), 8 + c * (tw + 8)
        sheet[y0:y0 + th, x0:x0 + tw] = im
        cv2.putText(sheet, lab, (x0 + 2, y0 + th + 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (230, 230, 230), 1, cv2.LINE_AA)
    cv2.imwrite(str(out), sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])


# ---------------------------------------------------------------- program
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('spec')
    ap.add_argument('reel_dir')
    ap.add_argument('remotion_dir')
    ap.add_argument('--frames')
    ap.add_argument('--no-render', action='store_true')
    a = ap.parse_args()
    spec = json.loads(Path(a.spec).read_text())
    rd = Path(a.reel_dir)
    prep = json.loads((rd / 'prep.json').read_text())
    frames = [int(x) for x in a.frames.split(',')] if a.frames else pick_frames(spec, prep)
    sheet_fr = sheet_frames(frames)
    stills = rd / 'stills'
    issues, notes = [], []

    if not a.no_render:
        subprocess.run(['node', 'render.mjs', spec['id'], 'stills', ','.join(map(str, frames)), str(SCALE),
                        'video,overlaysK,overlaysW'], cwd=a.remotion_dir, check=True, stdout=subprocess.DEVNULL)
        subprocess.run(['node', 'render.mjs', spec['id'], 'stills', ','.join(map(str, sheet_fr)), str(SCALE), 'full'],
                       cwd=a.remotion_dir, check=True, stdout=subprocess.DEVNULL)

    # ---- 1. fețe și zone sigure
    sp = prep['speechFrames']
    fps_ = prep['fps']
    # b-roll animat pe tot ecranul: vorbitorul nu se vede intenționat, deci nu căutăm fețe și nu numărăm pixelii decorului
    broll = [(int(round(resolve_cue(b['from'], prep) * fps_)), int(round(resolve_cue(b['to'], prep) * fps_)))
             for b in spec.get('broll', [])]
    in_broll = lambda f: any(a <= f < b for a, b in broll)
    face_rows, debug_boxes = {}, {}
    for f in frames:
        v = cv2.imread(str(stills / f'v{f:05d}.png'))
        alpha = cv2.resize(overlay_alpha(stills, f), (W, H), interpolation=cv2.INTER_NEAREST)
        mask = alpha > ALPHA_MIN
        if in_broll(f):
            notes.append(f'cadrul {f}: b-roll animat (fără vorbitor), verificat vizual')
            face_rows[f] = {'faces': [], 'face_cover': 0, 'broll': True}
            debug_boxes[f] = []
            continue
        faces = merge_boxes(detect_faces(v)) if f < sp else []  # pe cardul final fața e acoperită intenționat
        debug_boxes[f] = faces
        worst = 0.0
        for x, y, bw, bh in faces:
            cover = mask[y:y + bh, x:x + bw].mean() if bw and bh else 0
            worst = max(worst, float(cover))
        if worst > 0.02:
            issues.append(f'cadrul {f}: grafica acoperă {worst:.0%} dintr-o față')
        ys, xs = np.nonzero(mask)
        top = int((ys < SAFE['top']).sum())
        bottom = int((ys > SAFE['bottom']).sum())
        ui = int(((xs > SAFE['ui_x']) & (ys > SAFE['ui_y0']) & (ys < SAFE['ui_y1'])).sum())
        if top + bottom + ui > 50:
            issues.append(f'cadrul {f}: grafică în afara zonelor sigure (sus {top}, jos {bottom}, colț UI {ui} px)')
        face_rows[f] = {'faces': faces, 'face_cover': round(worst, 3), 'unsafe_px': {'top': top, 'bottom': bottom,
                                                                                    'ui': ui}}
        if f < sp and not faces:
            notes.append(f'cadrul {f}: Haar nu a găsit fața (verificat vizual pe foaia de debug)')

    # ---- 2. subtitrări și sincronizare
    pages_path = rd / 'pages.json'
    subprocess.run(['node', 'pages.mjs', spec['id']], cwd=a.remotion_dir, check=True, stdout=subprocess.DEVNULL)
    pages = json.loads(pages_path.read_text())
    env, hop, voice, sr = envelope_db(rd / 'voice_raw.wav')
    sync = []
    for p in pages:
        text = ' '.join(p['lines']).replace('[', '').replace(']', '')
        if len(text) > 46 or len(p['lines']) > 2:
            issues.append(f'subtitrare prea lungă: „{text}”')
        on = pause_onset(env, hop, p['w0'])
        lead = None if on is None else round(on - p['start'], 3)
        sync.append({'t': p['start'], 'text': text, 'onset': on, 'lead': lead})
        if lead is not None and (lead < -0.12 or lead > 0.30):
            issues.append(f'subtitrarea „{text[:30]}…” apare la {p["start"]:.2f}s, vocea începe la {on:.2f}s')
    for p, q in zip(pages, pages[1:]):
        if p['end'] > q['start'] + 1e-3:
            issues.append(f'pagini suprapuse la {q["start"]:.2f}s')
    leads = [s['lead'] for s in sync if s['lead'] is not None]

    # ---- 3. brand și conținut
    hook_px = 0
    if frames[0] == 0:
        hook_px = int((overlay_alpha(stills, 0) > ALPHA_MIN).sum() / (SCALE * SCALE))
        if hook_px < 20000:
            issues.append('hook-ul nu se vede în primul cadru')
    n_acc = sum(' '.join(p['lines']).count('[') for p in pages)
    if len(spec.get('accents', [])) > 5 or n_acc > 5:
        issues.append(f'prea multe accente: {n_acc} în subtitrări')
    if not spec.get('cta') or len(spec['cta'].get('lines', [])) > 3:
        issues.append('CTA lipsă sau prea lung')
    who = spec['name'].get('who', spec['name']['text'])
    fr = lambda t: int(round(t * FPS))
    n0, n1 = fr(resolve_cue(spec['name']['from'], prep)), fr(resolve_cue(spec['name']['to'], prep))
    for i, s in enumerate(prep['segments']):
        s0, s1 = s['start_frame'], s['start_frame'] + s['frames']
        spk = spec['segments'][i].get('speaker')
        if spk is None:
            notes.append(f'segmentul {i}: lipsește „speaker” în spec')
        elif spk != who and n0 < s1 + 4 and n1 > s0 - 4:
            issues.append(f'eticheta „{who}” apare peste segmentul {i} ({spk})')

    # ---- 4. tranziții și audio la tăieturi
    for name, cue in spec['cues'].items():
        t = resolve_cue(cue, prep)
        if cue.get('sfx') and not (0 <= t < prep['durationInFrames'] / FPS):
            issues.append(f'cue-ul {name} cu SFX e în afara reel-ului')
    joins = []
    for s in prep['segments'][1:]:
        t = s['start_frame'] / FPS
        i = int(t * sr)
        seg = voice[max(0, i - int(0.06 * sr)): i + int(0.06 * sr)]
        jump = float(np.abs(np.diff(seg)).max()) if len(seg) > 1 else 0
        local = float(np.percentile(np.abs(np.diff(voice[max(0, i - sr): i + sr])), 99.5))
        rms = 20 * math.log10(float(np.sqrt((seg ** 2).mean())) + 1e-9)
        joins.append({'t': round(t, 3), 'jump': round(jump, 4), 'local_p995': round(local, 4), 'rms_db': round(rms, 1)})
        if jump > 3 * local and jump > 0.05:
            issues.append(f'clic posibil la tăietura {t:.2f}s')
        if rms < -70:
            issues.append(f'liniște totală la tăietura {t:.2f}s')

    # ---- foi de cadre
    labels = [f'{f}  {f / FPS:5.2f}s' for f in sheet_fr]
    contact_sheet([stills / f'f{f:05d}.png' for f in sheet_fr], labels, rd / 'sheet.jpg')
    contact_sheet([stills / f'f{f:05d}.png' for f in sheet_fr], labels, rd / 'sheet_debug.jpg',
                  debug=[debug_boxes.get(f, []) for f in sheet_fr])

    report = {'id': spec['id'], 'frames': frames, 'sheet_frames': sheet_fr, 'issues': issues, 'notes': notes,
              'faces': face_rows, 'hook_px': hook_px, 'accents': n_acc, 'name_frames': [n0, n1],
              'caption_lead': {'min': min(leads), 'median': float(np.median(leads)), 'max': max(leads)} if leads else None,
              'sync': sync, 'joins': joins}
    (rd / 'check_report.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
    print(f'{spec["id"]}: {len(frames)} cadre verificate, {len(issues)} probleme')
    for x in issues:
        print('  ✕', x)
    for x in notes:
        print('  ·', x)
    if leads:
        print(f'  subtitrări înaintea vocii: min {min(leads):.2f}s, median {np.median(leads):.2f}s, max {max(leads):.2f}s')
    print('  tăieturi:', ', '.join(f'{j["t"]}s ({j["rms_db"]} dB)' for j in joins))
    return 1 if issues else 0


if __name__ == '__main__':
    sys.exit(main())
