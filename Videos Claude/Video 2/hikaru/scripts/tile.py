import glob, sys
from PIL import Image, ImageDraw
fs = sorted(glob.glob('out/st_*.png')); cols = int(sys.argv[1]) if len(sys.argv) > 1 else 5
ims = [Image.open(f) for f in fs]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
out = Image.new('RGB', (cols * (w + 6), rows * (h + 6)), 'white')
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 6); out.paste(im, (x, y))
    ImageDraw.Draw(out).text((x + 6, y + 6), f[7:12], fill='yellow')
out.save('out/sheet.png')
