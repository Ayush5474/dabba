/** All dimensions are millimetres. Coordinates are y-down, origin top-left. */
export type Point = [number, number];

/** An open or closed polyline. */
export interface Polyline {
  points: Point[];
  closed?: boolean;
}

export interface Label {
  text: string;
  x: number;
  y: number;
  size: number; // mm
}

/** One flat piece to print, cut and fold. */
export interface Piece {
  name: string;
  width: number;
  height: number;
  cut: Polyline[];
  fold: Polyline[];
  labels: Label[];
  /** Named printable areas, e.g. "front" (y-down, mm). */
  regions?: Record<string, Rect>;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ProductSize {
  width: number;
  depth: number;
  height: number;
}

export interface TuckEndOptions {
  /** Space added on each side of the product (room for inserts). */
  gap?: number;
  /** Space above the product. */
  topClearance?: number;
  glue?: number;
  tuck?: number;
  dust?: number;
}

export interface InsertOptions {
  /** Height of the bottom platform insert. */
  platformHeight?: number;
  /** Floor → shoulder height of the bottle. 0 = no collar. */
  shoulderHeight?: number;
  capWidth?: number;
  capDepth?: number;
  /** Clearance for holes and insert panels. */
  fit?: number;
}

export interface SheetSize {
  id: string;
  label: string;
  width: number;
  height: number;
}
