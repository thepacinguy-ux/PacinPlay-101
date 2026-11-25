from collections import deque
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
from fontTools.ttLib import TTFont

ROOT = Path('/home/ubuntu/whatsapp-turn-chess')
FONT_PATH = ROOT / 'client/public/fonts/PlaywriteUSTrad.ttf'
OUT_DIR = ROOT / 'tools/generated/cursive'
DATA_PATH = ROOT / 'client/src/data/cursiveLetterData.ts'
OUT_DIR.mkdir(parents=True, exist_ok=True)
W, H, SIZE = 300, 220, 128
FONT = ImageFont.truetype(str(FONT_PATH), SIZE)
TT = TTFont(str(FONT_PATH))
UPM = TT['head'].unitsPerEm
CMAP = TT.getBestCmap()

# Match usePlaywriteGlyph's getPath(letter, 0, 0, 128) and its shared calibration.
def local_ghost_box(ch):
    g = TT['glyf'][CMAP[ord(ch)]]
    scale = SIZE / UPM
    x1, x2 = g.xMin * scale, g.xMax * scale
    y1, y2 = -g.yMax * scale, -g.yMin * scale
    return x1, y1, x2, y2

def loader_transform(ch):
    x1, y1, x2, y2 = local_ghost_box(ch)
    cx = (W - (x2 - x1)) / 2 - x1
    cy = (H - (y2 - y1)) / 2 - y1
    return cx + 10, cy - 18

def neighbors(q, coords):
    x, y = q
    return [(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1)
            if (dx or dy) and (x + dx, y + dy) in coords]

def component_paths(mask):
    sk = skeletonize(mask)
    ys, xs = np.where(sk)
    coords = set(zip(xs.tolist(), ys.tolist()))
    components = []
    unseen = set(coords)
    while unseen:
        root = next(iter(unseen)); comp = {root}; q = deque([root]); unseen.remove(root)
        while q:
            p = q.popleft()
            for n in neighbors(p, coords):
                if n in unseen:
                    unseen.remove(n); comp.add(n); q.append(n)
        components.append(comp)
    return sk, components

def farthest_path(comp):
    if len(comp) < 2:
        p = next(iter(comp)); return [p]
    def bfs(start):
        q = deque([start]); prev = {start: None}; dist = {start: 0}
        while q:
            p = q.popleft()
            for n in neighbors(p, comp):
                if n not in prev:
                    prev[n] = p; dist[n] = dist[p] + 1; q.append(n)
        return prev, dist
    # Two-sweep graph diameter gives a stable longest centerline route.
    seed = min(comp, key=lambda p: (p[1], p[0]))
    _, dist = bfs(seed); a = max(dist, key=dist.get)
    prev, dist = bfs(a); b = max(dist, key=dist.get)
    path = []; cur = b
    while cur is not None:
        path.append(cur); cur = prev[cur]
    return path[::-1]

def smooth_path(points):
    """Convert an ordered skeleton route to a smooth Catmull-Rom cubic path."""
    if len(points) < 2:
        return 'M ' + ' '.join(f'{px:.3f} {py:.3f}' for px, py in points)
    if len(points) == 2:
        return f'M {points[0][0]:.3f} {points[0][1]:.3f} L {points[1][0]:.3f} {points[1][1]:.3f}'
    commands = [f'M {points[0][0]:.3f} {points[0][1]:.3f}']
    for i in range(len(points) - 1):
        p0 = points[i - 1] if i > 0 else points[i]
        p1 = points[i]
        p2 = points[i + 1]
        p3 = points[i + 2] if i + 2 < len(points) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        commands.append(f'C {c1[0]:.3f} {c1[1]:.3f} {c2[0]:.3f} {c2[1]:.3f} {p2[0]:.3f} {p2[1]:.3f}')
    return ' '.join(commands)

