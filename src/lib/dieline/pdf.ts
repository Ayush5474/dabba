import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { fits } from "./sheets";
import type { Piece, SheetSize } from "./types";

const MM = 72 / 25.4; // points per mm

export interface Artwork {
  brand?: string;
  line2?: string;
  /** PNG or JPEG bytes. */
  logo?: { bytes: Uint8Array; type: "png" | "jpg" };
}

export interface PdfOptions {
  sheet: SheetSize;
  artwork?: Artwork;
  /** Adds a diagonal "TEST PRINT" watermark (free download). */
  watermark?: boolean;
  title?: string;
}

/**
 * Vector, true-scale PDF: one page per piece, cut = solid black, fold = dashed blue.
 * Pieces that only fit sideways are rotated so the box top points right.
 */
export async function piecesToPdf(pieces: Piece[], opts: PdfOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(opts.title ?? "dabba box");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { sheet, artwork } = opts;
  const logo = artwork?.logo
    ? artwork.logo.type === "png"
      ? await doc.embedPng(artwork.logo.bytes)
      : await doc.embedJpg(artwork.logo.bytes)
    : null;

  for (const piece of pieces) {
    const f = fits(piece, sheet);
    if (!f.ok) throw new Error(`${piece.name} (${piece.width}×${piece.height} mm) does not fit ${sheet.label}`);
    const pageW = sheet.width * MM;
    const pageH = sheet.height * MM;
    const page = doc.addPage([pageW, pageH]);
    const rot = f.rotate;

    const w = rot ? piece.height : piece.width;
    const h = rot ? piece.width : piece.height;
    const ox = (sheet.width - w) / 2;
    const oy = (sheet.height - h) / 2;
    /** piece mm (y-down) → page points (y-up). Rotated: piece "up" points to +x. */
    const tp = ([x, y]: [number, number]) => {
      const [px, py] = rot ? [piece.height - y, x] : [x, y];
      return { x: (ox + px) * MM, y: pageH - (oy + py) * MM };
    };
    /** Centered text at a piece point, upright relative to the piece. */
    const text = (str: string, at: [number, number], sizeMm: number, fnt: PDFFont, grey: number, maxWmm?: number) => {
      let size = sizeMm * MM;
      let tw = fnt.widthOfTextAtSize(str, size);
      if (maxWmm && tw > maxWmm * MM) {
        size *= (maxWmm * MM) / tw;
        tw = maxWmm * MM;
      }
      const p = tp(at);
      const color = rgb(grey, grey, grey);
      page.drawText(str, rot
        ? { x: p.x - size / 3, y: p.y + tw / 2, size, font: fnt, color, rotate: degrees(-90) }
        : { x: p.x - tw / 2, y: p.y - size / 3, size, font: fnt, color });
    };

    stroke(page, piece.cut, tp, rgb(0, 0, 0), 0.6);
    stroke(page, piece.fold, tp, rgb(0.1, 0.35, 0.85), 0.5, [4, 3]);

    const artRegions = Object.entries(piece.regions ?? {})
      .filter(([k]) => k === "front" || k.startsWith("label-"))
      .map(([, r]) => r);
    const hasArt = Boolean(artRegions.length && artwork && (artwork.brand || artwork.line2 || logo));
    for (const front of artwork ? artRegions : []) {
      const cx = front.x + front.w / 2;
      if (logo) {
        const scale = Math.min((front.w * 0.6) / logo.width, (front.h * 0.3) / logo.height);
        const lw = logo.width * scale;
        const lh = logo.height * scale;
        const top = front.y + front.h * 0.38 - lh / 2;
        const a = tp([cx - lw / 2, top]);
        const b = tp([cx + lw / 2, top + lh]);
        page.drawImage(logo, rot
          ? { x: Math.min(a.x, b.x), y: Math.max(a.y, b.y), width: lw * MM, height: lh * MM, rotate: degrees(-90) }
          : { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: lw * MM, height: lh * MM });
      }
      if (!artwork) break;
      if (artwork.brand) text(artwork.brand, [cx, front.y + front.h * (logo ? 0.62 : 0.48)], Math.min(front.w * 0.11, 9), bold, 0.07, front.w * 0.86);
      if (artwork.line2) text(artwork.line2, [cx, front.y + front.h * (logo ? 0.7 : 0.56)], Math.min(front.w * 0.055, 4.2), font, 0.25, front.w * 0.86);
    }

    for (const l of piece.labels) {
      if (hasArt && ["FRONT", "TOP"].includes(l.text)) continue;
      text(l.text, [l.x, l.y], l.size, bold, 0.6);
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
      for (const fy of [0.25, 0.6]) {
        page.drawText("TEST PRINT · dabba", {
          x: pageW * 0.15, y: pageH * fy, size: 44, font: bold,
          color: rgb(0.77, 0.27, 0.12), opacity: 0.18, rotate: degrees(35),
        });
      }
    }
  }
  return doc.save();
}

function stroke(
  page: PDFPage,
  lines: Piece["cut"],
  tp: (p: [number, number]) => { x: number; y: number },
  color: ReturnType<typeof rgb>,
  width: number,
  dash?: number[],
) {
  for (const line of lines) {
    const pts = line.closed ? [...line.points, line.points[0]] : line.points;
    for (let i = 1; i < pts.length; i++) {
      page.drawLine({ start: tp(pts[i - 1]), end: tp(pts[i]), thickness: width, color, dashArray: dash });
    }
  }
}
