import { PieceBuilder, arc } from "./geometry";
import type { Piece, Point, ProductSize, TuckEndOptions } from "./types";

export interface TuckEndResult {
  piece: Piece;
  /** Inside size of the finished box. */
  inner: ProductSize;
}

/**
 * Tuck-end box. Panel order left → right: glue | front | side | back | side.
 * - Reverse tuck (default): top lid on the back panel, bottom lid on the front panel.
 * - Straight tuck (`straight: true`): both lids on the back panel.
 */
export function tuckEnd(product: ProductSize, opts: TuckEndOptions & { straight?: boolean } = {}): TuckEndResult {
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
  const topLid = bx;
  const bottomLid = opts.straight ? bx : fx;

  const b = new PieceBuilder();

  // Glue flap and right edge
  b.addCut([[fx, 0], [fx - GLUE, 5], [fx - GLUE, H - 5], [fx, H]]);
  b.addCut([[xe, 0], [xe, H]]);

  for (const [y, s, lidX] of [[H, 1, topLid], [0, -1, bottomLid]] as const) {
    // Main panels: lid or plain edge
    for (const px of [fx, bx]) {
      if (px === lidX) {
        b.addCut([[px, y], [px, y + s * D]]);
        b.addCut([[px + W, y + s * D], [px + W, y]]);
        b.addCut(tuckFlap(px, y + s * D, W, TUCK, s));
        b.addFold([[px, y], [px + W, y]]);
        b.addFold([[px, y + s * D], [px + W, y + s * D]]);
      } else {
        b.addCut([[px, y], [px + W, y]]);
      }
    }
    // Side panels: dust flaps
    for (const x of [sr, sl]) {
      b.addCut(dustFlap(x, y, s, D, DUST, lidX + W === x, x + D === lidX));
      b.addFold([[x, y], [x + D, y]]);
    }
  }

  for (const x of [fx, sr, bx, sl]) b.addFold([[x, 0], [x, H]]);

  b.addRegion("front", fx, 0, W, H);
  b.addRegion("back", bx, 0, W, H);
  b.addLabel("FRONT", fx + W / 2, H / 2, 5);
  b.addLabel("SIDE", sr + D / 2, H / 2, 4);
  b.addLabel("BACK", bx + W / 2, H / 2, 5);
  b.addLabel("SIDE", sl + D / 2, H / 2, 4);
  b.addLabel("GLUE", fx - GLUE / 2, H / 2, 2.5);
  b.addLabel("TOP LID", topLid + W / 2, H + D / 2, 3.5);
  b.addLabel("BOTTOM LID", bottomLid + W / 2, -D / 2, 3.5);

  return { piece: b.build("Box"), inner: { width: W, depth: D, height: H } };
}

/** Dust flap on a side panel; slanted with a small relief next to a lid so the lid can fold. */
function dustFlap(x: number, y: number, s: 1 | -1, d: number, depth: number, lidLeft: boolean, lidRight: boolean): Point[] {
  const left: Point[] = lidLeft ? [[x, y + 4 * s], [x + 6, y + depth * s]] : [[x + 2, y + depth * s]];
  const right: Point[] = lidRight ? [[x + d - 6, y + depth * s], [x + d, y + 4 * s]] : [[x + d - 2, y + depth * s]];
  return [[x, y], ...left, ...right, [x + d, y]];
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
