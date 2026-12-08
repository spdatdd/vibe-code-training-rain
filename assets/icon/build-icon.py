"""Builds icon SVGs from art.svg.part, renders them with headless Chrome,
and writes Android launcher PNGs and splash screens.

  python assets/icon/build-icon.py                 # SVG -> PNG (needs Chrome) + Android icons
  python assets/icon/build-icon.py --android-only  # Android icons/splash from the committed PNGs
                                                   # (used by the Colab notebook; needs only Pillow)"""
import os, sys, glob, subprocess, shutil, tempfile
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(HERE, '..', '..', 'android', 'app', 'src', 'main', 'res')
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'

art = open(os.path.join(HERE, 'art.svg.part'), encoding='utf-8').read()
BG = '''<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#1e88ff"/><stop offset=".5" stop-color="#4a55e8"/><stop offset="1" stop-color="#6a2bd6"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>'''
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">'
svgs = {
    'icon': HEAD + BG + art + '</svg>',
    # adaptive-icon foreground: art scaled into the central safe zone
    'foreground': HEAD + '<g transform="translate(512 512) scale(0.62) translate(-512 -512)">' + art + '</g></svg>',
    'background': HEAD + BG + '</svg>',
}

def render():
    tmp = tempfile.mkdtemp()  # Chrome can't write to the non-ASCII project path
    png = {}
    for name, svg in svgs.items():
        with open(os.path.join(HERE, name + '.svg'), 'w', encoding='utf-8') as f:
            f.write(svg)
        src = os.path.join(tmp, name + '.svg'); out = os.path.join(tmp, name + '.png')
        with open(src, 'w', encoding='utf-8') as f:
            f.write(svg)
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                        '--default-background-color=00000000', '--window-size=1024,1024',
                        '--screenshot=' + out, 'file:///' + src.replace(os.sep, '/')],
                       check=True, capture_output=True)
        png[name] = Image.open(out).convert('RGBA')
        png[name].save(os.path.join(HERE, name + '.png'))
    png['icon'].resize((512, 512), Image.LANCZOS).save(os.path.join(HERE, 'icon-512.png'))
    shutil.rmtree(tmp)
    return png

def rounded(img, radius_ratio):
    s = img.size[0]
    m = Image.new('L', (s * 4, s * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, s * 4 - 1, s * 4 - 1], radius=int(s * 4 * radius_ratio), fill=255)
    out = img.copy(); out.putalpha(m.resize((s, s), Image.LANCZOS)); return out

def circle(img):
    s = img.size[0]
    m = Image.new('L', (s * 4, s * 4), 0)
    ImageDraw.Draw(m).ellipse([0, 0, s * 4 - 1, s * 4 - 1], fill=255)
    out = img.copy(); out.putalpha(m.resize((s, s), Image.LANCZOS)); return out

def launcher(png):
    for dpi, legacy, adaptive in [('mdpi', 48, 108), ('hdpi', 72, 162), ('xhdpi', 96, 216),
                                  ('xxhdpi', 144, 324), ('xxxhdpi', 192, 432)]:
        d = os.path.join(RES, 'mipmap-' + dpi)
        small = png['icon'].resize((legacy, legacy), Image.LANCZOS)
        rounded(small, 0.18).save(os.path.join(d, 'ic_launcher.png'))
        circle(small).save(os.path.join(d, 'ic_launcher_round.png'))
        png['foreground'].resize((adaptive, adaptive), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))
        png['background'].resize((adaptive, adaptive), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_background.png'))

def splash(png):
    # Launch screen (drawable*/splash.png): gradient background, brain art in the middle.
    bg, fg = png['background'], png['foreground']
    for f in glob.glob(os.path.join(RES, 'drawable*', 'splash.png')):
        w, h = Image.open(f).size
        s = max(w, h)
        img = bg.resize((s, s), Image.LANCZOS).crop(((s - w) // 2, (s - h) // 2, (s - w) // 2 + w, (s - h) // 2 + h))
        a = int(min(w, h) * 0.9)  # foreground art already sits in the central 62%
        img.alpha_composite(fg.resize((a, a), Image.LANCZOS), ((w - a) // 2, (h - a) // 2))
        img.convert('RGB').save(f)


if '--android-only' in sys.argv:
    png = {n: Image.open(os.path.join(HERE, n + '.png')).convert('RGBA') for n in ('icon', 'foreground', 'background')}
else:
    png = render()
launcher(png)
splash(png)
print('done')
