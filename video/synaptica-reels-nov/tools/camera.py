"""Virtual camera per EDL segment: alternate zoom (hides jump cuts), anchored on the median face centre of the segment.
usage: camera.py <edl.json> <faces.json> <out.json>   (faces.json from ../synaptica/tools/faces.py, run on the cut footage)"""
import json, sys, statistics as st
edl, faces, out = sys.argv[1:4]
E = json.load(open(edl)); F = json.load(open(faces))
cams = []
for i, sg in enumerate(E['segments']):
    s = sg['out_in']; e = s + sg['src_out'] - sg['src_in']
    # Rebeca's face sits in the upper part of the 9:16 frame; Haar also fires on hands, the mic and the shirt
    ok = lambda b: b[1] + b[3] / 2 < 1150 and b[2] >= 150
    boxes = [max([b for b in r['faces'] if ok(b)], key=lambda b: b[2] * b[3]) for r in F
             if s <= r['t'] < e and any(ok(b) for b in r['faces'])]
    if boxes:
        ax = st.median(b[0] + b[2] / 2 for b in boxes); ay = st.median(b[1] + b[3] / 2 for b in boxes)
    else:
        ax, ay = 540, 760
    if i == 0: f, t = 1.0, 1.045                      # hook: slow push-in
    elif i % 2: f, t = 1.075, 1.09                    # punched-in shots drift a little closer
    else: f, t = 1.0, 1.015
    cams.append(dict(s=round(s, 3), e=round(e, 3), f=f, t=t, ax=round(ax), ay=round(ay)))
json.dump(cams, open(out, 'w'), indent=1)
for c in cams: print(c)
