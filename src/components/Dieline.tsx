import type { Piece } from "@/lib/dieline";

/** React preview of a flat piece. Solid = cut, dashed = fold. */
export function Dieline({ piece, className, brand }: { piece: Piece; className?: string; brand?: string }) {
  const pad = 4;
  const d = (pts: [number, number][], closed?: boolean) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") + (closed ? " Z" : "");
  const front = piece.labels.find((l) => l.text === "FRONT");
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${piece.width + 2 * pad} ${piece.height + 2 * pad}`}
      className={className}
      role="img"
      aria-label={`${piece.name} flat layout, ${piece.width} by ${piece.height} mm`}
    >
      <g fill="#fff" stroke="#111" strokeWidth={0.5} strokeLinejoin="round">
        {piece.cut.map((p, i) => <path key={i} d={d(p.points, p.closed)} fill={p.closed ? "#fff" : "none"} />)}
      </g>
      <g fill="none" stroke="#999" strokeWidth={0.4} strokeDasharray="2 1.5">
        {piece.fold.map((p, i) => <path key={i} d={d(p.points)} />)}
      </g>
      <g fill="#9a9a9a" fontWeight={600} textAnchor="middle">
        {piece.labels
          .filter((l) => !(brand && l.text === "FRONT"))
          .map((l, i) => <text key={i} x={l.x} y={l.y + l.size / 3} fontSize={l.size}>{l.text}</text>)}
      </g>
      {brand && front && (
        <text x={front.x} y={front.y} fontSize={4.5} fontWeight={600} textAnchor="middle" fill="#111" letterSpacing={0.8}>
          {brand}
        </text>
      )}
    </svg>
  );
}
