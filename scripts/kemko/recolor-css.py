"""Recolor UniqEnergy navy/teal/cyan CSS (and scene) colors into Kemko deep emerald.
Blue-cyan hues 150..262 deg are compressed into green 104..138 deg. Saturation/lightness kept.
Idempotent only if run once on the original files (green output hues are < 150)."""
import re, sys, colorsys

ANCHORS = [(150, 126, 0.85), (160, 128, 0.7), (168, 131, 0.62), (180, 130, 0.45), (190, 124, 0.45), (203, 111, 0.4), (215, 110, 0.4), (262, 112, 0.5)]

def remap(h, s):
    if not (150 <= h <= 262):
        return h, s
    for (h0, t0, k0), (h1, t1, k1) in zip(ANCHORS, ANCHORS[1:]):
        if h0 <= h <= h1:
            f = (h - h0) / (h1 - h0)
            return t0 + f * (t1 - t0), s * (k0 + f * (k1 - k0))
    return h, s

def fix_rgb(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    h2, s2 = remap(h * 360, s)
    if s > 0.3 and l < 0.22:
        l = min(0.22, l * 1.35)
    r2, g2, b2 = colorsys.hls_to_rgb(h2 / 360, l, s2)
    return round(r2 * 255), round(g2 * 255), round(b2 * 255)

def hex_sub(m):
    raw = m.group(1)
    h = ''.join(c * 2 for c in raw) if len(raw) == 3 else raw
    r, g, b = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    hh = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[0] * 360
    if not (150 <= hh <= 262):
        return m.group(0)
    r2, g2, b2 = fix_rgb(r, g, b)
    return '#%02x%02x%02x' % (r2, g2, b2)

def rgb_sub(m):
    fn, body = m.group(1), m.group(2)
    nums = re.findall(r'[\d.]+%?', body)
    if len(nums) < 3 or any('%' in n for n in nums[:3]):
        return m.group(0)
    r, g, b = [float(n) for n in nums[:3]]
    hh = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[0] * 360
    if not (150 <= hh <= 262):
        return m.group(0)
    r2, g2, b2 = fix_rgb(r, g, b)
    rest = nums[3:]
    sep = ',' if ',' in body else ' '
    inner = sep.join([str(r2), str(g2), str(b2)])
    if rest:
        inner += (' / ' if '/' in body and ',' not in body else sep) + sep.join(rest) if '/' not in body else inner + ' / ' + rest[0]
    return f'{fn}({inner})'

for path in sys.argv[1:]:
    t = open(path).read()
    t = re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', hex_sub, t)
    t = re.sub(r'\b(rgba?)\(([^)]*)\)', rgb_sub, t)
    open(path, 'w').write(t)
    print('recolored', path)
