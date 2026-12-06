import type { Piece, Polyline } from "./types";

const d = (p: Polyline) =>
  p.points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + (p.closed ? " Z" : "");

/** SVG markup (viewBox in mm) for previews. Solid = cut, dashed = fold. */
export function pieceToSvg(piece: Piece, opts: { pad?: number; showLabels?: boolean } = {}): string {
  const pad = opts.pad ?? 4;
  const vb = `${-pad} ${-pad} ${piece.width + 2 * pad} ${piece.height + 2 * pad}`;
  const cut = piece.cut.map((p) => `<path d="${d(p)}"/>`).join("");
  const fold = piece.fold.map((p) => `<path d="${d(p)}"/>`).join("");
  const labels = opts.showLabels === false
    ? ""
    : piece.labels
        .map((l) => `<text x="${l.x}" y="${l.y + l.size / 3}" font-size="${l.size}">${l.text}</text>`)
        .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">` +
    `<g fill="none" stroke="#111" stroke-width="0.5" stroke-linejoin="round">${cut}</g>` +
    `<g fill="none" stroke="#999" stroke-width="0.4" stroke-dasharray="2 1.5">${fold}</g>` +
    `<g fill="#888" font-family="Inter, sans-serif" font-weight="600" text-anchor="middle">${labels}</g>` +
    `</svg>`;
}
