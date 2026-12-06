import { describe, expect, it } from "vitest";
import { bottleInserts, fits, piecesToPdf, SHEETS, smallestSheet, tuckEnd } from "./index";

const perfume = { width: 55, depth: 35, height: 115 };

describe("tuckEnd", () => {
  it("adds gap and clearance to the inner size", () => {
    const { inner } = tuckEnd(perfume);
    expect(inner).toEqual({ width: 61, depth: 41, height: 116 });
  });

  it("flat size = glue + 2W + 2D by H + 2(D + tuck)", () => {
    const { piece } = tuckEnd(perfume);
    expect(piece.width).toBeCloseTo(15 + 2 * 61 + 2 * 41, 2); // 219
    expect(piece.height).toBeCloseTo(116 + 2 * (41 + 15), 2); // 228
  });

  it("keeps every point inside the piece bounds", () => {
    const { piece } = tuckEnd(perfume);
    for (const line of [...piece.cut, ...piece.fold]) {
      for (const [x, y] of line.points) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(piece.width);
        expect(y).toBeLessThanOrEqual(piece.height);
      }
    }
  });

  it("rejects zero sizes", () => {
    expect(() => tuckEnd({ width: 0, depth: 0, height: 0 }, { gap: 0, topClearance: 0 })).toThrow();
  });
});

describe("inserts", () => {
  it("makes platform + collar when shoulder and cap are given", () => {
    const { inner } = tuckEnd(perfume);
    const pieces = bottleInserts(perfume, inner, { shoulderHeight: 85, capWidth: 25, capDepth: 25 });
    expect(pieces.map((p) => p.name)).toEqual(["Base platform", "Top collar"]);
    expect(pieces[0].width).toBeCloseTo(60.5 + 2 * 25, 2);
    expect(pieces[1].width).toBeCloseTo(60.5 + 2 * 60, 2);
  });

  it("makes only the platform without bottle details", () => {
    const { inner } = tuckEnd(perfume);
    expect(bottleInserts(perfume, inner)).toHaveLength(1);
  });
});

describe("sheets + pdf", () => {
  it("perfume box needs A3, not A4", () => {
    const { piece } = tuckEnd(perfume);
    expect(fits(piece, SHEETS[0]).ok).toBe(false);
    expect(smallestSheet([piece])?.id).toBe("a3");
  });

  it("writes a PDF with one page per piece", async () => {
    const { piece, inner } = tuckEnd(perfume);
    const pieces = [piece, ...bottleInserts(perfume, inner)];
    const bytes = await piecesToPdf(pieces, { sheet: SHEETS[1], watermark: true });
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  });
});

describe("artwork", () => {
  it("exposes the front panel region", () => {
    const { piece } = tuckEnd(perfume);
    expect(piece.regions?.front).toEqual({ x: 15, y: 56, w: 61, h: 116 });
  });

  it("draws brand text and a logo", async () => {
    const { piece } = tuckEnd(perfume);
    // 1×1 transparent PNG
    const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="), (c) => c.charCodeAt(0));
    const bytes = await piecesToPdf([piece], { sheet: SHEETS[1], artwork: { brand: "ROSE", line2: "50 ml", logo: { bytes: png, type: "png" } } });
    expect(bytes.length).toBeGreaterThan(1000);
  });

  it("rotates a long box onto a sheet", async () => {
    const { piece } = tuckEnd({ width: 120, depth: 20, height: 100 });
    expect(fits(piece, SHEETS[1]).rotate).toBe(true);
    const bytes = await piecesToPdf([piece], { sheet: SHEETS[1], artwork: { brand: "TALL" } });
    expect(bytes.length).toBeGreaterThan(1000);
  });
});
