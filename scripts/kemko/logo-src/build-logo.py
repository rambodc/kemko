"""Compose the Kemko logo SVG: traced KEMK lettering (potrace of the kemko.ca header logo) + the high-res
globe as the O. Coordinates are in kemko.ca header-logo pixels (letters origin x=4,y=47, 72px cap height)."""
import re, base64, sys
GX = float(sys.argv[1]) if len(sys.argv) > 1 else 276
GY = float(sys.argv[2]) if len(sys.argv) > 2 else 14
SC = float(sys.argv[3]) if len(sys.argv) > 3 else 0.28
s = open('letters.svg').read()
paths = '\n'.join(re.findall(r'<path.*?/>', s, re.S))
gl = base64.b64encode(open('globe-hires.png', 'rb').read()).decode()
left, top, pad = 4, 4, 4
right = max(328, GX + 604 * SC); bottom = max(137, GY + 435 * SC)
W = right - left + 2 * pad; H = bottom - top + 2 * pad
lx, ly = 4, 47
for variant, color in [('white', '#ffffff'), ('black', '#0a0a0a')]:
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {W:.2f} {H:.2f}" width="{W:.2f}" height="{H:.2f}">
  <title>Kemko</title>
  <image x="{GX-left+pad:.2f}" y="{GY-top+pad:.2f}" width="{604*SC:.2f}" height="{435*SC:.2f}" xlink:href="data:image/png;base64,{gl}" preserveAspectRatio="none"/>
  <g transform="translate({lx-left+pad:.2f} {ly-top+pad:.2f})">
    <g transform="translate(0 72) scale(0.01 -0.01)" fill="{color}" stroke="none">
{paths}
    </g>
  </g>
</svg>
'''
    open(f'kemko-logo-{variant}.svg', 'w').write(svg)
print('canvas', round(W, 2), round(H, 2))
