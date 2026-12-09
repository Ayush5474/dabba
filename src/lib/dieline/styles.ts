import { PieceBuilder, arc } from "./geometry";
import { SHEET_MARGIN } from "./sheets";
import type { Piece, ProductSize, SheetSize } from "./types";

/**
 * Sleeve: an open-ended band that slides over a product or an inner box.
 * Panel order: glue | front | side | back | side. `height` is the band height.
 */
export function sleeve(product: ProductSize, opts: { clearance?: number; glue?: number } = {}) {
  const c = opts.clearance ?? 1;
  const GLUE = opts.glue ?? 12;
  const W = product.width + 2 * c;
  const D = product.depth + 2 * c;
  const H = product.height;
  if ([W, D, H].some((v) => !(v > 0))) throw new Error("Size must be greater than 0");
  const xs = [0, W, W + D, 2 * W + D, 2 * W + 2 * D];

  const b = new PieceBuilder();
  b.addCut([[0, 0], [-GLUE, 4], [-GLUE, H - 4], [0, H]]);
  b.addCut([[0, H], [xs[4], H], [xs[4], 0], [0, 0]]);
  for (const x of xs.slice(0, 4)) b.addFold([[x, 0], [x, H]]);

  b.addRegion("front", 0, 0, W, H);
  b.addRegion("back", xs[2], 0, W, H);
  b.addLabel("FRONT", W / 2, H / 2, 5);
  b.addLabel("SIDE", xs[1] + D / 2, H / 2, 4);
  b.addLabel("BACK", xs[2] + W / 2, H / 2, 5);
  b.addLabel("SIDE", xs[3] + D / 2, H / 2, 4);
  b.addLabel("GLUE", -GLUE / 2, H / 2, 2.5);
  return { piece: b.build("Sleeve"), inner: { width: W, depth: D, height: H } };
}

/**
 * Open tray: base with four walls; corner flaps on the front/back walls glue inside the side walls.
 * Used twice for a two-piece lid box (base tray + slightly bigger lid tray).
 */
export function tray(name: string, w: number, d: number, h: number, baseLabel: string, art = false): Piece {
  const f = Math.max(4, Math.min(h - 2, d / 2 - 2, 20)); // corner flap width
  const b = new PieceBuilder();

  // Outline: walls on all four sides of the base; glue flaps on the ends of the front (below)
  // and back (above) walls fill the corners and glue inside the side walls.
  const t = Math.min(3, h / 4); // flap taper
  b.addCut(
    [
      [-h, 0], [0, 0], [-f, -t], [-f, -h + t], [0, -h],
      [w, -h], [w + f, -h + t], [w + f, -t], [w, 0],
      [w + h, 0], [w + h, d], [w, d],
      [w + f, d + t], [w + f, d + h - t], [w, d + h],
      [0, d + h], [-f, d + h - t], [-f, d + t], [0, d],
      [-h, d],
    ],
    true,
  );
  // Base edges + flap folds
  b.addFold([[0, 0], [w, 0]]);
  b.addFold([[0, d], [w, d]]);
  b.addFold([[0, 0], [0, d]]);
  b.addFold([[w, 0], [w, d]]);
  b.addFold([[0, -h], [0, 0]]);
  b.addFold([[w, -h], [w, 0]]);
  b.addFold([[0, d], [0, d + h]]);
  b.addFold([[w, d], [w, d + h]]);

  b.addRegion(art ? "front" : "base", 0, 0, w, d);
  b.addLabel(baseLabel, w / 2, d / 2, 5);
  b.addLabel("WALL", w / 2, -h / 2, 3);
  b.addLabel("WALL", w / 2, d + h / 2, 3);
  b.addLabel("GLUE", -f / 2, -h / 2, 2.2);
  b.addLabel("GLUE", w + f / 2, -h / 2, 2.2);
  b.addLabel("GLUE", -f / 2, d + h / 2, 2.2);
  b.addLabel("GLUE", w + f / 2, d + h / 2, 2.2);
  return b.build(name);
}

/** Two-piece box: a base tray and a lid that fits over it. Artwork goes on top of the lid. */
export function lidBox(product: ProductSize, opts: { gap?: number; lidHeight?: number; board?: number } = {}) {
  const gap = opts.gap ?? 2;
  const t = opts.board ?? 0.5; // board thickness
  const W = product.width + 2 * gap;
  const D = product.depth + 2 * gap;
  const H = product.height + 1;
  if ([W, D, H].some((v) => !(v > 0))) throw new Error("Size must be greater than 0");
  const lidH = Math.min(opts.lidHeight ?? Math.max(15, Math.round(H / 3)), H);
  // Lid inside = base outside + room for two board layers and a little play.
  const LW = W + 4 * t + 1;
  const LD = D + 4 * t + 1;

  const lid = tray("Lid", LW, LD, lidH, "TOP", true);
  const base = tray("Base", W, D, H, "BASE");
  return { piece: lid, pieces: [lid, base], inner: { width: W, depth: D, height: H } };
}

/** A sheet of round or rectangular labels/stickers, filling the printable area. */
export function labelSheet(
  labelW: number,
  labelH: number,
  shape: "rect" | "circle",
  sheet: SheetSize,
  spacing = 4,
): Piece {
  const w = labelW;
  const h = shape === "circle" ? labelW : labelH;
  if (!(w > 0 && h > 0)) throw new Error("Label size must be greater than 0");
  const usableW = sheet.width - 2 * SHEET_MARGIN - 2;
  const usableH = sheet.height - 2 * SHEET_MARGIN - 10; // leave room for the header
  const cols = Math.floor((usableW + spacing) / (w + spacing));
  const rows = Math.floor((usableH + spacing) / (h + spacing));
  if (cols < 1 || rows < 1) throw new Error(`Labels are too big for ${sheet.label}`);

  const b = new PieceBuilder();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * (w + spacing);
      const y = r * (h + spacing);
      if (shape === "circle") {
        b.addCut(arc(x + w / 2, y + h / 2, w / 2, 0, 2 * Math.PI, 48).slice(0, -1), true);
      } else {
        const rr = Math.min(3, w / 6, h / 6);
        const h2 = Math.PI / 2;
        b.addCut(
          [
            ...arc(x + w - rr, y + rr, rr, -h2, 0),
            ...arc(x + w - rr, y + h - rr, rr, 0, h2),
            ...arc(x + rr, y + h - rr, rr, h2, Math.PI),
            ...arc(x + rr, y + rr, rr, Math.PI, Math.PI + h2),
          ],
          true,
        );
      }
      b.addRegion(`label-${r}-${c}`, x, y, w, h);
    }
  }
  return b.build(`${rows * cols} labels`);
}
