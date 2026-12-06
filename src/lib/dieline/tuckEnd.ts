import { PieceBuilder, arc } from "./geometry";
import type { Piece, Point, ProductSize, TuckEndOptions } from "./types";

export interface TuckEndResult {
  piece: Piece;
  /** Inside size of the finished box. */
  inner: ProductSize;
}

/**
 * Reverse tuck-end box: top lid on the back panel, bottom lid on the front panel.
 * Panel order left → right: glue | front | side | back | side.
 */
export function tuckEnd(product: ProductSize, opts: TuckEndOptions = {}): TuckEndResult {
  const gap = opts.gap ?? 3;
  const topClear = opts.topClearance ?? 1;
  const GLUE = opts.glue ?? 15;
  const TUCK = opts.tuck ?? 15;

  const W = product.width + 2 * gap;
  const D = product.depth + 2 * gap;
  const H = product.height + topClear;
  const DUST = Math.min(opts.dust ?? 20, W / 2 - 1, D);

  if ([W, D, H].some((v) => !(v > 0))) throw new Error("Product size must be greater than 0");

  const fx = 0;
  const sr = fx + W;
  const bx = sr + D;
  const sl = bx + W;
  const xe = sl + D;

  const b = new PieceBuilder();

  // Glue flap
  b.addCut([[fx, 0], [fx - GLUE, 5], [fx - GLUE, H - 5], [fx, H]]);
  // Top edge of front
  b.addCut([[fx, H], [sr, H]]);
  // Top dust flaps
  b.addCut([[sr, H], [sr + 2, H + DUST], [sr + D - 6, H + DUST], [sr + D, H + 4], [sr + D, H]]);
  b.addCut([[sl, H], [sl, H + 4], [sl + 6, H + DUST], [sl + D - 2, H + DUST], [sl + D, H]]);
  // Top lid + tuck on back
  b.addCut([[bx, H], [bx, H + D]]);
  b.addCut([[bx + W, H + D], [bx + W, H]]);
  b.addCut(tuckFlap(bx, H + D, W, TUCK, 1));
  // Right edge
  b.addCut([[xe, 0], [xe, H]]);
  // Bottom lid + tuck on front
  b.addCut([[fx, 0], [fx, -D]]);
  b.addCut([[fx + W, -D], [fx + W, 0]]);
  b.addCut(tuckFlap(fx, -D, W, TUCK, -1));
  // Bottom dust flaps
  b.addCut([[sr, 0], [sr, -4], [sr + 6, -DUST], [sr + D - 2, -DUST], [sr + D, 0]]);
  b.addCut([[sl, 0], [sl + 2, -DUST], [sl + D - 2, -DUST], [sl + D, 0]]);
  // Bottom edge of back
  b.addCut([[bx, 0], [bx + W, 0]]);

  // Folds
  for (const x of [fx, sr, bx, sl]) b.addFold([[x, 0], [x, H]]);
  b.addFold([[sr, H], [xe, H]]);
  b.addFold([[bx, H + D], [bx + W, H + D]]);
  b.addFold([[fx, 0], [sr + D, 0]]);
  b.addFold([[sl, 0], [xe, 0]]);
  b.addFold([[fx, -D], [fx + W, -D]]);

  b.addRegion("front", fx, 0, W, H);
  b.addRegion("back", bx, 0, W, H);
  b.addLabel("FRONT", fx + W / 2, H / 2, 5);
  b.addLabel("SIDE", sr + D / 2, H / 2, 4);
  b.addLabel("BACK", bx + W / 2, H / 2, 5);
  b.addLabel("SIDE", sl + D / 2, H / 2, 4);
  b.addLabel("GLUE", fx - GLUE / 2, H / 2, 2.5);
  b.addLabel("TOP LID", bx + W / 2, H + D / 2, 3.5);
  b.addLabel("BOTTOM LID", fx + W / 2, -D / 2, 3.5);

  return { piece: b.build("Box"), inner: { width: W, depth: D, height: H } };
}

/** Tuck flap with rounded corners, starting on fold line y, direction s = +1 up / -1 down. */
function tuckFlap(x: number, y: number, w: number, t: number, s: 1 | -1): Point[] {
  const r = Math.min(6, t - 1, w / 4);
  const h2 = Math.PI / 2;
  const left: Point[] =
    s === 1 ? arc(x + 1 + r, y + t - r, r, Math.PI, h2) : arc(x + 1 + r, y - t + r, r, Math.PI, Math.PI + h2);
  const right: Point[] =
    s === 1 ? arc(x + w - 1 - r, y + t - r, r, h2, 0) : arc(x + w - 1 - r, y - t + r, r, -h2, 0);
  return [[x, y], [x + 1, y], ...left, ...right, [x + w - 1, y], [x + w, y]];
}
