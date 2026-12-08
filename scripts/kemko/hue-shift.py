"""Shift UniqEnergy teal/cyan/navy artwork toward Kemko emerald.
Hue mapping (degrees): 75..150 unchanged-ish -> greens stay; 150..215 (teal/cyan) -> 108..132;
215..255 (blue) -> 132..112. Saturation/value kept."""
import sys, numpy as np
from PIL import Image

def remap(deg):
    out = deg.copy()
    m1 = (deg > 145) & (deg <= 215)
    out[m1] = 108 + (deg[m1] - 145) * (24 / 70)
    m2 = (deg > 215) & (deg <= 260)
    out[m2] = 132 - (deg[m2] - 215) * (20 / 45)
    return out

def convert(src, dst):
    im = Image.open(src)
    alpha = im.convert('RGBA').getchannel('A') if im.mode in ('RGBA', 'LA', 'P') else None
    hsv = im.convert('RGB').convert('HSV')
    h, s, v = hsv.split()
    ha = np.array(h).astype(float) * 360 / 255
    h2 = (remap(ha) * 255 / 360).clip(0, 255).astype('uint8')
    out = Image.merge('HSV', (Image.fromarray(h2), s, v)).convert('RGB')
    if alpha is not None:
        out = out.convert('RGBA'); out.putalpha(alpha)
    if dst.endswith('.webp'): out.save(dst, quality=86)
    elif dst.endswith('.jpg'): out.save(dst, quality=88)
    else: out.save(dst, optimize=True)
    print(src, '->', dst)

if __name__ == '__main__':
    convert(sys.argv[1], sys.argv[2])
