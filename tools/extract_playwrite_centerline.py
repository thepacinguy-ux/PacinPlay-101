from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
import numpy as np

FONT = '/home/ubuntu/whatsapp-turn-chess/client/public/fonts/PlaywriteUSTrad.ttf'
OUT = Path('/home/ubuntu/whatsapp-turn-chess/tools/generated')
OUT.mkdir(parents=True, exist_ok=True)
W, H, SIZE = 300, 220, 128
font = ImageFont.truetype(FONT, SIZE)
probe = ImageDraw.Draw(Image.new('L', (1, 1)))
bbox = probe.textbbox((0, 0), 'R', font=font)
gw, gh = bbox[2] - bbox[0], bbox[3] - bbox[1]
x = round((W - gw) / 2 - bbox[0])
y = round((H - gh) / 2 - bbox[1])
img = Image.new('L', (W, H), 0)
draw = ImageDraw.Draw(img)
draw.text((x, y), 'R', font=font, fill=255)
mask = np.asarray(img) > 0
skel = skeletonize(mask)
Image.fromarray((mask * 255).astype('uint8')).save(OUT / 'playwrite-r-mask.png')
Image.fromarray((skel * 255).astype('uint8')).save(OUT / 'playwrite-r-skeleton.png')
print('bbox', bbox, 'draw', x, y, 'pixels', int(mask.sum()), 'skeleton', int(skel.sum()))
