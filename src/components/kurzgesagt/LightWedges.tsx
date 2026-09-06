import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Soft wide light wedges radiating from behind the subject — the style
 * guide's cheapest "there is a light source here" cue.
 *
 * What keeps them reading as *light* rather than as geometry: they fade in
 * a good distance out from the focal point — a radial mask
 * dissolves them near the focus (all wedges meeting at one pixel turns the
 * frame into a pinwheel) and again before the frame edge. Opacity stays
 * inside the 0.06–0.16 band.
 */
export const LightWedges: React.FC<{
  /** focus point in percent of frame */
  x?: number;
  y?: number;
  count?: number;
  color?: string;
  /** degrees per frame of the slow rotation */
  spin?: number;
}> = ({ x = 50, y = 42, count = 7, color = "#FFFFFF", spin = 0.05 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cx = (x / 100) * width;
  const cy = (y / 100) * height;
  const reach = Math.hypot(width, height);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="wedge-mask" cx={cx} cy={cy} r={reach * 0.8} gradientUnits="userSpaceOnUse">
            <stop offset="0.02" stopColor="#000000" />
            <stop offset="0.30" stopColor="#FFFFFF" />
            <stop offset="0.80" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#000000" />
          </radialGradient>
          <mask id="wedge-fade">
            <rect x={0} y={0} width={width} height={height} fill="url(#wedge-mask)" />
          </mask>
        </defs>
        <g transform={`rotate(${frame * spin} ${cx} ${cy})`} mask="url(#wedge-fade)">
          {new Array(count).fill(0).map((_, i) => {
            const center = (360 / count) * i;
            const halfWidth = 7 + (i % 3) * 2.5;
            const a1 = ((center - halfWidth) * Math.PI) / 180;
            const a2 = ((center + halfWidth) * Math.PI) / 180;
            const points = [
              `${cx},${cy}`,
              `${cx + Math.cos(a1) * reach},${cy + Math.sin(a1) * reach}`,
              `${cx + Math.cos(a2) * reach},${cy + Math.sin(a2) * reach}`,
            ].join(" ");
            return (
              <polygon key={i} points={points} fill={color} opacity={0.07 + (i % 3) * 0.03} />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
