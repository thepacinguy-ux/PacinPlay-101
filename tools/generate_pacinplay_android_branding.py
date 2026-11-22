from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path('/home/ubuntu/upload/107493.jpg')
NAVY = '#0A0F2A'

source = Image.open(SOURCE).convert('RGB')

def fit_square(size: int, margin: float = 0.08) -> Image.Image:
    canvas = Image.new('RGB', (size, size), NAVY)
    art_size = max(1, int(size * (1 - margin * 2)))
    art = ImageOps.contain(source, (art_size, art_size), Image.Resampling.LANCZOS)
    x = (size - art.width) // 2
    y = (size - art.height) // 2
    canvas.paste(art, (x, y))
    return canvas

# Legacy/fallback launcher rasters and adaptive foreground rasters.
for density, size in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    out = ROOT / f'android/app/src/main/res/mipmap-{density}'
    out.mkdir(parents=True, exist_ok=True)
    icon = fit_square(size, 0.04)
    icon.save(out / 'ic_launcher.png', optimize=True)
    icon.save(out / 'ic_launcher_round.png', optimize=True)
    fit_square(size * 2, 0.02).save(out / 'ic_launcher_foreground.png', optimize=True)

# Android splash resources: consistent PacinPlay artwork on the brand navy field.
splash_sizes = {
    'drawable': (480, 320),
    'drawable-land-mdpi': (480, 320),
    'drawable-land-hdpi': (800, 480),
    'drawable-land-xhdpi': (1280, 720),
    'drawable-land-xxhdpi': (1600, 960),
    'drawable-land-xxxhdpi': (1920, 1280),
    'drawable-port-mdpi': (320, 480),
    'drawable-port-hdpi': (480, 800),
    'drawable-port-xhdpi': (720, 1280),
    'drawable-port-xxhdpi': (960, 1600),
    'drawable-port-xxxhdpi': (1280, 1920),
}
for folder, (width, height) in splash_sizes.items():
    out = ROOT / f'android/app/src/main/res/{folder}'
    out.mkdir(parents=True, exist_ok=True)
    canvas = Image.new('RGB', (width, height), NAVY)
    art = ImageOps.contain(source, (int(min(width, height) * 0.62), int(min(width, height) * 0.62)), Image.Resampling.LANCZOS)
    canvas.paste(art, ((width - art.width) // 2, (height - art.height) // 2))
    canvas.save(out / 'splash.png', optimize=True)

print('Generated PacinPlay launcher and splash resources from', SOURCE)
