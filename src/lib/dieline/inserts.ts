import { PieceBuilder, roundedRect } from "./geometry";
import type { InsertOptions, Piece, ProductSize } from "./types";

/**
 * "Table" insert: a panel with a hole, four legs folding down.
 * Used for the base platform (grips the bottle bottom) and the top collar (grips the neck).
 */
export function tableInsert(
  name: string,
  panelW: number,
  panelD: number,
  leg: number,
  holeW: number,
  holeD: number,
): Piece {
  const i = 0.75; // leg inset so legs don't collide at corners
  const b = new PieceBuilder();
  b.addCut(
    [
      [0, 0], [i, 0], [i, -leg], [panelW - i, -leg], [panelW - i, 0], [panelW, 0],
      [panelW, i], [panelW + leg, i], [panelW + leg, panelD - i], [panelW, panelD - i], [panelW, panelD],
      [panelW - i, panelD], [panelW - i, panelD + leg], [i, panelD + leg], [i, panelD], [0, panelD],
      [0, panelD - i], [-leg, panelD - i], [-leg, i], [0, i],
    ],
    true,
  );
  if (holeW > 0 && holeD > 0) {
    b.addCut(roundedRect((panelW - holeW) / 2, (panelD - holeD) / 2, holeW, holeD, 2), true);
  }
  b.addFold([[i, 0], [panelW - i, 0]]);
  b.addFold([[i, panelD], [panelW - i, panelD]]);
  b.addFold([[0, i], [0, panelD - i]]);
  b.addFold([[panelW, i], [panelW, panelD - i]]);
  for (const [x, y] of [[panelW / 2, -leg / 2], [panelW / 2, panelD + leg / 2], [-leg / 2, panelD / 2], [panelW + leg / 2, panelD / 2]] as const) {
    b.addLabel("LEG", x, y, 3);
  }
  return b.build(name);
}

/** Base platform + (optional) top collar that hold a bottle still inside the box. */
export function bottleInserts(product: ProductSize, inner: ProductSize, opts: InsertOptions = {}): Piece[] {
  const fit = opts.fit ?? 0.5;
  const platformH = opts.platformHeight ?? 25;
  const pw = inner.width - fit;
  const pd = inner.depth - fit;
  const pieces = [tableInsert("Base platform", pw, pd, platformH, product.width + fit, product.depth + fit)];
  const shoulder = opts.shoulderHeight ?? 0;
  if (shoulder > platformH && opts.capWidth && opts.capDepth) {
    pieces.push(tableInsert("Top collar", pw, pd, shoulder - platformH, opts.capWidth + fit, opts.capDepth + fit));
  }
  return pieces;
}
