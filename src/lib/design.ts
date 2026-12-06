import { bottleInserts, tuckEnd, type Piece } from "@/lib/dieline";

/** Everything needed to rebuild a design. Stored as JSON in designs.params. */
export interface DesignParams {
  style: "tuck-end";
  width: number;
  depth: number;
  height: number;
  tight: boolean;
  shoulder: number;
  cap: number;
  brand: string;
  line2: string;
  sheetId: string | null;
}

export const defaultDesign: DesignParams = {
  style: "tuck-end",
  width: 55,
  depth: 35,
  height: 115,
  tight: true,
  shoulder: 85,
  cap: 25,
  brand: "YOUR BRAND",
  line2: "Eau de Parfum · 50 ml",
  sheetId: null,
};

const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** Never trust stored or posted params: clamp and clean them. */
export function cleanDesign(input: unknown): DesignParams {
  const p = (input ?? {}) as Partial<DesignParams>;
  return {
    style: "tuck-end",
    width: num(p.width, 5, 400, defaultDesign.width),
    depth: num(p.depth, 5, 400, defaultDesign.depth),
    height: num(p.height, 5, 400, defaultDesign.height),
    tight: Boolean(p.tight ?? defaultDesign.tight),
    shoulder: num(p.shoulder, 0, 400, defaultDesign.shoulder),
    cap: num(p.cap, 0, 200, defaultDesign.cap),
    brand: String(p.brand ?? "").slice(0, 24),
    line2: String(p.line2 ?? "").slice(0, 40),
    sheetId: typeof p.sheetId === "string" ? p.sheetId : null,
  };
}

export function buildPieces(d: DesignParams): { box: ReturnType<typeof tuckEnd>; pieces: Piece[] } {
  const product = { width: d.width, depth: d.depth, height: d.height };
  const box = tuckEnd(product);
  const inserts = d.tight
    ? bottleInserts(product, box.inner, {
        shoulderHeight: d.shoulder || 0,
        capWidth: d.cap || undefined,
        capDepth: d.cap || undefined,
      })
    : [];
  return { box, pieces: [box.piece, ...inserts] };
}

export const designTitle = (d: DesignParams) => `Tuck end ${d.width}×${d.depth}×${d.height} mm`;

/** Draft kept in the browser so work survives login / payment redirects. */
export const DRAFT_KEY = "dabba-draft";
