import { useCurrentFrame } from "remotion";
import { PALETTE, shade, tint } from "../../theme/kurzgesagt";

export type MotifShape = "planet" | "sun" | "seed" | "sparkle";

/**
 * Flat vector props drawn around a local 200x200 origin. Each keeps to one
 * saturated hue with at most one darker plane of that same hue — the rule
 * that separates this look from generic "3D-ish" illustration.
 */
export const Motif: React.FC<{
  shape: MotifShape;
  size: number;
  color?: string;
  accentColor?: string;
  /** slow rotation in degrees per frame (rings, rays, orbits) */
  spin?: number;
}> = ({ shape, size, color = PALETTE.violet, accentColor = PALETTE.sun, spin = 0.25 }) => {
  const frame = useCurrentFrame();
  const angle = frame * spin;
  const dark = shade(color, 0.28);

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
      {shape === "planet" ? (
        <>
          <defs>
            <clipPath id="planet-clip">
              <circle cx={100} cy={100} r={62} />
            </clipPath>
          </defs>
          <circle cx={100} cy={100} r={62} fill={color} />
          {/* the single darker plane = the night side */}
          <g clipPath="url(#planet-clip)">
            <circle cx={138} cy={112} r={62} fill={dark} />
          </g>
          <ellipse
            cx={100}
            cy={104}
            rx={96}
            ry={26}
            fill="none"
            stroke={accentColor}
            strokeWidth={9}
            strokeLinecap="round"
            opacity={0.85}
            transform={`rotate(-18 100 104)`}
          />
          <g transform={`rotate(${angle} 100 100)`}>
            <circle cx={100} cy={16} r={11} fill={tint(accentColor, 0.25)} />
          </g>
        </>
      ) : null}

      {shape === "sun" ? (
        <>
          <g transform={`rotate(${angle} 100 100)`}>
            {new Array(12).fill(0).map((_, i) => (
              <rect
                key={i}
                x={95}
                y={4}
                width={10}
                height={34}
                rx={5}
                fill={accentColor}
                transform={`rotate(${i * 30} 100 100)`}
              />
            ))}
          </g>
          <circle cx={100} cy={100} r={56} fill={color} />
          <path d="M100 44 a56 56 0 0 1 0 112 a44 44 0 0 0 0 -112" fill={shade(color, 0.18)} />
        </>
      ) : null}

      {shape === "seed" ? (
        <>
          {/* millet panicle — the repo's own subject matter, in the house style */}
          <rect x={96} y={96} width={9} height={96} rx={4.5} fill={shade(accentColor, 0.12)} />
          <path
            d="M100 128 C 74 112, 48 126, 40 152 C 70 156, 94 148, 100 132 Z"
            fill={accentColor}
          />
          <path
            d="M100 150 C 126 136, 152 150, 160 174 C 130 178, 106 170, 100 154 Z"
            fill={shade(accentColor, 0.18)}
          />
          {[
            { y: 20, n: 1 },
            { y: 36, n: 2 },
            { y: 51, n: 3 },
            { y: 66, n: 3 },
            { y: 81, n: 2 },
            { y: 95, n: 1 },
          ].flatMap((row, r) =>
            new Array(row.n).fill(0).map((_, j) => (
              <ellipse
                key={`${r}-${j}`}
                cx={100 + (j - (row.n - 1) / 2) * 19}
                cy={row.y}
                rx={9.5}
                ry={12}
                fill={(r + j) % 2 === 0 ? color : shade(color, 0.18)}
              />
            )),
          )}
        </>
      ) : null}

      {shape === "sparkle" ? (
        <g transform={`rotate(${angle} 100 100)`}>
          <path
            d="M100 18 C 108 74, 126 92, 182 100 C 126 108, 108 126, 100 182 C 92 126, 74 108, 18 100 C 74 92, 92 74, 100 18 Z"
            fill={color}
          />
          <circle cx={100} cy={100} r={16} fill={tint(color, 0.4)} />
        </g>
      ) : null}
    </svg>
  );
};
