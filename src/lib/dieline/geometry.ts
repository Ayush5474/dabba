import type { Label, Piece, Point, Polyline, Rect } from "./types";

/** Build pieces in y-up maths space, then convert to y-down with origin top-left. */
export class PieceBuilder {
  cut: Polyline[] = [];
  fold: Polyline[] = [];
  labels: Label[] = [];
  regions: Record<string, Rect> = {};

  addCut(points: Point[], closed = false) {
    this.cut.push({ points, closed });
  }

  addFold(points: Point[]) {
    this.fold.push({ points });
  }

  addLabel(text: string, x: number, y: number, size = 4) {
    this.labels.push({ text, x, y, size });
  }

  /** Rect given by its bottom-left corner in y-up space. */
  addRegion(key: string, x: number, y: number, w: number, h: number) {
    this.regions[key] = { x, y, w, h };
  }

  build(name: string): Piece {
    const all = [...this.cut, ...this.fold].flatMap((p) => p.points);
    const minX = Math.min(...all.map((p) => p[0]));
    const maxX = Math.max(...all.map((p) => p[0]));
    const minY = Math.min(...all.map((p) => p[1]));
    const maxY = Math.max(...all.map((p) => p[1]));
    const tx = ([x, y]: Point): Point => [round(x - minX), round(maxY - y)];
    return {
      name,
      width: round(maxX - minX),
      height: round(maxY - minY),
      cut: this.cut.map((p) => ({ ...p, points: p.points.map(tx) })),
      fold: this.fold.map((p) => ({ ...p, points: p.points.map(tx) })),
      labels: this.labels.map((l) => {
        const [x, y] = tx([l.x, l.y]);
        return { ...l, x, y };
      }),
      regions: Object.fromEntries(
        Object.entries(this.regions).map(([k, r]) => [k, { x: round(r.x - minX), y: round(maxY - (r.y + r.h)), w: r.w, h: r.h }]),
      ),
    };
  }
}

export const round = (n: number) => Math.round(n * 1000) / 1000;

/** Quarter-circle arc points from angle a0 to a1 (radians), centre cx,cy. */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number, steps = 6): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

/** Closed rounded rectangle (x,y = bottom-left in y-up space). */
export function roundedRect(x: number, y: number, w: number, h: number, r: number): Point[] {
  const h2 = Math.PI / 2;
  return [
    ...arc(x + w - r, y + r, r, -h2, 0),
    ...arc(x + w - r, y + h - r, r, 0, h2),
    ...arc(x + r, y + h - r, r, h2, Math.PI),
    ...arc(x + r, y + r, r, Math.PI, Math.PI + h2),
  ];
}