def rdp(points, eps=0.55):
    if len(points) < 3: return points
    (ax, ay), (bx, by) = points[0], points[-1]
    dx, dy = bx - ax, by - ay
    best_i, best_d = 0, -1
    for i, (px, py) in enumerate(points[1:-1], 1):
        if dx == dy == 0: d = ((px-ax)**2 + (py-ay)**2) ** 0.5
        else:
            t = max(0, min(1, ((px-ax)*dx + (py-ay)*dy) / (dx*dx + dy*dy)))
            qx, qy = ax + t*dx, ay + t*dy
            d = ((px-qx)**2 + (py-qy)**2) ** 0.5
        if d > best_d: best_i, best_d = i, d
    if best_d > eps:
        return rdp(points[:best_i+1], eps)[:-1] + rdp(points[best_i:], eps)
    return [points[0], points[-1]]

def make_path(ch):
    bbox = ImageDraw.Draw(Image.new('L', (1, 1))).textbbox((0, 0), ch, font=FONT)
    gw, gh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x, y = round((W - gw) / 2 - bbox[0]), round((H - gh) / 2 - bbox[1])
    img = Image.new('L', (W, H), 0); ImageDraw.Draw(img).text((x, y), ch, font=FONT, fill=255)
    mask = np.asarray(img) > 0
    sk, components = component_paths(mask)
    comp = max(components, key=len)
    raw = farthest_path(comp)
    # The diameter sweep returns an arbitrary endpoint.  The writing route must
    # begin at the left-side pen start and finish at the right-side terminal.
    if raw[0][0] > raw[-1][0] or (raw[0][0] == raw[-1][0] and raw[0][1] < raw[-1][1]):
        raw.reverse()
    tx, ty = loader_transform(ch)
    points = [(float(px - tx), float(py - ty)) for px, py in raw]
    points = rdp(points)
    gx1, gy1, gx2, gy2 = local_ghost_box(ch)
    gcx, gcy = (gx1 + gx2) / 2, (gy1 + gy2) / 2
    sx = (gx2 - gx1) * 0.86 / max(1e-6, max(px for px, _ in points) - min(px for px, _ in points))
    sy = (gy2 - gy1) * 0.86 / max(1e-6, max(py for _, py in points) - min(py for _, py in points))
    scale = min(sx, sy)
    pcx = (min(px for px, _ in points) + max(px for px, _ in points)) / 2
    pcy = (min(py for _, py in points) + max(py for _, py in points)) / 2
    points = [(gcx + (px - pcx) * scale, gcy + (py - pcy) * scale) for px, py in points]
    Image.fromarray((mask * 255).astype('uint8')).save(OUT_DIR / f'{ord(ch):04x}-mask.png')
    Image.fromarray((sk * 255).astype('uint8')).save(OUT_DIR / f'{ord(ch):04x}-skeleton.png')
    return smooth_path(points)

chars = list('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')
paths = {ch: make_path(ch) for ch in chars}
lines = [
    '// Generated by tools/generate_cursive_catalogue.py from the embedded Playwrite silhouette.',
    '// Each entry is keyed by the exact requested glyph; no letter shares another letter\'s trace.',
    'export type CursiveLetterData = { key: string; ghostKey: string; centerline: string; strokes: number };',
    'export const LETTER_DATA: Record<string, CursiveLetterData> = {',
]
for ch in chars:
    lines.append(f'  {json.dumps(ch)}: {{ key: {json.dumps(ch)}, ghostKey: {json.dumps(ch)}, centerline: {json.dumps(paths[ch])}, strokes: 1 }},')
lines += ['};', '', 'export function getCursiveLetterData(letter: string): CursiveLetterData {',
          '  const key = letter || "R";',
          '  return LETTER_DATA[key] ?? LETTER_DATA[key.toUpperCase()] ?? LETTER_DATA.R;',
          '}', '']
DATA_PATH.write_text('\n'.join(lines))
print(f'generated {len(paths)} letter entries at {DATA_PATH}')
