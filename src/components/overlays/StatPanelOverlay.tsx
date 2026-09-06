import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useEntranceStyle } from "../../animation/useEntranceStyle";
import { PALETTE, TYPE, shade } from "../../theme/kurzgesagt";
import type { Entrance } from "../../scenes/types";

export type StatBar = { label: string; value: number; color?: string; suffix?: string };

/**
 * The style guide's data device: a dark rounded panel holding chunky rounded
 * bars. Bars grow left-to-right on a spring, staggered, and each carries one
 * flat hue — the same rule the illustrations follow.
 */
export const StatPanelOverlay: React.FC<{
  title?: string;
  bars: StatBar[];
  /** panel centre in percent of frame */
  x?: number;
  y?: number;
  widthPercent?: number;
  /** the value that maps to a full-width bar, defaults to the largest value */
  max?: number;
  staggerFrames?: number;
  entrance?: Entrance;
  delayFrames?: number;
}> = ({
  title,
  bars,
  x = 50,
  y = 50,
  widthPercent = 82,
  max,
  staggerFrames = 8,
  entrance = "pop",
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panel = useEntranceStyle(entrance, delayFrames);
  const ceiling = max ?? Math.max(...bars.map((b) => b.value), 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: `${widthPercent}%`,
          transform: `translate(-50%, -50%) ${panel.transform}`,
          opacity: panel.opacity,
          background: "rgba(15,8,42,0.78)",
          borderRadius: 44,
          padding: "44px 48px",
          boxShadow: "0 14px 0 rgba(0,0,0,0.18)",
          fontFamily: TYPE.fontFamily,
        }}
      >
        {title ? (
          <div
            style={{
              color: PALETTE.cream,
              fontWeight: 800,
              fontSize: TYPE.pill,
              marginBottom: 28,
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>
        ) : null}

        {bars.map((bar, i) => {
          const start = delayFrames + 10 + i * staggerFrames;
          const grow = spring({
            frame: frame - start,
            fps,
            config: { damping: 14, mass: 0.6 },
          });
          const color = bar.color ?? [PALETTE.sun, PALETTE.mint, PALETTE.coral, PALETTE.sky][i % 4];
          const shown = Math.round(
            interpolate(grow, [0, 1], [0, bar.value], { extrapolateRight: "clamp" }),
          );
          return (
            <div key={bar.label} style={{ marginBottom: i === bars.length - 1 ? 0 : 24 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "rgba(255,255,255,0.92)",
                  fontWeight: 700,
                  fontSize: TYPE.badge,
                  marginBottom: 10,
                }}
              >
                <span>{bar.label}</span>
                <span style={{ color }}>
                  {shown}
                  {bar.suffix ?? ""}
                </span>
              </div>
              <div
                style={{
                  height: 34,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.10)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(grow * bar.value * 100) / ceiling}%`,
                    borderRadius: 999,
                    background: color,
                    borderBottom: `6px solid ${shade(color, 0.3)}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
