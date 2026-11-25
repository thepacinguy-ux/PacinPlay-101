from pathlib import Path
from PIL import Image
import numpy as np
from skimage.morphology import skeletonize
from collections import deque

mask = np.asarray(Image.open('/home/ubuntu/whatsapp-turn-chess/tools/generated/playwrite-r-mask.png')) > 0
sk = skeletonize(mask)
ys, xs = np.where(sk)
coords = set(zip(xs.tolist(), ys.tolist()))
nb = [(dx, dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]
def neighbors(q):
    return [(q[0] + dx, q[1] + dy) for dx, dy in nb if (q[0] + dx, q[1] + dy) in coords]
start = min((q for q in coords if q[1] > 145), key=lambda q: (q[0], -q[1]))
end = max((q for q in coords if q[1] > 145), key=lambda q: q[0])
queue = deque([start]); prev = {start: None}
while queue:
    q = queue.popleft()
    if q == end: break
    for n in sorted(neighbors(q), key=lambda a: (a[1], a[0])):
        if n not in prev:
            prev[n] = q; queue.append(n)
path = []
q = end
while q is not None:
    path.append(q); q = prev.get(q)
path.reverse()
# Ramer-Douglas-Peucker simplification; generated from skeleton pixels.
def point_line_distance(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay
    if dx == dy == 0: return ((px-ax)**2 + (py-ay)**2) ** 0.5
    t = max(0, min(1, ((px-ax)*dx + (py-ay)*dy) / (dx*dx + dy*dy)))
    x, y = ax + t*dx, ay + t*dy
    return ((px-x)**2 + (py-y)**2) ** 0.5
def rdp(points, eps):
    if len(points) < 3: return points
    dists = [point_line_distance(p, points[0], points[-1]) for p in points[1:-1]]
    i = max(range(len(dists)), key=dists.__getitem__) + 1
    if dists[i-1] > eps:
        return rdp(points[:i+1], eps)[:-1] + rdp(points[i:], eps)
    return [points[0], points[-1]]
simple = rdp(path, 1.5)
# Match usePlaywriteGlyph's calibrated shared transform for the local SVG path.
TX, TY = 83.172, 155.744
d = 'M ' + ' '.join(f'{x - TX:.3f} {y - TY:.3f}' for x, y in simple)
print('start', start, 'end', end, 'pixels', len(path), 'points', len(simple))
print(d)
Path('/home/ubuntu/whatsapp-turn-chess/tools/generated/CENTERLINE_R.txt').write_text(d + '\n')
