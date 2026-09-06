import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Sparse twinkling stars for space/night skies. Deterministic (Remotion's
 * `random` seeded per star) so every frame of a render agrees, and weighted
 * toward the top of frame so the ground half stays clean.
 */
export const StarField: React.FC<{ count?: number; color?: string }> = ({
  count = 70,
  color = "#FFFFFF",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {new Array(count).fill(0).map((_, i) => {
          const x = random(`star-x-${i}`) * width;
          // squaring biases the distribution upward
          const y = random(`star-y-${i}`) ** 2 * height * 0.92;
          const r = 1.5 + random(`star-r-${i}`) * 3.5;
          const phase = random(`star-p-${i}`) * Math.PI * 2;
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.045 + phase));
          return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={twinkle * 0.9} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
