import { SHEETS, bottleInserts, labelSheet, lidBox, sleeve, tuckEnd, type Piece, type ProductSize } from "./dieline";

export type StyleId = "tuck-end" | "straight-tuck" | "sleeve" | "lid-box" | "labels";

/** What each style is for, and which inputs it uses (drives the editor and the home page). */
export const STYLES: {
  id: StyleId;
  name: string;
  use: string;
  sizeLabel: string;
  /** Which of width/depth/height apply. */
  dims: ("width" | "depth" | "height")[];
  dimNames?: Partial<Record<"width" | "depth" | "height", string>>;
  inserts?: boolean;
  example: Partial<DesignParams>;
}[] = [
  {
    id: "tuck-end",
    name: "Tuck end",
    use: "Perfume, cosmetics, bottles",
    sizeLabel: "Product size",
    dims: ["width", "depth", "height"],
    inserts: true,
    example: { width: 55, depth: 35, height: 115, line2: "Eau de Parfum · 50 ml" },
  },
  {
    id: "straight-tuck",
    name: "Straight tuck",
    use: "Tea, creams, small gifts",
    sizeLabel: "Product size",
    dims: ["width", "depth", "height"],
    inserts: true,
    example: { width: 60, depth: 40, height: 90, tight: false, line2: "Assam tea · 100 g" },
  },
  {
    id: "sleeve",
    name: "Sleeve",
    use: "Soap, chocolate, candle boxes",
    sizeLabel: "Product size",
    dims: ["width", "depth", "height"],
    dimNames: { height: "Sleeve height" },
    example: { width: 90, depth: 30, height: 60, line2: "Handmade soap · 100 g" },
  },
  {
    id: "lid-box",
    name: "Lid box",
    use: "Sweets, hampers, gift sets",
    sizeLabel: "Product size",
    dims: ["width", "depth", "height"],
    example: { width: 120, depth: 120, height: 40, lidHeight: 15, line2: "Kaju katli · 250 g" },
  },
  {
    id: "labels",
    name: "Labels & stickers",
    use: "Jars, bottles, packets",
    sizeLabel: "Label size",
    dims: ["width", "height"],
    example: { width: 50, height: 50, labelShape: "circle", line2: "Pure honey · 250 g", sheetId: "a4" },
  },
];

export const styleInfo = (id: StyleId) => STYLES.find((s) => s.id === id) ?? STYLES[0];

/** Everything needed to rebuild a design. Stored as JSON in designs.params. */
export interface DesignParams {
  style: StyleId;
  width: number;
  depth: number;
  height: number;
  tight: boolean;
  shoulder: number;
  cap: number;
  lidHeight: number;
  labelShape: "rect" | "circle";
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
  lidHeight: 15,
  labelShape: "circle",
  brand: "YOUR BRAND",
  line2: "Eau de Parfum · 50 ml",
  sheetId: null,
};

/** Fresh design for a style, with sensible example sizes. */
export function designForStyle(id: StyleId, keep?: Pick<DesignParams, "brand">): DesignParams {
  return { ...defaultDesign, ...styleInfo(id).example, style: id, brand: keep?.brand ?? defaultDesign.brand };
}

const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** Never trust stored or posted params: clamp and clean them. */
export function cleanDesign(input: unknown): DesignParams {
  const p = (input ?? {}) as Partial<DesignParams>;
  const style = STYLES.some((s) => s.id === p.style) ? (p.style as StyleId) : "tuck-end";
  return {
    style,
    width: num(p.width, 5, 400, defaultDesign.width),
    depth: num(p.depth, 5, 400, defaultDesign.depth),
    height: num(p.height, 5, 400, defaultDesign.height),
    tight: Boolean(p.tight ?? defaultDesign.tight),
    shoulder: num(p.shoulder, 0, 400, defaultDesign.shoulder),
    cap: num(p.cap, 0, 200, defaultDesign.cap),
    lidHeight: num(p.lidHeight, 5, 400, defaultDesign.lidHeight),
    labelShape: p.labelShape === "rect" ? "rect" : "circle",
    brand: String(p.brand ?? "").slice(0, 24),
    line2: String(p.line2 ?? "").slice(0, 40),
    sheetId: typeof p.sheetId === "string" ? p.sheetId : null,
  };
}

export interface Built {
  /** The piece shown big in the preview (the box, the lid, or the label sheet). */
  main: Piece;
  /** Every piece to print, main first. */
  pieces: Piece[];
  /** Inside size of the finished box (null for labels). */
  inner: ProductSize | null;
}

export function buildPieces(d: DesignParams): Built {
  const product = { width: d.width, depth: d.depth, height: d.height };
  const info = styleInfo(d.style);
  switch (d.style) {
    case "sleeve": {
      const s = sleeve(product);
      return { main: s.piece, pieces: [s.piece], inner: s.inner };
    }
    case "lid-box": {
      const l = lidBox(product, { lidHeight: d.lidHeight });
      return { main: l.piece, pieces: l.pieces, inner: l.inner };
    }
    case "labels": {
      const sheet = SHEETS.find((s) => s.id === d.sheetId) ?? SHEETS[0];
      const p = labelSheet(d.width, d.height, d.labelShape, sheet);
      return { main: p, pieces: [p], inner: null };
    }
    default: {
      const box = tuckEnd(product, { straight: d.style === "straight-tuck" });
      const inserts =
        info.inserts && d.tight
          ? bottleInserts(product, box.inner, {
              shoulderHeight: d.shoulder || 0,
              capWidth: d.cap || undefined,
              capDepth: d.cap || undefined,
            })
          : [];
      return { main: box.piece, pieces: [box.piece, ...inserts], inner: box.inner };
    }
  }
}

export function designTitle(d: DesignParams) {
  const info = styleInfo(d.style);
  if (d.style === "labels") {
    return `${d.labelShape === "circle" ? `Round labels ${d.width} mm` : `Labels ${d.width}×${d.height} mm`}`;
  }
  return `${info.name} ${d.width}×${d.depth}×${d.height} mm`;
}

/** Draft kept in the browser so work survives login / payment redirects. */
export const DRAFT_KEY = "dabba-draft";
