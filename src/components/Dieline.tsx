import type { Piece } from "@/lib/dieline";

interface Art {
  brand?: string;
  line2?: string;
  logoUrl?: string | null;
}

/** React preview of a flat piece. Solid = cut, dashed = fold. Artwork goes on the front panel. */
export function Dieline({ piece, className, art }: { piece: Piece; className?: string; art?: Art }) {
  const pad = 4;
  const d = (pts: [number, number][], closed?: boolean) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") + (closed ? " Z" : "");
  const front = piece.regions?.front;
  const hasArt = Boolean(front && art && (art.brand || art.line2 || art.logoUrl));
  const cx = front ? front.x + front.w / 2 : 0;

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${piece.width + 2 * pad} ${piece.height + 2 * pad}`}
      className={className}
      role="img"
      aria-label={`${piece.name} flat layout, ${piece.width} by ${piece.height} mm`}
    >
      <g stroke="#111" strokeWidth={0.5} strokeLinejoin="round">
        {piece.cut.map((p, i) => <path key={i} d={d(p.points, p.closed)} fill={p.closed ? "#fff" : "none"} />)}
      </g>
      <g fill="none" stroke="#999" strokeWidth={0.4} strokeDasharray="2 1.5">
        {piece.fold.map((p, i) => <path key={i} d={d(p.points)} />)}
      </g>
      <g fill="#9a9a9a" fontWeight={600} textAnchor="middle">
        {piece.labels
          .filter((l) => !(hasArt && l.text === "FRONT"))
          .map((l, i) => <text key={i} x={l.x} y={l.y + l.size / 3} fontSize={l.size}>{l.text}</text>)}
      </g>
      {front && art && (
        <g textAnchor="middle">
          {art.logoUrl && (
            <image
              href={art.logoUrl}
              x={front.x + front.w * 0.2}
              y={front.y + front.h * 0.23}
              width={front.w * 0.6}
              height={front.h * 0.3}
              preserveAspectRatio="xMidYMid meet"
            />
          )}
          {art.brand && (
            <text x={cx} y={front.y + front.h * (art.logoUrl ? 0.62 : 0.48)} fontSize={Math.min(front.w * 0.11, 9)} fontWeight={700} fill="#111" dominantBaseline="middle">
              {art.brand}
            </text>
          )}
          {art.line2 && (
            <text x={cx} y={front.y + front.h * (art.logoUrl ? 0.7 : 0.56)} fontSize={Math.min(front.w * 0.055, 4.2)} fill="#444" dominantBaseline="middle">
              {art.line2}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
