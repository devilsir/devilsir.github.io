# Junta os quadros de conferência numa folha (3 colunas) com o tempo escrito em cada um.
import sys, glob, os
from PIL import Image, ImageDraw
files = sys.argv[2:]
out = sys.argv[1]
ims = [Image.open(f).resize((640, 360)) for f in files]
cols = 3
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * 640, rows * 360), 'black')
for i, (im, f) in enumerate(zip(ims, files)):
    x, y = (i % cols) * 640, (i // cols) * 360
    sheet.paste(im, (x, y))
    d = ImageDraw.Draw(sheet)
    d.rectangle([x, y, x + 70, y + 22], fill='black')
    d.text((x + 4, y + 4), os.path.basename(f)[1:-4] + 's', fill='yellow')
sheet.save(out, quality=80)
