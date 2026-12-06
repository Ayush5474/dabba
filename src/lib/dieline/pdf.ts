import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { fits } from "./sheets";
import type { Piece, SheetSize } from "./types";

const MM = 72 / 25.4; // points per mm

export interface PdfOptions {
  sheet: SheetSize;
  /** Adds a diagonal "TEST PRINT" watermark (free download). */
  watermark?: boolean;
  title?: string;
}

/** Vector, true-scale PDF: one page per piece, cut = solid black, fold = dashed blue. */
export async function piecesToPdf(pieces: Piece[], opts: PdfOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(opts.title ?? "dabba box");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { sheet } = opts;

  for (const piece of pieces) {
    const f = fits(piece, sheet);
    if (!f.ok) throw new Error(`${piece.name} (${piece.width}×${piece.height} mm) does not fit ${sheet.label}`);
    const pageW = sheet.width * MM;
    const pageH = sheet.height * MM;
    const page = doc.addPage([pageW, pageH]);

    const w = f.rotate ? piece.height : piece.width;
    const h = f.rotate ? piece.width : piece.height;
    const ox = (sheet.width - w) / 2;
    const oy = (sheet.height - h) / 2;
    // piece mm (y-down) → page points (y-up)
    const tp = ([x, y]: [number, number]) => {
      const [px, py] = f.rotate ? [piece.height - y, x] : [x, y];
      return { x: (ox + px) * MM, y: pageH - (oy + py) * MM };
    };

    const stroke = (lines: Piece["cut"], color: ReturnType<typeof rgb>, width: number, dash?: number[]) => {
      for (const line of lines) {
        const pts = line.closed ? [...line.points, line.points[0]] : line.points;
        for (let i = 1; i < pts.length; i++) {
          page.drawLine({ start: tp(pts[i - 1]), end: tp(pts[i]), thickness: width, color, dashArray: dash });
        }
      }
    };
    stroke(piece.cut, rgb(0, 0, 0), 0.6);
    stroke(piece.fold, rgb(0.1, 0.35, 0.85), 0.5, [4, 3]);

    for (const l of piece.labels) {
      const size = l.size * MM;
      const tw = bold.widthOfTextAtSize(l.text, size);
      const p = tp([l.x, l.y]);
      page.drawText(l.text, {
        x: f.rotate ? p.x + size / 3 : p.x - tw / 2,
        y: f.rotate ? p.y - tw / 2 : p.y - size / 3,
        size, font: bold, color: rgb(0.6, 0.6, 0.6),
        rotate: f.rotate ? degrees(90) : undefined,
      });
    }

    // Header + 100 mm scale bar
    page.drawText(`${opts.title ?? "dabba"} · ${piece.name} · ${sheet.label} · print at 100% / Actual size`, {
      x: 8 * MM, y: pageH - 6 * MM, size: 7, font, color: rgb(0, 0, 0),
    });
    const sx = 8 * MM, sy = 5 * MM;
    page.drawLine({ start: { x: sx, y: sy }, end: { x: sx + 100 * MM, y: sy }, thickness: 0.6 });
    for (let i = 0; i <= 100; i += 10) {
      page.drawLine({ start: { x: sx + i * MM, y: sy }, end: { x: sx + i * MM, y: sy + (i % 50 ? 1.5 : 3) * MM }, thickness: 0.5 });
    }
    page.drawText("100 mm", { x: sx + 102 * MM, y: sy, size: 6, font });

    if (opts.watermark) {
      page.drawText("TEST PRINT · dabba", {
        x: pageW * 0.18, y: pageH * 0.3, size: 48, font: bold,
        color: rgb(0.77, 0.27, 0.12), opacity: 0.15, rotate: degrees(55),
      });
    }
  }
  return doc.save();
}
