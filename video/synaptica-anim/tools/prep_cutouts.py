# Usage: python3 -I prep_cutouts.py <downloaded_cutouts_dir> <public/anim_pilot>: trims each RGBA cut-out to its alpha box (images are never committed).
import sys, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
for name in ['envelope','bell','calendar','shoes','tissue','bead2']:
    im = Image.open(f'{src}/{name}.png').convert('RGBA'); a = np.array(im)
    al = a[...,3] > 8; rows = np.where(al.sum(1) >= 6)[0]; cols = np.where(al.sum(0) >= 6)[0]; ys, xs = rows, cols
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    pad = 12; y0=max(0,y0-pad); x0=max(0,x0-pad); y1=min(a.shape[0]-1,y1+pad); x1=min(a.shape[1]-1,x1+pad)
    c = a[y0:y1+1, x0:x1+1].astype(np.float32)
    # mean colour of opaque pixels
    m = c[...,3] > 200
    print(name, 'bbox', (x0,y0,x1,y1), 'size', c.shape[1], c.shape[0], 'mean rgb', c[m][:, :3].mean(0).round(1), 'opaque frac', round(m.mean(),3))
    out = 'bead.png' if name == 'bead2' else f'{name}.png'
    Image.fromarray(c.astype(np.uint8)).save(f'{dst}/{out}')
