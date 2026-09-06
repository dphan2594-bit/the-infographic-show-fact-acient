import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { shade } from "../../theme/kurzgesagt";

export type GroundVariant = "hills" | "dunes" | "city" | "crowd" | "none";

/**
 * Mid-ground silhouette band: one flat tone, zero interior detail. Per the
 * style guide this is the strongest depth device in the whole look, so the
 * tone must sit *between* the sky's two gradient stops — the backdrop passes
 * that colour in rather than picking one here.
 */
export const GroundSilhouette: React.FC<{
  variant: GroundVariant;
  color: string;
  /** height of the band as a percent of frame height */
  heightPercent?: number;
  /** 0–2 standing figures on the horizon, the "cheap depth" trick */
  figures?: number;
}> = ({ variant, color, heightPercent = 26, figures = 0 }) => {
  const { width, height } = useVideoConfig();
  if (variant === "none" && figures === 0) {
    return null;
  }

  const bandHeight = (heightPercent / 100) * height;
  const top = height - bandHeight;
  // figures read against the sky, so they need to be a shade darker than the
  // band they are standing on
  const figureColor = shade(color, 0.22);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {variant === "hills" ? (
          <>
            <ellipse cx={width * 0.22} cy={top + bandHeight * 0.85} rx={width * 0.55} ry={bandHeight * 0.75} fill={color} />
            <ellipse cx={width * 0.85} cy={top + bandHeight * 0.95} rx={width * 0.5} ry={bandHeight * 0.6} fill={color} />
            <rect x={0} y={top + bandHeight * 0.55} width={width} height={bandHeight * 0.45} fill={color} />
          </>
        ) : null}

        {variant === "dunes" ? (
          <path
            d={`M0 ${top + bandHeight * 0.5}
                C ${width * 0.2} ${top + bandHeight * 0.05}, ${width * 0.35} ${top + bandHeight * 0.65}, ${width * 0.55} ${top + bandHeight * 0.42}
                C ${width * 0.75} ${top + bandHeight * 0.2}, ${width * 0.9} ${top + bandHeight * 0.6}, ${width} ${top + bandHeight * 0.35}
                L ${width} ${height} L 0 ${height} Z`}
            fill={color}
          />
        ) : null}

        {variant === "city" ? (
          <>
            {new Array(11).fill(0).map((_, i) => {
              const w = width / 11;
              const h = bandHeight * (0.35 + random(`city-${i}`) * 0.6);
              return (
                <rect
                  key={i}
                  x={i * w}
                  y={height - h}
                  width={w * 0.92}
                  height={h}
                  rx={w * 0.12}
                  fill={color}
                />
              );
            })}
            <rect x={0} y={height - bandHeight * 0.18} width={width} height={bandHeight * 0.18} fill={color} />
          </>
        ) : null}

        {variant === "crowd" ? (
          <>
            {new Array(8).fill(0).map((_, i) => {
              // heads stay small against the shoulders: oversized heads packed
              // shoulder-to-shoulder read as a row of clouds, not as a crowd
              const step = width / 7;
              const cx = i * step + (random(`crowd-x-${i}`) - 0.5) * step * 0.35;
              const scale = 0.8 + random(`crowd-s-${i}`) * 0.45;
              const headR = bandHeight * 0.075 * scale;
              const shoulderW = headR * 2.8;
              const baseY = height + headR;
              return (
                <g key={i}>
                  <circle cx={cx} cy={baseY - headR * 5.1} r={headR} fill={color} />
                  <rect
                    x={cx - shoulderW / 2}
                    y={baseY - headR * 4.6}
                    width={shoulderW}
                    height={headR * 4.8}
                    rx={shoulderW * 0.42}
                    fill={color}
                  />
                </g>
              );
            })}
            <rect x={0} y={height - bandHeight * 0.16} width={width} height={bandHeight * 0.16} fill={color} />
          </>
        ) : null}

        {new Array(Math.min(2, Math.max(0, figures))).fill(0).map((_, i) => {
          const cx = i === 0 ? width * 0.18 : width * 0.83;
          const scale = i === 0 ? 1 : 0.82;
          // stand them ON the horizon, not inside the band — a figure in the
          // band's own tone simply disappears into it
          const baseY = top + bandHeight * 0.12;
          const headR = 26 * scale;
          return (
            <g key={`figure-${i}`}>
              <circle cx={cx} cy={baseY - headR * 4.6} r={headR} fill={figureColor} />
              <rect
                x={cx - headR * 1.5}
                y={baseY - headR * 3.4}
                width={headR * 3}
                height={headR * 3.6}
                rx={headR * 1.2}
                fill={figureColor}
              />
              <rect x={cx - headR * 1.1} y={baseY - headR * 0.6} width={headR * 0.9} height={headR * 2.2} rx={headR * 0.45} fill={figureColor} />
              <rect x={cx + headR * 0.2} y={baseY - headR * 0.6} width={headR * 0.9} height={headR * 2.2} rx={headR * 0.45} fill={figureColor} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
