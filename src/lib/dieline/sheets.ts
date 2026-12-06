import type { Piece, SheetSize } from "./types";

/** Common sheet sizes at Indian digital print shops (mm, portrait). */
export const SHEETS: SheetSize[] = [
  { id: "a4", label: "A4", width: 210, height: 297 },
  { id: "a3", label: "A3", width: 297, height: 420 },
  { id: "12x18", label: '12×18"', width: 304.8, height: 457.2 },
  { id: "13x19", label: '13×19"', width: 330.2, height: 482.6 },
];

/** Printer margin kept free on every edge. */
export const SHEET_MARGIN = 8;

/** Does the piece fit the sheet (either orientation)? */
export function fits(piece: Piece, sheet: SheetSize, margin = SHEET_MARGIN): { ok: boolean; rotate: boolean } {
  const w = sheet.width - 2 * margin;
  const h = sheet.height - 2 * margin;
  if (piece.width <= w && piece.height <= h) return { ok: true, rotate: false };
  if (piece.height <= w && piece.width <= h) return { ok: true, rotate: true };
  return { ok: false, rotate: false };
}

/** Smallest sheet that fits every piece. */
export function smallestSheet(pieces: Piece[]): SheetSize | null {
  return SHEETS.find((s) => pieces.every((p) => fits(p, s).ok)) ?? null;
}
