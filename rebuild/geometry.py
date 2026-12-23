"""Local equirectangular projection and Douglas-Peucker simplification for SVG."""
from collections import defaultdict
from math import hypot


def simplify(points, tolerance):
    if len(points) < 3:
        return points
    a, b = points[0], points[-1]
    x, y = a
    dx, dy = b[0]-x, b[1]-y
    length = dx*dx + dy*dy
    far, split = tolerance**2, None
    for i in range(1, len(points)-1):
        u, v = points[i][0]-x, points[i][1]-y
        t = min(1, max(0, (u*dx+v*dy)/length)) if length else 0
        distance = (u-dx*t)**2+(v-dy*t)**2
        if distance > far:
            far, split = distance, i
    if not split:
        return [a,b]
    return simplify(points[:split+1], tolerance)[:-1] + simplify(points[split:], tolerance)


def rings(geometry):
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    elif geometry["type"] != "MultiPolygon":
        raise ValueError("Bentuk geometri tidak didukung")
    for polygon in polygons:
        for ring in polygon:
            if len(ring)<4 or ring[0] != ring[-1]:
                raise ValueError("Cincin tidak valid")
            yield [tuple(p) for p in ring]


def make_paths(geometries, detail=False):
    # Split shared borders at junctions before simplifying. Scale to tenths of an SVG unit.
    shapes = {k:list(rings(g)) for k,g in geometries.items()}
    owners = defaultdict(int)
    for i, shape in enumerate(shapes.values()):
        for ring in shape:
            for pos in ring:
                owners[pos] |= 1 << i
    left = min(x for x,y in owners)
    top = max(y for x,y in owners)
    scale = 10000 / (max(x for x,y in owners)-left)
    height = round((top-min(y for x,y in owners))*scale)
    paths = {}
    for key, shape in shapes.items():
        parts = []
        for ring in shape:
            # Keep significant islands at national zoom and smaller ones on the detail map.
            xy = [(round((x-left)*scale), round((top-y)*scale)) for x,y in ring]
            xs, ys = zip(*xy)
            if hypot(max(xs)-min(xs),max(ys)-min(ys)) < (3 if detail else 6):
                continue
            cuts = [0]
            for i in range(1, len(ring)-1):
                mask = owners[ring[i]]
                if (mask & owners[ring[i-1]]) != (mask & owners[ring[i+1]]):
                    cuts.append(i)
            cuts.append(len(ring)-1)
            pts = []
            for start,end in zip(cuts,cuts[1:]):
                pts.extend(simplify(xy[start:end+1], 1.5 if detail else 2.6)[:-1])
            if len(set(pts)) < 3:
                continue
            parts.append("M"+" ".join(f"{x},{y}" for x,y in pts)+"Z")
        if not parts:
            raise ValueError(f"Geometri kosong {key}")
        paths[key] = "".join(parts)
    return dict(width=10000, height=height, paths=paths)
